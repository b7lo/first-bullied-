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
			<?php echo esc_html( $other->get_name() ); ?>
			<span><?php echo wp_kses_post( $other->get_price_html() ); ?></span>
		</a>
	<?php endforeach; ?>
	<div role="status" data-switch-error></div>
</details>
