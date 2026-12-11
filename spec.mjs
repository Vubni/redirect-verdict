import { compare, fixtures } from './core.mjs';
export const tool={
  name:'audit_fixture',
  description:'Audit a synthetic snapshot migration; no URLs are fetched.',
  inputSchema:{type:'object',properties:{fixture:{type:'string',enum:Object.keys(fixtures)}},required:['fixture'],additionalProperties:false}
};
const auditTool={"name":"audit_snapshots","description":"Compare supplied link exports by domain and slug; never fetches URLs.","inputSchema":{"type":"object","properties":{"before":{"type":"array","items":{"type":"object","properties":{"domain":{"type":"string"},"slug":{"type":"string"},"target":{"type":"string"},"status":{"type":"integer","enum":[301,302,303,307,308]}},"required":["domain","slug","target","status"]},"maxItems":5000},"after":{"type":"array","items":{"type":"object","properties":{"domain":{"type":"string"},"slug":{"type":"string"},"target":{"type":"string"},"status":{"type":"integer","enum":[301,302,303,307,308]}},"required":["domain","slug","target","status"]},"maxItems":5000}},"required":["before","after"],"additionalProperties":false}};
export function handle(m){
  if (m.id===undefined) return null;
  let result;
  const fail=(code,message)=>({jsonrpc:'2.0',id:m.id,error:{code,message}});
  switch(m.method){
    case 'initialize': {
      const known=['2024-11-05','2025-03-26','2025-06-18','2025-11-25'];
      const version=m.params?.protocolVersion;
      result={protocolVersion:known.includes(version)?version:'2025-11-25',serverInfo:{name:'redirect-verdict',version:'0.2.0'},capabilities:{tools:{}}};break;
    }
    case 'ping':result={}; break;
    case 'tools/list':result={tools:[tool,auditTool]};break;
    case 'tools/call': {
      if(m.params?.name === auditTool.name){
 const args=m.params.arguments??{};
 result={content:[{type:'text',text:JSON.stringify(compare(args.before,args.after))}]};break;
 }
 const name=m.params?.arguments?.fixture;
      if(m.params?.name!==tool.name || !Object.hasOwn(fixtures,name)) return fail(-32602,'Unknown tool or fixture');
      result={content:[{type:'text',text:JSON.stringify(compare(...fixtures[name]))}]};break;
    }
    default:return fail(-32601,'Method not found');
  }
  return {jsonrpc:'2.0',id:m.id,result};
}
