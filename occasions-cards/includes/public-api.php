<?php
/**
 * Public contract of the occasions-cards plugin for themes and other plugins.
 *
 * Callers should use these filters, which keep working when the plugin is inactive (they return the passed default):
 * - wajhat_cards_product_is_customizable( bool $customizable, WC_Product $product )
 * - wajhat_cards_product_paper( string $paper, WC_Product $product )
 * - wajhat_cards_demo_product( WC_Product|null $product )
 *
 * The matching functions below are the implementation. Internal classes may be renamed without changing this contract.
 */

namespace Wajhat\Cards;

defined( 'ABSPATH' ) || exit;

function plugin_ready() {
	return class_exists( 'WooCommerce' ) && class_exists( __NAMESPACE__ . '\Design' ) && class_exists( __NAMESPACE__ . '\Blueprints' );
}

function product_is_customizable( $customizable, $product = null ) {
	if ( ! plugin_ready() || ! $product instanceof \WC_Product ) {
		return (bool) $customizable;
	}
	return Design::matches( $product );
}

function product_paper( $paper, $product = null ) {
	if ( ! plugin_ready() || ! $product instanceof \WC_Product ) {
		return is_string( $paper ) ? $paper : '';
	}
	return (string) $product->get_meta( Design::PAPER_META );
}

function demo_product( $product = null ) {
	static $resolved = false;
	static $demo = null;
	if ( $resolved ) {
		return $demo;
	}
	if ( ! plugin_ready() ) {
		return $product;
	}
	$resolved = true;
	$ids = get_posts( [
		'post_type' => 'product', 'post_status' => 'publish', 'fields' => 'ids',
		'meta_key' => Design::PRODUCT_META,
		'meta_value' => Design::ID,
		'posts_per_page' => 10, 'has_password' => false,
		'no_found_rows' => true,
	] );
	if ( $ids ) {
		_prime_post_caches( $ids, true, true );
	}
	foreach ( $ids as $id ) {
		$item = wc_get_product( $id );
		if ( Design::matches( $item ) && $item->is_visible() && $item->is_purchasable() && $item->is_in_stock() ) {
			$demo = $item;
			return $item;
		}
	}
	return null;
}

add_filter( 'wajhat_cards_product_is_customizable', __NAMESPACE__ . '\product_is_customizable', 10, 2 );
add_filter( 'wajhat_cards_product_paper', __NAMESPACE__ . '\product_paper', 10, 2 );
add_filter( 'wajhat_cards_demo_product', __NAMESPACE__ . '\demo_product' );

/**
 * Generation for the design-switcher candidate list. Bumped when products change,
 * so a cached id list cannot outlive a publish, trash, or design assignment.
 */
function switch_cache_generation() {
	return (int) get_option( 'wajhat_cards_switch_generation', 1 );
}

function switch_cache_flush() {
	update_option( 'wajhat_cards_switch_generation', switch_cache_generation() + 1, false );
}

foreach ( [ 'woocommerce_update_product', 'woocommerce_new_product', 'woocommerce_trash_product', 'woocommerce_product_set_stock_status', 'save_post_product' ] as $switch_hook ) {
	add_action( $switch_hook, __NAMESPACE__ . '\switch_cache_flush' );
}
unset( $switch_hook );
add_action( 'deleted_post', static function ( $post_id, $post ) {
	if ( $post instanceof \WP_Post && 'product' === $post->post_type ) {
		switch_cache_flush();
	}
}, 10, 2 );
