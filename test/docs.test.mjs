// Tài liệu dự án, CLAUDE.md và skill: có đủ, liên kết tương đối không gãy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = ['docs/00-TONG-QUAN.md', 'docs/05-KIEN-TRUC.md', 'docs/PHAN-HOI-KHACH.md', 'CLAUDE.md',
  '.claude/skills/kamy-dev/SKILL.md', '.claude/skills/kamy-deploy/SKILL.md'];

function mdFiles() {
  const out = readdirSync(ROOT).filter(f => f.endsWith('.md'));
  const walk = d => { if (!existsSync(join(ROOT, d))) return;
    for (const f of readdirSync(join(ROOT, d))) { const p = d + '/' + f;
      if (statSync(join(ROOT, p)).isDirectory()) walk(p); else if (f.endsWith('.md')) out.push(p); } };
  walk('docs'); walk('.claude/skills');
  return out;
}

test('tài liệu dự án có đủ', () => {
  for (const f of DOCS) {
    assert.ok(existsSync(join(ROOT, f)), `thiếu ${f}`);
    assert.ok(readFileSync(join(ROOT, f), 'utf8').trim().length > 200, `${f} gần như rỗng`);
  }
});

test('liên kết tương đối trong docs không gãy', () => {
  const broken = [];
  for (const f of mdFiles()) {
    const src = readFileSync(join(ROOT, f), 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const [, href] of src.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(href)) continue;
      const target = decodeURIComponent(href.split('#')[0]);
      if (!existsSync(join(ROOT, dirname(f), target))) broken.push(`${f} → ${href}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('skill có frontmatter name, description', () => {
  for (const f of ['.claude/skills/kamy-dev/SKILL.md', '.claude/skills/kamy-deploy/SKILL.md']) {
    const s = readFileSync(join(ROOT, f), 'utf8');
    assert.ok(s.startsWith('---'), `${f} thiếu frontmatter`);
    const fm = s.split('---')[1];
    assert.match(fm, /^name:\s*\S/m, `${f} thiếu name`);
    assert.match(fm, /^description:\s*\S/m, `${f} thiếu description`);
  }
});

test('tài liệu chỉ đúng nơi sửa app', () => {
  for (const f of ['CLAUDE.md', 'docs/05-KIEN-TRUC.md', '.claude/skills/kamy-dev/SKILL.md']) {
    const s = readFileSync(join(ROOT, f), 'utf8');
    assert.ok(s.includes('web/js/10-cong-thuc.js'), `${f} chưa nói công thức nằm ở web/js/10-cong-thuc.js`);
    assert.ok(s.includes('web/index.html'), `${f} chưa nói trang khung là web/index.html`);
    assert.ok(!s.includes('sửa `index.html`') && !s.includes('Sửa `index.html`'), `${f} còn bảo sửa index.html (đã tách sang web/)`);
  }
});
