'use strict';
/* ব্যক্তিগত ডকুমেন্ট: শুধু এই ফোনের IndexedDB-তে থাকে */
const DTYPES=['পাসপোর্ট','জাতীয় পরিচয়পত্র (NID)','স্টুডেন্ট কার্ড','অফিস কার্ড','ড্রাইভিং লাইসেন্স','অন্যান্য ডকুমেন্ট'];
let docs=[],docUrls=[],docsError=false;
function docStore(mode,fn){
  return new Promise((ok,no)=>{
    const o=indexedDB.open('bhromon-docs',1);
    o.onupgradeneeded=()=>o.result.createObjectStore('d',{keyPath:'id'});
    o.onerror=()=>no(o.error);
    o.onsuccess=()=>{const tx=o.result.transaction('d',mode),rq=fn(tx.objectStore('d'));
      tx.oncomplete=()=>{o.result.close();ok(rq.result)};
      tx.onabort=tx.onerror=()=>{o.result.close();no(tx.error)}};
  });
}
async function loadDocs(){
  try{docs=await docStore('readonly',s=>s.getAll());docsError=false}catch(e){docsError=true}
  if(typeof tab!=='undefined'&&tab==='docs')render();
}
function docState(d){
  if(!d.expiry)return {color:'',text:''};
  const n=Math.round((dayMs(d.expiry)-dayMs(todayBD()))/86400000);
  if(n<0)return {color:'#dc2626',text:`⛔ মেয়াদ শেষ (${num(-n)} দিন আগে)`};
  if(n<=30)return {color:'#d97706',text:n?`⚠️ মেয়াদ আর ${num(n)} দিন`:'⚠️ আজ মেয়াদের শেষ দিন'};
  return {color:'',text:`মেয়াদ আর ${num(n)} দিন`};
}
function docsPage(){
  docUrls.forEach(u=>URL.revokeObjectURL(u));docUrls=[];
  const cards=docs.map(d=>{
    const s=docState(d);
    const files=d.files.map(f=>{const u=URL.createObjectURL(f);docUrls.push(u);
      return f.type.startsWith('image/')
        ?`<img src="${u}" alt="${esc(f.name)}" data-d="view" style="width:100%;max-height:200px;object-fit:contain;margin-top:8px;border-radius:8px">`
        :`<p><a href="${u}" download="${esc(f.name)}" style="color:var(--pri)">📄 ${esc(f.name)}</a></p>`}).join('');
    return `<div class="card" ${s.color?`style="border:2px solid ${s.color};background:${s.color}22"`:''}><b>${esc(d.name)}</b><div class="mute">${esc(d.type)}</div>
    ${d.expiry?`<div class="mute">মেয়াদ: ${longDate(d.expiry)}</div><div style="font-weight:700;${s.color?'color:'+s.color:''}">${s.text}</div>`:''}${files}
    <div class="row" style="margin-top:8px"><button class="sm" data-d="share" data-id="${d.id}">📤 শেয়ার</button><button class="sec sm" data-d="edit" data-id="${d.id}">✏️ এডিট</button><button class="sec sm" data-d="del" data-id="${d.id}">🗑️ মুছুন</button></div></div>`}).join('');
  return `<button class="wide" data-d="add">+ ডকুমেন্ট যোগ করুন</button>
  <div class="mute" style="margin-bottom:8px">ডকুমেন্ট শুধু এই ফোনে থাকে, ব্যাকআপ ফাইলে যায় না। আসল ছবি আলাদা রাখুন এবং ফোনে স্ক্রিন লক দিন।</div>
  ${docsError?'<div class="card">ডকুমেন্ট খোলা যাচ্ছে না। অ্যাপ বন্ধ করে আবার খুলুন।</div>':cards||'<div class="card mute">এখনো কোনো ডকুমেন্ট নেই।</div>'}`;
}
function docForm(d){
  const old=d||{};
  $('#frm').innerHTML=`<h3>ডকুমেন্ট</h3>
  <label>ধরন<select name="type">${DTYPES.map(t=>`<option ${t===old.type?'selected':''}>${t}</option>`).join('')}</select></label>
  <label>নাম<input name="name" required value="${esc(old.name)}"></label>
  <label>মেয়াদ শেষের তারিখ (না থাকলে খালি রাখুন)<input name="expiry" type="date" value="${esc(old.expiry)}"></label>
  <label>ছবি বা PDF (সামনে-পেছনে একসাথে বাছাই করা যায়)${d?' — না বদলালে খালি রাখুন':''}<input name="files" type="file" accept="image/*,application/pdf" multiple ${d?'':'required'}></label>
  <div class="row"><button>সেভ করুন</button><button type="button" class="sec" data-a="close">বাতিল</button></div>`;
  $('#frm').onsubmit=async e=>{
    e.preventDefault();
    const el=e.target.elements,picked=[...el.files.files];
    const item={id:old.id||uid(),type:el.type.value,name:el.name.value,expiry:el.expiry.value,files:picked.length?picked:old.files};
    try{await docStore('readwrite',s=>s.put(item));$('#dlg').close();await loadDocs()}
    catch(err){alert('সেভ করা যায়নি। ফোনে জায়গা আছে কিনা দেখুন।')}
  };
  $('#dlg').showModal();
}
async function shareDoc(d){
  const data={files:d.files,title:d.name};
  if(navigator.canShare&&navigator.canShare(data)){
    try{await navigator.share(data);return}catch(e){if(e.name==='AbortError')return}
  }
  if(confirm('সরাসরি শেয়ার করা যাচ্ছে না। ফাইলটি ডাউনলোড করবেন? পরে সেখান থেকে শেয়ার করতে পারবেন।'))
    d.files.forEach(f=>download(f.name,f,f.type));
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-d]');if(!b||!b.dataset.d)return;
  const a=b.dataset.d,d=docs.find(x=>x.id===b.dataset.id);
  if(a==='add')docForm();
  if(a==='edit'&&d)docForm(d);
  if(a==='share'&&d)shareDoc(d);
  if(a==='del'&&d&&confirm('ডকুমেন্টটি মুছে ফেলবেন?')){await docStore('readwrite',s=>s.delete(d.id));loadDocs()}
  if(a==='view'){
    let v=document.getElementById('viewer');
    if(!v){v=document.createElement('dialog');v.id='viewer';document.body.appendChild(v);v.onclick=()=>v.close()}
    v.innerHTML=`<img src="${b.src}" alt="" style="width:100%"><div class="mute">বন্ধ করতে চাপ দিন</div>`;v.showModal();
  }
});
loadDocs();
