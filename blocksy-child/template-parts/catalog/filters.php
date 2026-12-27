<?php defined( 'ABSPATH' ) || exit; ?>
<div class="wajhat-catalog__filters" data-catalog-filters>
	<aside class="wajhat-filter-panel" aria-label="تصفية النتائج" data-filter-panel>
		<div class="wajhat-filter-panel__heading">
			<h2>تصفية النتائج</h2>
			<button type="button" data-filter-close hidden>إغلاق</button>
		</div>
		<?php foreach ( wajhat_catalog_facets() as $taxonomy => $facet ) : ?>
			<?php
			$is_occasion = 'product_cat' === $taxonomy;
			$query = [ 'taxonomy' => $taxonomy, 'hide_empty' => true, 'number' => 60 ];
			if ( $is_occasion && $args['category'] ) {
				$query['child_of'] = $args['category']->term_id;
			}
			$terms = taxonomy_exists( $taxonomy ) ? get_terms( $query ) : [];
			if ( ! $terms || is_wp_error( $terms ) ) {
				continue;
			}
			$selected = wajhat_catalog_selected( $facet['key'] );
			?>
			<fieldset class="wajhat-filter-fieldset wajhat-filter-fieldset--<?php echo esc_attr( $facet['key'] ); ?>">
				<legend><?php echo esc_html( $is_occasion && $args['category'] ? 'نوع البطاقة' : $facet['label'] ); ?></legend>
				<?php
				$groups = [];
				if ( $is_occasion ) {
					$by_id = [];
					foreach ( $terms as $term ) {
						$by_id[ $term->term_id ] = $term;
					}
					foreach ( $terms as $term ) {
						$parent = (int) $term->parent;
						if ( $parent && isset( $by_id[ $parent ] ) ) {
							$groups[ $parent ]['children'][] = $term;
						} else {
							$groups[ $term->term_id ]['term'] = $term;
							if ( ! isset( $groups[ $term->term_id ]['children'] ) ) {
								$groups[ $term->term_id ]['children'] = [];
							}
						}
					}
					foreach ( $groups as $id => $group ) {
						if ( empty( $group['term'] ) && ! empty( $group['children'] ) ) {
							$parent_term = get_term( $id, 'product_cat' );
							if ( $parent_term && ! is_wp_error( $parent_term ) ) {
								$groups[ $id ]['heading'] = wajhat_occasion_label( $parent_term );
							}
						}
					}
				} else {
					foreach ( $terms as $term ) {
						$groups[] = [ 'term' => $term, 'children' => [] ];
					}
				}
				$render_term = static function ( $term, $facet, $selected ) {
					?>
					<label>
						<input type="checkbox" name="wajhat_<?php echo esc_attr( $facet['key'] ); ?>[]" value="<?php echo esc_attr( $term->slug ); ?>" <?php checked( in_array( $term->slug, $selected, true ) ); ?>>
						<span><?php echo esc_html( wajhat_occasion_label( $term ) ); ?></span>
					</label>
					<?php
				};
				?>
				<?php foreach ( $groups as $group ) : ?>
					<?php if ( ! empty( $group['children'] ) ) : ?>
						<div class="wajhat-filter-group">
							<?php if ( ! empty( $group['term'] ) ) : ?>
								<?php $render_term( $group['term'], $facet, $selected ); ?>
							<?php elseif ( ! empty( $group['heading'] ) ) : ?>
								<p class="wajhat-filter-group__title"><?php echo esc_html( $group['heading'] ); ?></p>
							<?php endif; ?>
							<div class="wajhat-filter-group__children">
								<?php foreach ( $group['children'] as $child ) { $render_term( $child, $facet, $selected ); } ?>
							</div>
						</div>
					<?php elseif ( ! empty( $group['term'] ) ) : ?>
						<?php $render_term( $group['term'], $facet, $selected ); ?>
					<?php endif; ?>
				<?php endforeach; ?>
			</fieldset>
		<?php endforeach; ?>
		<fieldset class="wajhat-filter-fieldset">
			<legend>نطاق السعر</legend>
			<div class="wajhat-filter-prices">
				<label><span>من</span><input type="number" min="0" max="9999999" step="0.01" inputmode="decimal" name="wajhat_min_price" value="<?php echo esc_attr( wajhat_catalog_input( 'wajhat_min_price' ) ); ?>"></label>
				<label><span>إلى</span><input type="number" min="0" max="9999999" step="0.01" inputmode="decimal" name="wajhat_max_price" value="<?php echo esc_attr( wajhat_catalog_input( 'wajhat_max_price' ) ); ?>"></label>
			</div>
		</fieldset>
		<div class="wajhat-filter-panel__actions">
			<button class="wajhat-button" type="submit">عرض النتائج</button>
			<a href="<?php echo esc_url( $args['scope'] ); ?>">إعادة التعيين</a>
		</div>
	</aside>
	<dialog class="wajhat-filter-dialog" data-filter-dialog aria-label="تصفية النتائج"></dialog>
</div>
