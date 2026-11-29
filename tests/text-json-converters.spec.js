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
});
