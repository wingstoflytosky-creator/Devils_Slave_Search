'use strict';
const $=q=>document.querySelector(q), modal=$('dialog');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=n=>`<svg aria-hidden="true" class="i"><use href="assets/icons.svg#${n}"/></svg>`;
const button=(a,label,c='',id='',tip='')=>`<button type="button" class="${c}" data-action="${a}" data-id="${id}" ${tip?'aria-label="'+esc(tip)+'" title="'+esc(tip)+'"':''}>${label}</button>`;
const mini=(a,icon,id,title,c='')=>button(a,ic(icon),'mini '+c,id,title);
const nav=[['Dashboard','layout-dashboard'],['Search Jobs','search'],['Saved Jobs','bookmark'],['My Applications','briefcase-business'],['Career Profile','user-round'],['Connected Platforms','plug'],['Settings','settings']];
const jobs=[
 ['Figma','Senior Product Designer','Bengaluru','Hybrid','₹32–45 LPA',98,'LinkedIn','2h','Shape collaborative design tools and lead user research for new editor features.','Design systems, Prototyping, Research'],
 ['Stripe','Frontend Engineer','Remote','Remote','₹28–40 LPA',95,'Indeed','4h','Build accessible checkout flows and reusable payment interfaces.','React, TypeScript, Accessibility'],
 ['Linear','Product Designer','Remote','Remote','₹25–38 LPA',93,'LinkedIn','5h','Prototype workflows for software teams and refine project planning tools.','Interaction design, Figma, Prototyping'],
 ['Razorpay','UI/UX Designer','Mumbai','Hybrid','₹18–28 LPA',90,'Naukri','7h','Simplify the merchant dashboard for growing businesses.','User research, Figma, Fintech'],
 ['Atlassian','Design Engineer','Bengaluru','Hybrid','₹25–36 LPA',88,'LinkedIn','9h','Develop a shared component library for project management tools.','React, Design systems, CSS'],
 ['Notion','Senior UX Designer','Remote','Remote','₹26–40 LPA',86,'Indeed','12h','Design faster ways to organize shared documents.','Prototyping, Figma, Research'],
 ['Swiggy','Product Designer II','Kolkata','On-site','₹17–24 LPA',85,'Naukri','1d','Improve discovery and ordering for the food delivery experience.','Figma, Mobile design, Analytics'],
 ['Vercel','Frontend Developer','Remote','Remote','₹22–35 LPA',83,'LinkedIn','1d','Build the deployment dashboard for web developers.','React, JavaScript, CSS'],
 ['Dropbox','UX Researcher','Delhi','Hybrid','₹18–26 LPA',80,'Indeed','2d','Explore how people share files and coordinate feedback.','Interviews, Usability testing, Synthesis'],
 ['Airbnb','Interaction Designer','Bengaluru','Hybrid','₹20–30 LPA',79,'LinkedIn','2d','Refine the end-to-end booking journey on mobile devices.','Figma, Motion, Mobile design'],
 ['Spotify','Visual Designer','Mumbai','On-site','₹15–23 LPA',76,'Naukri','2d','Create visual campaigns for local music discovery.','Typography, Illustration, Branding'],
 ['GitHub','Software Engineer','Remote','Remote','₹25–39 LPA',74,'Indeed','3d','Improve developer dashboards and build reliable APIs.','Node.js, TypeScript, SQL']
];
const stages=['Interested','Preparing','Submitted','Awaiting response','Interview','Offer','Rejected','Withdrawn'];
const initial={profile:{name:'Arjun Mehta',role:'Product Designer',location:'Bengaluru, India',skills:'Figma, React, Prototyping, Design systems, User research'},saved:[2,5,7,9],apps:{4:'Interview',5:'Submitted',6:'Awaiting response',7:'Interview',8:'Preparing',10:'Submitted'},notes:{},events:[
 ['2026-12-22','10:30','Design interview','Atlassian'],['2026-12-23','14:00','Technical round','Vercel'],['2026-12-26','11:00','Follow up','Notion']
],providers:['OpenRouter','Groq','Google Gemini'],enabled:['OpenRouter'],free:true,auto:true,selected:'OpenRouter',read:false};
const storage='career.preview.1';
let db=structuredClone(initial),persist=true;
try{db=JSON.parse(localStorage.getItem(storage))||db}catch{persist=false}
let screenId=0,query='',mode='',source='',filter='',timer;
const name=()=>esc(db.profile.name.trim().split(/\s+/)[0]);
function save(){try{localStorage.setItem(storage,JSON.stringify(db))}catch{persist=false}}
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').className='visible';timer=setTimeout(()=>$('#toast').className='',3300)}
function dialog(t,html){
 modal.innerHTML=`<div class="heading"><h2 id="dialogtitle">${t}</h2>${mini('close','x','','Close')}</div>${html}`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function go(n){screenId=Number(n);filter='';if(screenId!==1)query=mode=source='';modal.close();document.body.classList.remove('open');render();window.scrollTo(0,0)}
function logo(co){
 if(co==='Figma')return '<span class="logo figma"><svg width="23" height="32" viewBox="0 0 20 30"><path fill="#f24e1e" d="M10 0H5a5 5 0 0 0 0 10h5Z"/><path fill="#ff7262" d="M10 0h5a5 5 0 0 1 0 10h-5Z"/><path fill="#a259ff" d="M10 10H5a5 5 0 0 0 0 10h5Z"/><circle fill="#1abcfe" cx="15" cy="15" r="5"/><path fill="#0acf83" d="M10 20H5a5 5 0 1 0 5 5Z"/></svg></span>';
 if(co==='Stripe')return '<span class="logo stripe">S</span>';
 return `<span class="logo ${co.toLowerCase()}">${ic(co.toLowerCase())}</span>`;
}
function shell(){
 const item=([t,i],n)=>button('nav',ic(i)+t+(n===2?`<em>${db.saved.length}</em>`:''),screenId===n?'active':'',n);
 $('#side').innerHTML=`<div class="brand"><img src="assets/mark.svg" alt=""><div>Devil’s AI<small>CAREER</small></div></div>
 <nav><small>Workspace</small>${nav.slice(0,4).map(item).join('')}<hr><small>Account</small>${nav.slice(4).map((p,i)=>item(p,i+4)).join('')}</nav>
 <div class="foot">${button('nav',`<span class="avatar">${esc(db.profile.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase())}</span><span class="self">${esc(db.profile.name)}<span>${esc(db.profile.role)}</span></span>${ic('chevron-right')}`,'profile',4)}</div>`;
 $('header').innerHTML=`<div class="row">${mini('menu','menu','','Toggle navigation','mobile')}<b>${nav[screenId][0]}</b></div>
 <div class="row"><span class="sample">Preview · Sample data</span>${mini('notices','bell','','Notifications','bell'+(db.read?'':' unread'))}</div>`;
 document.title=nav[screenId][0]+' · Devil’s AI Career';
}
function job(i,app=false){
 const [co,title,place,work,sal,score,platform,time]=jobs[i],saved=db.saved.includes(i);
 return `<div class="job">
 ${button('detail',logo(co)+`<span class="jobtext"><b>${title}</b><span>${co} <i>·</i> ${place}${place===work?'':' ('+work+')'}</span></span>`,'jobmain',i)}
 <div class="jobmeta">${app?button('track',esc(db.apps[i])+ic('chevron-down'),'chip',i):`<span class="match">${ic('sparkles')}${score}% match</span>`}<span class="time">${platform} · ${time} ago</span></div>
 ${mini('bookmark','bookmark',i,(saved?'Unsave ':'Save ')+title,saved?'saved':'')}</div>`;
}
function search(){
 return `<form class="search" id="search">${ic('search')}<input name="q" aria-label="Search jobs" placeholder="Job title, skill, or company" value="${esc(query)}" maxlength="100"><button class="primary">Search jobs</button></form>`;
}
const empty=t=>`<div class="empty">${t}</div>`;
function events(){
 return db.events.map(([date,time,title,company],i)=>{
 const d=new Date(date+'T'+time);
 return button('event',`<span class="date">${d.toLocaleString('en-US',{month:'short'})}<b>${d.getDate()}</b></span><span class="jobtext"><b>${esc(title)}</b><span>${esc(company)} · ${d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</span></span>`,'event',i)
 }).join('')||empty('No events scheduled.');
}
function stats(){
 const nums=[jobs.length,db.saved.length,Object.keys(db.apps).length,Object.values(db.apps).filter(a=>a==='Interview').length];
 return [['Job matches','sparkles',1],['Saved jobs','bookmark',2],['Applications','briefcase-business',3],['Interviews','calendar-check',3]].map(([label,icon,n],i)=>button('stat',`<span class="metricicon">${ic(icon)}</span><span><strong>${nums[i]}</strong>${label}</span>`,'panel metric m'+i,i)).join('');
}
function dashboard(){
 return `<section class="hero"><div class="overline"><span></span> Monday, 21 December 2026</div>
 <h1>Welcome back, <i>${name()}.</i></h1>
 <p>You have <b>${jobs.length} job matches</b> based on your career profile.</p>${search()}</section>
 <div class="stats">${stats()}</div><div class="columns">
 <section class="panel"><div class="heading"><h2>Top job matches</h2>${button('nav','View all','link',1)}</div>
 ${jobs.slice(0,4).map((_,i)=>job(i)).join('')}</section>
 <section class="panel"><div class="heading"><h2>Upcoming</h2>${mini('event','plus','','Add event','border')}</div>${events()}</section></div>`;
}

function options(list,value){return list.map(x=>`<option ${x===value?'selected':''}>${esc(x)}</option>`).join('')}
const dropdown=(key,label,list,value)=>`<label class="select"><select aria-label="${label}" id="${key}"><option value="">${label}</option>${options(list,value)}</select>${ic('chevron-down')}</label>`;
const intro=(title,desc)=>`<h1>${title}</h1><p class="sub">${desc}</p>`;
function list(){
 const ids=jobs.map((_,i)=>i).filter(i=>{
  const j=jobs[i];
  if(screenId===2)return db.saved.includes(i);
  if(screenId===3)return db.apps[i]&&(!filter||db.apps[i]===filter);
  return (!mode||mode===j[3])&&(!source||source===j[6])&&query.trim().toLowerCase().split(/\s+/).every(term=>j.join(' ').toLowerCase().includes(term));
 });
 const filters=screenId===1?`${search()}<div class="filters">${dropdown('mode','All work modes',['Remote','Hybrid','On-site'],mode)}${dropdown('source','All platforms',['LinkedIn','Naukri','Indeed'],source)}${button('resetfilters','Clear','link')}</div>`:screenId===3?`<div class="filters">${dropdown('filter','All stages',stages,filter)}</div>`:'';
 return intro(nav[screenId][0],['','Explore sample listings. Locations, salaries and match scores are illustrative.','Your bookmarks stay in this browser.','Track sample applications and update their stages. No applications are submitted.'][screenId])+filters+
 `<section class="panel list"><div class="heading"><h2>${ids.length} ${screenId===3?'application':'job'}${ids.length===1?'':'s'}</h2></div>${ids.map(i=>job(i,screenId===3)).join('')||empty(screenId===2?'Bookmark a job to see it here.':'No results for these filters.')}</section>`;
}
const field=(key,title,value,type='text',max=70)=>`<label>${title}<input type="${type}" name="${key}" maxlength="${max}" required pattern=".*\\S.*" value="${esc(value)}"></label>`;
function profile(){
 const p=db.profile;
 return intro('Career profile','Try a sample profile. Changes stay in this browser and do not recalculate the sample scores.')+
 `<form class="panel form" id="profile">${field('name','Full name',p.name,'text',40)}${field('role','Target role',p.role)}${field('location','Location',p.location)}${field('skills','Skills, separated by commas',p.skills,'text',500)}<button class="primary">Save profile</button></form>`;
}
function platforms(){
 return intro('Connected platforms','The preview uses sample listings. Account connections will require the desktop app and supported authorization.')+
 `<section class="panel">${['LinkedIn','Naukri','Indeed'].map(x=>`<div class="setting"><b>${x}</b>${button('platform',jobs.filter(j=>j[6]===x).length+' sample jobs','link',x)}</div>`).join('')}</section>`;
}
const toggle=(id,label,checked)=>`<label class="toggle">${label}<input type="checkbox" role="switch" id="${id}" ${checked?'checked':''}></label>`;
function settings(){
 return intro('AI System Settings','Preview the LLM API pool. No keys are collected and no requests are sent.')+
 `<section class="panel"><div class="heading"><h2>LLM API Pool</h2><span class="sample">Cloud AI off</span></div>
 <div class="setting">${toggle('free','Free models only',db.free)}</div>
 <div class="setting">${toggle('auto','Automatic fallback',db.auto)}</div>
 <div class="setting"><p>${db.auto?'Try enabled providers from top to bottom.':'Select one provider below.'} Free-only mode limits this demo to OpenRouter’s free variants.</p></div>
 ${db.providers.map((p,i)=>{
 const locked=db.free&&p!=='OpenRouter',chosen=db.auto?db.enabled.includes(p):db.selected===p;
 return `<div class="setting"><span><b>${i+1}. ${p}</b><span class="time">${p==='OpenRouter'?'Free variants only':'Account pricing applies'}</span></span><div class="row">
 ${i&&db.auto?mini('move','chevron-up',i,'Move '+p+' up'):''}
 ${locked?'<span class="time">Excluded</span>':button('enable',chosen?ic('check')+(db.auto?'Enabled':'Selected'):(db.auto?'Enable':'Select'),chosen?'chip':'',i)}</div></div>`;
 }).join('')}</section>
 <section class="panel"><div class="setting"><span><b>Preview data</b><p>Restore the sample profile, jobs, events and settings.</p></span>${button('reset','Reset preview','border')}</div></section>`;
}
function render(){
 shell();
 $('main').innerHTML=[dashboard,list,list,list,profile,platforms,settings][screenId]()+`<footer>${persist?'Preview changes are saved in this browser.':'Storage unavailable. Changes last until reload.'}</footer>`;
}
function detail(i){
 const [co,title,place,work,salary,score,platform,time,desc,skills]=jobs[i];
 const own=db.profile.skills.toLowerCase().split(',').map(x=>x.trim());
 dialog('Job details',`<div class="jobmain">${logo(co)}<span class="jobtext"><b>${title}</b><span>${co} · ${place}${place===work?'':' · '+work}</span></span></div>
 <p>${salary} · ${platform} · ${time} ago</p><p>${desc}</p><h3>Skills</h3><div class="filters">${skills.split(', ').map(s=>`<span class="chip">${own.includes(s.toLowerCase())?ic('check'):''}${esc(s)}</span>`).join('')}</div>
 <p>Checkmarks show skills on your profile. The ${score}% match is a sample score.</p>
 <div class="actions">${button('bookmark',db.saved.includes(i)?'Unsave job':'Save job','border',i)}${button('track',db.apps[i]?'Update application':'Track application','primary',i)}</div>`);
}
function track(i){
 dialog('Track application',`<form id="track" data-id="${i}"><p>${jobs[i][0]} · ${jobs[i][1]}</p><label>Stage<span class="select"><select name="stage">${options(stages,db.apps[i]||'Interested')}</select>${ic('chevron-down')}</span></label><label>Notes<textarea name="notes" maxlength="1200" rows="4">${esc(db.notes[i])}</textarea></label><p>This only updates your preview tracker.</p><div class="actions">${db.apps[i]?button('remove','Stop tracking','border',i):''}<button class="primary">Save application</button></div></form>`);
}
function editEvent(id){
 const [date,time,title,co]=db.events[id]||['2026-12-22','10:00','',''];
 dialog(id===''?'Add event':'Edit event',`<form id="editEvent" data-id="${id}">${field('title','Event title',title)}${field('company','Company',co)}<div class="row">${field('date','Date',date,'date') }${field('time','Time',time,'time')}</div><div class="actions">${id!==''?button('delete','Delete event','border',id):''}<button class="primary">Save event</button></div></form>`);
}
function done(msg){save();modal.close();render();toast(msg)}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-action]');if(!btn)return;
 const {action:a,id}=btn.dataset,i=Number(id),p=db.providers[i];
 switch(a){
 case 'menu':document.body.classList.toggle('open');break;
 case 'nav':go(i);break;
 case 'stat':go([1,2,3,3][i]);if(i===3){filter='Interview';render()}break;
 case 'close':modal.close();break;
 case 'notices':db.read=true;save();$('.bell').classList.remove('unread');dialog('Notifications','<p>Sample updates for 21 December 2026</p>'+button('nav','12 job matches to review','border',1)+events());break;
 case 'bookmark':{
 const saved=db.saved.includes(i);db.saved=saved?db.saved.filter(x=>x!==i):db.saved.concat(i);
 save();render();if(modal.open)detail(i);else toast(saved?'Removed from saved jobs':'Job saved');break}
 case 'detail':detail(i);break;
 case 'track':track(i);break;
 case 'remove':delete db.apps[i];delete db.notes[i];done('Removed from tracker');break;
 case 'event':editEvent(id);break;
 case 'delete':db.events.splice(i,1);done('Event deleted');break;
 case 'resetfilters':mode=query=source='';render();break;
 case 'platform':source=id;go(1);break;
 case 'move':[db.providers[i-1],db.providers[i]]=[p,db.providers[i-1]];save();render();break;
 case 'enable':if(db.auto)db.enabled=db.enabled.includes(p)?db.enabled.filter(x=>x!==p):db.enabled.concat(p);else db.selected=p;save();render();break;
 case 'reset':dialog('Reset preview?',`<p>This clears your preview edits in this browser.</p><div class="actions">${button('close','Cancel','border')}${button('confirmreset','Reset preview','primary')}</div>`);break;
 case 'confirmreset':db=structuredClone(initial);done('Sample data restored');break;
 }
});
document.addEventListener('change',e=>{
 const {id,value,checked}=e.target;
 if(id==='mode')mode=value;else if(id==='source')source=value;else if(id==='filter')filter=value;
 else if(['free','auto'].includes(id)){db[id]=checked;if(db.free)db.selected='OpenRouter';save()}else return;
 if($('#search'))query=$('#search').q.value;render();
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 const f=e.target,v=Object.fromEntries(new FormData(f)),id=f.dataset.id;
 switch(f.id){
 case 'search':query=v.q;go(1);break;
 case 'profile':db.profile=v;done('Profile saved');break;
 case 'track':db.apps[id]=v.stage;db.notes[id]=v.notes;done('Application updated');break;
 case 'editEvent':db.events[id===''?db.events.length:Number(id)]=[v.date,v.time,v.title,v.company];db.events.sort((a,b)=>(a[0]+a[1]).localeCompare(b[0]+b[1]));done('Schedule updated');break;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('open')});
render();
