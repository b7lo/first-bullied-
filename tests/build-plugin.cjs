// Build the occasions-cards scripts from their source parts in occasions-cards/src/.
// Each bundle is the plain concatenation of its parts, so the classic <script> output stays identical in shape.
// Pass --check to verify the committed bundles match their sources without writing anything.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const bundles = [
	['occasions-cards/templates/cards/wedding-noor/v2/render.js', 'occasions-cards/src/render-v2'],
	['occasions-cards/assets/editor.js', 'occasions-cards/src/editor'],
	['occasions-cards/assets/layers.js', 'occasions-cards/src/layers'],
];
const check = process.argv.includes('--check');
let drift = 0;
for (const [output, dir] of bundles) {
	const parts = fs.readdirSync(path.join(root, dir)).filter(name => name.endsWith('.js')).sort();
	const built = parts.map(name => fs.readFileSync(path.join(root, dir, name), 'utf8').replace(/\r/g, '')).join('');
	const target = path.join(root, output);
	if (check) {
		if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== built) {
			drift++;
			console.error('Plugin bundle is out of date with its sources: ' + output);
		}
	} else {
		fs.writeFileSync(target, built);
	}
}
if (check && drift) {
	console.error('Run "npm run build:plugin" and commit the regenerated files.');
	process.exit(1);
}
console.log(check ? 'Plugin bundles match occasions-cards/src (' + bundles.length + ' files).' : 'Built ' + bundles.length + ' plugin bundles.');
