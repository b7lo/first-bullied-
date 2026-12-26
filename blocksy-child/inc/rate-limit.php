<?php
/**
 * Load the shared rate limiter from the occasions-cards plugin when it is active,
 * otherwise fall back to the identical copy bundled below so the theme keeps working alone.
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'wajhat_rate_limit_allow' ) && defined( 'WAJHAT_CARDS_FILE' ) ) {
	$wajhat_rate_limit_file = dirname( WAJHAT_CARDS_FILE ) . '/includes/rate-limit.php';
	if ( is_readable( $wajhat_rate_limit_file ) ) {
		require_once $wajhat_rate_limit_file;
	}
	unset( $wajhat_rate_limit_file );
}

if ( ! function_exists( 'wajhat_rate_limit_allow' ) ) {
	function wajhat_rate_limit_allow( $bucket, $identity, $limit, $window ) {
		$window = max( 1, (int) $window );
		$slot = (int) floor( time() / $window );
		$key = 'wajhat_rl_' . md5( $bucket . '|' . $identity . '|' . $slot );
		$count = (int) get_transient( $key );
		if ( $count >= (int) $limit ) {
			return false;
		}
		set_transient( $key, $count + 1, $window + 5 );
		return true;
	}
}

if ( ! function_exists( 'wajhat_rate_limit_ip' ) ) {
	function wajhat_rate_limit_ip() {
		$address = isset( $_SERVER['REMOTE_ADDR'] ) && is_string( $_SERVER['REMOTE_ADDR'] ) ? $_SERVER['REMOTE_ADDR'] : '';
		return substr( hash( 'sha256', $address ), 0, 32 );
	}
}

/**
 * Generation counter mixed into public store cache keys. Bumping it invalidates every cached response at once.
 */
function wajhat_store_cache_generation() {
	return (int) get_option( 'wajhat_store_cache_generation', 1 );
}

function wajhat_store_cache_flush() {
	update_option( 'wajhat_store_cache_generation', wajhat_store_cache_generation() + 1, false );
}

foreach ( [ 'woocommerce_update_product', 'woocommerce_new_product', 'woocommerce_trash_product', 'woocommerce_product_set_stock_status' ] as $wajhat_cache_hook ) {
	add_action( $wajhat_cache_hook, 'wajhat_store_cache_flush' );
}
unset( $wajhat_cache_hook );
add_action( 'save_post_product', 'wajhat_store_cache_flush' );
add_action( 'deleted_post', static function ( $post_id, $post ) {
	if ( $post instanceof WP_Post && 'product' === $post->post_type ) {
		wajhat_store_cache_flush();
	}
}, 10, 2 );
add_action( 'edited_term', 'wajhat_store_cache_flush' );
