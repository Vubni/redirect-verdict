const campaignKeys = new Set(['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id']);
const statuses = new Set([301,302,303,307,308]);
function indexed(rows) {
  if (!Array.isArray(rows) || rows.length > 5000) throw new Error('Expected up to 5,000 link records.');
  const map = new Map();
  for (const [i,r] of rows.entries()) {
    if (!r || typeof r.domain !== 'string' || typeof r.slug !== 'string' || typeof r.target !== 'string' || !statuses.has(r.status))
      throw new Error('Invalid link record at row '+(i+1));
    const domain = r.domain.toLowerCase().trim().replace(/\.$/,'');
    if (!domain || !r.slug.trim()) throw new Error('Missing link key at row '+(i+1));
    const key = JSON.stringify([domain,r.slug]);
    if (map.has(key)) throw new Error('Duplicate link key: '+domain+'/'+r.slug);
    let url;
    try {url=new URL(r.target);} catch {throw new Error('Invalid URL at row '+(i+1));}
    if (!['http:','https:'].includes(url.protocol) || url.username || url.password)
      throw new Error('Use an HTTP(S) URL without credentials at row '+(i+1));
    const query=[], campaign=[];
    for (const pair of url.searchParams) (campaignKeys.has(pair[0]) ? campaign:query).push(JSON.stringify(pair));
    url.search='';
    map.set(key,{domain,slug:r.slug,target:JSON.stringify([url.href,query]),campaign:JSON.stringify(campaign.sort()),status:r.status});
  }
  return map;
}
export function compare(before,after) {
  let a,b;
  try {a=indexed(before); b=indexed(after);} catch(e) {return {decision:'invalid_input',error:e.message};}
  const findings=[];
  for(const key of [...new Set([...a.keys(),...b.keys()])].sort()){
    const x=a.get(key), y=b.get(key);
    const add=(kind)=>findings.push({domain:(x??y).domain,slug:(x??y).slug,kind});
    if(!x) add('extra_link');
    else if(!y) add('missing_link');
    else {
      if(x.target!==y.target) add('destination_changed');
      if(x.campaign!==y.campaign) add('campaign_changed');
      if(x.status!==y.status) add('redirect_status_changed');
    }
  }
  return {decision:findings.length?'block':'clean',findings,before_count:a.size,after_count:b.size};
}
const baseline=[
  {domain:'go.example',slug:'sale',target:'https://store.example/sale?utm_source=mail',status:302},
  {domain:'go.example',slug:'help',target:'https://store.example/help',status:301}
];
export const fixtures = Object.freeze({
  'case-a':[baseline,[{domain:'go.example',slug:'sale',target:'https://store.example/offers',status:307}]],
  'case-b':[baseline,[...baseline].reverse()]
});
