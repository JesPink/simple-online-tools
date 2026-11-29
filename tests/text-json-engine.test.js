import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseTextToJson,parseDelimited,convertJsonToText,parseJsonExact,stringifyParsedJson,validateFiles} from '../src/shared/text-json/engine.js';

test('lines mode preserves text and ignores empty lines',()=>{
 assert.deepEqual(parseTextToJson('alpha\n\nbeta',{mode:'lines'}).value,['alpha','beta']);
});
test('key-value mode splits only at the first separator and handles records',()=>{
 assert.deepEqual(parseTextToJson('url=https://example.com/a:b\nname=Ada\n\nurl=https://other.test\nname=Lin',{mode:'key-value'}).value,[{url:'https://example.com/a:b',name:'Ada'},{url:'https://other.test',name:'Lin'}]);
});
test('duplicate key policies work',()=>{
 assert.deepEqual(parseTextToJson('a=1\na=2',{mode:'key-value',duplicateKeys:'first'}).value,{a:'1'});
 assert.deepEqual(parseTextToJson('a=1\na=2',{mode:'key-value',duplicateKeys:'last'}).value,{a:'2'});
 assert.deepEqual(parseTextToJson('a=1\na=2',{mode:'key-value',duplicateKeys:'array'}).value,{a:['1','2']});
 assert.throws(()=>parseTextToJson('a=1\na=2',{mode:'key-value',duplicateKeys:'error'}),/Duplicate key/);
});
test('CSV parser supports quoted delimiters, escaped quotes and CRLF',()=>{
 const result=parseTextToJson('name,note\r\nAda,"hello, ""world"""\r\nLin,"two\nlines"\r\n',{mode:'table',delimiter:','});
 assert.equal(result.value[0].note,'hello, "world"');
 assert.equal(result.value[1].note,'two\nlines');
});
test('duplicate and empty table headers are made unique and warned',()=>{
 const result=parseDelimited(',name,name\nx,A,B',',');
 assert.deepEqual(result.value,[{column_1:'x',name:'A',name_2:'B'}]);
 assert.ok(result.warnings.some(w=>w.includes('Duplicate column')));
});
test('ragged table rows warn and safely fill missing cells',()=>{
 const result=parseTextToJson('a,b\n1\n2,3,4',{mode:'table',delimiter:','});
 assert.deepEqual(result.value,[{a:'1',b:''},{a:'2',b:'3'}]);
 assert.equal(result.warnings.length,2);
});
test('type inference keeps leading zeros and unsafe long integers as strings',()=>{
 const result=parseTextToJson('code=00123\nphone=+15551234567\nid=9007199254740993\nactive=true\nempty=null\ncount=42',{mode:'key-value',inferTypes:true});
 assert.equal(result.value.code,'00123');assert.equal(result.value.phone,'+15551234567');assert.equal(result.value.id,'9007199254740993');
 assert.equal(result.value.active,true);assert.equal(result.value.empty,null);assert.equal(result.value.count,42);
});
test('auto mode identifies key-value, CSV and JSON Lines inputs',()=>{
 assert.deepEqual(parseTextToJson('x=1\ny=2',{mode:'auto'}).value,{x:'1',y:'2'});
 assert.deepEqual(parseTextToJson('a,b\n1,2',{mode:'auto'}).value,[{a:'1',b:'2'}]);
 assert.equal(stringifyParsedJson(parseTextToJson('{"a":1}\n{"b":2}',{mode:'auto'}).value,0),'[{"a":1},{"b":2}]');
});
test('auto mode recognizes semicolon and pipe-delimited tables',()=>{
 assert.deepEqual(parseTextToJson('name;score\nAda;4',{mode:'auto'}).value,[{name:'Ada',score:'4'}]);
 assert.deepEqual(parseTextToJson('name|score\nLin|5',{mode:'auto'}).value,[{name:'Lin',score:'5'}]);
});
test('auto mode recognizes a single JSON object as one JSON Lines record',()=>{
 assert.equal(stringifyParsedJson(parseTextToJson('{"id":1}',{mode:'auto'}).value,0),'[{"id":1}]');
});
test('JSON-to-text accepts one-line and multi-line JSONL file content',()=>{
 assert.ok(convertJsonToText('{"id":1}',{mode:'outline',inputFormat:'jsonl'}).includes('"id": 1'));
 assert.ok(convertJsonToText('{"id":1}\n{"id":2}',{mode:'outline'}).includes('"id": 2'));
});
test('raw mode returns the exact text as a JSON string value',()=>{
 const text='hello\nworld  ';
 assert.equal(parseTextToJson(text,{mode:'raw'}).value,text);
 assert.equal(stringifyParsedJson(parseTextToJson(text,{mode:'raw'}).value),JSON.stringify(text,null,2));
});
test('JSON Lines reports the failing source line',()=>{
 assert.throws(()=>parseTextToJson('{"a":1}\nnope',{mode:'jsonl'}),/line 2/);
});
test('JSON parser reports line and column for invalid JSON',()=>{
 assert.throws(()=>convertJsonToText('{\n "x": ]',{mode:'outline'}),/line 2, column/);
});
test('JSON-to-text modes flatten nested values and preserve empty containers',()=>{
 const json='{"user":{"name":"Ada","tags":["dev","ops"],"empty":[]},"enabled":true,"nil":null}';
 assert.match(convertJsonToText(json,{mode:'flatten'}),/user\.tags\[1\]\tops/);
 assert.match(convertJsonToText(json,{mode:'key-value'}),/enabled = true/);
 assert.match(convertJsonToText(json,{mode:'keys'}),/user\.name/);
 assert.match(convertJsonToText(json,{mode:'values'}),/null/);
});
test('JSON Lines output is compact and preserves large numeric tokens exactly',()=>{
 const text=convertJsonToText('[{"id":900719925474099312345},{"ok":true}]',{mode:'jsonl'});
 assert.equal(text,'{"id":900719925474099312345}\n{"ok":true}');
});
test('pretty JSON output preserves large numeric tokens and special object keys',()=>{
 const output=convertJsonToText('{"__proto__":{"safe":true},"n":123456789012345678901234567890}',{mode:'outline'});
 assert.match(output,/"__proto__":/);assert.match(output,/123456789012345678901234567890/);
});
test('JSONL output requires an array root',()=>{
 assert.throws(()=>convertJsonToText('{"a":1}',{mode:'jsonl'}),/top-level JSON array/);
});
test('file validation rejects unsupported extensions',()=>{
 assert.throws(()=>validateFiles([{name:'report.pdf',size:100}],'to-json'),/Unsupported file type/);
});
