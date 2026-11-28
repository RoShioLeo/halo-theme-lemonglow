import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import postcss from 'postcss';
import { renderTokens, syncProject, validateTokens } from '../design/generate.mjs';

const data = JSON.parse(fs.readFileSync(new URL('../design/tokens.json', import.meta.url),'utf8'));

test('light and dark share role coverage and color changes never redefine geometry',()=>{
  validateTokens(data);
  const root = postcss.parse(renderTokens(data,'theme'));
  const colors = new Set(Object.keys(data.palette.light));
  root.walkRules(rule=>{
    if (!rule.selector.includes('data-color-scheme')) return;
    rule.walkDecls(decl=>assert(decl.prop==='color-scheme'||colors.has(decl.prop),`Geometry entered the color palette: ${decl.prop}`));
  });
  const incomplete = structuredClone(data);
  delete incomplete.palette.dark['--ls-primary-ink'];
  assert.throws(()=>validateTokens(incomplete),/same roles/);
});

test('kitchen muted text and dividers retain separate roles and dark actions have their own ink',()=>{
  const css = renderTokens(data,'kitchen');
  assert.match(css,/--k-subtle: var\(--ls-muted\)/);
  assert.match(css,/--ls-line: var\(--ls-faint\)/);
  assert.match(css,/--ls-action-ink: var\(--ls-primary-ink\)/);
  assert.notEqual(data.palette.dark['--ls-primary-bg'],data.palette.dark['--ls-primary-ink']);
});

test('standalone native providers follow Halo selection without imposing the OS scheme',()=>{
  const css = renderTokens(data,'glyphlens',{native:true});
  assert.match(css,/html\.dark/);
  assert.match(css,/data-theme="dark"/);
  assert.doesNotMatch(css,/prefers-color-scheme/);
  assert.doesNotMatch(css,/color-scheme:/);
});

test('checking an outdated generated snapshot reports it without overwriting local files',()=>{
  const directory = fs.mkdtempSync(path.join(os.tmpdir(),'lemonslice-design-'));
  try {
    assert.equal(syncProject(directory,'glyphlens',data).length,2);
    assert.deepEqual(syncProject(directory,'glyphlens',data,{check:true}),[]);
    const file=path.join(directory,'web/design-tokens.css');
    fs.appendFileSync(file,'/* stale local edit */\n');
    assert.deepEqual(syncProject(directory,'glyphlens',data,{check:true}),['web/design-tokens.css']);
    assert.match(fs.readFileSync(file,'utf8'),/stale local edit/);
    syncProject(directory,'glyphlens',data);
    assert.deepEqual(syncProject(directory,'glyphlens',data,{check:true}),[]);
  } finally {
    const resolved=fs.realpathSync(directory);
    assert.equal(path.dirname(resolved),fs.realpathSync(os.tmpdir()));
    assert(path.basename(resolved).startsWith('lemonslice-design-'));
    fs.rmSync(resolved,{recursive:true,force:true});
  }
});
