import {test,expect} from '@playwright/test';
test.describe('Text and JSON converters',()=>{
 test('Text to JSON supports table mode, safe inference and export',async({page})=>{
  await page.goto('/tools/text-to-json-converter/');
  await expect(page.locator('h1')).toContainText('Text to JSON Converter');
  await page.locator('#tj-input').fill('id,name,active\n00123,Ada,true\n9007199254740993,Lin,false');
  await page.locator('#tj-mode').selectOption('table');
  await page.locator('#tj-infer').check();
  await page.locator('#tj-convert').click();
  const result=JSON.parse(await page.locator('#tj-output').inputValue());
  expect(result[0]).toEqual({id:'00123',name:'Ada',active:true});
  expect(result[1].id).toBe('9007199254740993');
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#tj-download').click();
  expect((await downloadPromise).suggestedFilename()).toBe('converted.json');
 });
 test('Text to JSON supports key-value duplicate policy and raw mode',async({page})=>{
  await page.goto('/tools/text-to-json-converter/');
  await page.locator('#tj-input').fill('name=Ada\nname=Lin');
  await page.locator('#tj-mode').selectOption('key-value');
  await page.locator('#tj-duplicates').selectOption('array');
  await page.locator('#tj-convert').click();
  expect(JSON.parse(await page.locator('#tj-output').inputValue()).name).toEqual(['Ada','Lin']);
  await page.locator('#tj-mode').selectOption('raw');
  await page.locator('#tj-convert').click();
  expect(JSON.parse(await page.locator('#tj-output').inputValue())).toBe('name=Ada\nname=Lin');
 });
 test('Text to JSON reads TXT uploads and rejects PDF',async({page})=>{
  await page.goto('/tools/text-to-json-converter/');
  await page.locator('#tj-files').setInputFiles({name:'list.txt',mimeType:'text/plain',buffer:Buffer.from('red\nblue')});
  await page.locator('#tj-mode').selectOption('lines');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-status')).toHaveText('Conversion complete. Review the output.');
  await expect(page.locator('#tj-error')).toBeHidden();
  expect(JSON.parse(await page.locator('#tj-output').inputValue())).toEqual(['red','blue']);
  await page.locator('#tj-files').setInputFiles({name:'scan.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF')});
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-error')).toContainText('Unsupported file type');
 });
 test('JSON to Text formats nested JSON and preserves large numbers',async({page})=>{
  await page.goto('/tools/json-to-text-converter/');
  await page.locator('#tj-input').fill('{"user":{"id":900719925474099312345,"name":"Ada"}}');
  await page.locator('#tj-mode').selectOption('flatten');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-output')).toHaveValue(/user\.id/);
  await expect(page.locator('#tj-output')).toHaveValue(/900719925474099312345/);
  await page.locator('#tj-mode').selectOption('jsonl');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-error')).toContainText('top-level JSON array');
 });
 test('JSON to Text reads a single-record JSONL file',async({page})=>{
  await page.goto('/tools/json-to-text-converter/');
  await page.locator('#tj-files').setInputFiles({name:'record.jsonl',mimeType:'application/x-ndjson',buffer:Buffer.from('{"id":1,"name":"Ada"}')});
  await page.locator('#tj-mode').selectOption('flatten');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-output')).toHaveValue(/Ada/);
 });
 test('JSON to Text reports invalid JSON and supports JSON Lines output',async({page})=>{
  await page.goto('/tools/json-to-text-converter/');
  await page.locator('#tj-input').fill('[{"a":1},{"b":2}]');
  await page.locator('#tj-mode').selectOption('jsonl');
  await page.locator('#tj-convert').click();
  expect(await page.locator('#tj-output').inputValue()).toBe('{"a":1}\n{"b":2}');
  await page.locator('#tj-input').fill('{"broken": ]');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-error')).toContainText('line 1');
 });
 test('both converters remain usable at mobile width without horizontal overflow',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  for(const slug of ['text-to-json-converter','json-to-text-converter']){
   await page.goto('/tools/'+slug+'/');
   const dimensions=await page.locator('.text-json-tool').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth}));
   expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width+1);
   await expect(page.locator('#tj-convert')).toBeVisible();
   await expect(page.locator('#tj-output')).toHaveAttribute('aria-label',/output/i);
  }
 });
 test('input content is not included in analytics requests',async({page})=>{
  const sentinel='private-payload-sentinel-2f92';
  const requests=[];page.on('request',r=>{if(/google-analytics\.com/.test(r.url()))requests.push(r.url()+' '+(r.postData()||''));});
  await page.goto('/tools/text-to-json-converter/');
  await page.locator('#tj-input').fill(sentinel);
  await page.locator('#tj-mode').selectOption('raw');
  await page.locator('#tj-convert').click();
  await page.waitForTimeout(300);
  expect(requests.join('\n')).not.toContain(sentinel);
 });
 test('Text to JSON auto mode reads a single-record JSONL upload as an array',async({page})=>{
  await page.goto('/tools/text-to-json-converter/');
  await page.locator('#tj-files').setInputFiles({name:'one-record.jsonl',mimeType:'application/x-ndjson',buffer:Buffer.from('{"id":1}')});
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-status')).toHaveText('Conversion complete. Review the output.');
  expect(JSON.parse(await page.locator('#tj-output').inputValue())).toEqual([{id:1}]);
 });

 test('both converter pages hydrate without runtime errors and expose correct metadata and crawlable links',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  for(const [slug,expected] of [
   ['text-to-json-converter','Text to JSON Converter'],
   ['json-to-text-converter','JSON to Text Converter']
  ]){
   await page.goto('/tools/'+slug+'/');
   await expect(page.locator('#tj-convert')).toBeVisible();
   await expect(page.locator('h1')).toHaveText(expected);
   expect(await page.locator('h1').count()).toBe(1);
   expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe('https://simpleonlinetool.com/tools/'+slug+'/');
   const description=await page.locator('meta[name="description"]').getAttribute('content');
   expect(description.length).toBeGreaterThanOrEqual(120);
   expect(description.length).toBeLessThanOrEqual(155);
   expect((await page.locator('#static-seo-content').innerText()).length).toBeGreaterThan(3500);
   expect(await page.locator('#static-seo-content a[href^="/tools/"]').count()).toBeGreaterThanOrEqual(1);
  }
  expect(errors).toEqual([]);
 });

});
 test('Text to JSON combines multiple CSV uploads without treating repeated headers as records',async({page})=>{
  await page.goto('/tools/text-to-json-converter/');
  await page.locator('#tj-files').setInputFiles([
   {name:'part-a.csv',mimeType:'text/csv',buffer:Buffer.from('id,name\n001,Ada')},
   {name:'part-b.csv',mimeType:'text/csv',buffer:Buffer.from('id,name\n002,Lin')}
  ]);
  await page.locator('#tj-mode').selectOption('auto');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-status')).toHaveText('Conversion complete. Review the output.');
  await expect(page.locator('#tj-error')).toBeHidden();
  expect(JSON.parse(await page.locator('#tj-output').inputValue())).toEqual([{id:'001',name:'Ada'},{id:'002',name:'Lin'}]);
 });
 test('Text to JSON supports explicit delimiters and all output indentation choices',async({page})=>{
  await page.goto('/tools/text-to-json-converter/');
  await page.locator('#tj-input').fill('code;label\n001;Alpha');
  await page.locator('#tj-mode').selectOption('table');
  await page.locator('#tj-delimiter').selectOption(';');
  await page.locator('#tj-indent').selectOption('4');
  await page.locator('#tj-convert').click();
  expect(JSON.parse(await page.locator('#tj-output').inputValue())[0].code).toBe('001');
  expect(await page.locator('#tj-output').inputValue()).toContain('    "code"');
  await page.locator('#tj-indent').selectOption('0');
  await page.locator('#tj-convert').click();
  expect(await page.locator('#tj-output').inputValue()).toBe('[{"code":"001","label":"Alpha"}]');
 });
 test('JSON to Text covers pretty, key-value, keys, values and JSONL output',async({page})=>{
  await page.goto('/tools/json-to-text-converter/');
  await page.locator('#tj-input').fill('[{"user":{"name":"Ada","id":7}},{"user":{"name":"Lin","id":8}}]');
  await page.locator('#tj-mode').selectOption('outline');
  await page.locator('#tj-convert').click();
  expect(JSON.parse(await page.locator('#tj-output').inputValue())[1].user.name).toBe('Lin');
  await page.locator('#tj-mode').selectOption('key-value');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-output')).toHaveValue(/user\.name = Ada/);
  await page.locator('#tj-mode').selectOption('keys');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-output')).toHaveValue(/user\.id/);
  await page.locator('#tj-mode').selectOption('values');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-output')).toHaveValue(/Ada/);
  await page.locator('#tj-mode').selectOption('jsonl');
  await page.locator('#tj-convert').click();
  expect(await page.locator('#tj-output').inputValue()).toBe('{"user":{"name":"Ada","id":7}}\n{"user":{"name":"Lin","id":8}}');
 });
 test('JSON to Text accepts JSON uploads, rejects unsupported files and downloads TXT',async({page})=>{
  await page.goto('/tools/json-to-text-converter/');
  await page.locator('#tj-files').setInputFiles({name:'data.json',mimeType:'application/json',buffer:Buffer.from('{"ok":true}')});
  await page.locator('#tj-mode').selectOption('outline');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-status')).toHaveText('Conversion complete. Review the output.');
  await expect(page.locator('#tj-error')).toBeHidden();
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#tj-download').click();
  expect((await downloadPromise).suggestedFilename()).toBe('converted.txt');
  await page.locator('#tj-files').setInputFiles({name:'data.csv',mimeType:'text/csv',buffer:Buffer.from('a,b')});
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-error')).toContainText('Unsupported file type');
 });
 test('both converters expose the complete static SEO article after hydration',async({page})=>{
  for(const slug of ['text-to-json-converter','json-to-text-converter']){
   await page.goto('/tools/'+slug+'/');
   const article=page.locator('#static-seo-content');
   await expect(article).toBeVisible();
   expect(await article.innerText()).toMatch(/Example:/);
   expect(await article.innerText()).toMatch(/Frequently asked questions/);
   expect(await article.locator('h3').count()).toBeGreaterThanOrEqual(5);
   expect(await page.locator('.text-json-tool .seo-content').count()).toBe(0);
  }
 });
 test('editing input invalidates previous output so stale results cannot be downloaded',async({page})=>{
  await page.goto('/tools/text-to-json-converter/');
  await page.locator('#tj-input').fill('first');
  await page.locator('#tj-mode').selectOption('lines');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-status')).toHaveText('Conversion complete. Review the output.');
  await expect(page.locator('#tj-download')).toBeEnabled();
  await page.locator('#tj-input').fill('second');
  await expect(page.locator('#tj-output')).toHaveValue('');
  await expect(page.locator('#tj-download')).toBeDisabled();
 });
 test('SEO articles and converter controls remain usable at 320px and 375px',async({page})=>{
  for(const width of [320,375]){
   await page.setViewportSize({width,height:812});
   for(const slug of ['text-to-json-converter','json-to-text-converter']){
    await page.goto('/tools/'+slug+'/');
    const dimensions=await page.locator('body').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth}));
    const offenders=await page.locator('body').evaluate(body=>Array.from(body.querySelectorAll('*')).map(el=>{const r=el.getBoundingClientRect();return {tag:el.tagName,id:el.id,className:typeof el.className==='string'?el.className:'',left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),scroll:el.scrollWidth,client:el.clientWidth};}).filter(x=>x.right>window.innerWidth+1||x.left< -1).slice(0,12));
    console.log('Mobile overflow diagnostics',{slug,width,dimensions,offenders});
    expect(dimensions.scroll,JSON.stringify({slug,width,offenders})).toBeLessThanOrEqual(dimensions.width+1);
    await expect(page.locator('#tj-convert')).toBeVisible();
    await expect(page.locator('#static-seo-content')).toBeVisible();
   }
  }
 });
 test('copy button copies converted text to the clipboard',async({page})=>{
  await page.context().grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/tools/text-to-json-converter/');
  await page.locator('#tj-input').fill('alpha\nbeta');
  await page.locator('#tj-mode').selectOption('lines');
  await page.locator('#tj-convert').click();
  await expect(page.locator('#tj-status')).toHaveText('Conversion complete. Review the output.');
  const expected=await page.locator('#tj-output').inputValue();
  await page.locator('#tj-copy').click();
  await expect(page.locator('#tj-status')).toHaveText('Output copied.');
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(expected);
 });


test('Text to JSON preserves phone and account identifiers when inferring table values',async({page})=>{
 await page.goto('/tools/text-to-json-converter/');
 await page.locator('#tj-input').fill('phone_number,account_id,quantity\n+1-202-555-0147,1234567890,42');
 await page.locator('#tj-mode').selectOption('table');
 await page.locator('#tj-infer').check();
 await page.locator('#tj-convert').click();
 const result=JSON.parse(await page.locator('#tj-output').inputValue());
 expect(result).toEqual([{phone_number:'+1-202-555-0147',account_id:'1234567890',quantity:42}]);
});

test('Text to JSON exports JSONL as one valid compact record per line',async({page})=>{
 await page.goto('/tools/text-to-json-converter/');
 await page.locator('#tj-input').fill('id,name\n001,Ada\n002,Lin');
 await page.locator('#tj-mode').selectOption('table');
 await page.locator('#tj-output-format').selectOption('jsonl');
 await page.locator('#tj-convert').click();
 const output=await page.locator('#tj-output').inputValue();
 expect(output.split('\n').map(line=>JSON.parse(line))).toEqual([{id:'001',name:'Ada'},{id:'002',name:'Lin'}]);
 await expect(page.locator('#tj-output-title')).toHaveText('JSON Lines output');
 const downloadPromise=page.waitForEvent('download');await page.locator('#tj-download').click();
 expect((await downloadPromise).suggestedFilename()).toBe('converted.jsonl');
});
test('Text to JSON allows downloading a valid empty JSONL result',async({page})=>{
 await page.goto('/tools/text-to-json-converter/');
 await page.locator('#tj-files').setInputFiles({name:'empty.jsonl',mimeType:'application/x-ndjson',buffer:Buffer.from('')});
 await page.locator('#tj-mode').selectOption('jsonl');await page.locator('#tj-output-format').selectOption('jsonl');await page.locator('#tj-convert').click();
 await expect(page.locator('#tj-error')).toBeHidden();await expect(page.locator('#tj-download')).toBeEnabled();
 const downloadPromise=page.waitForEvent('download');await page.locator('#tj-download').click();
 expect((await downloadPromise).suggestedFilename()).toBe('converted.jsonl');
});
test('JSON to Text names JSON Lines downloads with the .jsonl extension',async({page})=>{
 await page.goto('/tools/json-to-text-converter/');await page.locator('#tj-input').fill('[{"id":1},{"id":2}]');
 await page.locator('#tj-mode').selectOption('jsonl');await page.locator('#tj-convert').click();
 const downloadPromise=page.waitForEvent('download');await page.locator('#tj-download').click();
 expect((await downloadPromise).suggestedFilename()).toBe('converted.jsonl');
});
