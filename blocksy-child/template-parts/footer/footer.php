<?php defined( 'ABSPATH' ) || exit; ?>
<div class="wajhat-footer" dir="rtl">
	<?php get_template_part( 'template-parts/footer/dock' ); ?>
	<?php get_template_part( 'template-parts/footer/desktop' ); ?>
	<?php get_template_part( 'template-parts/footer/mobile' ); ?>
	<?php $policies = wajhat_policy_links(); ?>
	<div class="wajhat-container wajhat-footer__trust">
		<ul class="wajhat-pay-badges" aria-label="وسائل دفع مدعومة">
			<li>مدى</li><li>Apple Pay</li><li>Visa</li><li>Mastercard</li>
		</ul>
		<?php if ( $policies ) : ?>
			<nav aria-label="السياسات">
				<ul class="wajhat-footer__policies">
					<?php foreach ( $policies as $policy ) : ?>
						<li><a href="<?php echo esc_url( $policy['url'] ); ?>"><?php echo esc_html( $policy['label'] ); ?></a></li>
					<?php endforeach; ?>
				</ul>
			</nav>
		<?php endif; ?>
	</div>
	<div class="wajhat-container wajhat-footer__bottom">
		<p>© <?php echo esc_html( wp_date( 'Y' ) ); ?> واجهة المناسبات</p>
		<a href="#wajhat-site-top">أعلى الصفحة <span aria-hidden="true">↑</span></a>
	</div>
</div>
