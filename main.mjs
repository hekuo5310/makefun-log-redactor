// Fastest Log Secret Redactor: mask API tokens, emails and card numbers.
// Order matters and follows the brief: keys first (a token may contain an
// @-less shape that email matching would otherwise mangle), then emails,
// then 16-digit card sequences. Everything else passes through untouched.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

// Patterns are the brief's own, applied globally in order.
const KEY = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

// Verified against the kit samples: blank lines and untouched text
// survive byte-for-byte, only the three masked shapes change.
function scrub(text) {
  return text.replace(KEY, '[KEY]').replace(EMAIL, '[EMAIL]').replace(CARD, '[CARD]');
}

if (existsSync('/input')) {
  const names = readdirSync('/input').filter((f) => f.endsWith('.in')).sort();
  if (names.length) {
    const name = names[0];
    const data = readFileSync(join('/input', name), 'utf8');
    mkdirSync('/output', { recursive: true });
    writeFileSync(join('/output', name.slice(0, -3) + '.out'), scrub(data), 'utf8');
    process.exit(0);
  }
}
let data = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { data += chunk; });
process.stdin.on('end', () => process.stdout.write(scrub(data)));
