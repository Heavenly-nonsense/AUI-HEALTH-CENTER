{

const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const NOW=new Date();const TODAY=NOW.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(',','');
const dayLabel=d=>WD[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()];
const dayDate=l=>{const m=String(l||'').match(/(\d{1,2}) ([A-Z][a-z]{2})/);if(!m)return 0;let d=new Date(NOW.getFullYear(),MON.indexOf(m[2]),+m[1]);if(d-NOW>200*864e5)d.setFullYear(d.getFullYear()-1);if(NOW-d>200*864e5)d.setFullYear(d.getFullYear()+1);return d.getTime()};
const isFuture=sl=>{const t=dayDate(sl.day);const d0=new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()).getTime();if(t>d0)return true;if(t<d0)return false;const hm=String(NOW.getHours()).padStart(2,'0')+':'+String(NOW.getMinutes()).padStart(2,'0');return sl.time>hm};
let clock=9*60+14;
const tick=()=>{clock+=3;return String(Math.floor(clock/60)).padStart(2,'0')+':'+String(clock%60).padStart(2,'0')};

const USERS={
 nurse:{name:'Fatima Zahra Amrani',role:'Nurse',email:'F.Amrani@aui.ma',home:'lookup',tabs:[['lookup','Patient look-up'],['qr','Booking QR']],note:'Front-desk tablet'},
 physician:{name:'Dr. Hamza Berrada',role:'Physician',email:'H.Berrada@aui.ma',home:'queue',tabs:[['queue','Walk-in queue']],note:'Staff web app'},
 director:{name:'Dr. Leila Chraibi',role:'Head physician',email:'L.Chraibi@aui.ma',home:'queue',tabs:[['queue','Walk-in queue'],['reports','Reports'],['qr','Booking QR']],note:'Staff web app, reports access'},
 counselor:{name:'Mehdi Ouazzani',role:'Counselor',email:'M.Ouazzani@aui.ma',home:'caseload',tabs:[['caseload','Caseload'],['profile','Availability']],note:'Confidential area'},
 headc:{name:'Nadia Alaoui',role:'Head counselor',email:'N.Alaoui@aui.ma',home:'caseload',tabs:[['caseload','Caseload'],['profile','Availability']],note:'Sees and assigns all cases'},
 dentist:{name:'Dr. Rachid Saadi',role:'Dentist',email:'R.Saadi@aui.ma',home:'dental',tabs:[['dental','Dental calendar'],['profile','Availability']],note:'On campus Tuesday and Thursday'},
 student:{name:'Yassine Benali',role:'Student',email:'Y.Benali@aui.ma',id:'98765',home:'home',tabs:[['home','Home'],['book','Book'],['appts','Appointments']],note:'Patient portal on phone'}
};

const P={
 '98765':{name:'Yassine Benali',status:'Student',allergies:['Penicillin'],phys:[{date:'3 Nov 2026',dx:'Acute pharyngitis (J02.9)',out:'In-house medicine: paracetamol 500 mg x 10',by:'Dr. Berrada'},{date:'15 Sep 2026',dx:'Common cold (J00)',out:'No medicine',by:'Dr. Chraibi'}],dental:[{date:'12 Mar 2026',dx:'Caries, lower molar',tr:'Composite filling',src:'Imported from Excel'}]},
 '91033':{name:'Omar Tazi',status:'Student',allergies:['Ibuprofen'],phys:[{date:'20 Oct 2026',dx:'Influenza (J11.1)',out:'Pharmacy prescription',by:'Dr. Berrada'}],dental:[]},
 '87412':{name:'Salma Idrissi',status:'Staff',allergies:[],phys:[],dental:[{date:'5 Nov 2026',dx:'Gingivitis',tr:'Scaling and polishing',src:'Dental visit'}]},
 '76540':{name:'Karim El Fassi',status:'Faculty',allergies:['Sulfonamides'],phys:[{date:'2 Sep 2026',dx:'Tension-type headache (G44.2)',out:'In-house medicine: paracetamol 500 mg x 6',by:'Dr. Chraibi'}],dental:[]},
 '93518':{name:'Imane Bennani',status:'Student',allergies:[],phys:[],dental:[]},
 '90127':{name:'Hiba Lahlou',status:'Student',allergies:[],phys:[{date:'28 Oct 2026',dx:'Gastroenteritis (A09)',out:'In-house medicine: oral rehydration salts x 4',by:'Dr. Berrada'}],dental:[]}
};
const COUNS={
 '98765':{assigned:'Mehdi Ouazzani',sessions:3,next:'Thu 3 Dec, 14:00',concern:'Exam stress and sleep',goals:'Weekly sessions until finals; sleep routine',notes:[{d:'19 Nov 2026',t:'Discussed exam schedule. Agreed on a sleep diary.'}]},
 '93518':{assigned:'Mehdi Ouazzani',sessions:1,next:'Mon 7 Dec, 10:00',concern:'Adjustment to campus life',goals:'Build a weekly routine',notes:[{d:'24 Nov 2026',t:'First session. Intake completed.'}]},
 '90127':{assigned:'Sara Bouzidi',sessions:5,next:'Wed 2 Dec, 11:00',concern:'Family situation',goals:'Coping strategies',notes:[{d:'25 Nov 2026',t:'Session 5.'}]},
 '91033':{assigned:'',sessions:0,next:'Requested online',concern:'Booked through the portal',goals:'',notes:[]},
 '87412':{assigned:'Youssef Kettani',sessions:2,next:'Fri 4 Dec, 15:00',concern:'Work-related stress',goals:'Workload boundaries',notes:[]}
};
const COUNSELORS=['Nadia Alaoui','Mehdi Ouazzani','Sara Bouzidi','Youssef Kettani','Amal Rami'];
const STOCK={'Paracetamol 500 mg':200,'Ibuprofen 400 mg':120,'Oral rehydration salts':80,'Loratadine 10 mg':35,'Amoxicillin 500 mg':0};
const REORDER={'Paracetamol 500 mg':50,'Ibuprofen 400 mg':40,'Oral rehydration salts':30,'Loratadine 10 mg':40,'Amoxicillin 500 mg':40};
const DX=[['Common cold','J00'],['Acute pharyngitis','J02.9'],['Acute tonsillitis','J03.9'],['Influenza','J11.1'],['Gastroenteritis','A09'],['Migraine','G43.9'],['Allergic rhinitis','J30.4'],['Sprain of ankle','S93.4'],['Tension-type headache','G44.2'],['Conjunctivitis','H10.9']];
const SYMPT=['Fever','Cough','Sore throat','Headache','Runny nose','Fatigue','Nausea','Stomach pain','Dizziness','Rash','Injury','Other'];
let QUEUE=[
 {k:'q1',id:'91033',time:'09:00',temp:38.6,h:178,w:72,sym:['Fever','Cough','Fatigue'],note:'Symptoms since Sunday'},
 {k:'q2',id:'98765',time:'09:05',temp:37.9,h:181,w:76,sym:['Sore throat','Fever'],note:''},
 {k:'q3',id:'76540',time:'09:10',temp:36.8,h:174,w:80,sym:['Headache'],note:'Recurring in the afternoon'}
];
let intakesToday=14;
/* booking slots */
const DAYS=['Wed 2 Dec','Thu 3 Dec','Fri 4 Dec','Mon 7 Dec','Tue 8 Dec','Thu 10 Dec'];
let SLOTS=[];
[['Thu 3 Dec',['09:00','09:30','10:30','11:00']],['Tue 8 Dec',['09:00','10:00','10:30','11:30']],['Thu 10 Dec',['09:30','10:00']]].forEach(([d,ts])=>ts.forEach(t=>SLOTS.push({svc:'Dentist',day:d,time:t,prov:'Dr. Rachid Saadi'})));
[['Wed 2 Dec',[['14:00','Sara Bouzidi'],['15:00','Amal Rami']]],['Thu 3 Dec',[['10:00','Youssef Kettani'],['16:00','Mehdi Ouazzani']]],['Fri 4 Dec',[['09:00','Mehdi Ouazzani'],['11:00','Nadia Alaoui'],['14:00','Sara Bouzidi']]],['Mon 7 Dec',[['13:00','Amal Rami'],['15:00','Youssef Kettani']]]].forEach(([d,ts])=>ts.forEach(([t,p])=>SLOTS.push({svc:'Counseling',day:d,time:t,prov:p})));
SLOTS.forEach((s,i)=>s.k='s'+i);
let SLOT_KEYS=null,TOPPED=false;
const WEEK={1:[['Counseling','13:00','Amal Rami'],['Counseling','15:00','Youssef Kettani']],2:[['Counseling','10:00','Nadia Alaoui'],['Counseling','14:00','Sara Bouzidi']],3:[['Counseling','14:00','Sara Bouzidi'],['Counseling','15:00','Amal Rami']],4:[['Counseling','10:00','Youssef Kettani'],['Counseling','16:00','Mehdi Ouazzani']],5:[['Counseling','09:00','Mehdi Ouazzani'],['Counseling','11:00','Nadia Alaoui'],['Counseling','14:00','Sara Bouzidi']]};
['09:00','09:30','10:00','10:30','11:00','11:30'].forEach(t=>{WEEK[2].push(['Dentist',t,'Dr. Rachid Saadi']);WEEK[4].push(['Dentist',t,'Dr. Rachid Saadi'])});
function rollingSlots(){const out=[];for(let i=0;i<15;i++){const d=new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()+i);const ymd=d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate();(WEEK[d.getDay()]||[]).forEach(([svc,time,prov])=>out.push({k:'r'+ymd+'-'+time.replace(':','')+'-'+prov.replace(/[^A-Za-z]/g,'').slice(0,6),svc,day:dayLabel(d),time,prov,booked:false}))}return out}
async function topUpSlots(){if(TOPPED)return;TOPPED=true;const want=rollingSlots();
 if(!FBX){const have=new Set(SLOTS.map(x=>x.k));want.forEach(x=>{if(!have.has(x.k))SLOTS.push(x)});return}
 const missing=want.filter(x=>!SLOT_KEYS.has(x.k));if(!missing.length)return;try{await FBX.batchSet(missing.map(x=>{const {k,...d}=x;return ['slots/'+k,d]}))}catch(e){}}
let APPTS=[{k:'a1',pid:'98765',svc:'Counseling',day:'Thu 3 Dec',time:'14:00',prov:'Mehdi Ouazzani',note:'Follow-up'}];
let DENTAL_TODAY=[{k:'d1',time:'09:00',id:'87412',reason:'Check-up after scaling',done:false},{k:'d2',time:'09:30',id:'98765',reason:'Sensitivity on the left side',done:false},{k:'d3',time:'10:30',id:'93518',reason:'',done:false}];
const AV0={dentist:{Tue:['09:00','10:00','11:00'],Thu:['09:00','10:00','11:00']},counselor:{Mon:['10:00','15:00'],Thu:['14:00','16:00'],Fri:['09:00']},headc:{Tue:['10:00'],Fri:['11:00']}};


/* ---------- persistence and sign-in: Firebase when configured, in-page demo otherwise ---------- */
const CFG=window.HC_CONFIG||{};const LIVE=!!(CFG.firebase&&CFG.firebase.apiKey);
let MODE=LIVE?'loading':'local',FBX=null,LOADNOTE='';
let STAFF_CODE=null;let ME_UID=null,ME_EMAIL='',ME_NAME='',IS_ADMIN=false,MY_PID=null,LOGINMSG='',BUSY=false;
const AVL={};let STAFF=[];
const clone=o=>JSON.parse(JSON.stringify(o));
const slug=x=>x.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const hhmm=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const sortA=()=>APPTS.sort((x,y)=>dayDate(x.day)-dayDate(y.day)||x.time.localeCompare(y.time));
const pat=id=>P[id]||{name:'Unknown patient',status:'',allergies:[],phys:[],dental:[]};
const normP=d=>({name:d.name,status:d.status,allergies:Array.isArray(d.allergies)?d.allergies:null,phys:d.phys||[],dental:d.dental||[]});
const fail=e=>{toast(e&&e.code==='permission-denied'?'Not saved: your account does not have access to this.':e==='taken'?'That slot was just taken. Pick another time.':'Could not save. Check your connection and try again.');throw e};
const store={
 async register(id,rec){if(!FBX){P[id]=rec;return}await FBX.set('patients/'+id,rec).catch(fail);if(rec.status==='Student')await FBX.set('roster/'+id,{name:rec.name,status:'Student'}).catch(()=>{})},
 async addIntake(q){if(!FBX){QUEUE.push({...q,k:'q'+Date.now()});intakesToday++;return}const{id,...rest}=q;await FBX.add('queue',{...rest,pid:id,seq:Date.now(),status:'waiting'}).catch(fail)},
 async completeVisit(q,entry,med,qty){const pt=pat(q.id);
  if(!FBX){pt.phys.unshift(entry);if(med)STOCK[med]-=qty;QUEUE=QUEUE.filter(x=>x.k!==q.k);return}
  const body=clone(pt);body.phys=[entry,...(body.phys||[])];
  await FBX.set('patients/'+q.id,body).catch(fail);
  if(med)await FBX.update('stock/'+slug(med),{qty:STOCK[med]-qty}).catch(fail);
  await FBX.update('queue/'+q.k,{status:'done'}).catch(fail)},
 async book(sl,a){if(!FBX){APPTS.push({...a,k:'a'+Date.now()});sortA();SLOTS=SLOTS.filter(x=>x.k!==sl.k);return}
  const id=FBX.newId('appts');
  await FBX.tx(async t=>{const s=await t.get('slots/'+sl.k);if(!s||s.booked)throw'taken';t.update('slots/'+sl.k,{booked:true});t.set('appts/'+id,{...a,slot:sl.k,uid:ME_UID})}).catch(fail)},
 async cancel(a){const free={svc:a.svc,day:a.day,time:a.time,prov:a.prov,booked:false};
  if(!FBX){APPTS=APPTS.filter(x=>x.k!==a.k);SLOTS.push({...free,k:'s'+Date.now()});return}
  await FBX.del('appts/'+a.k).catch(fail);await FBX.set('slots/'+(a.slot||FBX.newId('slots')),free).catch(fail)},
 async assign(pid,name){if(!FBX){COUNS[pid].assigned=name;return}await FBX.update('couns/'+pid,{assigned:name}).catch(fail)},
 async addNote(pid,n){const c=COUNS[pid];if(!FBX){c.notes.unshift(n);c.sessions++;return}await FBX.update('couns/'+pid,{notes:[n,...(c.notes||[])],sessions:(c.sessions||0)+1}).catch(fail)},
 async setAllergies(id,allergies){if(!FBX){pat(id).allergies=allergies;return}await FBX.update('patients/'+id,{allergies}).catch(fail)},
 async createPatient(id,rec){if(!FBX){P[id]=rec;return}await FBX.set('patients/'+id,rec).catch(fail)},
 async saveDental(it,entry){const pt=pat(it.id);if(!FBX){pt.dental.unshift(entry);const o=(it.src==='appts'?APPTS:DENTAL_TODAY).find(x=>x.k===it.k);if(o)o.done=true;return}
  const body=clone(pt);body.dental=[entry,...(body.dental||[])];await FBX.set('patients/'+it.id,body).catch(fail);await FBX.update(it.src+'/'+it.k,{done:true}).catch(fail)},
 async saveAvail(key,grid){if(!FBX)return;await FBX.set('avail/'+key,{grid}).catch(fail)}
};
const H={
 patients:docs=>{Object.keys(P).forEach(k=>delete P[k]);docs.forEach(d=>{P[d.k]=normP(d)})},
 queue:docs=>{intakesToday=docs.length;QUEUE=docs.filter(d=>d.status==='waiting').sort((a,b)=>a.seq-b.seq).map(d=>({...d,id:d.pid}))},
 stock:docs=>{Object.keys(STOCK).forEach(k=>delete STOCK[k]);docs.forEach(d=>{STOCK[d.name]=d.qty;REORDER[d.name]=d.reorder})},
 slots:docs=>{SLOT_KEYS=new Set(docs.map(d=>d.k));SLOTS=docs.filter(d=>!d.booked);topUpSlots()},
 appts:docs=>{APPTS=docs;sortA()},
 couns:docs=>{Object.keys(COUNS).forEach(k=>delete COUNS[k]);docs.forEach(d=>{COUNS[d.k]={...d,notes:d.notes||[]}})},
 dental:docs=>{DENTAL_TODAY=docs.map(d=>({...d,id:d.pid})).sort((a,b)=>a.time.localeCompare(b.time))},
 avail:docs=>{docs.forEach(d=>{AVL[d.k]=d.grid})},
 staff:docs=>{STAFF=docs}};
let UNSUB=[];const unsubAll=()=>{UNSUB.forEach(f=>{try{f()}catch(e){}});UNSUB=[]};
const softRender=()=>{const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;render()};
const werr=e=>{LOADNOTE=e&&e.code==='permission-denied'?'Some records are not available to your account.':'Records could not be loaded. Check your connection.';softRender()};
function watchFor(key){if(!FBX)return;unsubAll();LOADNOTE='';
 const W=c=>UNSUB.push(FBX.watch(c,docs=>{H[c](docs);softRender()},werr));
 const medical=['nurse','physician','director','dentist'].includes(key);
 if(IS_ADMIN){['patients','queue','stock','slots','appts','couns','dental','avail','staff'].forEach(W);return}
 if(medical){['patients','queue','stock','slots','appts','dental','avail'].forEach(W);return}
 if(key==='headc'){['couns','slots','appts','avail'].forEach(W);return}
 if(key==='counselor'){['slots','appts','avail'].forEach(W);UNSUB.push(FBX.watchWhere('couns','assigned',S.u.name,docs=>{H.couns(docs);softRender()},werr));return}
 W('slots');UNSUB.push(FBX.watchWhere('appts','uid',ME_UID,docs=>{H.appts(docs);softRender()},werr))}
const QRURL=()=>location.origin+location.pathname+'#book';
const qrSvg=()=>{try{const q=window.qrcode(0,'M');q.addData(QRURL());q.make();const n=q.getModuleCount(),B=4;let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+B} ${r+B}h1v1h-1z`;
 return `<svg class="qr" viewBox="0 0 ${n+2*B} ${n+2*B}" role="img" aria-label="QR code that opens the booking page" shape-rendering="crispEdges"><rect width="${n+2*B}" height="${n+2*B}" fill="#fff"/><path d="${d}" fill="#0e2a22"/></svg>`}catch(e){return `<div class="hint" style="padding:12px">Booking link: ${esc(QRURL())}</div>`}};
const myA=()=>APPTS.filter(a=>S.u&&a.pid===S.u.id);
const first=n=>String(n||'').split(' ')[0];
const withAdmin=tabs=>IS_ADMIN?[...tabs,['admin','Admin']]:tabs;
const lsGet=()=>{try{const v=JSON.parse(localStorage.getItem('hc_me')||'null');return v&&v.id?v:null}catch(e){return null}};
const lsSet=v=>{try{if(v)localStorage.setItem('hc_me',JSON.stringify(v));else localStorage.removeItem('hc_me')}catch(e){}};
const lsStaff=()=>{try{return localStorage.getItem('hc_staff')==='1'}catch(e){return false}};
const lsStaffSet=v=>{try{if(v)localStorage.setItem('hc_staff','1');else localStorage.removeItem('hc_staff')}catch(e){}};
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const hexs=u=>[...u].map(x=>x.toString(16).padStart(2,'0')).join('');
const normCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
async function pbk(pass,salt,it,bits){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:b64(salt),iterations:it},k,bits))}
async function gcmOpen(kb,iv,ct){const k=await crypto.subtle.importKey('raw',kb,'AES-GCM',false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(iv)},k,b64(ct))))}
async function rosterFind(id){const R=window.HC_R;if(R&&window.crypto&&crypto.subtle){try{const d=await pbk(id,R.s,R.i,384);const e=R.e[hexs(d.slice(0,16))];if(e)return await gcmOpen(d.slice(16),e[0],e[1])}catch(x){}}
 return FBX?await FBX.get('roster/'+id).catch(()=>null):null}
async function openBundle(code){const B=window.HC_R&&window.HC_R.b;if(!B)return null;try{return await gcmOpen(await pbk(code,B.s,B.i,256),B.v,B.c)}catch(e){return null}}
async function ensureSeed(force){if(!FBX||!STAFF_CODE)return;try{if(!force){const has=await FBX.get('patients/98765');if(has)return}const d=await openBundle(STAFF_CODE);if(d)await loadSeed(d)}catch(e){}}
const enterStaff=code=>{STAFF_CODE=code;IS_ADMIN=true;ME_NAME='Health Center staff';ME_EMAIL='';LOGINMSG='';go('chooseRole');ensureSeed()};
const patientUser=(pid,name,status)=>({name,role:status||'Student',email:'',id:pid,key:'student',home:'home',tabs:USERS.student.tabs,note:'',real:true,anon:true});
const enterPatient=(pid,name,status)=>{MY_PID=pid;lsSet({id:pid,name,status});S.u=patientUser(pid,name,status);S.av=null;watchFor('student');const to=S.intent==='book'?'book':'home';S.intent=null;go(to)};
async function onSignedIn(u){
 unsubAll();Object.keys(P).forEach(k=>delete P[k]);APPTS=[];IS_ADMIN=false;S.u=null;
 if(!u){FBX.signInAnon().catch(()=>{LOGINMSG='The booking service could not be reached. Check your connection and reload.';MODE='local';render()});return}
 ME_UID=u.uid;MODE='live';
 if(u.isAnonymous){ME_EMAIL='';if(lsStaff()){const k=await FBX.get('staffkeys/'+u.uid).catch(()=>null);if(k&&k.code){enterStaff(k.code);return}lsStaffSet(false)}const me=lsGet();if(me&&location.hash!=='#staff'){enterPatient(me.id,me.name,me.status);return}entry();return}
 const em=(u.email||'').toLowerCase();ME_EMAIL=em;ME_NAME=u.displayName||em;IS_ADMIN=(CFG.adminEmails||[]).map(x=>x.toLowerCase()).includes(em);
 if(!IS_ADMIN){LOGINMSG='This account has no staff access.';await FBX.signOut();return}
 LOGINMSG='';go('chooseRole')}
function connect(){
 if(!LIVE){MODE='local';render();return}
 const start=()=>{if(!window.FB){MODE='local';LOGINMSG='The booking service could not be reached. Check your connection and reload.';render();return}FBX=window.FB;FBX.onUser(u=>{onSignedIn(u).catch(()=>{})})};
 if(window.FB_READY)start();else window.addEventListener('fb-ready',start,{once:true})}
async function loadSeed(SD){SD=SD||window.HC_SEED;if(!SD){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{try{const t=await i.files[0].text();const d=JSON.parse(t);if(!d.roster||!d.patients)throw 0;loadSeed(d)}catch(e){toast('That file is not the starting data file.')}};i.click();return}
 const items=[];Object.entries(SD).forEach(([c,docs])=>Object.entries(docs).forEach(([id,d])=>{if(c==='patients'&&P[id])return;items.push([c+'/'+id,d])}));
 BUSY=true;render();try{await FBX.batchSet(items);toast(`Loaded ${items.length} records`)}catch(e){fail(e)}finally{BUSY=false;render()}}
const S={u:null,view:'login',p:{},toast:'',tt:null};
const go=(v,p={})=>{S.view=v;S.p=p;render();window.scrollTo(0,0)};
const toast=m=>{S.toast=m;clearTimeout(S.tt);S.tt=setTimeout(()=>{S.toast='';const t=$('.toast');if(t)t.remove()},3600);const old=$('.toast');if(old)old.remove();document.body.insertAdjacentHTML('beforeend',`<div class="toast" role="status">${esc(m)}</div>`)};
const initials=n=>n.replace('Dr. ','').split(' ').map(x=>x[0]).slice(0,2).join('');
const allergyBlock=pt=>pt.allergies===null?`<div class="allergy" style="border-color:var(--amber);background:var(--amberbg);color:var(--amber)" role="note">Allergies not recorded yet: <span>ask the patient and record them at intake</span></div>`:pt.allergies.length?`<div class="allergy" role="note"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 19 18H1Z" fill="currentColor"/><path d="M10 7v5M10 14.5v.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>Allergies: <span>${pt.allergies.map(esc).join(', ')}</span></div>`:`<div class="allergy none">No known allergies</div>`;
const logo=`<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="7" fill="#fff"/><path d="M10 6h6v4h4v6h-4v4h-6v-4H6v-6h4z" fill="#0e4a3b"/></svg>`;

/* ---------- views ---------- */
const V={};
V.login=()=>`<div class="login"><section class="side"><div class="brand">${logo} AUI Health Center <span class="tag">Prototype</span></div>
<div><h1>Intake, records and appointments in one place</h1><p style="margin-top:14px">Replaces the paper slip, the logbook and booking by email. Students and faculty book the dentist or counseling from their phone in three steps.</p></div>
<div class="qrbox">${qrSvg()}<div><b>Book from your phone</b><span style="font-size:13px">Scan to book the dentist or counseling. No sign-in needed.</span></div></div></section>
<section class="main">${S.intent==='book'?'<p class="okbox" style="margin-bottom:14px"><b>Booking link opened.</b> Tell us who you are and the booking page opens next.</p>':''}${LOGINMSG?`<p class="warn" style="margin-bottom:14px">${esc(LOGINMSG)}</p>`:''}
${LIVE?`<h2 style="font-size:26px">Book the dentist or counseling</h2><p class="hint" style="margin:8px 0 18px">No sign-in needed. Tell us who you are, pick a time and confirm. Your phone remembers you for next time.</p>
<div class="opts"><button class="opt" data-act="who" data-v="Student" ${MODE==='loading'?'disabled':''}><b>I'm a student</b><small>Checked against the AUI student list</small></button><button class="opt" data-act="who" data-v="Faculty or staff" ${MODE==='loading'?'disabled':''}><b>I'm faculty or staff</b><small>Type your university ID and name</small></button></div>
${MODE==='loading'?'<p class="hint" style="margin-top:10px">Connecting…</p>':''}`:`<h2 style="font-size:26px">Demo accounts</h2><p class="hint" style="margin:8px 0 18px">Pick a role to see its home base.</p><div class="roles">${Object.entries(USERS).map(([k,u])=>`<button data-act="pick" data-r="${k}"><b>${esc(u.role)}</b><small>${esc(u.name)} · ${esc(u.note)}</small></button>`).join('')}</div>`}
<details class="notice"><summary>Privacy notice (Law 09-08)</summary><p>The AUI Health Center processes your identity, visits, allergies and appointments to provide care and to manage the service. Medical, dental and counseling records are kept separately, and each provider sees only what their role allows. Processing is subject to CNDP authorization. You can ask the Health Center to access or correct your data.</p></details><p class="hint" style="margin-top:22px">Student project prototype for an information systems course at Al Akhawayn University. Not an official AUI service.${LIVE?' <button data-act="staffLogin" style="background:none;border:0;color:inherit;text-decoration:underline;padding:0;font:inherit;cursor:pointer">Staff sign-in</button>':''}</p></section></div>`;
V.signup=()=>{const p=S.p;const k=p.kind||'Student';const e=p.err;
 return `<div class="wrap" style="max-width:640px;padding-block:48px"><div class="card"><h2 style="font-size:24px">Who is booking?</h2><p class="hint" style="margin:6px 0 14px">No sign-in needed. Your phone remembers you for next time.</p>
<div class="seg" role="group" aria-label="I am">${['Student','Faculty or staff'].map(x=>`<button data-act="suKind" data-v="${x}" aria-pressed="${k===x}">${x}</button>`).join('')}</div>
<label class="f" for="suid">University ID</label><input class="in" id="suid" inputmode="numeric" autocomplete="off" value="${esc(p.id||'')}" placeholder="e.g. 115575" style="font-size:20px;letter-spacing:.05em">
${k==='Student'?(p.found?`<div class="okbox" style="margin-top:14px"><b style="font-size:17px">${esc(p.found.name)}</b><div class="hint">Student · ID ${esc(p.found.id)}</div></div><div class="actions"><button class="btn" data-act="suReset">Not me</button><button class="btn primary" data-act="suCreate">Yes, continue</button></div>`:`<div class="actions"><button class="btn" data-act="toLanding">Back</button><button class="btn primary" data-act="suFind">Continue</button></div>`)
:`<label class="f" for="suname">Full name</label><input class="in" id="suname" value="${esc(p.name||'')}"><label class="f" for="sustat">Status</label><select class="in" id="sustat">${['Faculty','Staff'].map(x=>`<option ${p.stat===x?'selected':''}>${x}</option>`).join('')}</select><div class="actions"><button class="btn" data-act="toLanding">Back</button><button class="btn primary" data-act="suFac">Continue</button></div>`}
${e?`<p class="err" style="margin-top:10px">${esc(e)}</p>`:''}<p class="private">Students are checked against the AUI student list. You can only see and cancel the bookings made from this phone.</p></div></div>`};
V.staff=()=>`<div class="wrap" style="max-width:560px;padding-block:60px"><div class="card"><h2 style="font-size:24px">Staff access</h2><p class="hint" style="margin:6px 0 14px">Nurse, physician, head physician, counselor, head counselor and dentist views. Enter the staff access code.</p>
<label class="f" for="scode">Staff access code</label><input class="in" id="scode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" style="font-size:20px;letter-spacing:.08em">
<div class="actions"><button class="btn" data-act="toLanding">Back</button><button class="btn primary" data-act="staffGo" ${BUSY?'disabled':''}>${BUSY?'Checking…':'Open staff views'}</button></div>
${S.p.err?`<p class="err" style="margin-top:10px">${esc(S.p.err)}</p>`:''}<p class="private">This browser stays signed in to staff access until you choose Sign out.</p></div></div>`;
V.qr=()=>`<div class="titlerow"><div><h1>Booking QR code</h1><p>Print it for the front desk, residences and notice boards.</p></div></div>
<div class="card poster"><div style="display:flex;justify-content:center">${qrSvg()}</div><div><h2 style="font-size:28px">Book the dentist or counseling from your phone</h2>
<ol style="font-size:16px;line-height:1.7;padding-left:20px;margin:14px 0"><li>Scan the code with your phone camera.</li><li>Choose Student or Faculty and type your university ID. No sign-in needed.</li><li>Pick dentist or counseling, take the earliest time, confirm.</li></ol>
<p class="hint">Physician visits stay walk-in: no booking needed. Faculty and staff can book too.</p><div class="actions" style="justify-content:flex-start"><button class="btn primary" data-act="dlPoster">Download poster (PNG)</button></div><p class="private">The code opens ${esc(QRURL())}</p></div></div>`;
V.chooseRole=()=>`<div class="wrap" style="max-width:760px;padding-block:48px"><div class="card"><h2 style="font-size:24px">Staff views</h2><p class="hint" style="margin:6px 0 14px">${ME_EMAIL?esc(ME_EMAIL)+' · ':''}Full access. Open a view; use Switch view at the top to change.</p>
<div class="roles">${['nurse','physician','director','counselor','headc','dentist'].map(k=>`<button data-act="asRole" data-r="${k}"><b>${esc(USERS[k].role)}</b><small>${esc(USERS[k].note)}</small></button>`).join('')}<button data-act="asRole" data-r="student"><b>Patient portal</b><small>Demo patient, as a student sees it</small></button><button data-act="asRole" data-r="admin"><b>Admin</b><small>Starting data and booking QR code</small></button></div>
<div class="actions"><button class="btn" data-act="out">Sign out</button></div></div></div>`;
V.admin=()=>`<div class="titlerow"><div><h1>Administration</h1><p>Only you can open this page and the staff views.</p></div></div>
<div style="max-width:720px"><div class="card"><h2>Demo data</h2><p class="hint" style="margin:6px 0 12px">The student list, demo patients, medicine stock, appointment slots and counseling cases load automatically the first time staff access is opened. Restore puts back the demo slots, queue and cases. It never overwrites a patient record.</p><button class="btn primary" data-act="loadSeed" ${BUSY?'disabled':''}>${BUSY?'Loading…':'Restore demo data'}</button><p class="private">${Object.keys(P).length} patient records loaded.</p></div>
</div>`;
V.pickRole=()=>`<div class="wrap" style="max-width:620px;padding-block:60px"><div class="card"><h2>Which demo account?</h2><p class="hint">In the live system the role comes from the AUI account. For the prototype, pick one.</p><div class="roles">${Object.entries(USERS).map(([k,u])=>`<button data-act="pick" data-r="${k}"><b>${esc(u.role)}</b><small>${esc(u.name)}</small></button>`).join('')}</div><div class="actions"><button class="btn" data-act="out">Back</button></div></div></div>`;

/* nurse */
V.lookup=()=>{const q=S.p.q||'';const r=S.p.res;let res='';
 if(r==='found'){const pt=pat(q);res=`<div class="card"><div class="row"><div class="avatar" style="background:var(--tint)">${initials(pt.name)}</div><div><h2>${esc(pt.name)}</h2><div class="hint">ID ${esc(q)} · ${esc(pt.status)}</div></div></div><div style="margin-top:14px">${allergyBlock(pt)}</div><dl class="kv"><dt>Last physician visit</dt><dd>${pt.phys[0]?esc(pt.phys[0].date+' · '+pt.phys[0].dx):'None yet'}</dd></dl><div class="actions"><button class="btn primary" data-act="startIntake">Start intake</button></div></div>`}
 else if(r==='none'){res=`<div class="card" style="border:2px solid var(--amber)"><h2>No patient with ID ${esc(q)}</h2><p class="hint">First visit? Register the patient now; the ID you typed is already filled in. A new student can then also book the dentist or counseling with the QR code.</p><div class="actions" style="justify-content:flex-start"><button class="btn primary" data-act="toRegister">Register this patient</button><button class="btn" data-act="clearId">Retype the ID</button></div></div>`}
 else res=`<div class="card empty"><b>Type a university ID</b>Name, status and allergies appear in under 2 seconds.<p class="hint" style="margin-top:10px">Try a student ID from the class list, 98765 (demo patient) or 12345 (new patient)</p></div>`;
 return `<div class="titlerow"><div><h1>Patient look-up</h1><p>${TODAY} · front-desk tablet</p></div><div class="row"><span class="pill green">${intakesToday} intakes today</span><span class="pill">${QUEUE.length} waiting for the physician</span></div></div>
<div class="grid2"><div class="card"><label class="f" for="idq">University ID</label><input class="in" id="idq" inputmode="numeric" autocomplete="off" value="${esc(q)}" placeholder="e.g. 98765" style="font-size:24px;letter-spacing:.06em">
<div class="keypad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-act="key" data-k="${n}">${n}</button>`).join('')}<button data-act="key" data-k="C" aria-label="Clear">C</button><button data-act="key" data-k="0">0</button><button data-act="search" style="background:var(--pine2);color:#fff;border-color:var(--pine2);font-size:16px">Search</button></div>
<p class="private">IDs are typed by hand: there is no card reader (W-2).</p></div><div>${res}</div></div>`};
V.register=()=>{const e=S.p.err||{};return `<div class="titlerow"><div><h1>Register a new patient</h1><p>The ID is pre-filled from your search.</p></div></div>
<div class="card" style="max-width:640px"><label class="f" for="rid">University ID</label><input class="in" id="rid" value="${esc(S.p.q)}" readonly>
<label class="f" for="rname">Full name</label><input class="in" id="rname" value="${esc(S.p.name||'')}" ${e.name?'aria-invalid="true"':''}>${e.name?'<div class="err">Enter the patient\'s name.</div>':''}
<label class="f" for="rstat">Status</label><select class="in" id="rstat">${['Student','Staff','Faculty'].map(s=>`<option ${S.p.stat===s?'selected':''}>${s}</option>`).join('')}</select>
<label class="f" for="ralg">Allergies (separate with commas)</label><input class="in" id="ralg" value="${esc(S.p.alg||'')}" placeholder="e.g. Penicillin" ${e.alg?'aria-invalid="true"':''}>
<label class="row" style="margin-top:10px;font-size:14px;gap:8px"><input type="checkbox" id="rnone" ${S.p.none?'checked':''} style="width:20px;height:20px"> No known allergies</label>${e.alg?'<div class="err">Record allergies, or tick "No known allergies".</div>':''}
<div class="actions"><button class="btn" data-act="home">Cancel</button><button class="btn primary" data-act="doRegister">Create profile and start intake</button></div></div>`};
V.intake=()=>{const pt=pat(S.p.id);const d=S.p.d||{};const needA=pt.allergies===null;const aOk=!needA||d.anone||(d.alg||'').trim();const tErr=d.temp!==undefined&&d.temp!==''&&(+d.temp<34||+d.temp>42.5);const hErr=d.h&&(+d.h<50||+d.h>230);const wErr=d.w&&(+d.w<20||+d.w>250);
 const ok=d.temp&&!tErr&&!hErr&&!wErr&&(d.sym||[]).length&&aOk;
 return `<div class="titlerow"><div><h1>Intake</h1><p>${esc(pt.name)} · ID ${esc(S.p.id)} · ${esc(pt.status)}</p></div><button class="btn small" data-act="home">Back to look-up</button></div>
${allergyBlock(pt)}${needA?`<div class="card"><h2>Allergies</h2><label class="f" for="valg">Allergies (separate with commas)</label><input class="in" id="valg" value="${esc(d.alg||'')}" placeholder="e.g. Penicillin"><label class="row" style="margin-top:10px;font-size:14px;gap:8px"><input type="checkbox" id="vnone" ${d.anone?'checked':''} style="width:20px;height:20px"> No known allergies</label></div>`:''}<div class="card"><h2>Vital signs</h2><div class="vitals" style="margin-top:6px">
<div><label class="f" for="vh">Height (cm)</label><input class="in" id="vh" inputmode="decimal" value="${esc(d.h||'')}" ${hErr?'aria-invalid="true"':''}>${hErr?'<div class="err">Check this value (50 to 230 cm).</div>':''}</div>
<div><label class="f" for="vw">Weight (kg)</label><input class="in" id="vw" inputmode="decimal" value="${esc(d.w||'')}" ${wErr?'aria-invalid="true"':''}>${wErr?'<div class="err">Check this value (20 to 250 kg).</div>':''}</div>
<div><label class="f" for="vt">Temperature (°C)</label><input class="in" id="vt" inputmode="decimal" value="${esc(d.temp??'')}" ${tErr?'aria-invalid="true"':''}>${tErr?`<div class="err">${esc(d.temp)} °C is not possible. Expected 34 to 42.5 °C.</div>`:''}</div></div></div>
<div class="card"><h2>Symptoms</h2><p class="hint" style="margin:4px 0 10px">Tap all that apply.</p><div class="chips">${SYMPT.map(s=>`<button class="chip" data-act="sym" data-s="${s}" aria-pressed="${(d.sym||[]).includes(s)}">${s}</button>`).join('')}</div>
<label class="f" for="vn">Note for the physician (optional)</label><textarea class="in" id="vn">${esc(d.note||'')}</textarea></div>
<div class="actions"><span class="hint" style="margin-right:auto;align-self:center">${ok?'Ready to send.':needA&&!aOk?'Record allergies (or tick "No known allergies"), a temperature and at least one symptom.':'Temperature and at least one symptom are required.'}</span><button class="btn primary" data-act="saveIntake" ${ok?'':'disabled'}>Save and send to queue</button></div>`};

/* physician */
V.queue=()=>`<div class="titlerow"><div><h1>Walk-in queue</h1><p>${TODAY} · arrival order · physician service is walk-in only</p></div><button class="btn primary" data-act="openNext" ${QUEUE.length?'':'disabled'}>Open next patient</button></div>
<div class="card">${QUEUE.length?`<div class="scroll"><table class="stack"><thead><tr><th>#</th><th>Arrived</th><th>Patient</th><th>Temp.</th><th>Symptoms</th><th>Allergies</th></tr></thead><tbody>${QUEUE.map((q,i)=>{const pt=pat(q.id);return `<tr class="click" data-act="openVisit" data-i="${i}"><td data-l="Position" class="num"><b>${i+1}</b></td><td data-l="Arrived" class="num">${q.time}</td><td data-l="Patient"><b>${esc(pt.name)}</b><div class="hint">${esc(pt.status)} · ${q.id}</div></td><td data-l="Temp." class="num ${q.temp>=38?'hot':''}">${q.temp.toFixed(1)} °C</td><td data-l="Symptoms">${q.sym.map(esc).join(', ')}</td><td data-l="Allergies">${pt.allergies===null?'<span class="pill amber">Not recorded</span>':pt.allergies.length?`<span class="pill red">${pt.allergies.map(esc).join(', ')}</span>`:'<span class="hint">None</span>'}</td></tr>`}).join('')}</tbody></table></div>`:`<div class="empty"><b>No patients waiting</b>The list refreshes when the nurse saves an intake.<div class="actions" style="justify-content:center"><button class="btn small" data-act="simIntake">Simulate a new intake</button></div></div>`}</div>
<p class="private">Each list updates within 5 seconds of an intake (AT-4).</p>`;
V.visit=()=>{const v=S.p;const pt=pat(v.q.id);const d=v.d;
 const med=d.med||'';const outOf=d.out==='inhouse'&&med&&STOCK[med]===0;
 const valid=d.dx&&d.out&&(d.out==='none'||(d.out==='inhouse'&&med&&!outOf&&+d.qty>0&&+d.qty<=STOCK[med])||(d.out==='pharmacy'&&d.pmed)||(d.out==='referral'&&d.refDone));
 const sug=d.dxq&&!d.dx?DX.filter(x=>(x[0]+' '+x[1]).toLowerCase().includes(d.dxq.toLowerCase())).slice(0,5):[];
 return `<div class="titlerow"><div><h1>${esc(pt.name)}</h1><p>ID ${esc(v.q.id)} · ${esc(pt.status)} · arrived ${v.q.time}</p></div><div class="row"><span class="pill">Opening this record is logged (NFR-5)</span><button class="btn small" data-act="toQueue">Back to queue</button></div></div>
${allergyBlock(pt)}<div class="grid2"><div><div class="card"><h2>Today's intake</h2><dl class="kv" style="margin-top:10px"><dt>Temperature</dt><dd class="${v.q.temp>=38?'hot':''}">${v.q.temp.toFixed(1)} °C</dd><dt>Height · weight</dt><dd>${v.q.h||'-'} cm · ${v.q.w||'-'} kg</dd><dt>Symptoms</dt><dd>${v.q.sym.map(esc).join(', ')}</dd>${v.q.note?`<dt>Nurse note</dt><dd>${esc(v.q.note)}</dd>`:''}</dl></div>
<div class="card"><h2>Physician history</h2><ul class="list" style="margin-top:6px">${pt.phys.length?pt.phys.map(h=>`<li><b>${esc(h.date)}</b> · ${esc(h.dx)}<div class="hint">${esc(h.out)} · ${esc(h.by)}</div></li>`).join(''):'<li class="hint">First physician visit.</li>'}</ul><p class="private">Dental and counseling records are not shown to physicians (FR-14).</p></div></div>
<div><div class="card"><div class="step"><i>1</i><h2>Diagnosis</h2></div>${d.dx?`<div class="row okbox"><b>${esc(d.dx)}</b><span class="spacer"></span><button class="btn small" data-act="dxClear">Change</button></div>`:`<input class="in" id="dxq" placeholder="Start typing, e.g. pharyngitis" value="${esc(d.dxq||'')}" autocomplete="off">${(sug.length||(d.dxq||'').trim().length>2&&!d.dx)?`<div class="sugg">${sug.map(x=>`<button data-act="dxPick" data-v="${esc(x[0]+' ('+x[1]+')')}"><span>${esc(x[0])}</span><span class="hint">${x[1]}</span></button>`).join('')}${(d.dxq||'').trim().length>2&&!d.dx?`<button data-act="dxPick" data-v="${esc((d.dxq||'').trim())}"><span>Use "${esc((d.dxq||'').trim())}"</span><span class="hint">not in the coded list</span></button>`:''}</div>`:''}<p class="hint" style="margin-top:6px">Suggestions come from the coded diagnosis list. The decision stays with the physician.</p>`}</div>
<div class="card"><div class="step"><i>2</i><h2>Outcome</h2></div><div class="opts">${[['inhouse','In-house medicine','From the Health Center stock'],['pharmacy','Pharmacy prescription','Patient buys it outside'],['referral','Referral to Fes partner','PDF for the medical office'],['none','No medicine','Advice only']].map(o=>`<button class="opt" data-act="out" data-o="${o[0]}" aria-pressed="${d.out===o[0]}"><b>${o[1]}</b><small>${o[2]}</small></button>`).join('')}</div>
${d.out==='inhouse'?`<label class="f" for="med">Medicine</label><select class="in" id="med"><option value="">Choose…</option>${Object.keys(STOCK).map(m=>`<option ${med===m?'selected':''} value="${esc(m)}">${esc(m)}: ${STOCK[m]?STOCK[m]+' in stock':'out of stock'}</option>`).join('')}</select>${outOf?`<div class="warn" style="margin-top:10px">${esc(med)} is out of stock. <button class="btn small" data-act="toPharm" style="margin-left:6px">Switch to a pharmacy prescription</button></div>`:''}<div class="vitals" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><label class="f" for="dose">Dosage</label><input class="in" id="dose" value="${esc(d.dose||'')}" placeholder="1 tablet, 3 times a day"></div><div><label class="f" for="qty">Quantity</label><input class="in" id="qty" inputmode="numeric" value="${esc(d.qty||'')}" placeholder="10"></div></div>${med&&!outOf&&d.qty?`<p class="hint">Stock after this visit: ${STOCK[med]-(+d.qty||0)} (FR-7)</p>`:''}`:''}
${d.out==='pharmacy'?`<label class="f" for="pmed">Medicine</label><input class="in" id="pmed" value="${esc(d.pmed||'')}" placeholder="Name and strength"><label class="f" for="pdose">Dosage and duration</label><input class="in" id="pdose" value="${esc(d.pdose||'')}"><p class="hint">The prescription prints for the patient to take to a pharmacy.</p>`:''}
${d.out==='referral'?`<div class="${d.refDone?'okbox':'warn'}" style="margin-top:12px">${d.refDone?'Referral PDF ready for the medical office.':'The referral form is not complete yet.'} <button class="btn small" data-act="toReferral" style="margin-left:6px">${d.refDone?'Review form':'Fill the referral form'}</button></div>`:''}</div>
<div class="actions"><span class="hint" style="margin-right:auto;align-self:center">${valid?'Ready to complete.':'To finish: '+[!d.dx&&'pick a diagnosis from the list (tap a suggestion under the box)',!d.out&&'choose an outcome',d.out==='inhouse'&&!med&&'choose the medicine',d.out==='inhouse'&&med&&outOf&&'this medicine is out of stock: choose a pharmacy prescription',d.out==='inhouse'&&med&&!outOf&&!(+d.qty>0&&+d.qty<=STOCK[med])&&'enter a quantity within stock',d.out==='pharmacy'&&!d.pmed&&'enter the prescribed medicine',d.out==='referral'&&!d.refDone&&'complete the referral form'].filter(Boolean).join('; ')+'.'}</span><button class="btn" data-act="draft">Save draft</button><button class="btn primary" data-act="complete" ${valid?'':'disabled'}>Complete visit and open next patient</button></div></div></div>`};
V.referral=()=>{const v=S.p;const pt=pat(v.q.id);const r=v.d.ref||(v.d.ref={reason:'',sum:'',partner:''});const miss=[!r.reason&&'Reason',!r.sum&&'Clinical summary',!r.partner&&'Partner'].filter(Boolean);
 const line=(k,val)=>`<div class="ln"><b>${k}:</b> ${val?esc(val):'<span class="miss">required</span>'}</div>`;
 return `<div class="titlerow"><div><h1>Referral to the Fes partner</h1><p>${esc(pt.name)} · ID ${esc(v.q.id)}</p></div><button class="btn small" data-act="backVisit">Back to visit</button></div>${allergyBlock(pt)}
<div class="grid2"><div class="card"><label class="f" for="rr">Reason for referral</label><input class="in" id="rr" value="${esc(r.reason)}" placeholder="e.g. Suspected fracture, needs imaging">
<label class="f" for="rs">Clinical summary</label><textarea class="in" id="rs">${esc(r.sum)}</textarea>
<label class="f" for="rp">Partner</label><select class="in" id="rp"><option value="">Choose…</option>${['Fes partner hospital: general medicine','Fes partner hospital: imaging','Fes partner clinic: specialist consultation'].map(x=>`<option ${r.partner===x?'selected':''}>${x}</option>`).join('')}</select>
<div class="actions">${miss.length?`<span class="err" style="margin-right:auto;align-self:center">Missing: ${miss.join(', ')}</span>`:''}<button class="btn primary" data-act="export" ${miss.length?'disabled':''}>Export PDF</button></div></div>
<div><div class="pdf" aria-label="PDF preview"><h3>AUI Health Center · Referral</h3><div style="color:#666;margin-bottom:10px">${TODAY}</div>${line('Patient',pt.name+' · ID '+v.q.id+' · '+pt.status)}${line('Allergies',pt.allergies===null?'Not recorded':pt.allergies.join(', ')||'None known')}${line('Diagnosis',v.d.dx)}${line('Reason',r.reason)}${line('Clinical summary',r.sum)}${line('Partner',r.partner)}<div class="ln"><b>Referring physician:</b> ${esc(S.u.name)}</div><p style="color:#666;margin-top:12px">Sent through the medical office. No electronic link to the partner (W-3).</p></div></div></div>`};

/* director reports */
const DATA={
 week:{lab:['Mon','Tue','Wed','Thu','Fri'],phys:[44,52,41,49,38],dent:[0,12,0,11,0],couns:[12,14,10,13,9],dx:[['Common cold',41],['Influenza',33],['Acute pharyngitis',27],['Gastroenteritis',16],['Tension-type headache',12]],med:[['Paracetamol 500 mg',96],['Oral rehydration salts',22],['Ibuprofen 400 mg',19],['Loratadine 10 mg',11]],sub:'Week of 23 November'},
 month:{lab:['W10','W11','W12','W13'],phys:[208,224,239,230],dent:[22,24,23,23],couns:[58,62,66,58],dx:[['Common cold',168],['Influenza',131],['Acute pharyngitis',117],['Gastroenteritis',64],['Tension-type headache',51]],med:[['Paracetamol 500 mg',402],['Oral rehydration salts',88],['Ibuprofen 400 mg',81],['Loratadine 10 mg',47]],sub:'November 2026'},
 sem:{lab:['W1','W2','W3','W4','W5','W6','W7','W8','W9','W10','W11','W12','W13'],phys:[150,182,190,201,214,233,206,221,278,316,258,246,230],dent:[18,22,23,21,24,22,23,20,24,22,24,23,23],couns:[31,44,49,52,55,61,58,64,70,58,62,66,58],dx:[['Common cold',412],['Influenza',238],['Acute pharyngitis',296],['Gastroenteritis',171],['Tension-type headache',143]].sort((a,b)=>b[1]-a[1]),med:[['Paracetamol 500 mg',1310],['Oral rehydration salts',290],['Ibuprofen 400 mg',262],['Loratadine 10 mg',158]],sub:'Fall 2026, weeks 1 to 13'}};
V.reports=()=>{const per=S.p.per||'sem';const svc=S.p.svc||'all';const D=DATA[per];const sum=a=>a.reduce((x,y)=>x+y,0);
 const series=svc==='all'?D.lab.map((_,i)=>D.phys[i]+D.dent[i]+D.couns[i]):D[svc];const tot=sum(series);const days=per==='week'?5:per==='month'?20:65;
 const low=Object.keys(STOCK).filter(m=>STOCK[m]<REORDER[m]);const maxI=series.indexOf(Math.max(...series));
 return `<div class="titlerow"><div><h1>${per==='sem'?'Visits peaked in weeks 9 and 10, the flu season':'Health Center activity'}</h1><p>${D.sub} · counts only, never names (NFR-6)</p></div><div class="row"><div class="seg" role="group" aria-label="Period">${[['week','Week'],['month','Month'],['sem','Semester']].map(x=>`<button data-act="per" data-v="${x[0]}" aria-pressed="${per===x[0]}">${x[1]}</button>`).join('')}</div><select class="in" id="svc" style="width:auto;min-height:38px;padding:6px 10px;font-size:14px">${[['all','All services'],['phys','Physician'],['dent','Dental'],['couns','Counseling']].map(x=>`<option value="${x[0]}" ${svc===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></div></div>
<div class="kpis"><div class="kpi"><small>Visits</small><b class="num">${tot.toLocaleString('en')}</b></div><div class="kpi"><small>Average a day</small><b class="num">${Math.round(tot/days)}</b></div><div class="kpi"><small>Busiest ${per==='week'?'day':'week'}</small><b>${D.lab[maxI]}</b></div><div class="kpi"><small>Below reorder level</small><b class="num" style="color:${low.length?'var(--red)':'inherit'}">${low.length}</b><span class="pill amber">Release 2</span></div></div>
<div class="grid2b"><div class="card"><h2>Visits by ${per==='week'?'day':'week'}</h2><div class="fig" id="trend" aria-label="Visits chart"></div></div>
<div class="card"><h2>Top diagnoses</h2>${(()=>{const m=Math.max(...D.dx.map(x=>x[1]));return D.dx.map(x=>`<div class="bar"><span>${x[0]}</span><div><i style="width:${x[1]/m*100}%"></i></div><b class="num">${x[1]}</b></div>`).join('')})()}
<h2 style="margin-top:18px">Medicine used</h2>${(()=>{const m=Math.max(...D.med.map(x=>x[1]));return D.med.map(x=>`<div class="bar"><span>${x[0]}</span><div><i style="width:${x[1]/m*100}%;background:var(--amber)"></i></div><b class="num">${x[1]}</b></div>`).join('')})()}</div></div>
<div class="card"><div class="row"><h2>Visits by service and provider</h2><span class="spacer"></span><button class="btn small" data-act="exp" data-f="Excel">Export to Excel</button><button class="btn small" data-act="exp" data-f="PDF">Export to PDF</button></div><div class="scroll" style="margin-top:8px"><table><thead><tr><th>Service</th><th>Provider</th><th style="text-align:right">Visits</th></tr></thead><tbody>
${[['Physician','Dr. Hamza Berrada',Math.round(sum(D.phys)*.56)],['Physician','Dr. Leila Chraibi',sum(D.phys)-Math.round(sum(D.phys)*.56)],['Dental','Dr. Rachid Saadi',sum(D.dent)],['Counseling','5 counselors',sum(D.couns)]].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td class="num" style="text-align:right">${r[2].toLocaleString('en')}</td></tr>`).join('')}</tbody></table></div>
${low.length?`<p class="warn" style="margin-top:12px">Low stock: ${low.map(m=>esc(m)+' ('+STOCK[m]+')').join(', ')}</p>`:''}</div>`};
const drawTrend=()=>{const el=$('#trend');if(!el)return;const per=S.p.per||'sem';const svc=S.p.svc||'all';const D=DATA[per];
 const series=svc==='all'?D.lab.map((_,i)=>D.phys[i]+D.dent[i]+D.couns[i]):D[svc];
 const draw=()=>{const W=el.clientWidth,H=el.clientHeight,ml=40,mr=14,mt=22,mb=26;const max=Math.ceil(Math.max(...series)*1.15/50)*50||10;const n=series.length;
  const x=i=>ml+(n===1?0:i*(W-ml-mr)/(n-1));const y=v=>mt+(H-mt-mb)*(1-v/max);
  const pts=series.map((v,i)=>[x(i),y(v)]);const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const area=line+` L${x(n-1)} ${y(0)} L${x(0)} ${y(0)} Z`;const ticks=[0,max/2,max];const step=W<520&&n>8?2:1;const mi=series.indexOf(Math.max(...series));
  el.innerHTML=`<svg><g>${ticks.map(t=>`<line x1="${ml}" x2="${W-mr}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)"/><text x="${ml-6}" y="${y(t)+4}" text-anchor="end">${t}</text>`).join('')}</g><path d="${area}" fill="var(--pine2)" opacity=".14"/><path d="${line}" fill="none" stroke="var(--pine2)" stroke-width="2.5"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i===mi?5:3}" fill="var(--pine2)"/>`).join('')}${D.lab.map((l,i)=>i%step?'':`<text x="${x(i)}" y="${H-6}" text-anchor="middle">${l}</text>`).join('')}<text x="${Math.min(Math.max(pts[mi][0],ml+30),W-mr-30)}" y="${pts[mi][1]-10}" text-anchor="middle" style="fill:var(--ink);font-weight:700">${series[mi]}</text></svg>`};
 draw();if(S.ro)S.ro.disconnect();S.ro=new ResizeObserver(draw);S.ro.observe(el)};

/* student */
V.home=()=>{const nx=myA()[0];return `<div class="titlerow"><div><h1>Hello, ${esc(first(S.u.name))}</h1><p>${esc(S.u.role)} · ID ${esc(S.u.id)}</p></div></div>
<div class="grid2b"><div><div class="card"><h2>Next appointment</h2>${nx?`<div class="row" style="margin-top:12px"><div class="avatar" style="width:52px;height:52px;background:var(--tint);font-size:14px">${nx.day.split(' ')[1]}<br></div><div><b style="font-size:17px">${esc(nx.svc)} · ${esc(nx.day)}, ${esc(nx.time)}</b><div class="hint">${esc(nx.prov)}</div></div><span class="spacer"></span>${S.p.conf===nx.k?`<span class="hint">Cancel this appointment?</span><button class="btn small danger" data-act="cancelYes" data-k="${esc(nx.k)}">Yes, cancel</button><button class="btn small" data-act="cancelNo">Keep it</button>`:`<button class="btn small danger" data-act="cancelAsk" data-k="${esc(nx.k)}">Cancel</button>`}</div>`:`<div class="empty"><b>No upcoming appointment</b>Book the dentist or counseling in three steps.</div>`}</div>
<div class="card"><h2>Book an appointment</h2><p class="hint" style="margin:4px 0 12px">Dentist or counseling, earliest time first. A confirmation email arrives within a minute.</p><button class="btn primary" data-act="tab" data-v="book" style="width:100%">Book an appointment</button></div></div>
<div class="card"><h2>Services</h2><ul class="list" style="margin-top:6px"><li><b>Physician</b><div class="hint">Walk-in only, no booking needed. The nurse checks you in.</div></li><li><b>Dentist</b><div class="hint">On campus Tuesday and Thursday</div></li><li><b>Counseling</b><div class="hint">Monday to Friday, confidential</div></li></ul></div></div>`};
V.book=()=>{const b=S.p;const svc=b.svc;const prov=b.prov||'any';
 let list=svc?SLOTS.filter(s=>s.svc===svc&&(prov==='any'||s.prov===prov)):[];
 const provs=svc?[...new Set(SLOTS.filter(s=>s.svc===svc).map(s=>s.prov))]:[];
 list=list.filter(isFuture);const byDay=[...new Set(list.map(s=>s.day))].sort((a,c)=>dayDate(a)-dayDate(c)).map(d=>[d,list.filter(s=>s.day===d).sort((a,c)=>a.time.localeCompare(c.time))]);const sel=SLOTS.find(s=>s.k===b.slot);
 return `<div class="titlerow"><div><h1>Book an appointment</h1><p>Three steps: service, time, confirm.</p></div></div><div class="card" style="max-width:820px">
<div class="step"><i>1</i><h2>Service</h2></div><div class="opts">${[['Dentist','Dr. Rachid Saadi, Tuesday and Thursday'],['Counseling','5 counselors, Monday to Friday']].map(o=>`<button class="opt" data-act="bsvc" data-v="${o[0]}" aria-pressed="${svc===o[0]}"><b>${o[0]}</b><small>${o[1]}</small></button>`).join('')}</div>
${svc?`<div class="step" style="margin-top:22px"><i>2</i><h2>Time</h2></div><div class="row"><label class="f" for="bprov" style="margin:0">Provider</label><select class="in" id="bprov" style="width:auto;min-height:38px;padding:6px 10px"><option value="any">Any available</option>${provs.map(p=>`<option ${prov===p?'selected':''}>${esc(p)}</option>`).join('')}</select><span class="hint">Earliest first</span></div>
${byDay.length?byDay.map(([d,ss])=>`<div class="daygrp"><h3>${d}</h3><div class="slots">${ss.map(s=>`<button class="slot" data-act="bslot" data-k="${s.k}" aria-pressed="${b.slot===s.k}">${s.time}${prov==='any'?`<small style="display:block;font-weight:500;opacity:.8">${esc(s.prov.replace('Dr. ',''))}</small>`:''}</button>`).join('')}</div></div>`).join(''):`<div class="empty"><b>No free slots this week</b>Try "Any available" or check next week.</div>`}`:''}
${sel?`<div class="step" style="margin-top:22px"><i>3</i><h2>Confirm</h2></div><div class="okbox"><b>${esc(sel.svc)} · ${esc(sel.day)}, ${esc(sel.time)}</b> with ${esc(sel.prov)}</div><label class="f" for="bnote">Note for the provider (optional)</label><textarea class="in" id="bnote" placeholder="What would you like to talk about?">${esc(b.note||'')}</textarea><p class="private">Only the provider sees this note (FR-10).</p>`:''}
<div class="actions"><button class="btn" data-act="tab" data-v="home">Cancel</button><button class="btn primary" data-act="confirmBook" ${sel?'':'disabled'}>Confirm booking</button></div></div>`};
V.booked=()=>{const a=S.p.a;return `<div class="card" style="max-width:620px;margin:20px auto;text-align:center;padding:34px 22px"><svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="var(--tint)"/><path d="M17 29l7 7 15-16" stroke="var(--pine2)" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
<h1 style="margin-top:12px">Booked</h1><p style="font-size:17px;margin:10px 0"><b>${esc(a.svc)} · ${esc(a.day)}, ${esc(a.time)}</b><br>${esc(a.prov)}</p><p class="hint">Confirmation email to your AUI address (simulated). The slot is no longer offered to other patients (AT-9).</p><div class="actions" style="justify-content:center"><button class="btn primary" data-act="tab" data-v="home">Back to home</button></div></div>`};
V.appts=()=>`<div class="titlerow"><div><h1>My appointments</h1><p>Cancel next to each appointment.</p></div><button class="btn primary" data-act="tab" data-v="book">Book another</button></div>
<div class="card">${myA().length?`<ul class="list">${myA().map(a=>`<li class="row"><div><b>${esc(a.svc)} · ${esc(a.day)}, ${esc(a.time)}</b><div class="hint">${esc(a.prov)}${a.done?' · completed':''}</div></div><span class="spacer"></span>${S.p.conf===a.k?`<button class="btn small danger" data-act="cancelYes" data-k="${esc(a.k)}">Yes, cancel</button><button class="btn small" data-act="cancelNo">Keep</button>`:`<button class="btn small danger" data-act="cancelAsk" data-k="${esc(a.k)}">Cancel</button>`}</li>`).join('')}</ul>`:`<div class="empty"><b>No appointments</b>Booked appointments appear here.</div>`}</div>`;

/* counseling */
V.caseload=()=>{const head=S.u.role==='Head counselor';const f=S.p.f||'all';
 let ids=Object.keys(COUNS).filter(id=>head||COUNS[id].assigned===S.u.name);
 if(head&&f==='un')ids=ids.filter(id=>!COUNS[id].assigned);
 return `<div class="titlerow"><div><h1>${head?'All counseling cases':'My caseload'}</h1><p>Confidential area · not visible to physicians, nurses or the dentist (FR-14)</p></div>${head?`<div class="seg">${[['all','All'],['un','Unassigned']].map(x=>`<button data-act="cf" data-v="${x[0]}" aria-pressed="${f===x[0]}">${x[1]}</button>`).join('')}</div>`:''}</div>
<div class="card"><div class="scroll"><table class="stack"><thead><tr><th>Student</th><th>Counselor</th><th>Sessions</th><th>Next</th><th></th></tr></thead><tbody>${ids.map(id=>{const c=COUNS[id];return `<tr><td data-l="Student"><b>${esc(COUNS[id].name||pat(id).name)}</b><div class="hint">${esc(id)}</div></td><td data-l="Counselor">${head?`<select class="in asg" data-id="${id}" style="min-height:36px;padding:4px 8px;font-size:14px"><option value="">Unassigned</option>${COUNSELORS.map(n=>`<option ${c.assigned===n?'selected':''}>${n}</option>`).join('')}</select>`:esc(c.assigned)}</td><td data-l="Sessions" class="num">${c.sessions}</td><td data-l="Next">${esc(c.next)}</td><td data-l=""><button class="btn small" data-act="openC" data-id="${id}">Open</button></td></tr>`}).join('')||`<tr><td colspan="5" class="empty">No unassigned students.</td></tr>`}</tbody></table></div>
${head?'<p class="private">Assigning a student gives that counselor access; reassigning removes the previous counselor\'s access (FR-15).</p>':'<p class="private">You see only students with an active assignment to you (AT-15).</p>'}</div>
${(()=>{const bk=APPTS.filter(a=>a.svc==='Counseling'&&(head||a.prov===S.u.name));return `<div class="card"><h2>Booked through the portal</h2>${bk.length?`<ul class="list" style="margin-top:6px">${bk.map(a=>`<li class="row"><b class="num" style="min-width:9em">${esc(a.day)}, ${esc(a.time)}</b><div><b>${esc(a.pname||pat(a.pid).name)}</b><div class="hint">${head?esc(a.prov)+' · ':''}${a.note?'Note: '+esc(a.note):'No note'}</div></div></li>`).join('')}</ul>`:'<p class="hint" style="margin-top:6px">No bookings yet.</p>'}</div>`})()}`};
V.cstudent=()=>{const id=S.p.id;const c=COUNS[id]||{assigned:'',sessions:0,next:'',concern:'',goals:'',notes:[]};return `<div class="titlerow"><div><h1>${esc(c.name||pat(id).name)}</h1><p>Confidential counseling record · ${c.assigned?'counselor '+esc(c.assigned):'unassigned'}</p></div><button class="btn small" data-act="tab" data-v="caseload">Back to caseload</button></div>
<div class="grid2"><div class="card"><h2>Counselor fields</h2><dl class="kv" style="margin-top:10px"><dt>Concern</dt><dd>${esc(c.concern)}</dd><dt>Goals</dt><dd>${esc(c.goals||'Not set')}</dd><dt>Sessions</dt><dd>${c.sessions}</dd><dt>Next</dt><dd>${esc(c.next)}</dd></dl><p class="private">Stored in the separate counseling database. No allergy or medical data appears here.</p></div>
<div class="card"><h2>Session notes</h2><ul class="list" style="margin:8px 0">${c.notes.map(n=>`<li><b>${esc(n.d)}</b><div>${esc(n.t)}</div></li>`).join('')||'<li class="hint">No notes yet.</li>'}</ul><label class="f" for="cnote">New note</label><textarea class="in" id="cnote"></textarea><div class="actions"><button class="btn primary" data-act="addNote">Save note</button></div></div></div>`};

/* dentist */
const dItems=()=>[...DENTAL_TODAY.map(a=>({...a,src:'dental'})),...APPTS.filter(a=>a.svc==='Dentist').map(a=>({k:a.k,time:a.day+', '+a.time,id:a.pid,pname:a.pname,reason:a.note,done:!!a.done,src:'appts'}))];
const dRow=a=>`<li class="row"><b class="num" style="min-width:5em">${esc(a.time)}</b><div><b>${esc(P[a.id]?P[a.id].name:(a.pname||'Unknown patient'))}</b><div class="hint">${a.reason?'Note from booking: '+esc(a.reason):'No note'}</div></div><span class="spacer"></span>${a.done?'<span class="pill green">Done</span>':`<button class="btn small" data-act="openD" data-src="${a.src}" data-k="${esc(a.k)}">Open</button>`}</li>`;
V.dental=()=>{const it=dItems();const t=it.filter(a=>a.src==='dental'),b=it.filter(a=>a.src==='appts');return `<div class="titlerow"><div><h1>Dental calendar</h1><p>${TODAY} · campus day</p></div><span class="pill green">${t.filter(x=>!x.done).length} remaining today</span></div>
<div class="card"><h2>Today</h2><ul class="list" style="margin-top:6px">${t.map(dRow).join('')||'<li class="hint">No visits today.</li>'}</ul></div>
<div class="card"><h2>Booked through the portal</h2><ul class="list" style="margin-top:6px">${b.map(dRow).join('')||'<li class="hint">No bookings yet.</li>'}</ul></div>`};
V.dvisit=()=>{const a=dItems().find(x=>x.src===S.p.src&&x.k===S.p.k)||{id:'',time:''};const pt=pat(a.id);const d=S.p.d||{};return `<div class="titlerow"><div><h1>${esc(pt.name)}</h1><p>Dental visit · ${a.time}</p></div><button class="btn small" data-act="tab" data-v="dental">Back to calendar</button></div>${allergyBlock(pt)}
<div class="grid2"><div class="card"><h2>Dental history</h2><ul class="list" style="margin-top:6px">${pt.dental.map(h=>`<li><b>${esc(h.date)}</b> · ${esc(h.dx)}<div class="hint">${esc(h.tr)} ${h.src==='Imported from Excel'?'<span class="pill amber">Imported from Excel</span>':''}</div></li>`).join('')||'<li class="hint">First dental visit.</li>'}</ul><p class="private">Physician visits are not shown to the dentist; name and allergies are shared (FR-14).</p></div>
<div class="card"><label class="f" for="ddx">Diagnosis</label><input class="in" id="ddx" value="${esc(d.dx||'')}"><label class="f" for="dtr">Treatment</label><input class="in" id="dtr" value="${esc(d.tr||'')}"><div class="actions"><button class="btn primary" data-act="saveD" ${d.dx&&d.tr?'':'disabled'}>Save to dental history</button></div></div></div>`};

/* profile */
V.profile=()=>{const k=S.u.key;if(!S.av)S.av=clone(AVL[k]||AV0[k]||{});const hrs=['09:00','10:00','11:00','14:00','15:00','16:00'];const dd=['Mon','Tue','Wed','Thu','Fri'];const n=Object.values(S.av).flat().length;
 return `<div class="titlerow"><div><h1>Profile and availability</h1><p>Only ticked slots are offered to students (FR-11, AT-11).</p></div></div>
<div class="grid2"><div class="card"><h2>Profile</h2><dl class="kv" style="margin-top:10px"><dt>Name</dt><dd>${esc(S.u.name)}</dd><dt>Role</dt><dd>${esc(S.u.role)}</dd><dt>Email</dt><dd>${esc(S.u.email)}</dd></dl><p class="private">Read-only: set by the Health Center.</p><label class="f" for="slen">Session length</label><select class="in" id="slen"><option>30 minutes</option><option ${k!=='dentist'?'selected':''}>50 minutes</option></select></div>
<div class="card"><h2>Weekly availability</h2><p class="hint" style="margin:4px 0 12px">${k==='dentist'?'On campus Tuesday and Thursday.':'Tick the hours you take appointments.'} ${n} slots a week.</p><div class="avail"><span></span>${dd.map(x=>`<div>${x}</div>`).join('')}${hrs.map(h=>`<div style="text-align:left">${h}</div>${dd.map(x=>`<button aria-label="${x} ${h}" data-act="av" data-d="${x}" data-h="${h}" aria-pressed="${(S.av[x]||[]).includes(h)}"></button>`).join('')}`).join('')}</div><div class="actions"><button class="btn primary" data-act="saveAv">Save availability</button></div></div></div>`};

/* ---------- shell ---------- */
const render=()=>{const app=$('#app');document.body.classList.toggle('patient',S.u&&S.u.key==='student');
 if(!S.u){app.innerHTML=(V[S.view]||V.login)();return}
 const u=S.u;const cur=u.tabs.find(t=>t[0]===S.view)?S.view:({intake:'lookup',register:'lookup',visit:'queue',referral:'queue',booked:'book',cstudent:'caseload',dvisit:'dental'})[S.view];
 app.innerHTML=`<header class="top"><div class="wrap"><div class="brand">${logo} AUI Health Center <span class="tag">Prototype</span></div><nav class="tabs" aria-label="Main">${u.tabs.map(t=>`<button data-act="tab" data-v="${t[0]}" ${cur===t[0]?'aria-current="page"':''}>${t[1]}</button>`).join('')}</nav>
<div class="who"><div class="avatar">${initials(u.name)}</div><span><b>${esc(u.name)}</b><small>${esc(u.role)}</small></span>${IS_ADMIN?'<button class="ghost sw" data-act="switchView">Switch view</button><button class="ghost" data-act="out">Sign out</button>':u.anon?'<button class="ghost" data-act="forget">Not you?</button>':'<button class="ghost sw" data-act="out">Switch role</button><button class="ghost" data-act="out">Sign out</button>'}</div></div></header>
<main class="wrap">${LOADNOTE?`<p class="warn" style="margin-bottom:14px">${esc(LOADNOTE)}</p>`:''}${V[S.view]()}</main><nav class="bottombar" aria-label="Patient">${u.tabs.map(t=>`<button data-act="tab" data-v="${t[0]}" ${cur===t[0]?'aria-current="page"':''}>${t[1]}</button>`).join('')}</nav>`;
 if(S.view==='reports')drawTrend();
 const f=$('#idq');if(f&&S.view==='lookup'&&!S.p.res)f.focus({preventScroll:true});};

/* ---------- actions ---------- */
const logView=pid=>{if(FBX)FBX.add('audit',{by:ME_EMAIL,pid,what:'visit opened',at:Date.now()}).catch(()=>{})};
const nextVisit=()=>{if(!QUEUE.length){go('queue');return}logView(QUEUE[0].id);go('visit',{q:QUEUE[0],d:{}})};
const A={
 staffLogin:()=>{LOGINMSG='';go('staff')},
 staffGo:async()=>{const c=normCode(($('#scode')||{}).value);if(c.length<8){go('staff',{err:'Enter the staff access code.'});return}
  if(!ME_UID){go('staff',{err:'Still connecting. Try again in a moment.'});return}
  BUSY=true;render();try{await FBX.set('staffkeys/'+ME_UID,{code:c,at:Date.now()})}catch(e){BUSY=false;go('staff',{err:e&&e.code==='permission-denied'?'That code is not right.':'Could not reach the service. Check your connection and try again.'});return}
  BUSY=false;lsStaffSet(true);enterStaff(c)},
 staffGoogle:()=>{LOGINMSG='';FBX.signInGoogle().catch(e=>{if(e&&e.code!=='auth/popup-closed-by-user'){LOGINMSG='Staff sign-in did not complete ('+((e&&e.code)||'error')+').';render()}})},
 who:e=>go('signup',{kind:e.dataset.v}),
 toLanding:()=>go('login'),
 forget:()=>{lsSet(null);unsubAll();APPTS=[];S.u=null;MY_PID=null;go('login')},
 pick:e=>{const k=e.dataset.r;S.u={...USERS[k],key:k};S.av=null;go(S.u.home);toast('Signed in as '+S.u.name)},
 out:async()=>{if(FBX&&IS_ADMIN){if(STAFF_CODE){await FBX.del('staffkeys/'+ME_UID).catch(()=>{});lsStaffSet(false);STAFF_CODE=null}FBX.signOut();return}if(FBX){A.forget();return}S.u=null;go('login')},
 switchView:()=>{unsubAll();S.u=null;go('chooseRole')},
 asRole:e=>{const r=e.dataset.r;
  if(r==='admin'){S.u={name:ME_NAME,role:'Administrator',email:ME_EMAIL,key:'admin',home:'admin',tabs:[['admin','Admin'],['qr','Booking QR']],real:true};watchFor('admin');go('admin');return}
  const base=USERS[r];S.u={...base,key:r,tabs:withAdmin(base.tabs),real:true};S.av=null;watchFor(r);go(base.home)},
 suKind:e=>go('signup',{kind:e.dataset.v,id:($('#suid')||{}).value||''}),
 suReset:()=>go('signup',{kind:'Student'}),
 suFind:async()=>{const id=$('#suid').value.trim();if(!/^\d{4,8}$/.test(id)){go('signup',{kind:'Student',id,err:'Enter your university ID (numbers only).'});return}
  const r=await rosterFind(id);if(!r){go('signup',{kind:'Student',id,err:'This ID is not on the student list. Faculty and staff: choose "Faculty or staff".'});return}
  go('signup',{kind:'Student',id,found:{id,name:r.name}})},
 suCreate:()=>{const f=S.p.found;enterPatient(f.id,f.name,'Student')},
 suFac:async()=>{const id=$('#suid').value.trim(),name=$('#suname').value.trim(),stat=$('#sustat').value;const back=err=>go('signup',{kind:'Faculty or staff',id,name,stat,err});
  if(!/^\d{4,8}$/.test(id))return back('Enter your university ID (numbers only).');if(name.split(' ').filter(Boolean).length<2)return back('Enter your first and last name.');
  const r=await rosterFind(id);if(r)return back('This ID is on the student list: choose "Student".');
  enterPatient(id,name,stat)},
 loadSeed:()=>STAFF_CODE?ensureSeed(true):loadSeed(),
 addStaff:async()=>{const em=$('#stEmail').value.trim().toLowerCase(),nm=$('#stName').value.trim(),role=$('#stRole').value;if(!/^[^@\s]+@[^@\s]+$/.test(em)||!nm){toast('Enter an email and a name.');return}
  await FBX.set('staff/'+em,{role,name:nm}).catch(fail);toast(`${nm} can now sign in as ${USERS[role].role}`);$('#stEmail').value='';$('#stName').value=''},
 delStaff:async e=>{await FBX.del('staff/'+e.dataset.e).catch(fail);toast('Staff access removed')},
 dlPoster:()=>{try{const q=window.qrcode(0,'M');q.addData(QRURL());q.make();const n=q.getModuleCount(),S2=18,B=4,W=(n+2*B)*S2;const cv=document.createElement('canvas');cv.width=W+160;cv.height=W+420;const g=cv.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#0e4a3b';g.fillRect(0,0,cv.width,230);g.fillStyle='#fff';g.font='bold 30px Inter, Arial';g.fillText('AUI Health Center',60,70);g.font='bold 44px Inter, Arial';g.fillText('Book the dentist or',60,135);g.fillText('counseling from your phone',60,190);
  g.fillStyle='#0e2a22';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))g.fillRect(80+(c+B)*S2,260+(r+B)*S2,S2,S2);
  g.fillStyle='#14211d';g.font='26px Inter, Arial';['1. Scan the code with your phone camera.','2. Choose Student or Faculty, type your university ID.','3. Pick dentist or counseling, then confirm.'].forEach((t,i)=>g.fillText(t,60,W+320+i*40));
  const a=document.createElement('a');a.download='booking-qr-poster.png';a.href=cv.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove()}catch(e){toast('The QR code could not be drawn here.')}},
 tab:e=>go(e.dataset.v),
 home:()=>go(S.u.home),
 key:e=>{const k=e.dataset.k;const v=$('#idq').value;go('lookup',{q:k==='C'?'':(v+k).slice(0,8)})},
 search:()=>{const q=$('#idq').value.trim();if(!q)return;go('lookup',{q,res:P[q]?'found':'none'})},
 clearId:()=>go('lookup',{}),
 startIntake:()=>go('intake',{id:S.p.q,d:{}}),
 toRegister:()=>go('register',{q:S.p.q}),
 doRegister:async()=>{const name=$('#rname').value.trim(),stat=$('#rstat').value,alg=$('#ralg').value.trim(),none=$('#rnone').checked;const err={};if(!name)err.name=1;if(!alg&&!none)err.alg=1;
  if(err.name||err.alg){go('register',{q:S.p.q,name,stat,alg,none,err});return}
  const q=S.p.q;await store.register(q,{name,status:stat,allergies:none?[]:alg.split(',').map(x=>x.trim()).filter(Boolean),phys:[],dental:[]});toast('Profile created for '+name);go('intake',{id:q,d:{}})},
 sym:e=>{const d=S.p.d;d.sym=d.sym||[];const s=e.dataset.s;d.sym=d.sym.includes(s)?d.sym.filter(x=>x!==s):[...d.sym,s];render()},
 saveIntake:async()=>{const d=S.p.d;const pos=QUEUE.length+1;if(pat(S.p.id).allergies===null)await store.setAllergies(S.p.id,d.anone?[]:(d.alg||'').split(',').map(x=>x.trim()).filter(Boolean));await store.addIntake({id:S.p.id,time:DB?hhmm():tick(),temp:+d.temp,h:d.h||'',w:d.w||'',sym:d.sym,note:d.note||''});toast(`Added to queue, position ${pos}`);go('lookup',{})},
 openNext:()=>nextVisit(),
 openVisit:e=>{const q=QUEUE[+e.dataset.i];logView(q.id);go('visit',{q,d:{}})},
 toQueue:()=>go('queue'),
 simIntake:async()=>{await store.addIntake({id:'87412',time:DB?hhmm():tick(),temp:37.2,h:165,w:61,sym:['Headache','Fatigue'],note:''});toast('New intake from the nurse: added to queue');render()},
 dxPick:e=>{S.p.d.dx=e.dataset.v;render()},
 dxClear:()=>{S.p.d.dx='';S.p.d.dxq='';render()},
 out_:0,
 toPharm:()=>{const d=S.p.d;d.pmed=d.med;d.pdose=d.dose||'';d.out='pharmacy';render();toast('Switched to a pharmacy prescription')},
 toReferral:()=>go('referral',S.p),
 backVisit:()=>go('visit',S.p),
 export:()=>{S.p.d.refDone=true;toast('Referral PDF generated for the medical office');go('visit',S.p)},
 draft:()=>toast('Draft saved'),
 complete:async()=>{const v=S.p,d=v.d;let out='No medicine',med=null,qty=0;
  if(d.out==='inhouse'){med=d.med;qty=+d.qty;out=`In-house medicine: ${med} x ${qty}`}
  if(d.out==='pharmacy')out='Pharmacy prescription: '+d.pmed;if(d.out==='referral')out='Referral: '+d.ref.partner;
  const after=med?STOCK[med]-qty:null;
  await store.completeVisit(v.q,{date:'1 Dec 2026',dx:d.dx,out,by:'Dr. '+S.u.name.split(' ').pop()},med,qty);
  toast(med?`Visit saved. ${med} stock now ${after}`:'Visit saved');const nx=QUEUE.find(x=>x.k!==v.q.k);if(nx)go('visit',{q:nx,d:{}});else go('queue')},
 per:e=>go('reports',{...S.p,per:e.dataset.v}),
 exp:e=>toast(`${e.dataset.f} export prepared (FR-21)`),
 bsvc:e=>go('book',{svc:e.dataset.v}),
 bslot:e=>{S.p.slot=e.dataset.k;render()},
 confirmBook:async()=>{const sl=SLOTS.find(x=>x.k===S.p.slot);if(!sl){toast('That slot was just taken. Pick another time.');render();return}const a={svc:sl.svc,day:sl.day,time:sl.time,prov:sl.prov,note:($('#bnote')||{}).value||'',pid:S.u.id,pname:S.u.name};
  try{await store.book(sl,a)}catch(e){S.p.slot=null;render();return}go('booked',{a})},
 cancelAsk:e=>{S.p.conf=e.dataset.k;render()},
 cancelNo:()=>{S.p.conf=null;render()},
 cancelYes:async e=>{const a=APPTS.find(x=>x.k===e.dataset.k);S.p.conf=null;if(!a){render();return}await store.cancel(a);toast('Appointment cancelled. The slot is free for others.');render()},
 cf:e=>go('caseload',{f:e.dataset.v}),
 openC:e=>go('cstudent',{id:e.dataset.id}),
 addNote:async()=>{const t=$('#cnote').value.trim();if(!t)return;await store.addNote(S.p.id,{d:'1 Dec 2026',t});$('#cnote').value='';toast('Note saved to the counseling record');render()},
 openD:e=>go('dvisit',{src:e.dataset.src,k:e.dataset.k,d:{}}),
 saveD:async()=>{const a=dItems().find(x=>x.src===S.p.src&&x.k===S.p.k);if(!a)return;const d=S.p.d;await store.saveDental(a,{date:'1 Dec 2026',dx:d.dx,tr:d.tr,src:'Dental visit'});toast('Saved to the dental history only');go('dental')},
 av:e=>{const d=e.dataset.d,h=e.dataset.h;S.av[d]=S.av[d]||[];S.av[d]=S.av[d].includes(h)?S.av[d].filter(x=>x!==h):[...S.av[d],h];render()},
 saveAv:async()=>{await store.saveAvail(S.u.key,S.av);toast(`Availability saved: ${Object.values(S.av).flat().length} slots a week offered to students`)}
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||el.disabled)return;const a=el.dataset.act;
 if(a==='out'&&el.dataset.o){S.p.d.out=el.dataset.o;render();return}
 if(A[a]){const r=A[a](el);if(r&&r.catch)r.catch(()=>{})}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='idq'){e.preventDefault();A.search()}if(e.key==='Enter'&&e.target.id==='suid'&&S.p.kind==='Student'&&!S.p.found){e.preventDefault();A.suFind().catch(()=>{})}});
const entry=()=>{const h=location.hash;if(h==='#staff'){go('staff');return}if(h==='#student'){S.intent='book';go('signup',{kind:'Student'});return}if(h==='#faculty'){S.intent='book';go('signup',{kind:'Faculty or staff'});return}go('login')};
const hashIntent=()=>{const h=location.hash;if(!S.u&&MODE==='live'&&['#staff','#student','#faculty'].includes(h)){entry();return}if(['#student','#faculty'].includes(h)&&S.u&&S.u.key==='student'){go('book');return}if(location.hash==='#book'){if(S.u&&S.u.key==='student')go('book');else{S.intent='book';if(!S.u)render()}}};window.addEventListener('hashchange',hashIntent);hashIntent();
document.addEventListener('input',e=>{const t=e.target,id=t.id,d=S.p.d;
 const keep=()=>{const pos=t.selectionStart;render();const n=document.getElementById(id);if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(_){}}};
 if(S.view==='intake'){const m={vh:'h',vw:'w',vt:'temp',vn:'note',valg:'alg'}[id];if(m){d[m]=t.value;if(id!=='vn')keep()}}
 if(S.view==='visit'){if(id==='dxq'){d.dxq=t.value;keep()}if(id==='dose')d.dose=t.value;if(id==='qty'){d.qty=t.value;keep()}if(id==='pmed'){d.pmed=t.value;keep()}if(id==='pdose')d.pdose=t.value}
 if(S.view==='referral'){const r=S.p.d.ref;const m={rr:'reason',rs:'sum'}[id];if(m){r[m]=t.value;keep()}}
 if(S.view==='book'&&id==='bnote')S.p.note=t.value;
 if(S.view==='dvisit'){const m={ddx:'dx',dtr:'tr'}[id];if(m){S.p.d[m]=t.value;keep()}}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='med'){S.p.d.med=t.value;render()}
 if(t.id==='vnone'){S.p.d.anone=t.checked;render()}
 if(t.id==='rp'){S.p.d.ref.partner=t.value;render()}
 if(t.id==='svc')go('reports',{...S.p,svc:t.value});
 if(t.id==='bprov'){S.p.prov=t.value;S.p.slot=null;render()}
 if(t.classList.contains('asg')){const c=COUNS[t.dataset.id];const prev=c.assigned;const v=t.value;t.blur();store.assign(t.dataset.id,v).then(()=>{toast(v?(prev?`Reassigned to ${v}; ${prev} no longer has access`:`Assigned to ${v}`):'Assignment removed');render()}).catch(()=>render())}});
render();connect();

}
