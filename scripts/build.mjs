// Run by Wrangler before every deploy (see wrangler.jsonc).
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
const run = (command) => execSync(command, { stdio: 'inherit' });
if (!existsSync('node_modules/astro')) run('npm ci');
run('npm run build');
