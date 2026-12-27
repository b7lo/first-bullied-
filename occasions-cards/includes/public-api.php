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
	if ( ! plugin_ready() ) {
		return $product;
	}
	$ids = get_posts( [
		'post_type' => 'product', 'post_status' => 'publish', 'fields' => 'ids',
		'meta_key' => Design::PRODUCT_META,
		'meta_value' => Design::ID,
		'posts_per_page' => 10, 'has_password' => false,
	] );
	foreach ( $ids as $id ) {
		$item = wc_get_product( $id );
		if ( Design::matches( $item ) && $item->is_visible() && $item->is_purchasable() && $item->is_in_stock() ) {
			return $item;
		}
	}
	return null;
}

add_filter( 'wajhat_cards_product_is_customizable', __NAMESPACE__ . '\product_is_customizable', 10, 2 );
add_filter( 'wajhat_cards_product_paper', __NAMESPACE__ . '\product_paper', 10, 2 );
add_filter( 'wajhat_cards_demo_product', __NAMESPACE__ . '\demo_product' );
