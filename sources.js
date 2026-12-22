'use strict';
// Public, read-only job feeds. Never send browser credentials or profile data.
const networks={
 arbeitnow:['Arbeitnow','https://www.arbeitnow.com/api/job-board-api',60],
 jobicy:['Jobicy','https://jobicy.com/api/jobs?count=50',60],
 remoteok:['Remote OK','https://remoteok.com/api',60],
 remotive:['Remotive','https://remotive.com/api/remote-jobs',360],
 notion:['Ashby','https://api.ashbyhq.com/posting-api/job-board/notion?includeCompensation=true',60]
};
const leverNames={meesho:'Meesho',cred:'CRED',paytm:'Paytm',drivetrain:'Drivetrain',paytmpayments:'Paytm Payments Services'};
for(const slug of Object.keys(leverNames))networks[slug]=['Lever','https://api.lever.co/v0/postings/'+slug+'?mode=json',60];
networks.paytmpayments[1]+='&location=Kolkata%2C%20West%20Bengal';
networks.ema=['Ashby','https://api.ashbyhq.com/posting-api/job-board/ema',60];
const workerOrigin='https://bemyslaveworker.wingstoflytosky.workers.dev';
const workerPlatforms={Himalayas:'himalayas',Jobicy:'jobicy',Lever:'lever',JSearch:'jsearch',LinkedIn:'linkedin',Indeed:'indeed',Naukri:'naukri'};
const workerPortals=['LinkedIn','Indeed','Naukri'];
const platformNames=['Greenhouse',...new Set(Object.values(networks).map(x=>x[0])),'Himalayas','JSearch',...workerPortals];
const platformOf=j=>(j.manual||j.viaWorker)?(j.source||'Other'):(networks[j.board]?.[0]||'Greenhouse');
const badges={'Remote OK':'RO',Greenhouse:'G',Jobicy:'J',Arbeitnow:'A',Remotive:'R',Ashby:'A',LinkedIn:'in',Indeed:'i',Naukri:'N',Himalayas:'H',JSearch:'JS',Lever:'L'};
function badge(j){
 const name=platformOf(j),mark=badges[name]||name.slice(0,1);
 return '<span class="origin"><span aria-hidden="true" class="stamp s'+platformNames.indexOf(name)+'">'+esc(mark)+'</span>'+esc(name)+'</span>';
}
function applyLink(j){
 const url=safe(j.url);
 return url?'<a class="primary apply" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="Apply for '+esc(j.title)+' at '+esc(j.co)+'">Apply '+ic('external-link')+'</a>':'';
}
async function publicRows(board){
 const [name,url,minutes]=networks[board];
 let cache,reply;
 try{
  cache=await caches.open('jobs-public-v1');
  const hit=await cache.match(url);
  if(hit&&Date.now()-Number(hit.headers.get('x-stored'))<minutes*60000)reply=hit;
 }catch{}
 if(!reply){
  const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(16000)});
  if(!response.ok)throw Error('Feed unavailable');
  const data=await response.text();
  JSON.parse(data);
  reply=new Response(data,{headers:{'x-stored':String(Date.now()),'content-type':'application/json'}});
  try{await cache?.put(url,reply.clone())}catch{}
 }
 const data=await reply.json();
 const items=name==='Lever'?data.map(x=>({
  ...x,title:x.text,url:x.hostedUrl,company:leverNames[board],jobType:x.categories?.commitment,
  location:[...new Set([x.categories?.location,...(x.categories?.allLocations||[]),x.country==='IN'?'India':x.country].filter(Boolean))].join('; '),
  descriptionPlain:[x.descriptionPlain,...(x.lists||[]).map(l=>l.text+'\n'+plain(l.content)),x.additionalPlain].filter(Boolean).join('\n\n')
 })):board==='remoteok'?data.slice(1):board==='arbeitnow'?data.data:data.jobs;
 if(!Array.isArray(items))throw Error('Invalid feed');
 const rows=[],seen=new Set();
 for(const x of items){
  if(x.isListed===false||Date.parse(x.expiryDate)<Date.now())continue;
  const title=x.title||x.jobTitle||x.position,co=board==='ema'?'Ema':board==='notion'?'Notion':x.companyName||x.company_name||x.company;
  const url=safe(x.url||x.jobUrl),key=x.id||x.slug;
  if(!url||!title||!co||!key||seen.has(url))continue;
  seen.add(url);
  const id=board+'-'+encodeURIComponent(String(key)),place=[x.location||x.jobGeo||x.candidate_required_location,...(x.secondaryLocations||[]).map(l=>l.location)].filter(Boolean).join('; ')||'Location unspecified';
  const work=name==='Lever'?({onsite:'On-site',remote:'Remote',hybrid:'Hybrid'}[x.workplaceType]||''):name==='Ashby'?x.workplaceType:board==='arbeitnow'?(x.remote?'Remote':''):'Remote';
  const salary=x.salary||pay(x.salaryMin,x.salaryMax,x.salaryCurrency,x.salaryPeriod)||pay(x.salary_min,x.salary_max)||x.compensation?.compensationTierSummary||'';
  const time=name==='Lever'?Number(x.createdAt):x.created_at?Number(x.created_at)*1000:Date.parse(x.pubDate||x.date||x.publication_date||x.publishedAt);
  const desc=(x.descriptionPlain||plain(x.jobDescription||x.description||'')).slice(0,14000);
  rows.push([id,{id,title,co,place,url,work,time:time||0,posted:time||0,desc,board,source:name,
   tags:[x.category,x.tags,x.jobIndustry,x.categories?.department,x.categories?.team].flat().filter(Boolean).join(' '),salary,
   type:jobType([x.jobType,x.job_types,x.job_type,x.employmentType,title].join(' ')),level:levelOf([x.jobLevel,title].join(' '))}]);
 }
 return rows;
}
function pay(min,max,currency='',period=''){
 if(!Number(min)&&!Number(max))return '';
 return [currency,[min,max].filter(v=>Number(v)>0).map(v=>Number(v).toLocaleString('en-US')).join(' – '),period].filter(Boolean).join(' ');
}
function jobType(text){
 if(/\bintern(ship)?\b/i.test(text))return 'Internship';
 if(/part[ _-]?time/i.test(text))return 'Part-time';
 if(/contract|freelance|temporary/i.test(text))return 'Contract';
 if(/full[ _-]?time/i.test(text))return 'Full-time';
 return '';
}
function levelOf(text){
 if(/\b(intern(ship)?|graduate|entry|junior|jr|fresher)\b/i.test(text))return 'Entry level';
 if(/\b(manager|director|head|vp|lead|principal)\b/i.test(text))return 'Leadership';
 if(/\b(senior|sr|staff)\b/i.test(text))return 'Senior';
 if(/\b(mid|intermediate|ii)\b/i.test(text))return 'Mid-level';
 return '';
}

// The Worker receives only search parameters. Browser profile and credentials stay local.
async function workerRows(input, signal){
 const url=new URL('/api/search',workerOrigin);
 url.search=new URLSearchParams({...input,limit:50});
 const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal});
 const body=await response.json();
 if(!body||!Array.isArray(body.providers)||!Array.isArray(body.jobs))throw Error('Worker unavailable');
 const rows=new Map();
 for(const raw of body.jobs.slice(0,50)){
  if(!raw||typeof raw.id!=='string'||!raw.id||typeof raw.title!=='string'||!raw.title.trim()||typeof raw.co!=='string'||!raw.co.trim())continue;
  const url=safe(raw.url);if(!url)continue;
  if(Number(raw.expires)>0&&Number(raw.expires)<=Date.now())continue;
  const field=(key,max=500)=>typeof raw[key]==='string'?raw[key].slice(0,max):'';
  const id=/^[a-z0-9_-]+-[a-zA-Z0-9_.%~-]+$/.test(raw.id)&&raw.id.length<800?raw.id:'worker-'+encodeURIComponent(raw.id.slice(0,500));
  const source=field('source',80)||'JSearch';
  const board=field('board',40);
  rows.set(id,{id,url,board,source,viaWorker:true,scope:field('scope',40),title:raw.title.slice(0,300),co:raw.co.slice(0,240),place:field('place',600)||'Location unspecified',work:field('work',40),time:Number(raw.time)||0,posted:Number(raw.posted)||0,desc:field('desc',14000),tags:field('tags'),salary:field('salary'),type:jobType(field('type')+' '+raw.title),level:levelOf(field('level')+' '+raw.title)});
 }
 return {rows,providers:body.providers,ok:response.ok&&body.ok===true,partial:body.partial===true};
}
function listingKey(value){
 try{const u=new URL(value);for(const k of [...u.searchParams.keys()])if(k.startsWith('utm_'))u.searchParams.delete(k);u.hash='';return u.href}catch{return value}
}
