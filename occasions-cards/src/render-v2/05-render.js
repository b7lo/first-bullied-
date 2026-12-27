	cards.render = cards.renderV2 = window.wajhatRenderCard = window.wajhatRenderWeddingNoorV2 = async (fields, { preview = false, fullSize = false, miniature = false } = {}) => {
		const palette = palettes[fields.palette] || palettes.ivory;
		const tint = fields.tint === '1' && ({
			ivory:'#fff3df', rose:'#f7cdd6', olive:'#ccdabc', pearl:'#f9fbff', sand:'#eac99e'
		})[fields.palette];
		const family = fonts[fields.font] || fonts.naskh;
		const scale = sizes[fields.text_size] || sizes.normal;
		const layout = JSON.parse(fields.layout || '{}');
		const families = new Set([family]);
		for (const style of Object.values(layout)) families.add(fonts[style.font] || family);
		await Promise.all([...families].map(loadFont));

		const canvas = document.createElement('canvas');
		canvas.width = preview && miniature ? 120 : preview && !fullSize ? width / 2 : width;
		canvas.height = preview && miniature ? 168 : preview && !fullSize ? height / 2 : height;
		const ctx = canvas.getContext('2d');
		ctx.scale(canvas.width / width, canvas.height / height);
		ctx.fillStyle = tint || palette.paper;
		ctx.fillRect(0, 0, width, height);
		ctx.strokeStyle = palette.line;
		const design = fields._template || {};
		const bounds = papers.get(fields.paper);
		if (bounds) {
			ctx.drawImage(await stationery(fields.paper), 0, 0, width, height);
		} else if (design.background) {
			const image = await background(design.background);
			const ratio = Math.max(width / image.naturalWidth, height / image.naturalHeight);
			const w = image.naturalWidth * ratio, h = image.naturalHeight * ratio;
			ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
		}
		// Tint the printed paper, never the text, uploaded photos or decorations.
		if (tint && (bounds || design.background)) {
			ctx.save();
			ctx.globalCompositeOperation = 'multiply';
			ctx.fillStyle = tint;
			ctx.fillRect(0, 0, width, height);
			ctx.restore();
		}
		if (fields.frame === 'arch' || fields.frame === 'sprig' || fields.frame === 'minimal') {
			drawFrame(ctx, fields.frame);
		} else if (!bounds) motif(ctx, design.motif);
		ctx.fillStyle = palette.ink;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.direction = 'rtl';
		canvas.regions = {};
		function line(key, text, y, size, maxWidth, lines, maxHeight, top, bottom) {
			let inset = 100;
			if (bounds) {
				const [heading, place, headingWidth, placeWidth] = bounds;
				[y, top, bottom, maxWidth] = {
					title: [heading, heading - 100, 490, headingWidth],
					names: [625, 500, 755, 900],
					message: [890, 765, 1020, 900],
					date: [1110, 1030, 1195, 830],
					venue: [place, 1205, place + 90, placeWidth]
				}[key];
				maxHeight = Math.min(maxHeight, bottom - top);
				inset = (width - maxWidth) / 2;
			}
			const style = layout[key] || {};
			ctx.fillStyle = /^#[0-9a-f]{6}$/i.test(style.ink) ? style.ink : inks[style.ink] || palette.ink;
			canvas.regions[key] = drawText(ctx, fonts[style.font] || family, text, y, size * scale, maxWidth, lines, maxHeight, style, top, bottom, fields.fit === 'balanced', inset);
		}
		const layers = JSON.parse(fields.layers || '["text"]');
		const text = layers.indexOf('text');
		if (text < 0 || layers.length > 9) throw Error('Invalid layers');
		await drawLayers(ctx, layers.slice(0, text), fields.photo);
		line('title', fields.title || design.title || 'دعوة زفاف', 300, 68, 920, 2, 185, 165, 440);
		line('names', fields.names || design.names || 'لينا وراشد', 610, 122, 950, 2, 280, 450, 785);
		line('message', fields.message || design.message || 'بحضوركم تكتمل فرحتنا', 946, 63, 920, 4, 285, 795, 1110);
		line('date', dateLine(fields.date || '', fields.time || ''), 1222, 60, 920, 2, 165, 1120, 1320);
		line('venue', fields.venue || 'مكان المناسبة', 1435, 60, 920, 2, 170, 1330, 1525);
		await drawLayers(ctx, layers.slice(text + 1), fields.photo);
		if (preview) {
			ctx.save();
			ctx.textAlign = 'left';
			ctx.fillStyle = palette.ink;
			ctx.font = '30px ' + family;
			if (bounds) {
				ctx.fillStyle = '#fffc';
				ctx.fillRect(510, 1530, 180, 60);
				ctx.fillStyle = palette.ink;
				ctx.textAlign = 'center';
			}
			ctx.fillText('معاينة', bounds ? 600 : 96, bounds ? 1560 : 108);
			ctx.restore();
		}
		return canvas;
	};
})();
