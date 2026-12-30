'use strict';
/* বাংলা ও আরবি তারিখ, সরকারি ছুটি, নোটিশের লিংক, জরুরি নম্বর */
const HKEY='bhromon-hijri-offset';
let hOff=-1; /* বাংলাদেশে চাঁদ দেখা অনুযায়ী সাধারণত সৌদি হিসাবের ১ দিন পরে */
try{const v=localStorage.getItem(HKEY);if(v!==null)hOff=+v}catch(e){}
const BM=['বৈশাখ','জ্যৈষ্ঠ','আষাঢ়','শ্রাবণ','ভাদ্র','আশ্বিন','কার্তিক','অগ্রহায়ণ','পৌষ','মাঘ','ফাল্গুন','চৈত্র'];
const HM=['মহররম','সফর','রবিউল আউয়াল','রবিউস সানি','জমাদিউল আউয়াল','জমাদিউস সানি','রজব','শাবান','রমজান','শাওয়াল','জিলকদ','জিলহজ'];
const num=n=>Number(n).toLocaleString('bn-BD',{useGrouping:false});
const dayMs=d=>Date.parse(d+'T12:00:00+06:00');
const todayBD=()=>new Date(Date.now()+21600000).toISOString().slice(0,10);
/* বাংলা একাডেমির সংশোধিত পঞ্জিকা (২০১৯) */
function banglaDate(date){
  const [y,m,d]=date.split('-').map(Number);
  const sy=(m>4||(m===4&&d>=14))?y:y-1;
  let n=Math.round((Date.UTC(y,m-1,d)-Date.UTC(sy,3,14))/86400000);
  const g=sy+1,leap=(g%4===0&&g%100!==0)||g%400===0;
  const len=[31,31,31,31,31,31,30,30,30,30,leap?30:29,30];
  let i=0;while(n>=len[i]){n-=len[i];i++}
  return `${num(n+1)} ${BM[i]} ${num(sy-593)}`;
}
function hijriDate(date){
  try{
    const p=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{timeZone:'Asia/Dhaka',day:'numeric',month:'numeric',year:'numeric'}).formatToParts(dayMs(date)+hOff*86400000);
    const g=t=>parseInt(p.find(x=>x.type===t).value);
    return `${num(g('day'))} ${HM[g('month')-1]} ${num(g('year'))} হিজরি`;
  }catch(e){return 'এই ফোনে হিজরি তারিখ পাওয়া যাচ্ছে না'}
}
const longDate=d=>new Date(dayMs(d)).toLocaleDateString('bn-BD',{timeZone:'Asia/Dhaka',weekday:'long',day:'numeric',month:'long',year:'numeric'});

/* ২০২৭ সালের ছুটি: প্রজ্ঞাপন ৫ নভেম্বর ২০২৬। * = চাঁদ দেখার ওপর নির্ভরশীল */
const HOL=[
['01-24','শবে বরাত*'],['02-21','শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস'],['03-05','জুমাতুল বিদা'],['03-07','শবে কদর*'],['03-08','ঈদুল ফিতরের আগের ছুটি*'],['03-09','ঈদুল ফিতরের আগের ছুটি*'],['03-10','ঈদুল ফিতর*'],['03-11','ঈদুল ফিতরের পরের ছুটি*'],['03-12','ঈদুল ফিতরের পরের ছুটি*'],['03-26','স্বাধীনতা ও জাতীয় দিবস'],['04-13','চৈত্র সংক্রান্তি (শুধু তিন পার্বত্য জেলা)'],['04-14','পহেলা বৈশাখ'],['05-01','মে দিবস'],['05-15','ঈদুল আজহার আগের ছুটি*'],['05-16','ঈদুল আজহার আগের ছুটি*'],['05-17','ঈদুল আজহা*'],['05-18','ঈদুল আজহার পরের ছুটি*'],['05-19','ঈদুল আজহার পরের ছুটি*'],['05-20','বুদ্ধ পূর্ণিমা ও ঈদুল আজহার পরের ছুটি*'],['06-16','আশুরা*'],['08-05','জুলাই গণঅভ্যুত্থান দিবস'],['08-15','ঈদে মিলাদুন্নবী (সা.)*'],['08-25','জন্মাষ্টমী'],['10-09','দুর্গাপূজা (নবমী)'],['10-10','দুর্গাপূজা (বিজয়া দশমী)'],['11-07','জাতীয় বিপ্লব ও সংহতি দিবস'],['12-16','বিজয় দিবস'],['12-25','বড়দিন']
].map(([d,n])=>['2027-'+d,n]);

const SOS=[['999','জাতীয় জরুরি সেবা (পুলিশ, ফায়ার, অ্যাম্বুলেন্স)'],['16163','ফায়ার সার্ভিস'],['16263','স্বাস্থ্য বাতায়ন'],['333','জাতীয় তথ্য ও সেবা'],['109','নারী ও শিশু নির্যাতন প্রতিরোধ'],['1098','শিশু সহায়তা'],['1090','দুর্যোগের আগাম বার্তা'],['16430','সরকারি আইন সহায়তা'],['106','দুর্নীতি দমন কমিশন'],['105','জাতীয় পরিচয়পত্র সেবা'],['131','বাংলাদেশ রেলওয়ে']];
const LINKS=[['https://bangladesh.gov.bd','জাতীয় তথ্য বাতায়ন'],['https://cabinet.gov.bd','মন্ত্রিপরিষদ বিভাগ (প্রজ্ঞাপন)'],['https://mopa.gov.bd','জনপ্রশাসন মন্ত্রণালয়'],['https://bmd.gov.bd','আবহাওয়া ও সতর্ক সংকেত'],['https://biwta.gov.bd','নৌ-পরিবহন (BIWTA)']];

function infoPage(){
  const t=todayBD(),next=HOL.filter(h=>h[0]>=t);
  const left=d=>{const n=Math.round((dayMs(d)-dayMs(t))/86400000);return n?`আর ${num(n)} দিন`:'আজ'};
  const row=h=>`<div class="row" style="border-top:1px solid var(--line);padding:6px 0"><div class="grow">${h[1]}<div class="mute">${longDate(h[0])}</div></div><span class="mute">${left(h[0])}</span></div>`;
  return `<div class="card" style="text-align:center"><div class="big">${longDate(t)}</div><div>বাংলা: ${banglaDate(t)}</div><div>আরবি: ${hijriDate(t)}</div>
  <label style="margin-top:8px">চাঁদ দেখার সাথে মেলাতে<select id="hoff">${[-2,-1,0,1].map(v=>`<option value="${v}" ${v===hOff?'selected':''}>${v>0?'+':''}${num(v)} দিন</option>`).join('')}</select></label></div>
  <div class="card"><b>পরবর্তী সরকারি ছুটি</b>${next.length?row(next[0]):'<div>নতুন বছরের তালিকা অ্যাপে যোগ করা হয়নি।</div>'}<div class="mute">সাপ্তাহিক ছুটি শুক্র ও শনিবার আলাদা।</div></div>
  <details class="card"><summary>সামনের সব ছুটি (${num(next.length)})</summary>${next.map(row).join('')}<div class="mute">* চাঁদ দেখার ওপর নির্ভরশীল</div></details>
  <h3>🚨 জরুরি নম্বর</h3>${SOS.map(s=>`<div class="card row"><div class="grow">${s[1]}</div><a class="btn" href="tel:${s[0]}">📞 ${num(s[0])}</a></div>`).join('')}
  <h3>📢 সরকারি নোটিশ</h3><div class="card">${LINKS.map(l=>`<p><a href="${l[0]}" target="_blank" rel="noopener" style="color:var(--pri)">${l[1]} ↗</a></p>`).join('')}<div class="mute">নোটিশ দেখতে ইন্টারনেট লাগবে।</div></div>`;
}
document.addEventListener('change',e=>{if(e.target.id==='hoff'){hOff=+e.target.value;try{localStorage.setItem(HKEY,hOff)}catch(x){}render()}});
