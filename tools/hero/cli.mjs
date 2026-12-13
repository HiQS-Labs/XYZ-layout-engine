// Development-time CLI for the hero recipe family:
//   node tools/hero/cli.mjs <fixture.json>         print the compiled result as JSON
//   node tools/hero/cli.mjs <fixture.json> --css   print only the scoped CSS rule
// Reads one local JSON file (at most 64 KiB); writes to stdout only.
import { readFileSync, statSync } from 'node:fs';
import { compileHeroRecipe } from './compile.mjs';

const MAX_BYTES = 64 * 1024;
const [file, flag, ...rest] = process.argv.slice(2);
if (!file || (flag && flag !== '--css') || rest.length) {
  console.error('usage: node tools/hero/cli.mjs <fixture.json> [--css]');
  process.exit(2);
}
try {
  if (statSync(file).size > MAX_BYTES) throw new Error(`${file} is larger than ${MAX_BYTES} bytes`);
  const result = compileHeroRecipe(JSON.parse(readFileSync(file, 'utf8')));
  process.stdout.write(flag ? result.css : `${JSON.stringify(result, null, 2)}\n`);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
