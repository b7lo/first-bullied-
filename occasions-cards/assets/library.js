(() => {
	for (const studio of document.querySelectorAll('[data-wajhat-studio].is-ready')) {
		const gallery = studio.querySelector('[data-studio-panel="library"]');
		if (!gallery) continue;
		const base = gallery.querySelector('input[checked]');
		const items = [...gallery.querySelectorAll('[data-paper-group]')];
		const filters = [...gallery.querySelectorAll('[data-occasion]')];
		const original = JSON.parse(studio.dataset.blueprint);
		const defaults = {title:'دعوة زفاف', names:'لينا وراشد', message:'بحضوركم تكتمل فرحتنا'};
		const sample = item => item ? {...defaults, ...JSON.parse(item.dataset.sample)} : original;
		const field = key => studio.querySelector('[data-card-field="' + key + '"]');
		let current = null;

		async function paint(item) {
				item.dataset.state = 'loading';
				const input = item.querySelector('input');
				const canvas = item.querySelector('canvas');
				try {
					const art = await ((window.WajhatCards && window.WajhatCards.render) || window.wajhatRenderCard)({
						...sample(item), paper:input.value, fit:'balanced', date:'2027-03-12', venue:'الرياض'
					}, {preview:true});
					canvas.getContext('2d').drawImage(art, 0, 0, canvas.width, canvas.height);
					item.dataset.state = 'ready';
					canvas.dataset.ready = 'true';
					input.disabled = false;
					canvas.hidden = false;
				} catch {
					delete item.dataset.state;
					item.title = 'تعذّرت المعاينة، أعد فتح التصاميم للمحاولة';
				}
		}
		async function thumbnails() {
			const queue = items.filter(item => !item.hidden && !item.dataset.state);
			const worker = async () => {
				while (queue.length && !gallery.hidden) await paint(queue.shift());
			};
			await Promise.all([worker(), worker(), worker()]);
		}
		function sync() {
			current = gallery.querySelector('input:checked')?.closest('label');
			gallery.querySelector('[data-current-paper]').textContent = current?.dataset.paperName || 'التصميم الأصلي';
			gallery.querySelector('[data-paper-reset]').disabled = base.checked;
			const suggestion = sample(current);
			const occasion = current?.dataset.paperGroup || studio.querySelector('[name="wajhat_template"]').value;
			for (const option of studio.querySelectorAll('[data-phrase]')) {
				option.hidden = option.disabled = !occasion.startsWith('studio-') && occasion !== option.dataset.phrase;
			}
			for (const key of Object.keys(defaults)) field(key).placeholder = suggestion[key] || defaults[key];
		}
		// Update untouched examples before the editor records this single change.
		gallery.addEventListener('change', () => studio.dispatchEvent(new Event('wajhat:paper-change')));
		gallery.addEventListener('input', event => {
			const next = event.target.closest('label');
			for (const key of ['title','message']) {
				const control = field(key);
				const previous = current && !current.contains(base) ? sample(current)[key] : control.defaultValue;
				if (control.value === previous) control.value = next && !next.contains(base) ? sample(next)[key] : control.defaultValue;
			}
			sync();
		});
		gallery.querySelector('[data-paper-reset]').onclick = () => base.click();
		for (const filter of filters) filter.onclick = () => {
			for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
			for (const item of items) item.hidden = filter.dataset.occasion !== 'all' && filter.dataset.occasion !== item.dataset.paperGroup;
			thumbnails();
		};
		for (const button of studio.querySelectorAll('[data-studio-undo],[data-studio-redo],[data-studio-reset]')) button.addEventListener('click', sync);
		new MutationObserver(thumbnails).observe(gallery, {attributes:true,attributeFilter:['hidden']});
		sync();
	}
})();
