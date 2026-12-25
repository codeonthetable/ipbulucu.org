import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const compile = (file) => ts.transpileModule(fs.readFileSync('src/lib/' + file + '.ts', 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 }
}).outputText;
const asModule = code => 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
const { lookupTarget, labelledAddress } = await import(asModule(compile('lookup-target').replace('./ip-formats', asModule(compile('ip-formats')))));
const valid = [
  ['Example.ORG', 'example.org'], ['example.com.', 'example.com'],
  ['https://www.example.org:8080/path?a=b#part', 'www.example.org'],
  ['http://example.org?x=1', 'example.org'], ['example.org/test', 'example.org'],
  [' 192.0.2.1 ', '192.0.2.1'], ['2001:db8::a', '2001:db8::a'],
  ['https://[2001:db8::1]:443/a', '2001:db8::1'], ['https://192.0.2.3/path', '192.0.2.3'],
  ['https://bücher.example/', 'xn--bcher-kva.example']
];
const invalid = ['', 'https:////example.org', 'https://a@example.org', 'ftp://example.org',
  'javascript:alert(1)', 'x@y.example', 'https://example.org\\other', 'https://example.org:99999/',
  '127.1', '0x7f000001', 'example..org', 'a example.org', 'https://%65xample.org/', 'foo', 'https://', 'bad-.' + 'a'.repeat(65)];
for (const [value, expected] of valid) assert.equal(lookupTarget(value), expected);
for (const value of invalid) assert.equal(lookupTarget(value), null);
console.log('Passed', valid.length + invalid.length, 'local lookup cases');

for (const label of ['IP', 'IP Adresi', 'İP ADRESİ', 'IPv4 Address', 'IPv4 adresi']) {
  assert.equal(labelledAddress(label + ': 192.0.2.7'), '192.0.2.7');
}
assert.equal(labelledAddress('IPv6 = 2001:db8::a'), '2001:db8::a');
for (const input of ['IP: 999.0.0.1', 'IP: a.example', 'IP: 192.0.2.1 192.0.2.2',
  'IP: 192.0.2.3/24', 'IP: a@192.0.2.1', 'IP: 192.0.2.7:80', 'IP: 127.1',
  'IP: 192.0.2.1' + String.fromCharCode(10) + 'more', 'note: 192.0.2.1', 'IP: ' + '1'.repeat(128)]) {
  assert.equal(labelledAddress(input), null);
}
console.log('PASS labelled input and ambiguous paste exclusions');
