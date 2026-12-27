<?php
/**
 * Plugin Name: واجهة المناسبات — البطاقات
 * Description: تخصيص بطاقات الدعوة واستلامها بعد الدفع.
 * Version: 0.22.1
 * Requires PHP: 7.4
 * Requires Plugins: woocommerce
 * Text Domain: occasions-cards
 */

defined( 'ABSPATH' ) || exit;

define( 'WAJHAT_CARDS_FILE', __FILE__ );
define( 'WAJHAT_CARDS_VERSION', '0.22.1' );

define( 'WAJHAT_CARDS_PDF_VERSION', '4.2.1' );

if ( ( isset( $_GET['wajhat_invite'] ) || isset( $_GET['wj_draft'] ) || isset( $_GET['wj-drafts'] ) ) && ! defined( 'DONOTCACHEPAGE' ) ) {
	define( 'DONOTCACHEPAGE', true );
}

require_once __DIR__ . '/includes/rate-limit.php';
require_once __DIR__ . '/includes/public-api.php';
require_once __DIR__ . '/includes/class-card-revisions.php';
require_once __DIR__ . '/includes/class-plugin.php';
require_once __DIR__ . '/includes/class-drafts.php';

/**
 * Create or upgrade both plugin tables. Runs on activation and from the admin upgrade check.
 */
function wajhat_cards_install_schema() {
	\Wajhat\Cards\Card_Revisions::install();
	\Wajhat\Cards\Drafts::install();
}
register_activation_hook( __FILE__, 'wajhat_cards_install_schema' );

/**
 * Upgrade tables after files are replaced without deactivation.
 * Runs on admin_init only, so frontend requests never execute dbDelta or read schema work beyond normal hooks.
 */
function wajhat_cards_maybe_upgrade_schema() {
	if ( \Wajhat\Cards\Card_Revisions::ready() && \Wajhat\Cards\Drafts::ready() ) {
		return;
	}
	wajhat_cards_install_schema();
}
add_action( 'admin_init', 'wajhat_cards_maybe_upgrade_schema' );
add_action( 'plugins_loaded', [ \Wajhat\Cards\Plugin::class, 'register' ] );
