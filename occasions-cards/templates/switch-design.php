<?php
use Wajhat\Cards\Design;

defined( 'ABSPATH' ) || exit;
$switch_key = 'wajhat_cards_switch_' . \Wajhat\Cards\switch_cache_generation();
$candidates = get_transient( $switch_key );
if ( ! is_array( $candidates ) ) {
	// One extra id so excluding the current product still leaves up to 24 alternatives.
	$candidates = get_posts( [
		'post_type'      => 'product',
		'post_status'    => 'publish',
		'has_password'   => false,
		'posts_per_page' => 25,
		'meta_key'       => Design::PRODUCT_META,
		'fields'         => 'ids',
		'no_found_rows'  => true,
	] );
	set_transient( $switch_key, $candidates, 10 * MINUTE_IN_SECONDS );
}
$current_id = $product->get_id();
$alternatives = array_slice( array_values( array_filter( $candidates, static function ( $id ) use ( $current_id ) {
	return (int) $id !== (int) $current_id;
} ) ), 0, 24 );
if ( $alternatives ) {
	_prime_post_caches( $alternatives, true, true );
}
$links = [];
foreach ( $alternatives as $id ) {
	$other = wc_get_product( $id );
	if ( Design::matches( $other ) && $other->is_visible() && $other->is_purchasable() && $other->is_in_stock() ) {
		$links[] = $other;
	}
}
if ( ! $links ) return;
?>
<details class="wj-alternatives" data-studio-enhanced hidden>
	<summary>نقل التفاصيل إلى تصميم آخر</summary>
	<p>تنتقل النصوص والتاريخ والوقت والمكان. تبقى الصور والزخارف والتنسيق في مسودة كل تصميم.</p>
	<?php foreach ( $links as $other ) : ?>
		<a href="<?php echo esc_url( $other->get_permalink() ); ?>" data-switch-to="<?php echo esc_attr( $other->get_id() . '-' . $other->get_meta( Design::PRODUCT_META ) ); ?>">
			<?php
			$thumb_id = $other->get_image_id();
			$thumb = $thumb_id ? wp_get_attachment_image( $thumb_id, 'woocommerce_gallery_thumbnail', false, [ 'alt' => '', 'loading' => 'lazy', 'decoding' => 'async', 'class' => 'wj-alternatives__thumb' ] ) : '';
			if ( ! $thumb ) {
				$paper = (string) $other->get_meta( Design::PAPER_META );
				$cover = 'assets/covers/' . $paper . '.webp';
				if ( isset( Design::stationery()[ $paper ] ) && is_readable( dirname( __DIR__ ) . '/' . $cover ) ) {
					$thumb = '<img class="wj-alternatives__thumb" src="' . esc_url( Design::asset_url( $cover ) ) . '" alt="" width="300" height="420" loading="lazy" decoding="async">';
				}
			}
			echo $thumb; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Image markup from WordPress or escaped URL.
			?>
			<span class="wj-alternatives__name"><?php echo esc_html( $other->get_name() ); ?></span>
			<span><?php echo wp_kses_post( $other->get_price_html() ); ?></span>
		</a>
	<?php endforeach; ?>
	<div role="status" data-switch-error></div>
</details>
