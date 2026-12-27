<?php
defined( 'ABSPATH' ) || exit;

function wajhat_about_url() {
	static $url = null;
	if ( null !== $url ) {
		return $url;
	}
	$pages = get_pages( [
		'number'     => 1,
		'meta_key'   => '_wp_page_template',
		'meta_value' => 'page-templates/about-contact.php',
	] );
	$url = $pages ? get_permalink( $pages[0] ) : '';
	return $url;
}

function wajhat_support_email() {
	$email = sanitize_email( (string) get_theme_mod( 'wajhat_support_email' ) );
	return is_email( $email ) ? $email : '';
}

function wajhat_whatsapp_number( $input ) {
	return preg_replace( '/[^0-9]/', '', $input );
}

add_action( 'customize_register', function ( $customizer ) {
	$customizer->add_section( 'wajhat_contact', [ 'title' => 'تواصل واجهة المناسبات' ] );
	$customizer->add_setting( 'wajhat_support_email', [ 'sanitize_callback' => 'sanitize_email' ] );
	$customizer->add_control( 'wajhat_support_email', [ 'label' => 'بريد خدمة العملاء', 'type' => 'email', 'section' => 'wajhat_contact' ] );
	$customizer->add_setting( 'wajhat_support_whatsapp', [ 'sanitize_callback' => 'wajhat_whatsapp_number' ] );
	$customizer->add_control( 'wajhat_support_whatsapp', [ 'label' => 'رقم واتساب مع رمز الدولة', 'type' => 'tel', 'section' => 'wajhat_contact' ] );
} );

function wajhat_send_contact() {
	if ( 'POST' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) ) {
		wp_die( 'أرسل رسالتك من نموذج التواصل.', '', [ 'response' => 405 ] );
	}
	$page_input = $_POST['contact_page'] ?? '';
	$page_id = is_string( $page_input ) ? absint( $page_input ) : 0;
	if ( 'publish' !== get_post_status( $page_id ) || 'page-templates/about-contact.php' !== get_page_template_slug( $page_id ) ) {
		wp_die( 'صفحة التواصل غير متاحة.', '', [ 'response' => 404 ] );
	}
	check_admin_referer( 'wajhat_contact_' . $page_id );
	$fields = [];
	foreach ( [ 'name' => 100, 'email' => 254, 'phone' => 25, 'topic' => 30, 'message' => 3000 ] as $field => $limit ) {
		$value = $_POST[ 'contact_' . $field ] ?? '';
		if ( ! is_string( $value ) || strlen( $value ) > 4 * $limit ) {
			wajhat_contact_redirect( $page_id, 'invalid' );
		}
		$raw = wp_unslash( $value );
		$fields[ $field ] = 'message' === $field ? sanitize_textarea_field( $raw ) : sanitize_text_field( $raw );
		if ( preg_match_all( '/./us', $fields[ $field ] ) > $limit ) {
			wajhat_contact_redirect( $page_id, 'invalid' );
		}
	}
	$email = sanitize_email( $fields['email'] );
	$topics = wajhat_contact_topics();
	if ( ! $fields['name'] || ! is_email( $email ) || ! $fields['message'] || ! isset( $topics[ $fields['topic'] ] ) ) {
		wajhat_contact_redirect( $page_id, 'invalid' );
	}
	if ( ! empty( $_POST['contact_company_website'] ) ) {
		wajhat_contact_redirect( $page_id, 'invalid' );
	}

	if ( ! wajhat_rate_limit_allow( 'contact', wajhat_rate_limit_ip(), 5, 10 * MINUTE_IN_SECONDS ) ) {
		wajhat_contact_redirect( $page_id, 'wait' );
	}
	$to = wajhat_support_email() ?: get_option( 'admin_email' );
	$message = "الاسم: " . $fields['name'] . "\nالبريد: " . $email . "\nالجوال: " . $fields['phone'] . "\n\n" . $fields['message'];
	$sent = wp_mail( $to, 'رسالة من واجهة المناسبات - ' . $topics[ $fields['topic'] ], $message, [ 'Reply-To: ' . $email ] );
	wajhat_contact_redirect( $page_id, $sent ? 'sent' : 'error' );
}

function wajhat_contact_redirect( $page_id, $result ) {
	wp_safe_redirect( add_query_arg( 'wajhat_contact', $result, get_permalink( $page_id ) ) . '#wajhat-contact', 303 );
	exit;
}

function wajhat_contact_topics() {
	return [
		'design' => 'تخصيص تصميم',
		'order'  => 'متابعة طلب',
		'other'  => 'استفسار آخر',
	];
}

add_action( 'admin_post_wajhat_send_contact', 'wajhat_send_contact' );
add_action( 'admin_post_nopriv_wajhat_send_contact', 'wajhat_send_contact' );

function wajhat_policy_sections( $content ) {
	$headings = [];
	$content = preg_replace_callback( '~<h2\b([^>]*)>(.*?)</h2>~is', static function ( $match ) use ( &$headings ) {
		$title = trim( wp_strip_all_tags( $match[2] ) );
		if ( '' === $title ) {
			return $match[0];
		}
		$tag = new WP_HTML_Tag_Processor( '<h2' . $match[1] . '>' );
		$tag->next_tag( 'H2' );
		$id = $tag->get_attribute( 'id' );
		if ( ! is_string( $id ) || '' === $id ) {
			$id = 'wajhat-policy-' . ( count( $headings ) + 1 );
			$tag->set_attribute( 'id', $id );
		}
		$headings[] = [ 'id' => $id, 'title' => $title ];
		return $tag->get_updated_html() . $match[2] . '</h2>';
	}, $content );
	return [ $content, $headings ];
}

/**
 * Policy links for the footer. Each link is included only when its page exists and is published.
 */
function wajhat_policy_links() {
	$links = [];
	$privacy = function_exists( 'get_privacy_policy_url' ) ? get_privacy_policy_url() : '';
	if ( $privacy ) {
		$links[] = [ 'label' => 'الخصوصية والشروط', 'url' => $privacy ];
	}
	$terms_id = function_exists( 'wc_terms_and_conditions_page_id' ) ? (int) wc_terms_and_conditions_page_id() : 0;
	if ( $terms_id > 0 && 'publish' === get_post_status( $terms_id ) ) {
		$url = get_permalink( $terms_id );
		if ( $url && $url !== $privacy ) {
			$links[] = [ 'label' => 'الشروط والأحكام', 'url' => $url ];
		}
	}
	$refund_id = (int) get_option( 'woocommerce_refund_returns_page_id' );
	if ( $refund_id > 0 && 'publish' === get_post_status( $refund_id ) ) {
		$url = get_permalink( $refund_id );
		if ( $url ) {
			$links[] = [ 'label' => 'الاسترجاع والاستبدال', 'url' => $url ];
		}
	}
	$about = wajhat_about_url();
	if ( $about ) {
		$links[] = [ 'label' => 'تواصل معنا', 'url' => $about ];
	}
	return $links;
}

/**
 * Arabic count grammar for designs: 1 تصميم واحد، 2 تصميمان، 3–10 تصاميم، 11+ تصميمًا.
 */
function wajhat_design_count_label( $count ) {
	$count = max( 0, (int) $count );
	$number = number_format_i18n( $count );
	if ( 0 === $count ) {
		return 'لا توجد تصاميم';
	}
	if ( 1 === $count ) {
		return 'تصميم واحد';
	}
	if ( 2 === $count ) {
		return 'تصميمان';
	}
	$mod = $count % 100;
	if ( $mod >= 3 && $mod <= 10 ) {
		return $number . ' تصاميم';
	}
	return $number . ' تصميمًا';
}
