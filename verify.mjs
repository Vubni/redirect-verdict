import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {compare,fixtures} from './core.mjs';

assert.equal(compare(...fixtures['case-a']).decision,'block');
assert.equal(compare(...fixtures['case-b']).decision,'clean');
assert.equal(compare([fixtures['case-a'][0][0],fixtures['case-a'][0][0]],[]).decision,'invalid_input');
assert.equal(compare([],[{domain:'go.example',slug:'x',target:'javascript:abc',status:302}]).decision,'invalid_input');

const child=spawn(process.execPath,['server.mjs'],{stdio:['pipe','pipe','inherit']});
const timer=setTimeout(()=>{child.kill(); process.exitCode=1;},5000);
const rows=createInterface({input:child.stdout})[Symbol.asyncIterator]();
let id=0;
async function request(method,params){
  child.stdin.write(JSON.stringify({jsonrpc:'2.0',id:++id,method,params})+'\n');
  const msg=JSON.parse((await rows.next()).value);
  assert.equal(msg.id,id);
  assert.ifError(msg.error);
  return msg.result;
}
try{
  assert.equal((await request('initialize',{protocolVersion:'2025-06-18'})).serverInfo.name,'redirect-verdict');
  child.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
  assert.equal((await request('tools/list')).tools[0].name,'audit_fixture');
  for(const fixture of Object.keys(fixtures)){
    const result=await request('tools/call',{name:'audit_fixture',arguments:{fixture}});
    assert.deepEqual(JSON.parse(result.content[0].text),compare(...fixtures[fixture]));
  }
  console.log('4 core checks and both MCP fixture calls passed.');
}finally{
  clearTimeout(timer);
  child.stdin.end();
}
