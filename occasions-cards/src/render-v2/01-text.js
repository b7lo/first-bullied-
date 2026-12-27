(() => {
	const cards = window.WajhatCards = window.WajhatCards || {};
	const width = 1200;
	const height = 1680;
	const palettes = {
		ivory: { paper: '#f6ecdf', ink: '#392925', line: '#996b53' },
		rose: { paper: '#f4dfe2', ink: '#512636', line: '#945766' },
		pearl: { paper: '#fffdfa', ink: '#522035', line: '#b09169' },
		sand: { paper: '#f2e6d1', ink: '#402820', line: '#936440' },
		olive: { paper: '#e8eadf', ink: '#313d32', line: '#6d7b5c' }
	};
	const fonts = { naskh: '"Wajhat Naskh v1"', tajawal: '"Wajhat Tajawal"', amiri: '"Wajhat Amiri"', ruqaa: '"Wajhat Ruqaa"' };
	const sizes = { normal: 1, large: 1.14 };
	const requestedFonts = new Map();

	// Only new balanced cards use these rules. Never reflow an existing order.
	const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ar') : null;
	function balance(ctx, lines, maxWidth) {
		if (lines.length !== 2 || !lines[0] || !lines[1]) return lines;
		const words = lines.join(' ').split(' ');
		let best = lines;
		let score = Infinity;
		for (let index = 1; index < words.length; index++) {
			const pair = [words.slice(0, index).join(' '), words.slice(index).join(' ')];
			const widths = pair.map(line => ctx.measureText(line).width);
			if (Math.max(...widths) > maxWidth) continue;
			const penalty = Math.abs(widths[0] - widths[1]) + (words[index - 1] === 'و' ? maxWidth : 0);
			if (penalty < score) { best = pair; score = penalty; }
		}
		return best;
	}
	function wrap(ctx, value, maxWidth, maxLines, smart) {
		const paragraphs = value.split('\n').map((line) => line.trim()).filter(Boolean);
		if (paragraphs.length > maxLines) paragraphs.push(paragraphs.splice(maxLines - 1).join(' '));

		return paragraphs.flatMap((paragraph) => {
			const lines = [];
			let splitWord = false;
			let line = '';
			for (const word of paragraph.split(/\s+/)) {
				const combined = line ? line + ' ' + word : word;
				if (ctx.measureText(combined).width <= maxWidth) {
					line = combined;
					continue;
				}
				if (line) lines.push(line);
				line = '';
				if (smart && ctx.measureText(word).width <= maxWidth) {
					line = word;
					continue;
				}
				splitWord = true;
				const characters = smart && segmenter ? Array.from(segmenter.segment(word), part => part.segment) : word;
				for (const character of characters) {
					if (line && ctx.measureText(line + character).width > maxWidth) {
						lines.push(line);
						line = '';
					}
					line += character;
				}
			}
			lines.push(line);
			return smart && !splitWord && lines.length <= maxLines ? balance(ctx, lines, maxWidth) : lines;
		});
	}

	const inks = { wine: '#792544', green: '#344d36', brown: '#724328', black: '#191719' };
	const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

	function drawText(ctx, family, value, y, targetSize, maxWidth, maxLines, maxHeight, style, top, bottom, smart, inset) {
		targetSize *= (style.size || 100) / 100;
		let size = targetSize;
		let lines = [];
		let spacing;
		for (; size >= 14; size -= 2) {
			ctx.font = size + 'px ' + family;
			lines = wrap(ctx, value, maxWidth, maxLines, smart);
			spacing = size * ((style.spacing || 133) / 100);
			if (lines.length <= maxLines && lines.length * spacing <= maxHeight) break;
		}
		if (size < 14) throw new RangeError('Card copy exceeds the layout.');
		const half = Math.max(...lines.map(line => ctx.measureText(line).width), 0) / 2;
		const radius = lines.length * spacing / 2;
		const alignment = style.align || 'center';
		const base = alignment === 'center' ? 600 : alignment === 'right' ? 1060 - half : 140 + half;
		// Preserve the old layout at zero degrees. Fit rotated lines inside their reserved area.
		const angle = (style.angle || 0) * Math.PI / 180;
		const cos = Math.abs(Math.cos(angle)), sin = Math.abs(Math.sin(angle));
		const rx = half * cos + radius * sin, ry = radius * cos + half * sin;
		const fit = angle ? Math.min(1, (bottom - top) / (2 * ry), (width - 2 * inset) / (2 * rx)) : 1;
		const x = clamp(base + (style.x || 0), inset + rx * fit, width - inset - rx * fit);
		const cy = clamp(y + (style.y || 0), top + ry * fit, bottom - ry * fit);
		ctx.save();
		if (angle) {
			ctx.translate(x, cy);
			ctx.rotate(angle);
			ctx.scale(fit, fit);
			ctx.translate(-x, -cy);
		}
		ctx.textAlign = alignment;
		const anchor = alignment === 'center' ? x : alignment === 'right' ? x + half : x - half;
		lines.forEach((line, index) => {
			ctx.fillText(line, anchor, cy + (index - (lines.length - 1) / 2) * spacing);
		});
		ctx.restore();
		return { x, cy, base, originY:y, half:half * fit, radius:radius * fit, angle:style.angle || 0, reduced: size * fit < targetSize * .72, adjusted: fit < 1 || x !== base + (style.x || 0) || cy !== y + (style.y || 0) || size < targetSize };
	}

	function dateLine(date, time) {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'تاريخ المناسبة';
		const event = new Date(date + 'T' + (/^\d{2}:\d{2}$/.test(time) ? time : '12:00') + ':00Z');
		if (!Number.isFinite(event.getTime())) return 'تاريخ المناسبة';
		const day = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
			day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
		}).format(event);
		return time ? day + '  ·  ' + new Intl.DateTimeFormat('ar-SA', {
			hour: 'numeric', minute: '2-digit', timeZone: 'UTC'
		}).format(event) : day;
	}

	function ornaments(ctx) {
		ctx.lineWidth = 4;
		ctx.strokeRect(50, 50, width - 100, height - 100);
		ctx.lineWidth = 2;
		ctx.strokeRect(66, 66, width - 132, height - 132);
		for (const edge of [128, height - 128]) {
			ctx.save();
			ctx.translate(width / 2, edge);
			ctx.beginPath();
			ctx.moveTo(-128, 0);
			ctx.lineTo(-24, 0);
			ctx.moveTo(24, 0);
			ctx.lineTo(128, 0);
			ctx.moveTo(0, -14);
			ctx.lineTo(14, 0);
			ctx.lineTo(0, 14);
			ctx.lineTo(-14, 0);
			ctx.closePath();
			ctx.stroke();
			ctx.restore();
		}
	}

