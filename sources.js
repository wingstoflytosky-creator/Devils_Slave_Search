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
const platformNames=['Greenhouse',...new Set(Object.values(networks).map(x=>x[0]))];
const platformOf=j=>j.manual?(j.source||'Other'):(networks[j.board]?.[0]||'Greenhouse');
const badges={'Remote OK':'RO',Greenhouse:'G',Jobicy:'J',Arbeitnow:'A',Remotive:'R',Ashby:'A',LinkedIn:'in',Indeed:'i',Naukri:'N'};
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
