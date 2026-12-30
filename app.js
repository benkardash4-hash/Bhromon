'use strict';
const KEY='bhromon-v1';
const $=s=>document.querySelector(s);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bn=n=>Number(n||0).toLocaleString('bn-BD',{maximumFractionDigits:2});
const tk=n=>'৳'+bn(n);
const today=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
const CATS=['যাতায়াত','খাবার','থাকা','অন্যান্য'];

function sample(){
  const rows=[
    [1,'সদরঘাট থেকে চরকুকরি',570,0],[1,'সকালের খাবার',60,1],[1,'বেতুয়া থেকে কচ্ছপিয়া ঘাট',140,0],[1,'কচ্ছপিয়া থেকে কুকরি',100,0],[1,'গন্তব্য',60,0],
    [1,'দুপুর: ইলিশ মাছ ভাজি, বেগুন ভর্তা, ভাত, ডাল',150,1],[1,'তাঁবু',200,2],[1,'মুরগি ঝাল ফ্রাই',200,1],
    [2,'নিঝুম দ্বীপ যাওয়া',300,0],[2,'সকালের খাবার',60,1],[2,'তাঁবু ভাড়া',200,2],[2,'খাবার',200,1],[2,'এক্সট্রা ভাড়া',200,0],[2,'রাতের খাবার',200,1],
    [3,'নিঝুম দ্বীপ থেকে',150,0],[3,'সকাল ও দুপুরের খাবার',300,1],[3,'হাতিয়া',300,0],[3,'হাতিয়া থেকে সদরঘাট',570,0],[3,'এক্সট্রা',300,3]];
  return {id:uid(),name:'নমুনা: সদরঘাট–নিঝুম দ্বীপ–হাতিয়া',start:today(),days:3,budget:5000,
    plan:'১ চর: ৳৩৭০০\n২ চর: ৳৫০০০\n৩ চর: ৳৬৭০০\n\n১ দিনে ১ চর, ২ দিনে ২ চর, ৩য় দিন ফেরা।\n\nশুক্র + শনি, রবিবার ফেরা\nশুক্র–রবি, সোমবার ফেরা\nশুক্র–সোম, মঙ্গলবার ফেরা',
    items:rows.map(r=>({id:uid(),day:r[0],name:r[1],est:r[2],cat:CATS[r[3]],spent:0,done:false})),notes:[],tracks:[]};
}
function blank(name){return {id:uid(),name,start:today(),days:1,budget:0,plan:'',items:[],notes:[],tracks:[]}}

let db;
try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!db||!db.trips){const s=sample();db={trips:[s],cur:s.id,contacts:[]}}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(db))}
  catch(e){alert('সেভ করা যায়নি! ফোনের স্টোরেজ দেখুন, আর এখনই ব্যাকআপ নিন।')}
}
const trip=()=>db.trips.find(t=>t.id===db.cur)||db.trips[0];
let tab='home';

/* ---------- ফর্ম ---------- */
function form(title,fields,done){
  $('#frm').innerHTML=`<h3>${title}</h3>`+fields.map(f=>{
    const v=esc(f.value??'');
    let el;
    if(f.type==='area') el=`<textarea name="${f.name}" rows="5">${v}</textarea>`;
    else if(f.type==='select') el=`<select name="${f.name}">${f.options.map(o=>`<option ${o===f.value?'selected':''}>${o}</option>`).join('')}</select>`;
    else el=`<input name="${f.name}" type="${f.type||'text'}" value="${v}" ${f.type==='number'?'min="0" step="any" inputmode="decimal"':''} ${f.req?'required':''}>`;
    return `<label>${f.label}${el}</label>`}).join('')+
    `<div class="row"><button>সেভ করুন</button><button type="button" class="sec" data-a="close">বাতিল</button></div>`;
  $('#frm').onsubmit=e=>{e.preventDefault();done(Object.fromEntries(new FormData(e.target)));save();$('#dlg').close();render()};
  $('#dlg').showModal();
}

/* ---------- পাতা ---------- */
const sum=(a,k)=>a.reduce((s,x)=>s+(+x[k]||0),0);
function home(t){
  const est=sum(t.items,'est'),spent=sum(t.items,'spent'),left=t.budget-spent;
  const end=new Date(t.start+'T00:00');end.setDate(end.getDate()+Math.max(1,t.days)-1);
  const fmt=d=>d.toLocaleDateString('bn-BD',{weekday:'long',day:'numeric',month:'long'});
  return `<div class="card"><div class="big">${esc(t.name)}</div>
  <div class="mute">যাত্রা: ${fmt(new Date(t.start+'T00:00'))}<br>ফেরা: ${fmt(end)} (${bn(t.days)} দিন)</div></div>
  <div class="card"><div class="grid"><div><div class="mute">বাজেট</div><b>${tk(t.budget)}</b></div><div><div class="mute">খরচ হয়েছে</div><b>${tk(spent)}</b></div>
  <div><div class="mute">${left<0?'বেশি খরচ':'বাকি'}</div><b style="color:var(${left<0?'--bad':'--pri'})">${tk(Math.abs(left))}</b></div></div>
  <div class="bar"><i style="width:${t.budget?Math.min(100,spent/t.budget*100):0}%"></i></div>
  <div class="mute" style="margin-top:8px">পরিকল্পিত মোট: ${tk(est)}${est>t.budget?' — বাজেটের চেয়ে বেশি':''}</div></div>
  <div class="card">${CATS.map(c=>{const a=t.items.filter(i=>i.cat===c);return `<div class="row"><span class="grow">${c}</span><span class="mute">পরিকল্পনা ${tk(sum(a,'est'))} · খরচ ${tk(sum(a,'spent'))}</span></div>`}).join('')}</div>
  <div class="card"><b>প্যাকেজ ও যাওয়া-আসার নোট</b><div class="pre">${esc(t.plan)||'<span class="mute">কিছু লেখা নেই</span>'}</div></div>
  <div class="row"><button data-a="editTrip">ট্রিপ এডিট</button><button class="sec" data-a="newTrip">+ নতুন ট্রিপ</button><button class="sec" data-a="delTrip">ট্রিপ মুছুন</button></div>
  <h3>ডেটা ব্যাকআপ</h3><div class="row"><button class="sec" data-a="backup">ব্যাকআপ নামান</button><button class="sec" data-a="restore">ব্যাকআপ ফিরিয়ে আনুন</button></div>`;
}
function costs(t){
  const days=[...new Set([...Array.from({length:Math.max(1,t.days)},(_,i)=>i+1),...t.items.map(i=>+i.day)])].sort((a,b)=>a-b);
  return `<button class="wide" data-a="addItem">+ খরচ / লোকেশন / খাবার যোগ</button><div class="mute">টিক দিলে পরিকল্পিত টাকাটাই খরচ ধরা হয়। আসল খরচ আলাদা হলে ✏️ চাপুন।</div>`+
  days.map(d=>{const a=t.items.filter(i=>+i.day===d);return `<h3>দিন ${bn(d)} <span class="mute">— খরচ ${tk(sum(a,'spent'))} / পরিকল্পনা ${tk(sum(a,'est'))}</span></h3>`+
    (a.map(i=>`<div class="card row"><input type="checkbox" data-a="tick" data-id="${esc(i.id)}" ${i.done?'checked':''} aria-label="খরচ হয়েছে">
    <div class="grow">${esc(i.name)}<div class="mute">${esc(i.cat)} · পরিকল্পনা ${tk(i.est)}${i.done?' · খরচ '+tk(i.spent):''}</div></div>
    <button class="sec sm" data-a="editItem" data-id="${esc(i.id)}">✏️</button><button class="sec sm" data-a="delItem" data-id="${esc(i.id)}">🗑️</button></div>`).join('')||'<div class="mute">কিছু নেই</div>')}).join('');
}
function diary(t){
  return `<button class="wide" data-a="addNote">+ আজকের কথা / ছন্দ লিখুন</button>`+
  ([...t.notes].sort((a,b)=>b.date.localeCompare(a.date)).map(n=>`<div class="card"><div class="row"><b class="grow">${esc(n.title)||'স্মৃতি'}</b><span class="mute">${new Date(n.date+'T00:00').toLocaleDateString('bn-BD')}</span></div>
  <div class="pre">${esc(n.text)}</div><div class="row"><button class="sec sm" data-a="editNote" data-id="${esc(n.id)}">✏️ এডিট</button><button class="sec sm" data-a="delNote" data-id="${esc(n.id)}">🗑️ মুছুন</button></div></div>`).join('')||'<div class="card mute">এখনো কিছু লেখেননি।</div>');
}
function phone(){
  return `<button class="wide" data-a="addContact">+ নম্বর যোগ করুন</button>`+
  (db.contacts.map(c=>`<div class="card"><div class="row"><div class="grow"><b>${esc(c.name)}</b><div class="mute">${esc(c.phone)}</div></div><a class="btn" href="tel:${String(c.phone).replace(/[^\d০-৯+*#]/g,'').replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d))}">📞 কল</a></div>
  <div class="pre">${esc(c.memo)}</div><div class="row"><button class="sec sm" data-a="editContact" data-id="${esc(c.id)}">✏️</button><button class="sec sm" data-a="delContact" data-id="${esc(c.id)}">🗑️</button></div></div>`).join('')||'<div class="card mute">লঞ্চ, ট্রলার, মাঝি, গাইড বা নতুন বন্ধুর নম্বর এখানে রাখুন।</div>');
}

/* ---------- GPS ও স্টেপ ---------- */
let rec=null,shownId=null,wake=null,lastPeak=0,gravity=9.8,high=false;
function dist(a,b){
  const R=6371000,r=Math.PI/180,x=(b[0]-a[0])*r,y=(b[1]-a[1])*r;
  const h=Math.sin(x/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(y/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}
function heading(a,b){
  const r=Math.PI/180,d=(b[1]-a[1])*r;
  const deg=(Math.atan2(Math.sin(d)*Math.cos(b[0]*r),Math.cos(a[0]*r)*Math.sin(b[0]*r)-Math.sin(a[0]*r)*Math.cos(b[0]*r)*Math.cos(d))/r+360)%360;
  return ['উত্তর','উত্তর-পূর্ব','পূর্ব','দক্ষিণ-পূর্ব','দক্ষিণ','দক্ষিণ-পশ্চিম','পশ্চিম','উত্তর-পশ্চিম'][Math.round(deg/45)%8];
}
function onMotion(e){
  const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;
  const m=Math.hypot(a.x,a.y,a.z);gravity=gravity*.9+m*.1;
  const d=m-gravity,now=Date.now();
  if(d>1.2&&!high&&now-lastPeak>300&&rec){rec.track.steps++;lastPeak=now;high=true;const el=$('#steps');if(el&&shownId===rec.track.id)el.textContent=bn(rec.track.steps)}
  if(d<.3)high=false;
}
function onPos(p){
  if(!rec)return;
  const {latitude:la,longitude:lo,accuracy:ac}=p.coords,tr=rec.track,now=Date.now();
  if(ac>50){status(`GPS দুর্বল (±${bn(Math.round(ac))} মি) — খোলা আকাশের নিচে যান`);return}
  if(rec.gap||!tr.segs.length){tr.segs.push([]);rec.gap=false}
  const seg=tr.segs[tr.segs.length-1],last=seg[seg.length-1],pt=[+la.toFixed(6),+lo.toFixed(6),now];
  if(!last)seg.push(pt);
  else{const d=dist(last,pt);if(d>=Math.max(6,ac*.5)){tr.meters+=d;seg.push(pt);tr.dir=heading(last,pt)}}
  save();if(tab==='map')updateStats();
  status(`রেকর্ড হচ্ছে ● GPS ±${bn(Math.round(ac))} মি`);
}
function status(s){if(rec)rec.msg=s;const el=$('#gps');if(el)el.textContent=s}
async function keepAwake(){try{wake=await navigator.wakeLock.request('screen')}catch(e){}}
function start(){
  if(!navigator.geolocation||!isSecureContext){alert('GPS চালাতে অ্যাপটি https লিংক থেকে খুলতে হবে।');return}
  const tr={id:uid(),at:Date.now(),meters:0,steps:0,ms:0,dir:'',segs:[]};
  trip().tracks.push(tr);shownId=tr.id;
  rec={track:tr,since:Date.now(),msg:'GPS খোঁজা হচ্ছে…',gap:false};
  if(window.DeviceMotionEvent){
    const add=()=>addEventListener('devicemotion',onMotion);
    if(DeviceMotionEvent.requestPermission)DeviceMotionEvent.requestPermission().then(r=>r==='granted'&&add()).catch(()=>{});
    else add();
  }
  rec.watch=navigator.geolocation.watchPosition(onPos,e=>status(e.code===1?'লোকেশন অনুমতি দিন (ব্রাউজার সেটিংস)':'লোকেশন পাওয়া যাচ্ছে না, অপেক্ষা করুন…'),{enableHighAccuracy:true,maximumAge:0});
  rec.timer=setInterval(()=>{tr.ms=Date.now()-rec.since;if(tab==='map')updateStats()},1000);
  keepAwake();save();render();
}
function stop(){
  navigator.geolocation.clearWatch(rec.watch);clearInterval(rec.timer);removeEventListener('devicemotion',onMotion);
  rec.track.ms=Date.now()-rec.since;rec=null;
  if(wake)wake.release().catch(()=>{});
  save();render();
}
/* অ্যাপ আড়ালে গেলে পথে ফাঁক ধরা হয়, সরলরেখা টানা হয় না */
document.addEventListener('visibilitychange',()=>{if(!rec)return;if(document.hidden){rec.gap=true;save()}else keepAwake()});

const shown=t=>t.tracks.find(x=>x.id===shownId)||t.tracks[t.tracks.length-1];
const clock=ms=>{const s=Math.floor(ms/1000);return [s/3600,s/60%60,s%60].map(x=>bn(Math.floor(x))).join(':')};
function maps(t){
  return `<button class="wide" data-a="${rec?'stop':'start'}" ${rec?'style="background:var(--bad)"':''}>${rec?'■ রেকর্ড বন্ধ করুন':'▶ হাঁটা / যাত্রা রেকর্ড শুরু'}</button>
  <div class="mute" id="gps">${rec?rec.msg:'রেকর্ডের সময় অ্যাপ খোলা ও স্ক্রিন চালু রাখুন।'}</div>
  <div class="card grid"><div><div class="mute">দূরত্ব</div><b id="km"></b></div><div><div class="mute">সময়</div><b id="time"></b></div><div><div class="mute">স্টেপ (আনুমানিক)</div><b id="steps"></b></div></div>
  <div class="card"><canvas id="cv"></canvas><div class="mute">উপরের দিক = উত্তর · সবুজ = শুরু · কমলা = শেষ<br><span id="dir"></span></div></div>
  <div class="row"><button class="sec" data-a="where">📍 গুগল ম্যাপে দেখুন</button><button class="sec" data-a="gpx">GPX নামান</button></div>
  <h3>সেভ করা পথ</h3>`+([...t.tracks].reverse().map(x=>`<div class="card row"><div class="grow">${new Date(x.at).toLocaleString('bn-BD')}<div class="mute">${bn(x.meters/1000)} কিমি · ${bn(x.steps)} স্টেপ · ${clock(x.ms)}</div></div>
  <button class="sec sm" data-a="showTrack" data-id="${esc(x.id)}">দেখুন</button>${rec&&rec.track.id===x.id?'':`<button class="sec sm" data-a="delTrack" data-id="${esc(x.id)}">🗑️</button>`}</div>`).join('')||'<div class="mute">এখনো কোনো পথ নেই</div>');
}
function updateStats(){
  const x=shown(trip());
  $('#km').textContent=bn((x?.meters||0)/1000)+' কিমি';
  $('#time').textContent=clock(x?.ms||0);
  $('#steps').textContent=bn(x?.steps);
  $('#dir').textContent=x?.dir?'শেষ চলার দিক: '+x.dir:'';
  draw(x);
}
function draw(x){
  const c=$('#cv'),w=c.clientWidth,h=c.clientHeight,r=devicePixelRatio||1;
  c.width=w*r;c.height=h*r;const g=c.getContext('2d');g.scale(r,r);
  const all=x?x.segs.flat():[];
  if(!all.length){g.fillStyle='#888';g.textAlign='center';g.fillText('পথ রেকর্ড হলে এখানে আঁকা হবে',w/2,h/2);return}
  const k=Math.cos(all[0][0]*Math.PI/180),px=p=>p[1]*k,py=p=>p[0];
  let a=Infinity,b=-Infinity,cc=Infinity,d=-Infinity;
  all.forEach(p=>{a=Math.min(a,px(p));b=Math.max(b,px(p));cc=Math.min(cc,py(p));d=Math.max(d,py(p))});
  const s=Math.min((w-40)/Math.max(b-a,.0005),(h-40)/Math.max(d-cc,.0005));
  const P=p=>[w/2+(px(p)-(a+b)/2)*s,h/2-(py(p)-(cc+d)/2)*s];
  g.strokeStyle='#14908a';g.lineWidth=4;g.lineJoin=g.lineCap='round';
  x.segs.forEach(seg=>{g.beginPath();seg.forEach((p,i)=>i?g.lineTo(...P(p)):g.moveTo(...P(p)));g.stroke()});
  [[all[0],'#22c55e'],[all[all.length-1],'#f97316']].forEach(([p,col])=>{g.fillStyle=col;g.beginPath();g.arc(...P(p),7,0,7);g.fill()});
}
function download(name,text,type){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

/* ---------- বাটন ---------- */
const itemForm=(i,done)=>form('খরচ / লোকেশন / খাবার',[
  {name:'name',label:'বিবরণ (জায়গা বা খাবারের মেনু)',value:i.name,req:true},
  {name:'day',label:'কততম দিন',type:'number',value:i.day||1},
  {name:'cat',label:'ধরন',type:'select',options:CATS,value:i.cat},
  {name:'est',label:'পরিকল্পিত টাকা',type:'number',value:i.est},
  {name:'spent',label:'আসল খরচ (না হলে খালি রাখুন)',type:'number',value:i.done?i.spent:''}],
  v=>done({name:v.name,day:Math.max(1,parseInt(v.day)||1),cat:v.cat,est:+v.est||0,spent:+v.spent||0,done:v.spent!==''}));
const tripForm=(t,done)=>form('ট্রিপ',[
  {name:'name',label:'ট্রিপের নাম',value:t.name,req:true},{name:'start',label:'যাত্রার তারিখ',type:'date',value:t.start,req:true},
  {name:'days',label:'কত দিন',type:'number',value:t.days},{name:'budget',label:'মোট বাজেট (৳)',type:'number',value:t.budget},
  {name:'plan',label:'প্যাকেজ ও যাওয়া-আসার নোট',type:'area',value:t.plan}],
  v=>done({...v,days:Math.min(60,Math.max(1,parseInt(v.days)||1)),budget:+v.budget||0}));
const noteForm=(n,done)=>form('আজকের কথা',[
  {name:'date',label:'তারিখ',type:'date',value:n.date||today(),req:true},{name:'title',label:'শিরোনাম',value:n.title},
  {name:'text',label:'কথা বা ছন্দ',type:'area',value:n.text}],done);
const contactForm=(c,done)=>form('ফোনবুক',[
  {name:'name',label:'নাম',value:c.name,req:true},{name:'phone',label:'ফোন নম্বর',type:'tel',value:c.phone,req:true},
  {name:'memo',label:'স্মৃতিময় কিছু কথা',type:'area',value:c.memo}],done);

const by=(a,id)=>a.find(x=>x.id===id);
const drop=(o,k,id)=>{if(confirm('মুছে ফেলবেন?')){o[k]=o[k].filter(x=>x.id!==id);save();render()}};
const act={
  close:()=>$('#dlg').close(),
  newTrip:()=>tripForm(blank(''),v=>{const n=Object.assign(blank(v.name),v);db.trips.push(n);db.cur=n.id}),
  editTrip:()=>tripForm(trip(),v=>Object.assign(trip(),v)),
  delTrip:()=>{if(rec)return alert('আগে রেকর্ড বন্ধ করুন');if(!confirm('এই ট্রিপের সব তথ্য মুছে যাবে। নিশ্চিত?'))return;
    db.trips=db.trips.filter(t=>t.id!==trip().id);if(!db.trips.length)db.trips.push(blank('আমার ট্রিপ'));db.cur=db.trips[0].id;save();render()},
  addItem:()=>itemForm({},v=>trip().items.push({id:uid(),...v})),
  editItem:id=>itemForm(by(trip().items,id),v=>Object.assign(by(trip().items,id),v)),
  delItem:id=>drop(trip(),'items',id),
  tick:id=>{const i=by(trip().items,id);i.done=!i.done;i.spent=i.done?i.est:0;save();render()},
  addNote:()=>noteForm({},v=>trip().notes.push({id:uid(),...v})),
  editNote:id=>noteForm(by(trip().notes,id),v=>Object.assign(by(trip().notes,id),v)),
  delNote:id=>drop(trip(),'notes',id),
  addContact:()=>contactForm({},v=>db.contacts.push({id:uid(),...v})),
  editContact:id=>contactForm(by(db.contacts,id),v=>Object.assign(by(db.contacts,id),v)),
  delContact:id=>drop(db,'contacts',id),
  start,stop,
  showTrack:id=>{shownId=id;updateStats();scrollTo(0,0)},
  delTrack:id=>drop(trip(),'tracks',id),
  where:()=>{
    const p=shown(trip())?.segs.flat()||[];
    if(!p.length)return alert('আগে কিছু পথ রেকর্ড করুন');
    const f=x=>x[0]+','+x[1];
    let u='https://www.google.com/maps/search/?api=1&query='+f(p[p.length-1]);
    if(p.length>1){const way=[1,2,3].map(i=>p[Math.floor(i*(p.length-1)/4)]).map(f).join('|');
      u=`https://www.google.com/maps/dir/?api=1&origin=${f(p[0])}&destination=${f(p[p.length-1])}&waypoints=${encodeURIComponent(way)}&travelmode=walking`}
    open(u,'_blank')},
  gpx:()=>{const x=shown(trip());if(!x?.segs.flat().length)return alert('কোনো পথ নেই');
    download('route.gpx',`<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="BhromonSathi" xmlns="http://www.topografix.com/GPX/1/1"><trk>${x.segs.map(s=>'<trkseg>'+s.map(p=>`<trkpt lat="${+p[0]}" lon="${+p[1]}"><time>${new Date(p[2]).toISOString()}</time></trkpt>`).join('')+'</trkseg>').join('')}</trk></gpx>`,'application/gpx+xml')},
  backup:()=>download(`bhromon-backup-${today()}.json`,JSON.stringify(db),'application/json'),
  restore:()=>$('#file').click()
};
$('#file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  if(rec)return alert('আগে রেকর্ড বন্ধ করুন');
  try{
    const d=JSON.parse(await f.text());
    if(!d.trips?.length||!Array.isArray(d.contacts)||!d.trips.every(t=>['items','notes','tracks'].every(k=>Array.isArray(t[k]))))throw 0;
    if(confirm('বর্তমান সব তথ্য ব্যাকআপ দিয়ে বদলে যাবে। নিশ্চিত?')){db=d;shownId=null;save();render()}
  }catch(err){alert('ফাইলটি সঠিক ব্যাকআপ নয়')}
};

const TABS={home:['🏠','হোম',home],costs:['💰','খরচ',costs],map:['🗺️','ম্যাপ',maps],diary:['📔','ডায়েরি',diary],phone:['📞','ফোনবুক',phone],prayer:['🕌','নামাজ',()=>prayerPage()],info:['📅','তথ্য',()=>infoPage()],docs:['🪪','ফাইল',()=>docsPage()]};
function render(){
  const t=trip();db.cur=t.id;
  $('#tripSel').innerHTML=db.trips.map(x=>`<option value="${esc(x.id)}" ${x.id===t.id?'selected':''}>${esc(x.name)}</option>`).join('');
  $('#tripSel').disabled=!!rec;
  $('#app').innerHTML=TABS[tab][2](t);
  $('#nav').innerHTML=Object.entries(TABS).map(([k,v])=>`<button data-tab="${k}" class="${k===tab?'on':''}"><span>${v[0]}</span>${v[1]}</button>`).join('');
  if(tab==='map')updateStats();
}
document.addEventListener('click',e=>{
  const n=e.target.closest('[data-tab]');if(n){tab=n.dataset.tab;render();scrollTo(0,0);return}
  const b=e.target.closest('[data-a]');if(b)act[b.dataset.a](b.dataset.id);
});
$('#tripSel').onchange=e=>{db.cur=e.target.value;shownId=null;save();render()};
save();render();
if('serviceWorker' in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
