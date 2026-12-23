import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { seminarResources } from '../src/data/seminar-resources.mjs';

const date = '2026-09-19';

test('video links accept BV IDs or full URLs, retaining only the selected part', () => {
  const bvid = 'BV1qwhh6cEQD';
  const direct = seminarResources(date, { bilibili: bvid });
  assert.equal(direct.watch, 'https://www.bilibili.com/video/' + bvid + '/');
  const multi = seminarResources(date, { bilibili: direct.watch + '?p=2&extra=ignore' });
  assert.equal(multi.watch, direct.watch + '?p=2');
  const player = new URL(multi.player);
  assert.equal(player.origin, 'https://player.bilibili.com');
  assert.equal(player.searchParams.get('bvid'), bvid);
  assert.equal(player.searchParams.get('p'), '2');
  assert.equal(player.searchParams.has('extra'), false);
  assert.throws(() => seminarResources(date, { bilibili: 'https://example.org/video/' + bvid }));
});

test('resource links are optional and must use HTTPS', () => {
  const empty = seminarResources(date);
  assert.ok(!empty.player && !empty.watch && !empty.link);
  const link = 'https://example.org/notes';
  assert.equal(seminarResources(date, { link }).link, link);
  assert.throws(() => seminarResources(date, { link: 'javascript:alert(1)' }));
});

test('only a matching local PDF enables the download', () => {
  const dir = mkdtempSync(join(tmpdir(), 'acfc-seminar-'));
  const materials = join(dir, 'materials');
  mkdirSync(materials);
  const pdf = join(materials, date + '.pdf');
  writeFileSync(pdf, '%PDF-1.4');
  try {
    assert.equal(seminarResources(date, {}, dir).pdf, '/materials/2026-09-19.pdf');
    assert.equal(seminarResources('2026-10-31', {}, dir).pdf, null);
  } finally {
    unlinkSync(pdf);
    rmdirSync(materials);
    rmdirSync(dir);
  }
});
