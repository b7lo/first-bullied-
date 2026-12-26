<?php
/**
 * Runs when the plugin is deleted from the Plugins screen.
 *
 * Only plugin options are removed. The custom tables ({prefix}wajhat_drafts and {prefix}wajhat_card_revisions)
 * and the uploaded artwork in uploads/wajhat-art are kept on purpose, so customer drafts, invitation revisions
 * and share links survive an accidental delete. Drop those tables manually if the data is no longer needed.
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

function wajhat_cards_uninstall_site() {
	delete_option( 'wajhat_drafts_v1' );
	delete_option( 'wajhat_cards_schema' );
}

if ( is_multisite() ) {
	$wajhat_site_ids = get_sites( [ 'fields' => 'ids', 'number' => 0 ] );
	foreach ( $wajhat_site_ids as $wajhat_site_id ) {
		switch_to_blog( (int) $wajhat_site_id );
		wajhat_cards_uninstall_site();
		restore_current_blog();
	}
} else {
	wajhat_cards_uninstall_site();
}
