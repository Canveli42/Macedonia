const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const s=['panel.html','panel.js'].map(f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8')).join('\n');
test('existing images are not deleted or overwritten by the panel',()=>{
  assert.doesNotMatch(s,/\.remove\(\[f\.yol\]\)|upsert:\s*true/);
  assert.match(s,/id="tumu" disabled/);
  assert.match(s,/upsert:\s*false/);
});
test('storage filenames and errors are rendered as text',()=>{
  assert.match(s,/ad\.textContent = f\.yol/);
  assert.match(s,/hata\.textContent = 'Liste alınamadı: '/);
  assert.doesNotMatch(s,/s\.innerHTML\s*=/);
});
test('sessions remain in session storage and stale captcha tokens are cleared',()=>{
  assert.match(s,/storage: window\.sessionStorage/);
  assert.match(s,/"expired-callback": \(\) => \{ token = null; \}/);
});
