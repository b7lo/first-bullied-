<?php
/**
 * Fixed-window rate limiting shared by the plugin and the child theme.
 * Counters live in transients, so they move to Redis automatically once a persistent object cache is enabled.
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'wajhat_rate_limit_allow' ) ) {
	/**
	 * Count one hit for $bucket and $identity. Returns false once $limit hits were already counted in the current window.
	 */
	function wajhat_rate_limit_allow( $bucket, $identity, $limit, $window ) {
		$window = max( 1, (int) $window );
		$slot = (int) floor( time() / $window );
		$key = 'wajhat_rl_' . md5( $bucket . '|' . $identity . '|' . $slot );
		$count = (int) get_transient( $key );
		if ( $count >= (int) $limit ) {
			return false;
		}
		// Keep the counter slightly past the window end so a slow write cannot reset it early.
		set_transient( $key, $count + 1, $window + 5 );
		return true;
	}
}

if ( ! function_exists( 'wajhat_rate_limit_ip' ) ) {
	/**
	 * Client address used as the rate-limit identity. Only REMOTE_ADDR is trusted.
	 */
	function wajhat_rate_limit_ip() {
		$address = isset( $_SERVER['REMOTE_ADDR'] ) && is_string( $_SERVER['REMOTE_ADDR'] ) ? $_SERVER['REMOTE_ADDR'] : '';
		return substr( hash( 'sha256', $address ), 0, 32 );
	}
}
