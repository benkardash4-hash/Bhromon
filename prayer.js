'use strict';
/* নামাজ ও রোজার সময়: করাচি পদ্ধতি (ফজর/ইশা ১৮°), হানাফি আসর। সব হিসাব অফলাইনে। */
const PKEY='bhromon-prayer-v1';
const DIST='ঢাকা,23.81,90.41|ফরিদপুর,23.61,89.84|গাজীপুর,24.00,90.43|গোপালগঞ্জ,23.01,89.83|কিশোরগঞ্জ,24.44,90.78|মাদারীপুর,23.17,90.19|মানিকগঞ্জ,23.86,90.00|মুন্সিগঞ্জ,23.54,90.53|নারায়ণগঞ্জ,23.62,90.50|নরসিংদী,23.92,90.72|রাজবাড়ী,23.76,89.64|শরীয়তপুর,23.21,90.35|টাঙ্গাইল,24.25,89.92|চট্টগ্রাম,22.36,91.78|বান্দরবান,22.20,92.22|ব্রাহ্মণবাড়িয়া,23.96,91.11|চাঁদপুর,23.23,90.67|কুমিল্লা,23.46,91.18|কক্সবাজার,21.43,92.01|ফেনী,23.02,91.40|খাগড়াছড়ি,23.12,91.98|লক্ষ্মীপুর,22.94,90.84|নোয়াখালী,22.87,91.10|রাঙ্গামাটি,22.65,92.18|রাজশাহী,24.37,88.60|বগুড়া,24.85,89.37|জয়পুরহাট,25.10,89.02|নওগাঁ,24.80,88.94|নাটোর,24.42,89.00|চাঁপাইনবাবগঞ্জ,24.60,88.27|পাবনা,24.01,89.24|সিরাজগঞ্জ,24.45,89.70|খুলনা,22.85,89.54|বাগেরহাট,22.66,89.79|চুয়াডাঙ্গা,23.64,88.84|যশোর,23.17,89.21|ঝিনাইদহ,23.54,89.15|কুষ্টিয়া,23.90,89.12|মাগুরা,23.49,89.42|মেহেরপুর,23.76,88.63|নড়াইল,23.17,89.51|সাতক্ষীরা,22.72,89.07|বরিশাল,22.70,90.37|বরগুনা,22.15,90.11|ভোলা,22.69,90.65|ঝালকাঠি,22.64,90.20|পটুয়াখালী,22.36,90.33|পিরোজপুর,22.58,89.97|সিলেট,24.89,91.87|হবিগঞ্জ,24.38,91.42|মৌলভীবাজার,24.48,91.78|সুনামগঞ্জ,25.07,91.40|রংপুর,25.74,89.28|দিনাজপুর,25.63,88.64|গাইবান্ধা,25.33,89.54|কুড়িগ্রাম,25.81,89.64|লালমনিরহাট,25.92,89.45|নীলফামারী,25.93,88.86|পঞ্চগড়,26.33,88.55|ঠাকুরগাঁও,26.03,88.46|ময়মনসিংহ,24.75,90.41|জামালপুর,24.92,89.95|নেত্রকোনা,24.87,90.73|শেরপুর,25.02,90.02'
  .split('|').map(s=>{const [n,a,o]=s.split(',');return [n,+a,+o]});
const NAMES={sehri:'সেহেরি শেষ',fajr:'ফজর',sunrise:'সূর্যোদয়',dhuhr:'যোহর',asr:'আসর',sunset:'সূর্যাস্ত',maghrib:'মাগরিব ও ইফতার',isha:'এশা',tahajjud:'তাহাজ্জুদ (রাতের শেষ তৃতীয়াংশ)'};

let P={city:'ঢাকা',gps:null,on:true,preAzan:true,adj:{sehri:-3,fajr:0,dhuhr:2,asr:0,maghrib:3,isha:0}};
try{const s=JSON.parse(localStorage.getItem(PKEY));if(s)P={...P,...s,adj:{...P.adj,...s.adj}}}catch(e){}
const psave=()=>{try{localStorage.setItem(PKEY,JSON.stringify(P))}catch(e){}};
const place=()=>P.gps?['আমার অবস্থান (GPS)',...P.gps]:DIST.find(d=>d[0]===P.city)||DIST[0];

const rad=Math.PI/180;
function solar(ms){
  const D=ms/86400000+2440587.5-2451545;
  const g=(357.529+.98560028*D)*rad,q=280.459+.98564736*D;
  const L=(q+1.915*Math.sin(g)+.020*Math.sin(2*g))*rad,e=(23.439-.00000036*D)*rad;
  const ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))/rad/15;
  let eqt=((q/15-ra)%24+36)%24-12;
  return {dec:Math.asin(Math.sin(e)*Math.sin(L)),eqt};
}
/* date: 'YYYY-MM-DD' (বাংলাদেশ) */
function raw(date,lat,lon){
  const noonUTC=Date.parse(date+'T12:00:00+06:00');
  const {dec,eqt}=solar(noonUTC);
  const noon=Date.parse(date+'T00:00:00Z')+(12-lon/15-eqt)*3600000;
  const hrs=alt=>Math.acos((Math.sin(alt)-Math.sin(lat*rad)*Math.sin(dec))/(Math.cos(lat*rad)*Math.cos(dec)))/rad/15*3600000;
  const asrAlt=Math.atan(1/(2+Math.tan(Math.abs(lat*rad-dec))));
  return {fajr:noon-hrs(-18*rad),sunrise:noon-hrs(-.833*rad),dhuhr:noon,asr:noon+hrs(asrAlt),sunset:noon+hrs(-.833*rad),isha:noon+hrs(-18*rad)};
}
const dhakaDate=ms=>new Date(ms+6*3600000).toISOString().slice(0,10);
function times(date){
  const [,la,lo]=place(),r=raw(date,la,lo),a=P.adj,m=60000;
  const next=raw(dhakaDate(Date.parse(date+'T12:00:00+06:00')+86400000),la,lo);
  const maghrib=r.sunset+a.maghrib*m,fajrNext=next.fajr+a.fajr*m;
  return {sehri:r.fajr+a.sehri*m,fajr:r.fajr+a.fajr*m,sunrise:r.sunrise,dhuhr:r.dhuhr+a.dhuhr*m,asr:r.asr+a.asr*m,
    sunset:r.sunset,maghrib,isha:r.isha+a.isha*m,tahajjud:fajrNext-(fajrNext-maghrib)/3};
}
function events(date){
  const t=times(date),m=60000;
  return [
    {k:'presehri',at:t.sehri-10*m,title:'সেহেরি শেষ হতে ১০ মিনিট বাকি',tone:P.preAzan?'azan':'beep'},
    {k:'sehri',at:t.sehri,title:'সেহেরির সময় শেষ',tone:'beep'},
    {k:'fajr',at:t.fajr,title:'ফজরের সময় হয়েছে',tone:'azan'},
    {k:'dhuhr',at:t.dhuhr,title:'যোহরের সময় হয়েছে',tone:'azan'},
    {k:'asr',at:t.asr,title:'আসরের সময় হয়েছে',tone:'azan'},
    {k:'preiftar',at:t.maghrib-10*m,title:'ইফতার এখনো হয়নি — ১০ মিনিট বাকি',tone:P.preAzan?'azan':'beep'},
    {k:'maghrib',at:t.maghrib,title:'ইফতার ও মাগরিবের সময় হয়েছে',tone:'azan'},
    {k:'isha',at:t.isha,title:'এশার সময় হয়েছে',tone:'azan'}];
}

/* ---------- এলাম ও আযান ---------- */
let ctx=null,azanBuf=null,playing=[],alarmLock=null,fired={};
try{fired=JSON.parse(localStorage.getItem(PKEY+'-fired'))||{}}catch(e){}
function idb(mode,fn){
  return new Promise((ok,no)=>{
    const o=indexedDB.open('bhromon-audio',1);
    o.onupgradeneeded=()=>o.result.createObjectStore('a');
    o.onerror=()=>no(o.error);
    o.onsuccess=()=>{const tx=o.result.transaction('a',mode),rq=fn(tx.objectStore('a'));
      tx.oncomplete=()=>{o.result.close();ok(rq.result)};tx.onerror=()=>no(tx.error)};
  });
}
async function loadAzan(){
  try{const f=await idb('readonly',s=>s.get('azan'));if(f&&ctx)azanBuf=await ctx.decodeAudioData(await f.arrayBuffer())}catch(e){}
  drawStatus();
}
/* ব্রাউজার ব্যবহারকারীর ছোঁয়া ছাড়া শব্দ বাজাতে দেয় না */
async function unlock(){
  if(!P.on)return;
  if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C();loadAzan()}
  if(ctx.state!=='running')await ctx.resume().catch(()=>{});
  if(!alarmLock||alarmLock.released)try{alarmLock=await navigator.wakeLock.request('screen')}catch(e){}
  drawStatus();
}
function stopSound(){playing.forEach(n=>{try{n.stop()}catch(e){}});playing=[]}
function sound(tone){
  stopSound();
  if(!ctx)return;
  if(tone==='azan'&&azanBuf){const s=ctx.createBufferSource();s.buffer=azanBuf;s.connect(ctx.destination);s.start();playing=[s];return}
  for(let i=0;i<20;i++){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=880;g.gain.value=.4;
    o.connect(g).connect(ctx.destination);o.start(ctx.currentTime+i*.8);o.stop(ctx.currentTime+i*.8+.45);playing.push(o)}
}
function ring(ev){
  sound(ev.tone);
  if(navigator.vibrate)navigator.vibrate([600,300,600,300,600]);
  let box=document.getElementById('alarmBox');
  if(!box){box=document.createElement('dialog');box.id='alarmBox';document.body.appendChild(box);box.onclose=stopSound}
  box.innerHTML=`<h2>🕌 ${ev.title}</h2><p>${place()[0]} · ${hm(ev.at)}</p><button class="wide" data-p="silence">বন্ধ করুন</button>`;
  if(!box.open)box.showModal();
}
function check(){
  const now=Date.now();
  if(P.on){
    const date=dhakaDate(now);
    for(const ev of events(date)){
      const id=date+ev.k;
      if(now>=ev.at&&now-ev.at<90000&&!fired[id]){
        fired={[id]:1,...Object.fromEntries(Object.entries(fired).filter(([k])=>k.startsWith(date)))};
        try{localStorage.setItem(PKEY+'-fired',JSON.stringify(fired))}catch(e){}
        ring(ev);
      }
    }
  }
  tickClock();
}

/* ---------- পাতা ---------- */
const hm=ms=>new Date(ms).toLocaleTimeString('bn-BD',{timeZone:'Asia/Dhaka',hour:'numeric',minute:'2-digit'});
function upcoming(){
  const now=Date.now(),list=[];
  for(const d of [dhakaDate(now),dhakaDate(now+86400000)]){const t=times(d);['sehri','fajr','sunrise','dhuhr','asr','maghrib','isha'].forEach(k=>list.push([k,t[k]]))}
  return list.find(x=>x[1]>now);
}
function tickClock(){
  const c=document.getElementById('clock');if(!c)return;
  const now=Date.now(),n=upcoming(),s=Math.floor((n[1]-now)/1000);
  c.textContent=new Date(now).toLocaleTimeString('bn-BD',{timeZone:'Asia/Dhaka'});
  document.getElementById('next').textContent=`পরবর্তী: ${NAMES[n[0]]} — বাকি ${bn(Math.floor(s/3600))} ঘণ্টা ${bn(Math.floor(s/60)%60)} মিনিট ${bn(s%60)} সেকেন্ড`;
  const d=document.getElementById('pdate');if(d&&d.dataset.d!==dhakaDate(now))render();
}
function drawStatus(){
  const el=document.getElementById('astat');if(!el)return;
  el.textContent=!P.on?'এলাম বন্ধ আছে':!ctx||ctx.state!=='running'?'⚠️ এলাম চালু করতে পর্দায় একবার চাপ দিন':azanBuf?'✅ এলাম চালু — আযানের অডিও যোগ আছে':'⚠️ এলাম চালু, কিন্তু আযানের অডিও যোগ করেননি — এখন বিপ বাজবে';
}
const DUA=[
  ['সেহেরির নিয়ত (প্রচলিত)','نَوَيْتُ أَنْ أَصُوْمَ غَدًا مِّنْ شَهْرِ رَمَضَانَ الْمُبَارَكِ فَرْضًا لَكَ يَا اَللهُ فَتَقَبَّلْ مِنِّى اِنَّكَ أَنْتَ السَّمِيْعُ الْعَلِيْمُ','নাওয়াইতু আন আছুমা গাদাম মিন শাহরি রমাদানাল মুবারাকি ফারদাল লাকা ইয়া আল্লাহু, ফাতাকাব্বাল মিন্নি ইন্নাকা আনতাস সামিউল আলিম।','হে আল্লাহ, আগামীকাল রমজানের ফরজ রোজা রাখার নিয়ত করলাম। আপনি কবুল করুন, আপনি সব শোনেন ও জানেন।','এটি হাদিসে বর্ণিত দোয়া নয়; মনে মনে নিয়ত করাই যথেষ্ট।'],
  ['ইফতারের দোয়া','اَللّٰهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ','আল্লাহুম্মা লাকা ছুমতু ওয়া আলা রিযকিকা আফতারতু।','হে আল্লাহ, আপনার জন্যই রোজা রেখেছি এবং আপনার দেওয়া রিজিক দিয়েই ইফতার করছি।','সূত্র: আবু দাউদ ২৩৫৮'],
  ['ইফতারের পরের দোয়া','ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوْقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللهُ','যাহাবায যামাউ, ওয়াবতাল্লাতিল উরুকু, ওয়া সাবাতাল আজরু ইনশাআল্লাহ।','পিপাসা দূর হলো, শিরাগুলো সিক্ত হলো এবং আল্লাহ চাইলে সওয়াব নির্ধারিত হলো।','সূত্র: আবু দাউদ ২৩৫৭']];
function prayerPage(){
  const date=dhakaDate(Date.now()),t=times(date),[name]=place();
  setTimeout(()=>{tickClock();drawStatus()});
  return `<div class="card" style="text-align:center"><div class="mute" id="pdate" data-d="${date}">${new Date(date+'T12:00:00+06:00').toLocaleDateString('bn-BD',{timeZone:'Asia/Dhaka',weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div><div class="mute">${banglaDate(date)} · ${hijriDate(date)}</div>
  <div style="font-size:34px;font-weight:700" id="clock"></div><div id="next"></div></div>
  <div class="card"><label>জেলা<select id="city">${P.gps?'<option selected>আমার অবস্থান (GPS)</option>':''}${DIST.map(d=>`<option ${d[0]===name?'selected':''}>${d[0]}</option>`).join('')}</select></label>
  <button class="sec" data-p="gps">📍 আমার অবস্থান ব্যবহার করুন</button></div>
  <div class="card">${Object.keys(NAMES).map(k=>`<div class="row"><span class="grow">${NAMES[k]}</span><b>${hm(t[k])}</b></div>`).join('')}
  <div class="mute">হিসাব করা সময়। ইসলামিক ফাউন্ডেশন বা স্থানীয় মসজিদের সাথে মিলিয়ে নিন।</div></div>
  <div class="card"><b>এলাম</b><div id="astat"></div>
  <div class="row" style="margin:8px 0"><button data-p="toggle">${P.on?'এলাম বন্ধ করুন':'এলাম চালু করুন'}</button><button class="sec" data-p="pick">🎵 আযানের অডিও দিন</button><button class="sec" data-p="test">▶ পরীক্ষা</button><button class="sec" data-p="silence">■ থামান</button></div>
  <label class="row"><input type="checkbox" id="preAzan" ${P.preAzan?'checked':''}> <span class="grow">১০ মিনিট আগের এলামেও আযান (টিক তুলে দিলে বিপ)</span></label>
  <div class="mute">এলাম বাজবে শুধু অ্যাপ খোলা ও স্ক্রিন চালু থাকলে। অ্যাপ বন্ধ বা ফোন লক থাকলে বাজবে না, তাই সেহেরির জন্য ফোনের ঘড়িতেও এলাম দিন।</div></div>
  <input type="file" id="azanFile" accept="audio/*" hidden>
  <details class="card"><summary>সময় মিলিয়ে নেওয়া (মিনিট যোগ/বিয়োগ)</summary>${Object.keys(P.adj).map(k=>`<label>${NAMES[k]}<input type="number" step="1" data-adj="${k}" value="${P.adj[k]}"></label>`).join('')}</details>
  ${DUA.map(d=>`<div class="card"><b>${d[0]}</b><div dir="rtl" lang="ar" style="font-size:22px;line-height:2">${d[1]}</div><div>${d[2]}</div><div class="mute">অর্থ: ${d[3]}<br>${d[4]}</div></div>`).join('')}`;
}
document.addEventListener('pointerup',()=>unlock());
document.addEventListener('visibilitychange',()=>{if(!document.hidden){unlock();check()}});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-p]');if(!b)return;
  const a=b.dataset.p;
  if(a==='silence'){stopSound();const x=document.getElementById('alarmBox');if(x&&x.open)x.close()}
  if(a==='toggle'){P.on=!P.on;psave();if(P.on)await unlock();else{stopSound();if(alarmLock)alarmLock.release().catch(()=>{})}render()}
  if(a==='pick')document.getElementById('azanFile').click();
  if(a==='test'){if(!P.on){alert('আগে এলাম চালু করুন');return}await unlock();sound('azan')}
  if(a==='gps')navigator.geolocation.getCurrentPosition(p=>{
    const {latitude:la,longitude:lo}=p.coords;
    if(la<20||la>27||lo<87.5||lo>93){alert('এই অ্যাপের সময় শুধু বাংলাদেশের জন্য');return}
    P.gps=[la,lo];psave();render()},()=>alert('লোকেশন পাওয়া যায়নি। অনুমতি দিন অথবা জেলা বাছাই করুন।'),{timeout:20000});
});
document.addEventListener('change',async e=>{
  const x=e.target;
  if(x.id==='city'){P.city=x.value;P.gps=null;psave();render()}
  if(x.id==='preAzan'){P.preAzan=x.checked;psave()}
  if(x.dataset.adj){P.adj[x.dataset.adj]=Math.max(-30,Math.min(30,Math.round(+x.value)||0));psave();render()}
  if(x.id==='azanFile'&&x.files[0]){
    const f=x.files[0];await unlock();
    try{const buf=ctx?await ctx.decodeAudioData(await f.arrayBuffer()):null;await idb('readwrite',s=>s.put(f,'azan'));azanBuf=buf;alert('আযানের অডিও সেভ হয়েছে')}
    catch(err){alert('এই অডিও ফাইলটি চালানো যাচ্ছে না। অন্য একটি MP3 দিন।')}
    drawStatus();
  }
});
setInterval(check,1000);
