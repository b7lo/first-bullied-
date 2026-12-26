// Syntax-check every tracked .js/.cjs file with node --check, skipping third-party vendor libraries.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const files = execFileSync('git', ['ls-files', '-z', '--', '*.js', '*.cjs'], { cwd: root, encoding: 'utf8' })
	.split('\0')
	.filter(Boolean)
	.filter(file => !file.split('/').includes('vendor'));
let failed = 0;
for (const file of files) {
	try {
		execFileSync(process.execPath, ['--check', file], { cwd: root, stdio: ['ignore', 'ignore', 'pipe'] });
	} catch (error) {
		failed++;
		console.error('Syntax error in ' + file);
		console.error(String(error.stderr || error.message).trim());
	}
}
if (failed) {
	console.error(failed + ' of ' + files.length + ' files failed node --check.');
	process.exit(1);
}
console.log('node --check passed for ' + files.length + ' files.');
