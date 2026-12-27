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
	return (bool) apply_filters( 'wajhat_cards_product_is_customizable', false, $product );
}

function wajhat_product_paper( $product ) {
	if ( ! $product instanceof WC_Product ) {
		return '';
	}
	$paper = apply_filters( 'wajhat_cards_product_paper', '', $product );
	return is_string( $paper ) ? $paper : '';
}

function wajhat_cards_demo_product() {
	$product = apply_filters( 'wajhat_cards_demo_product', null );
	return $product instanceof WC_Product ? $product : null;
}
