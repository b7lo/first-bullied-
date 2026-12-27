(window.WajhatCards = window.WajhatCards || {}).layers = window.wajhatLayers = (studio, record, openTool, direct) => {
	const find = selector => studio.querySelector(selector);
	const art = find('.wajhat-studio__art');
	const stack = find('[data-stack]');
	const photo = find('[data-photo]');
	const file = find('[data-file]');
	const upload = find('[data-upload]');
	const status = find('[data-layer-status]');
	const list = find('[data-list]');
	const props = [...studio.querySelectorAll('[data-prop]')];
	const order = [...studio.querySelectorAll('[data-step]')];
	const remove = find('[data-remove]');
	const caption = find('[data-caption]');
	const ink = find('[data-layer-ink]');
	const colours = { wine:'#792544', green:'#344d36', black:'#191719', gold:'#ae8246', white:'#ffffff' };
	const labels = { caption:'نص حر', photo: 'الصورة', bloom: 'زهرة', heart: 'قلب', spark: 'نجمة', leaf: 'غصن' };
	const tiles = find('.wj-add');
	for (const [kind, [label, path]] of Object.entries((window.WajhatCards && window.WajhatCards.ornaments) || window.wajhatOrnaments || {})) {
		labels[kind] = label;
		const tile = document.createElement('button');
		tile.type = 'button';
		tile.dataset.add = kind;
		tile.innerHTML = '<svg aria-hidden="true" width="40" height="40" viewBox="-50 -50 100 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path/></svg>';
		tile.querySelector('path').setAttribute('d', path);
		tile.append(label);
		tiles.append(tile);
	}
	let items = ['text'], selected = 0, handles = [], request = 0;
	const clamp = (value, min, max) => Math.max(min, Math.min(max, Math.round(value)));
	const hasPhoto = () => items.some(item => item.kind === 'photo');

	function refresh() {
		direct.refresh();
		const active = items[selected];
		find('[data-caption-tools]').hidden = active.kind !== 'caption';
		if (active.kind === 'caption' && caption.value !== active.label) caption.value = active.label;
		if (active !== 'text') ink.value = colours[active.ink] || active.ink;
		find('[data-empty]').hidden = items.length > 1;
		find('[data-clone]').disabled = active.kind === 'photo' || items.length >= 9;
		find('[data-layer-tools]').hidden = items.length === 1;
		find('[data-transform]').hidden = remove.disabled = active === 'text';
		upload.textContent = hasPhoto() ? 'تبديل الصورة' : '＋ صورة';
		list.value = String(selected);
		for (const button of order) button.disabled = !items[selected + Number(button.dataset.step)];
		if (active !== 'text') {
			const radius = Math.ceil(active.size / 2);
			active.x = clamp(active.x, radius, 1200 - radius);
			active.y = clamp(active.y, radius, 1680 - radius);
			for (const control of props) {
				const key = control.dataset.prop;
				if (key === 'x' || key === 'y') {
					control.min = radius;
					control.max = (key === 'x' ? 1200 : 1680) - radius;
				}
				control.value = key === 'ink' && !colours[active.ink] ? 'custom' : active[key];
				if (control.type === 'range') control.closest('label').querySelector('output').value = active[key];
			}
		}
		handles.forEach((button, index) => {
			if (!button) return;
			const item = items[index];
			button.style.left = item.x / 12 + '%';
			button.style.top = item.y / 16.8 + '%';
			button.style.width = item.size / 12 + '%';
			button.style.transform = 'translate(-50%,-50%) rotate(' + (item.angle || 0) + 'deg)';
			button.style.height = (item.kind === 'caption' ? Math.max(100,item.size * .4) : item.size) / 16.8 + '%';
			button.style.zIndex = index === selected ? 12 : index + 1;
			button.setAttribute('aria-pressed', String(index === selected));
		});
		for (const node of art.querySelectorAll('[data-focus-field]')) node.style.zIndex = items.indexOf('text') + 1;
	}

	function save() {
		refresh();
		stack.value = items.length === 1 ? '' : JSON.stringify(items);
		if (!hasPhoto()) photo.value = '';
		stack.dispatchEvent(new Event('input', { bubbles: true }));
	}

