<?php
/**
 * The only place the child theme talks to the occasions-cards plugin.
 * It uses the plugin's public filter contract and falls back safely when the plugin is inactive.
 */

defined( 'ABSPATH' ) || exit;

function wajhat_product_is_customizable( $product ) {
	if ( ! $product instanceof WC_Product ) {
		return false;
	}
	static $cache = [];
	$id = $product->get_id();
	if ( ! array_key_exists( $id, $cache ) ) {
		$cache[ $id ] = (bool) apply_filters( 'wajhat_cards_product_is_customizable', false, $product );
	}
	return $cache[ $id ];
}

function wajhat_product_paper( $product ) {
	if ( ! $product instanceof WC_Product ) {
		return '';
	}
	static $cache = [];
	$id = $product->get_id();
	if ( ! array_key_exists( $id, $cache ) ) {
		$paper = apply_filters( 'wajhat_cards_product_paper', '', $product );
		$cache[ $id ] = is_string( $paper ) ? $paper : '';
	}
	return $cache[ $id ];
}

function wajhat_cards_demo_product() {
	static $resolved = false;
	static $product = null;
	if ( ! $resolved ) {
		$resolved = true;
		$found = apply_filters( 'wajhat_cards_demo_product', null );
		$product = $found instanceof WC_Product ? $found : null;
	}
	return $product;
}
