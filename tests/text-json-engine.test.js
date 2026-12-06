import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseTextToJson,parseDelimited,convertJsonToText,parseJsonExact,stringifyParsedJson,stringifyJsonLines,validateFiles} from '../src/shared/text-json/engine.js';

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
 assert.throws(()=>parseTextToJson('{"role":"user","role":"admin"}',{mode:'auto'}),/Duplicate JSON object key/);
});
test('auto mode recognizes semicolon and pipe-delimited tables',()=>{
 assert.deepEqual(parseTextToJson('name;score\nAda;4',{mode:'auto'}).value,[{name:'Ada',score:'4'}]);
 assert.deepEqual(parseTextToJson('name|score\nLin|5',{mode:'auto'}).value,[{name:'Lin',score:'5'}]);
});
test('auto mode distinguishes JSON documents from multi-record JSON Lines',()=>{
 assert.equal(stringifyParsedJson(parseTextToJson('{"id":1}',{mode:'auto'}).value,0),'{"id":1}');
 assert.equal(stringifyParsedJson(parseTextToJson('{\n "id":1\n}',{mode:'auto'}).value,0),'{"id":1}');
 assert.equal(stringifyParsedJson(parseTextToJson('{"a":1}\n{"b":2}',{mode:'auto'}).value,0),'[{"a":1},{"b":2}]');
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

test('raw numeric token marker cannot collide with ordinary JSON object keys',()=>{
 const input='{"__rawNumber":"ordinary text","value":900719925474099312345}';
 const output=convertJsonToText(input,{mode:'outline'});
 assert.equal(JSON.parse(output).__rawNumber,'ordinary text');
 assert.ok(output.includes('900719925474099312345'));
 assert.match(convertJsonToText(input,{mode:'flatten'}),/__rawNumber\tordinary text/);
});
test('JSON parser rejects duplicate object keys rather than silently discarding values',()=>{
 assert.throws(()=>convertJsonToText('{"role":"user","role":"admin"}',{mode:'outline'}),/Duplicate JSON object key/);
});
test('JSON parser reports a controlled error for excessive nesting',()=>{
 const nested='['.repeat(202)+'0'+']'.repeat(202);
 assert.throws(()=>convertJsonToText(nested,{mode:'outline'}),/maximum depth of 200/);
});
test('CSV header suffixes cannot collide with existing header names',()=>{
 const parsed=parseDelimited('name,name,name_2\nAda,Lin,Max',',');
 assert.deepEqual(parsed.value,[{name:'Ada',name_2:'Lin',name_2_2:'Max'}]);
 assert.ok(parsed.warnings.some(w=>w.includes('Duplicate column')));
});
test('empty CSV headers are replaced with visible warnings',()=>{
 const parsed=parseDelimited(',name\n001,Ada',',');
 assert.deepEqual(parsed.value,[{column_1:'001',name:'Ada'}]);
 assert.ok(parsed.warnings.some(w=>w.includes('Empty column names')));
});
test('auto delimiter detection ignores separators inside quoted header fields',()=>{
 const parsed=parseTextToJson('"name, alias",note\n"Ada, A.","works, well"',{mode:'auto'});
 assert.deepEqual(parsed.value,[{'name, alias':'Ada, A.','note':'works, well'}]);
});
test('CSV parser rejects malformed quotes instead of silently altering cells',()=>{
 assert.throws(()=>parseDelimited('name,note\nAda,"unfinished',','),/Unclosed quoted field/);
 assert.throws(()=>parseDelimited('name,note\nAda,un"closed',','),/Unexpected quote/);
 assert.throws(()=>parseDelimited('name,note\nAda,"quoted"x',','),/after a closing quote/);
});
test('file validation enforces extension and per-file and combined size limits',()=>{
 assert.throws(()=>validateFiles([{name:'big.txt',size:5*1024*1024+1}],'to-json'),/5 MB per-file limit/);
 assert.throws(()=>validateFiles([{name:'a.txt',size:5*1024*1024},{name:'b.txt',size:5*1024*1024},{name:'c.txt',size:5*1024*1024},{name:'d.txt',size:5*1024*1024},{name:'e.txt',size:1}],'to-json'),/20 MB combined file limit/);
 assert.equal(validateFiles([{name:'ok.csv',size:10},{name:'ok.md',size:10}],'to-json'),true);
});

test('table parser handles tab-delimited headers and values',()=>{
 const parsed=parseTextToJson('id\tname\n001\tAda',{mode:'table',delimiter:'\t'});
 assert.deepEqual(parsed.value,[{id:'001',name:'Ada'}]);
});

test('auto mode does not mistake commas inside quoted line values for a table delimiter',()=>{
 const parsed=parseTextToJson('"red, blue"\n"green, gold"',{mode:'auto'});
 assert.deepEqual(parsed.value,['red, blue','green, gold']);
});

test('type inference preserves phone, account, postal and identifier fields by header',()=>{
 const keyValue=parseTextToJson('phone=+1-202-555-0147\naccount_number=1234567890\nuserId=123456789\nsubscriptionId=000123\nsubscription-id=000789\ncustomerID=000456\npostal_code=02108\nvalid=true\ngrid=42\nquantity=42',{mode:'key-value',inferTypes:true}).value;
 assert.equal(keyValue.phone,'+1-202-555-0147');
 assert.equal(keyValue.account_number,'1234567890');
 assert.equal(keyValue.userId,'123456789');
 assert.equal(keyValue.subscriptionId,'000123');
 assert.equal(keyValue['subscription-id'],'000789');
 assert.equal(keyValue.customerID,'000456');
 assert.equal(keyValue.postal_code,'02108');
 assert.equal(keyValue.valid,true);
 assert.equal(keyValue.grid,42);
 assert.equal(keyValue.quantity,42);
 const table=parseTextToJson('phone_number,account_id,valid,quantity\n9725550101,1234567890,true,42',{mode:'table',inferTypes:true}).value;
 assert.equal(table[0].phone_number,'9725550101');
 assert.equal(table[0].account_id,'1234567890');
 assert.equal(table[0].valid,true);
 assert.equal(table[0].quantity,42);
});

test('Text-to-JSON JSONL serializer writes one compact record per line and preserves exact numeric tokens',()=>{
 const parsed=parseTextToJson('id,value\n001,900719925474099312345\n002,true',{mode:'table',inferTypes:false});
 const jsonl=stringifyJsonLines(parsed.value);
 assert.equal(jsonl,'{"id":"001","value":"900719925474099312345"}\n{"id":"002","value":"true"}');
 assert.deepEqual(jsonl.split('\n').map(line=>JSON.parse(line)),[{id:'001',value:'900719925474099312345'},{id:'002',value:'true'}]);
});
test('Text-to-JSON JSONL serializer handles object, scalar and empty-array roots',()=>{
 assert.equal(stringifyJsonLines({ok:true}),'{"ok":true}');
 assert.equal(stringifyJsonLines('plain text'),'"plain text"');
 assert.equal(stringifyJsonLines([]),'');
 const exact=parseJsonExact('[{\"id\":900719925474099312345}]').value;
 assert.equal(stringifyJsonLines(exact),' {\"id\":900719925474099312345}'.trim());
});
test('JSON-to-Text JSONL output remains compact and preserves exact numeric tokens',()=>{
 assert.equal(convertJsonToText('[{"id":900719925474099312345},{"ok":true}]',{mode:'jsonl'}),'{"id":900719925474099312345}\n{"ok":true}');
});
