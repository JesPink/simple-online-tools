const encoder = new TextEncoder();
const RAW_NUMBER = Symbol('rawJsonNumber');
const MAX_JSON_DEPTH = 200;
const makeRawNumber = value => Object.defineProperty(Object.create(null), RAW_NUMBER, { value });
const isRawNumber = value => value !== null && typeof value === 'object' && Object.hasOwn(value, RAW_NUMBER);
export const MAX_TEXT_BYTES = 5 * 1024 * 1024;
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_TOTAL_FILE_BYTES = 20 * 1024 * 1024;
const SUPPORTED_TEXT = new Set(['txt','text','csv','tsv','jsonl','ndjson','log','env','ini','md']);
const SUPPORTED_JSON = new Set(['json','jsonl','ndjson']);
export function validateFiles(files, kind) {
  let total=0;
  for(const file of files){const ext=file.name.split('.').pop().toLowerCase();const allowed=kind==='to-json'?SUPPORTED_TEXT:SUPPORTED_JSON;
    if(!allowed.has(ext))throw new Error('Unsupported file type: '+file.name+'. Supported: '+[...allowed].join(', ').toUpperCase()+'.');
    if(file.size>MAX_FILE_BYTES)throw new Error(file.name+' exceeds the 5 MB per-file limit.');total+=file.size;}
  if(total>MAX_TOTAL_FILE_BYTES)throw new Error('Selected files exceed the 20 MB combined file limit.');return true;
}
export function checkTextSize(text,maxBytes=MAX_TEXT_BYTES){if(encoder.encode(String(text)).byteLength>maxBytes)throw new Error('Input exceeds the '+(maxBytes/1024/1024)+' MB limit. Split it into smaller parts.');}
function inferScalar(value, fieldName = ''){
  const rawKey = String(fieldName).trim();
  const key = rawKey.toLowerCase().replace(/[^a-z0-9]/g, '');
  const idLike = key === 'id'
    || ['userid', 'customerid', 'accountid', 'orderid', 'productid', 'invoiceid', 'transactionid', 'recordid', 'externalid', 'internalid', 'trackingid', 'contactid'].includes(key)
    || /(?:[_\s-]id)$/i.test(rawKey)
    || /[a-z]Id$/.test(rawKey)
    || /ID$/.test(rawKey);
  const identifierLike = key.includes('phone') || key.includes('mobile') || key.includes('telephone') || key.includes('fax') || key.includes('postal') || key.includes('postcode') || key.includes('zipcode') || key === 'zip' || idLike || key.includes('identifier') || key.includes('account') || key.includes('card') || key.includes('sku') || key.includes('serial') || key.includes('tracking') || key.includes('iban') || key.includes('swift') || key.includes('routing') || key.includes('sortcode') || key === 'code' || key.endsWith('code');
  if (identifierLike) return value;
  const text=String(value).trim();if(text==='')return value;
  if(/^(true|false)$/i.test(text))return text.toLowerCase()==='true';if(/^null$/i.test(text))return null;
  if(/^[+-]?0\d+/.test(text)||/^\+/.test(text)||/^\d{15,}$/.test(text))return value;
  if(/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(text)){const number=Number(text);if(Number.isFinite(number)&&(!Number.isInteger(number)||Number.isSafeInteger(number))&&String(number)===text)return number;}
  return value;
}
function splitKeyValue(line,separator){const i=line.indexOf(separator);return i<0?null:[line.slice(0,i).trim(),line.slice(i+separator.length).trim()];}
function assignKey(target,key,value,policy,warnings,lineNo){
  if(!key){warnings.push('Line '+lineNo+': empty key was ignored.');return;}
  if(!Object.prototype.hasOwnProperty.call(target,key)){Object.defineProperty(target,key,{value,writable:true,enumerable:true,configurable:true});return;}
  warnings.push('Line '+lineNo+': duplicate key "'+key+'".');
  if(policy==='error')throw new Error('Duplicate key "'+key+'" on line '+lineNo+'.');
  if(policy==='first')return;
  if(policy==='array'){if(!Array.isArray(target[key])||!target[key].__duplicateValues){const values=[target[key],value];Object.defineProperty(values,'__duplicateValues',{value:true});target[key]=values;}else target[key].push(value);return;}
  Object.defineProperty(target,key,{value,writable:true,enumerable:true,configurable:true});
}
export function parseDelimited(text,delimiter,options={}){
  const rows=[];let row=[];let cell='';let quoted=false;let afterQuote=false;
  const input=String(text).replace(/^\uFEFF/,'');
  for(let i=0;i<input.length;i++){
    const ch=input[i];
    if(quoted){
      if(ch==='"'&&input[i+1]==='"'){cell+='"';i++;}
      else if(ch==='"'){quoted=false;afterQuote=true;}
      else cell+=ch;
    }else if(afterQuote){
      if(ch===delimiter){row.push(cell);cell='';afterQuote=false;}
      else if(ch==='\n'){row.push(cell);rows.push(row);row=[];cell='';afterQuote=false;}
      else if(ch==='\r'&&input[i+1]==='\n'){/* CRLF is consumed by the following newline branch */}
      else if(ch===' '||ch==='\t'){}
      else throw new Error('Unexpected character after a closing quote in a delimited field.');
    }else if(ch==='"'){
      if(cell!=='')throw new Error('Unexpected quote inside an unquoted delimited field.');
      quoted=true;
    }else if(ch===delimiter){row.push(cell);cell='';}
    else if(ch==='\n'){row.push(cell.replace(/\r$/,''));rows.push(row);row=[];cell='';}
    else cell+=ch;
  }
  if(quoted)throw new Error('Unclosed quoted field in delimited text.');
  if(cell!==''||row.length||afterQuote) {row.push(cell.replace(/\r$/,''));rows.push(row);}
  while(rows.length&&rows[rows.length-1].every(v=>v===''))rows.pop();
  if(!rows.length)return {value:[],warnings:[]};
  const rawHeaders=rows.shift();
  const headers=rawHeaders.map((h,i)=>h.trim()||'column_'+(i+1));
  const used=new Set();
  const unique=headers.map(base=>{
    let candidate=base,suffix=2;
    while(used.has(candidate)){candidate=base+'_'+suffix;suffix++;}
    used.add(candidate);return candidate;
  });
  const warnings=[];
  if(rawHeaders.some(h=>!h.trim()))warnings.push('Empty column names were replaced with column_1, column_2, and so on.');
  if(headers.some((h,i)=>h!==unique[i]))warnings.push('Duplicate column names were made unique with numeric suffixes.');
  const value=rows.filter(r=>r.some(v=>v!=='')).map((r,index)=>{
    if(r.length!==unique.length)warnings.push('Row '+(index+2)+' has '+r.length+' cells; expected '+unique.length+'. Missing cells are empty and extra cells are ignored.');
    return Object.fromEntries(unique.map((h,i)=>[h,options.inferTypes?inferScalar(r[i]??'', unique[i]):(r[i]??'')]));
  });
  return {value,warnings};
}
function detectDelimiter(text){
  const first=String(text).split(/\r?\n/).find(line=>line.trim())||'';
  const candidates=[',','\t',';','|'];let best=null,max=0;
  for(const delimiter of candidates){
    let count=0,quoted=false;
    for(let i=0;i<first.length;i++){
      const ch=first[i];
      if(ch==='"'){
        if(quoted&&first[i+1]==='"'){i++;continue;}
        quoted=!quoted;
      }else if(ch===delimiter&&!quoted)count++;
    }
    if(count>max){best=delimiter;max=count;}
  }
  return best;
}
export function parseTextToJson(text,options={}){
  checkTextSize(text,options.maxBytes||MAX_TEXT_BYTES);const mode=options.mode||'auto';const warnings=[];const input=String(text??'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  const infer=!!options.inferTypes;
  if(mode==='raw')return {value:input,warnings};
  if(mode==='jsonl'){const lines=input.split('\n').map((line,i)=>({line,i})).filter(x=>x.line.trim());return {value:lines.map(({line,i})=>{try{return parseJsonExact(line).value;}catch(e){throw new Error('JSON Lines error on line '+(i+1)+': '+e.message);}}),warnings};}
  if(mode==='lines')return {value:input.split('\n').filter(line=>line.length>0).map(line=>infer?inferScalar(line):line),warnings};
  if(mode==='key-value'){const records=[];let current={};const flush=()=>{if(Object.keys(current).length){records.push(current);current={};}};
    input.split('\n').forEach((line,index)=>{if(!line.trim()){flush();return;}const trimmed=line.trim();if(/^[#;]/.test(trimmed))return;const pair=splitKeyValue(trimmed,'=')||splitKeyValue(trimmed,':');if(!pair){warnings.push('Line '+(index+1)+': expected key=value or key:value; line skipped.');return;}const [key,raw]=pair;assignKey(current,key,infer?inferScalar(raw,key):raw,options.duplicateKeys||'last',warnings,index+1);});flush();return {value:records.length===1?records[0]:records,warnings};}
  if(mode==='table'){const delimiter=options.delimiter==='auto'?(detectDelimiter(input)||','):(options.delimiter||',');return parseDelimited(input,delimiter,{inferTypes:infer});}
  if(mode==='auto'){const lines=input.split('\n').filter(line=>line.trim());if(!lines.length)return {value:[],warnings};
    let documentError;try{return {value:parseJsonExact(input).value,warnings};}catch(error){documentError=error;}
    if(lines.length>1&&lines.every(line=>{try{parseJsonExact(line);return true;}catch{return false;}}))return parseTextToJson(input,{...options,mode:'jsonl'});
    if(/^[\{\[]/.test(input.trim()))throw documentError;
    const detectedDelimiter=detectDelimiter(input);if(lines.length>1&&detectedDelimiter&&lines[0].includes(detectedDelimiter)&&[',','\t',';','|'].includes(detectedDelimiter))return parseTextToJson(input,{...options,mode:'table',delimiter:detectedDelimiter});
    if(lines.every(line=>splitKeyValue(line,'=')||splitKeyValue(line,':')))return parseTextToJson(input,{...options,mode:'key-value'});
    return parseTextToJson(input,{...options,mode:'lines'});}
  throw new Error('Choose a supported conversion mode.');
}
class ExactJsonParser{
  constructor(text){this.s=String(text);this.i=0;}
  error(message){const before=this.s.slice(0,this.i);const line=before.split('\n').length;const col=this.i-(before.lastIndexOf('\n')+1)+1;throw new Error(message+' at line '+line+', column '+col+'.');}
  ws(){while(this.i<this.s.length&&/\s/.test(this.s[this.i]))this.i++;}
  parse(){this.ws();const v=this.value(0);this.ws();if(this.i!==this.s.length)this.error('Unexpected character');return v;}
  value(depth=0){if(depth>MAX_JSON_DEPTH)this.error('JSON nesting exceeds the supported maximum depth of '+MAX_JSON_DEPTH);this.ws();const c=this.s[this.i];if(c==='"')return this.string();if(c==='{')return this.object(depth);if(c==='[')return this.array(depth);if(this.s.startsWith('true',this.i)){this.i+=4;return true;}if(this.s.startsWith('false',this.i)){this.i+=5;return false;}if(this.s.startsWith('null',this.i)){this.i+=4;return null;}const m=this.s.slice(this.i).match(/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/);if(m){this.i+=m[0].length;return makeRawNumber(m[0]);}this.error('Expected a JSON value');}
  string(){const start=this.i++;while(this.i<this.s.length){if(this.s[this.i]==='\\'){this.i+=2;continue;}if(this.s[this.i++]==='"'){try{return JSON.parse(this.s.slice(start,this.i));}catch{this.error('Invalid string escape');}}}this.error('Unterminated string');}
  object(depth){this.i++;this.ws();const out=Object.create(null);if(this.s[this.i]==='}'){this.i++;return out;}while(this.i<this.s.length){this.ws();if(this.s[this.i]!=='"')this.error('Expected an object key');const key=this.string();if(Object.hasOwn(out,key))this.error('Duplicate JSON object key "'+key+'"');this.ws();if(this.s[this.i++]!==':')this.error('Expected colon');out[key]=this.value(depth+1);this.ws();const c=this.s[this.i++];if(c==='}')return out;if(c!==',')this.error('Expected comma or closing brace');}this.error('Unterminated object');}
  array(depth){this.i++;this.ws();const out=[];if(this.s[this.i]===']'){this.i++;return out;}while(this.i<this.s.length){out.push(this.value(depth+1));this.ws();const c=this.s[this.i++];if(c===']')return out;if(c!==',')this.error('Expected comma or closing bracket');}this.error('Unterminated array');}
}
export function parseJsonExact(text){return {value:new ExactJsonParser(text).parse()};}
function displayValue(v){return isRawNumber(v)?v[RAW_NUMBER]:v===null?'null':typeof v==='object'?'':String(v);}
function pathPart(k){return /^[A-Za-z_$][\w$]*$/.test(k)?'.'+k:'['+JSON.stringify(k)+']';}
function walk(v,path,rows){
  if(isRawNumber(v)){rows.push({path,value:displayValue(v)});return;}
  if(Array.isArray(v)){if(!v.length){rows.push({path,value:'[]'});return;}v.forEach((x,i)=>walk(x,path+'['+i+']',rows));return;}
  if(v&&typeof v==='object'){const keys=Object.keys(v);if(!keys.length){rows.push({path,value:'{}'});return;}for(const k of keys)walk(v[k],path?path+pathPart(k):k,rows);return;}
  rows.push({path,value:displayValue(v)});
}
function exactStringify(v,space=2,depth=0){
 if(isRawNumber(v))return v[RAW_NUMBER];
 if(v===null||typeof v!=='object')return JSON.stringify(v);
 if(space===0){if(Array.isArray(v))return '['+v.map(x=>exactStringify(x,0,0)).join(',')+']';return '{'+Object.keys(v).map(k=>JSON.stringify(k)+':'+exactStringify(v[k],0,0)).join(',')+'}';}
 const indent=' '.repeat(space*depth),next=' '.repeat(space*(depth+1));
 if(Array.isArray(v)){if(!v.length)return '[]';return '[\n'+v.map(x=>next+exactStringify(x,space,depth+1)).join(',\n')+'\n'+indent+']';}
 const keys=Object.keys(v);if(!keys.length)return '{}';return '{\n'+keys.map(k=>next+JSON.stringify(k)+': '+exactStringify(v[k],space,depth+1)).join(',\n')+'\n'+indent+'}';
}
export function stringifyParsedJson(value,space=2){return exactStringify(value,space,0);}
export function stringifyJsonLines(value){
  const records=Array.isArray(value)?value:[value];
  return records.map(record=>exactStringify(record,0)).join('\n');
}
export function convertJsonToText(text,options={}){
  checkTextSize(text,options.maxBytes||MAX_TEXT_BYTES);
  let root;
  const source=String(text).replace(/^\uFEFF/,'');
  if(options.inputFormat==='jsonl'){
    const lines=source.split(/\r?\n/).filter(line=>line.trim());
    root=lines.map((line,index)=>{try{return parseJsonExact(line).value;}catch(error){throw new Error('JSON Lines error on line '+(index+1)+': '+error.message);}});
  }else{
    try{root=parseJsonExact(source).value;}
    catch(error){
      const lines=source.split(/\r?\n/).filter(line=>line.trim());
      if(lines.length<2)throw error;
      try{root=lines.map(line=>parseJsonExact(line).value);}
      catch{throw error;}
    }
  }
  const mode=options.mode||'outline';const rows=[];walk(root,'',rows);
  if(mode==='jsonl'){if(!Array.isArray(root))throw new Error('JSON Lines output requires a top-level JSON array.');return root.map(v=>exactStringify(v,0)).join('\n');}
  if(mode==='keys')return rows.filter(r=>r.path).map(r=>r.path).join('\n');
  if(mode==='values')return rows.map(r=>r.value).join('\n');
  if(mode==='key-value')return rows.map(r=>(r.path||'$')+' = '+r.value).join('\n');
  if(mode==='flatten')return rows.map(r=>(r.path||'$')+'\t'+r.value).join('\n');
  if(mode==='outline')return exactStringify(root,2);
  throw new Error('Choose a supported JSON-to-text output format.');
}
