	async function drawLayers(ctx, layers, photo) {
		for (const item of layers) {
			const color = /^#[0-9a-f]{6}$/i.test(item.ink) ? item.ink : inks[item.ink] || ({ gold: '#ae8246', white: '#fff' })[item.ink];
			ctx.save();
			ctx.translate(item.x, item.y);
			ctx.scale(item.size / 100, item.size / 100);
			ctx.rotate(item.angle * Math.PI / 180);
			ctx.fillStyle = ctx.strokeStyle = color;
			ctx.lineWidth = 2;
			ctx.lineCap = 'round';
			ctx.beginPath();
			switch (item.kind) {
				case 'caption': {
					const label = String(item.label || '').trim();
					if (!label || /[<>]/.test(label)) throw new RangeError('Empty caption');
					const family = fonts[item.font] || fonts.naskh;
					await loadFont(family);
					ctx.direction = 'rtl';
					ctx.textAlign = 'center';
					ctx.textBaseline = 'middle';
					ctx.font = '100px ' + family;
					const factor = Math.min(.36, 90 / Math.max(1, ctx.measureText(label).width));
					ctx.scale(factor, factor);
					ctx.fillText(label, 0, 0);
					break;
				}
				case 'photo': {
					if (!photo || photo.length > 131072) throw Error('Missing photo');
					if (lastPortrait?.photo !== photo) {
						const img = new Image();
						img.src = 'data:image/jpeg;base64,' + photo;
						lastPortrait = { photo, ready: img.decode().then(() => img) };
					}
					const img = await lastPortrait.ready;
					ctx.arc(0, 0, 49, 0, 2 * Math.PI);
					ctx.stroke();
					ctx.clip();
					ctx.drawImage(img, -49, -49, 98, 98);
					break;
				}
				case 'heart':
					ctx.fill(new Path2D('M0 40 C-6 31 -46 10 -45 -13 C-44 -36 -17 -43 0 -22 C17 -43 44 -36 45 -13 C46 10 6 31 0 40Z'));
					break;
				case 'spark':
					ctx.fill(new Path2D('M0 -49 Q5 -5 43 0 Q5 5 0 49 Q-5 5 -43 0 Q-5 -5 0 -49Z'));
					break;
				case 'leaf':
					ctx.stroke(new Path2D('M-29 36 Q-8 -3 26 -32'));
					ctx.fill(new Path2D('M-20 21 Q-43 12 -24 -19 Q-13 2 -20 21 M-20 21 Q3 4 28 15 Q9 30 -20 21 M0 -5 Q-16 -20 0 -39 Q8 -27 0 -5 M0 -5 Q22 -22 40 -9 Q23 1 0 -5 M12 -18 Q13 -38 31 -35 Q31 -21 12 -18'));
					break;
				case 'bloom':
					for (let i = 0; i < 8; i++) {
						ctx.rotate(Math.PI / 4);
						ctx.stroke(new Path2D('M0 -6 C-29 -57 29 -57 0 -6Z'));
					}
					ctx.beginPath();
					ctx.arc(0, 0, 5, 0, 2 * Math.PI);
					ctx.fill();
					break;
				default:
					if (!Object.hasOwn(ornamentPaths, item.kind)) throw Error('Unknown layer');
					ctx.lineJoin = 'round';
					ctx.lineWidth = 2.6;
					ctx.stroke(new Path2D(ornamentPaths[item.kind][1]));
			}
			ctx.restore();
		}
	}

