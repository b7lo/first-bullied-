	function handle(item, index) {
		if (item === 'text') return null;
		const node = document.createElement('button');
		node.type = 'button';
		node.className = 'wj-handle';
		node.setAttribute('aria-label', labels[item.kind] + ' ' + (index + 1));
		art.append(node);
		let drag;
		node.onclick = event => {
			if (direct.dragged(node,event)) return;
			openTool('layers');
			selected = index;
			refresh();
			if (item.kind === 'caption') direct.edit(node,caption);
		};
		node.onpointerdown = event => {
			direct.start();
			if (!event.isPrimary || event.button !== 0) return;
			record();
			openTool('layers');
			selected = index;
			refresh();
			drag = { id:event.pointerId, x:item.x, y:item.y, left:event.clientX, top:event.clientY };
			node.setPointerCapture(event.pointerId);
		};
		node.onpointermove = event => {
			if (drag?.id !== event.pointerId || !node.hasPointerCapture(event.pointerId)) return;
			if (!drag.moved && Math.hypot(event.clientX-drag.left,event.clientY-drag.top)<3) return;
			drag.moved = true;
			direct.move(node);
			item.x = drag.x + (event.clientX - drag.left) * 1200 / art.clientWidth;
			item.y = drag.y + (event.clientY - drag.top) * 1680 / art.clientHeight;
			[item.x,item.y] = direct.snap(node,item.x,item.y,event.altKey);
			save();
		};
		node.onlostpointercapture = () => { direct.clear(); drag = null; record(); };
		node.onkeydown = event => {
			const delta = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[event.key];
			if (!delta) return;
			event.preventDefault();
			openTool('layers');
			selected = index;
			item.x += delta[0] * (event.shiftKey ? 20 : 5);
			item.y += delta[1] * (event.shiftKey ? 20 : 5);
			save();
		};
		return node;
	}

	function rebuild() {
		for (const node of handles) node?.remove();
		handles = items.map(handle);
		list.size = Math.min(4, items.length);
		list.replaceChildren(...items.map((item, i) => new Option((i + 1) + ' · ' + (item === 'text' ? 'نصوص البطاقة' : item.label || labels[item.kind]), i)).reverse());
		refresh();
	}
	function commit() {
		rebuild();
		save();
		record();
	}
	function add(kind, data) {
		const existing = kind === 'photo' ? items.findIndex(item => item.kind === kind) : -1;
		if (existing < 0 && items.length >= 9) {
			status.textContent = 'وصلت إلى ٨ عناصر. احذف عنصرًا لإضافة آخر.';
			return;
		}
		record();
		openTool('layers');
		status.textContent = 'اسحب العنصر على البطاقة أو عدّل موضعه من الأدوات.';
		if (data) photo.value = data;
		if (existing >= 0) selected = existing;
		else {
			selected = items.length;
			if (kind === 'caption') {
				items.push({kind, x:600, y:Math.min(1370, 771 + 125 * (selected - 1)), size:360, angle:0, ink:'wine', label:'نص جديد', font:'naskh'});
			} else items.push({ kind, x: selected % 2 ? 944 : 256, y: 220 + Math.floor((selected - 1) / 2) * 400,
				size: kind === 'photo' ? 320 : 148, angle: 0, ink: 'gold' });
		}
		commit();
		if (kind === 'caption') {
			caption.focus();
			caption.select();
		}
	}

	caption.oninput = () => {
		if (items[selected].kind !== 'caption') return;
		items[selected].label = caption.value;
		const option = [...list.options].find(o => o.value === String(selected));
		if (option) option.textContent = (selected + 1) + ' · ' + caption.value;
		save();
	};
	caption.onchange = record;
	caption.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); caption.blur(); } };
	ink.oninput = () => {
		if (items[selected] === 'text') return;
		items[selected].ink = ink.value;
		save();
	};
	ink.onchange = record;
	for (const button of studio.querySelectorAll('[data-add]')) button.onclick = () => add(button.dataset.add);
	list.onchange = () => { selected = Number(list.value); refresh(); };
	for (const control of props) {
		control.oninput = () => {
			if (items[selected] === 'text') return;
			items[selected][control.dataset.prop] = control.type === 'range' ? Number(control.value) : control.value;
			save();
		};
		control.onchange = record;
	}
	for (const button of order) button.onclick = () => {
		const next = selected + Number(button.dataset.step);
		if (!items[next]) return;
		record();
		[items[next], items[selected]] = [items[selected], items[next]];
		selected = next;
		commit();
	};
	for (const tool of ['center', 'clone', 'reset-shape']) {
		find('[data-' + tool + ']').onclick = () => {
			const active = items[selected];
			if (active === 'text') return;
			record();
			if (tool === 'center') active.x = 600;
			if (tool === 'reset-shape') {
				active.size = active.kind === 'caption' ? 360 : active.kind === 'photo' ? 320 : 148;
				active.angle = 0;
			}
			if (tool === 'clone') {
				if (active.kind === 'photo' || items.length >= 9) return;
				items.splice(++selected, 0, { ...active, x:active.x + (active.x > 600 ? -80 : 80), y:active.y + (active.y > 840 ? -80 : 80) });
			}
			commit();
		};
	}
	remove.onclick = () => {
		if (items[selected] === 'text') return;
		record();
		items.splice(selected, 1);
		selected = items.indexOf('text');
		status.textContent = '';
		commit();
	};
