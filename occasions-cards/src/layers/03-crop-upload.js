	function chooseCrop(image) {
		const box = document.createElement('dialog');
		box.className = 'wj-crop';
		box.dir = 'rtl';
		box.setAttribute('aria-label','ضبط الصورة');
		box.innerHTML = '<strong>اضبط صورتك</strong><canvas width="480" height="480" aria-label="معاينة القص"></canvas><small>اسحب الصورة داخل الدائرة أو استخدم الأسهم</small><label>التكبير<input type="range" min="100" max="350" value="100" dir="ltr"></label><div><button type="button" data-ok>إضافة الصورة</button><button type="button" data-back>إلغاء</button></div>';
		studio.append(box);
		const canvas = box.querySelector('canvas');
		const ctx = canvas.getContext('2d');
		const zoom = box.querySelector('input');
		canvas.tabIndex = 0;
		let x = image.width / 2, y = image.height / 2, side, drag;
		function paint() {
			side = Math.min(image.width, image.height) * 100 / zoom.value;
			x = Math.max(side / 2, Math.min(image.width - side / 2, x));
			y = Math.max(side / 2, Math.min(image.height - side / 2, y));
			ctx.fillStyle = 'white';
			ctx.fillRect(0,0,480,480);
			ctx.drawImage(image,x-side/2,y-side/2,side,side,0,0,480,480);
		}
		canvas.onpointerdown = e => {
			canvas.setPointerCapture(e.pointerId);
			drag = {x,y,left:e.clientX,top:e.clientY};
		};
		canvas.onpointermove = e => {
			if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
			x = drag.x - (e.clientX - drag.left)*side/canvas.clientWidth;
			y = drag.y - (e.clientY - drag.top)*side/canvas.clientHeight;
			paint();
		};
		canvas.onlostpointercapture = () => { drag = null; };
		canvas.onkeydown = e => {
			const move = {ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
			if (!move) return;
			e.preventDefault();
			x += move[0]*side/30;
			y += move[1]*side/30;
			paint();
		};
		zoom.oninput = paint;
		box.querySelector('[data-ok]').onclick = () => box.close('save');
		box.querySelector('[data-back]').onclick = () => box.close();
		paint();
		box.showModal();
		return new Promise(resolve => {
			box.onclose = () => {
				box.remove();
				resolve(box.returnValue === 'save' ? {x:x-side/2,y:y-side/2,side} : null);
			};
		});
	}
	upload.onclick = () => file.click();
	file.onchange = async () => {
		const source = file.files[0];
		file.value = '';
		if (!source) return;
		const token = ++request;
		upload.disabled = true;
		status.textContent = 'جارٍ تجهيز الصورة…';
		let bitmap;
		try {
			if (!['image/jpeg','image/png','image/webp'].includes(source.type) || source.size > 8388608) throw Error();
			bitmap = await createImageBitmap(source);
			if (token !== request) return;
			const crop = await chooseCrop(bitmap);
			if (!crop || token !== request) { status.textContent = ''; return; }
			const {x,y,side} = crop;
			const tile = document.createElement('canvas');
			tile.width = tile.height = 600;
			const ctx = tile.getContext('2d');
			ctx.fillStyle = '#fff';
			ctx.fillRect(0,0,600,600);
			ctx.beginPath();
			ctx.arc(300,300,300,0,Math.PI * 2);
			ctx.clip();
			ctx.drawImage(bitmap, x, y, side, side, 0,0,600,600);
			for (const quality of [.9,.78,.6,.42,.26]) {
				const data = tile.toDataURL('image/jpeg', quality).split(',')[1];
				if (data && data.length <= 131072) return add('photo', data);
			}
			throw Error();
		} catch {
			if (token === request) status.textContent = 'تعذّر تجهيز الصورة. اختر JPG أو PNG أو WebP حتى ٨ ميغابايت.';
		} finally {
			bitmap?.close();
			if (token === request) upload.disabled = false;
		}
	};
	return {
		busy: () => upload.disabled,
		sync() {
			request++;
			upload.disabled = false;
			status.textContent = '';
			try {
				items = JSON.parse(stack.value || '["text"]');
				if (!Array.isArray(items) || items.length > 9 || !items.includes('text') ||
					items.some(item => item !== 'text' && !Object.hasOwn(labels,item.kind)) || hasPhoto() !== Boolean(photo.value)) throw Error();
			} catch {
				items = ['text'];
				stack.value = photo.value = '';
				status.textContent = 'تعذّرت استعادة العناصر. راجع التصميم.';
			}
			selected = items.length - 1;
			rebuild();
		}
	};
};
