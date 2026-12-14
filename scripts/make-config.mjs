// config.env 를 읽어 out/site/js/config.js 를 만든다. (브라우저는 config.env 를 직접 못 읽기 때문)
// 실행: node scripts/make-config.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const env = {};
// GitHub 에 올릴 때는 config.env 대신 GitHub 비밀값(환경변수)을 쓴다
if (existsSync(join(root, 'config.env'))) {
  for (const line of readFileSync(join(root, 'config.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const get = k => process.env[k] || env[k] || '';
const cfg = { SUPABASE_URL: get('SUPABASE_URL'), SUPABASE_PUBLISHABLE_KEY: get('SUPABASE_PUBLISHABLE_KEY'), LOGIN_EMAIL: get('LOGIN_EMAIL') };
const missing = Object.entries(cfg).filter(([, v]) => !v || v.includes('여기에')).map(([k]) => k);

writeFileSync(join(root, 'out/site/js/config.js'),
  `// 자동으로 만든 파일 — 고치지 말고 config.env 를 고친 뒤 node scripts/make-config.mjs 실행\nwindow.APP_CONFIG = ${JSON.stringify(cfg, null, 2)};\n`);
console.log(missing.length ? `config.js 만듦. 아직 안 채운 값: ${missing.join(', ')}` : 'config.js 만듦. 모든 값 채워짐.');
