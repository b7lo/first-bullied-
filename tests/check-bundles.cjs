// Verify committed theme bundles (and generated envelope SVGs) match tests/build-theme.cjs output.
// The build runs in a temporary copy, so the working tree is never modified.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const outputs = [
	'blocksy-child/assets/css/shell.css',
	'blocksy-child/assets/css/identity.css',
	'blocksy-child/assets/js/navigation.js',
	...[0, 1, 2, 3, 4].map(i => 'blocksy-child/assets/css/envelope-' + i + '.svg'),
];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wajhat-bundles-'));
let drift = [];
try {
	fs.cpSync(path.join(root, 'tests'), path.join(tmp, 'tests'), { recursive: true });
	fs.cpSync(path.join(root, 'blocksy-child', 'assets'), path.join(tmp, 'blocksy-child', 'assets'), { recursive: true });
	execFileSync(process.execPath, [path.join(tmp, 'tests', 'build-theme.cjs')], { cwd: tmp, stdio: 'pipe' });
	for (const file of outputs) {
		const committed = path.join(root, file);
		const built = path.join(tmp, file);
		if (!fs.existsSync(committed)) {
			drift.push(file + ' (missing from the repository)');
		} else if (!fs.existsSync(built)) {
			drift.push(file + ' (not produced by the build)');
		} else if (!fs.readFileSync(committed).equals(fs.readFileSync(built))) {
			drift.push(file);
		}
	}
} finally {
	fs.rmSync(tmp, { recursive: true, force: true });
}
if (drift.length) {
	console.error('Theme bundles are out of date with their sources:');
	for (const file of drift) console.error('  - ' + file);
	console.error('Run "npm run build:theme" and commit the regenerated files.');
	process.exit(1);
}
console.log('Theme bundles match tests/build-theme.cjs output (' + outputs.length + ' files).');
