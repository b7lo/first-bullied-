	// Versioned IDs are stored with orders. Never use a submitted URL as an asset path.
	const artRoot = new URL('art/', document.currentScript.src);
	const papers = new Map([
		['peony',    [380, 1280, 510, 520]],
		['orchid',   [395, 1290, 530, 510]],
		['laurel',   [365, 1310, 800, 820]],
		['diploma',  [340, 1310, 750, 740]],
		['balloon',  [320, 1310, 560, 640]],
		['fawn',     [390, 1290, 840, 580]],
		['crescent', [350, 1290, 510, 840]],
		['lantern',  [335, 1310, 650, 840]]
	]);
	const vectors = new Set(["iris","jasmine","silk","olive","pearls","vows","honor","summit","orbit","ivy","cloud","bloom","dream","moon","oasis","dawn","lattice","stars","confetti","feast","grace","forum"]);
	for (const id of vectors) papers.set(id, [365, 1290, 840, 840]);
	const artwork = new Map();
	function stationery(id) {
		if (!artwork.has(id)) {
			const image = new Image();
			if (artRoot.protocol !== 'file:') image.crossOrigin = 'anonymous';
			const loaded = new Promise((resolve, reject) => {
				image.onload = () => resolve(image);
				image.onerror = () => reject(new Error('Unable to load stationery'));
				image.src = new URL(id + (vectors.has(id) ? '.svg' : '.webp'), artRoot).href;
			});
			artwork.set(id, loaded.catch(error => {
				artwork.delete(id);
				throw error;
			}));
		}
		return artwork.get(id);
	}

	let lastImage;
	function background(url) {
		if (!lastImage || lastImage.url !== url) {
			const image = new Image();
			image.crossOrigin = 'anonymous';
			image.src = url;
			lastImage = { url, ready: image.decode().then(() => image) };
		}
		return lastImage.ready;
	}

	function drawFrame(ctx, frame) {
		ctx.save();
		ctx.lineWidth = 3;
		ctx.fillStyle = ctx.strokeStyle;
		if (frame === 'arch') {
			const arch = new Path2D('M55 1625V320 C55 -20 1145 -20 1145 320V1625Z');
			ctx.stroke(arch);
			ctx.lineWidth = 1.5;
			ctx.stroke(new Path2D('M70 1610V320 C70 0 1130 0 1130 320V1610Z'));
		} else if (frame === 'sprig') {
			for (let i = 0; i < 2; i++) {
				ctx.stroke(new Path2D('M55 365 Q38 82 370 54 M90 206 Q112 100 210 55'));
				for (const [x,y,a] of [[56,310,-.36],[60,268,.74],[75,220,-.22],[118,155,1.65],[160,110,.38],[220,85,1.97],[290,65,1.35]]) {
					ctx.save();
					ctx.translate(x, y);
					ctx.rotate(a);
					ctx.fill(new Path2D('M0 0Q-26 -31 0 -68Q22 -26 0 0Z'));
					ctx.restore();
				}
				ctx.translate(width, height);
				ctx.rotate(Math.PI);
			}
		} else {
			ctx.stroke(new Path2D('M500 128H700 M500 1552H700'));
		}
		ctx.restore();
	}

	function motif(ctx, kind) {
		if (!kind || kind === 'classic') return ornaments(ctx);
		if (kind === 'plain') return;
		ctx.save();
		ctx.lineWidth = 3;
		ctx.strokeRect(48, 48, width - 96, height - 96);
		ctx.strokeRect(60, 60, width - 120, height - 120);
		ctx.translate(width / 2, 134);
		ctx.fillStyle = ctx.strokeStyle;
		const star = new Path2D('M0 -38 Q3 -3 28 0 Q3 3 0 38 Q-3 3 -28 0 Q-3 -3 0 -38Z');
		if (kind === 'moon') {
			ctx.fill(new Path2D('M12 -47 A48 48 0 1 0 46 20 A43 43 0 0 1 12 -47Z'));
			ctx.translate(33, -17);
			ctx.scale(.52, .52);
			ctx.fill(star);
		} else if (kind === 'cap') {
			ctx.fill(new Path2D('M-84 -12 L0 -45 L84 -12 L0 21Z M-48 10 L0 29 L48 10 V33 Q0 60 -48 33Z'));
			ctx.stroke(new Path2D('M75 -10 V35'));
		} else {
			ctx.fill(star);
			ctx.scale(.55, .55);
			ctx.translate(110, 30);
			ctx.fill(star);
			ctx.translate(-220, 0);
			ctx.fill(star);
		}
		ctx.restore();
	}

