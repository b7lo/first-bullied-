(() => {
	for (const studio of document.querySelectorAll('[data-wajhat-studio]')) {
		const form = studio.closest('form');
		if (!form) continue;

		const fieldPrefix = 'wajhat_card[';
		const controls = [...studio.querySelectorAll('[name^="wajhat_card["]')];
		const fieldKey = (control) => control.name.slice(fieldPrefix.length, -1);
		const gather = () => Object.fromEntries(
			controls.filter((control) => control.type !== 'radio' || control.checked)
				.map((control) => [fieldKey(control), control.value])
		);
		const defaults = gather();
		const blueprint = JSON.parse(studio.dataset.blueprint || '{}');
		const draft = ((window.WajhatCards && window.WajhatCards.studioDraft) || window.wajhatStudioDraft);
		const owner = studio.querySelector('.wj-cloud').dataset.user;
		const key = studio.dataset.draft + (owner === '0' ? '' : '-account-' + owner);
		const stage = studio.querySelector('[data-studio-canvas]');
		const thumbnail = studio.querySelector('[data-studio-thumbnail]');
		const renderError = studio.querySelector('[data-studio-render-error]');
		const draftStatus = studio.querySelector('[data-studio-draft-status]');
		const undo = studio.querySelector('[data-studio-undo]');
		const redo = studio.querySelector('[data-studio-redo]');
		const tabs = [...studio.querySelectorAll('[data-studio-tab]')];
		const panels = [...studio.querySelectorAll('[data-studio-panel]')];
		const dialog = studio.querySelector('[data-studio-review]');
		const review = dialog.querySelector('[data-review-canvas]');
		const reviewStatus = dialog.querySelector('[data-review-status]');
		const confirm = dialog.querySelector('[data-studio-confirm]');
		const close = dialog.querySelector('[data-studio-close]');
		const warning = studio.querySelector('[data-copy-warning]');
		const zoom = dialog.querySelector('[data-review-zoom]');
		const fields = { title:'العنوان', names:'الأسماء', message:'نص الدعوة', date:'التاريخ والوقت', venue:'المكان' };
		function copyHint(art) {
			const reduced = Object.keys(fields).filter(k => art.regions[k]?.reduced).map(k => fields[k]);
			return reduced.length ? 'صغّرنا الخط ليتّسع النص في ' + reduced.join(' و') + '. اختصر النص لقراءة أوضح.' : '';
		}
		function magnify(on) {
			dialog.classList.toggle('is-magnified', on);
			zoom.setAttribute('aria-pressed', String(on));
			zoom.textContent = on ? 'تصغير' : 'تكبير';
			const box = review.parentElement;
			box.scrollTop = 0;
			box.scrollLeft = -(box.scrollWidth - box.clientWidth) / 2;
		}
		zoom.onclick = () => magnify(!dialog.classList.contains('is-magnified'));
		const enlarge = studio.querySelectorAll('[data-studio-enlarge]');
		const submit = form.querySelector('.single_add_to_cart_button');
		let history = [];
		let position = 0;
		let revision = 0;
		let frame = 0;
		let recordDelay;
		let reviewRequest = 0;
		let approved = false;

