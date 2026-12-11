import {createInterface} from 'node:readline';
import {handle} from './spec.mjs';
for await (const line of createInterface({input:process.stdin})) {
  try {
    const response=handle(JSON.parse(line));
    if(response) process.stdout.write(JSON.stringify(response)+'\n');
  } catch {
    process.stdout.write(JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid request'}})+'\n');
  }
}
