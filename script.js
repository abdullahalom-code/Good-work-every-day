const STUDENTS = {
  abdullah: { name: "Abdullah Alom", image: "images/abdullah.jpg", tone: "blue" },
  redwana: { name: "Redwana", image: "images/redwana.jpg", tone: "pink" }
};
const SERVICES = [
  {id:"homework", title:"হোমওয়ার্ক / বাড়ির কাজ", icon:"📚", desc:"Homework and daily tasks"},
  {id:"attendance", title:"শিক্ষার্থীর হাজিরা", icon:"📅", desc:"Attendance record"},
  {id:"character", title:"চারিত্রিক রিপোর্ট", icon:"🌟", desc:"Behaviour and progress"},
  {id:"suggestion", title:"অভিযোগ ও পরামর্শ", icon:"💬", desc:"Share feedback"},
  {id:"videos", title:"ক্লাস ভিডিও", icon:"▶️", desc:"Class recordings"},
  {id:"contact", title:"যোগাযোগ", icon:"📞", desc:"Contact information"},
  {id:"routine", title:"ক্লাস রুটিন", icon:"🗓️", desc:"Weekly class schedule"},
  {id:"notice", title:"নোটিশ", icon:"📢", desc:"Important announcements"},
  {id:"result", title:"ফলাফল ও ছুটি", icon:"🎓", desc:"Results and leave updates"}
];
const GOOD = ["সময়মতো ক্লাসে উপস্থিত","হোমওয়ার্ক সম্পন্ন","কুরআন তিলাওয়াত","পাঠ ভালোভাবে মুখস্থ","শিক্ষকের কথা মেনে চলা","ভালো আচরণ"];
const BAD = ["হোমওয়ার্ক অসম্পূর্ণ","ক্লাসে দেরি","পড়ায় অমনোযোগী","নির্দেশনা না মানা"];
const STORE = "myRewardWorld_v3";
let currentChild = "abdullah", currentService = null, currentPage = "home";
let db = loadData();

function freshChild(){return {coins:0,history:[],goodCount:0,records:{}}}
function loadData(){
  try{
    const raw=JSON.parse(localStorage.getItem(STORE)||"{}");
    return {abdullah:{...freshChild(),...(raw.abdullah||{})},redwana:{...freshChild(),...(raw.redwana||{})},serviceData:raw.serviceData||{abdullah:{},redwana:{}}};
  }catch(e){return {abdullah:freshChild(),redwana:freshChild(),serviceData:{abdullah:{},redwana:{}}}}
}
function save(){localStorage.setItem(STORE,JSON.stringify(db));}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function showPage(page){
  currentPage=page;
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active-page"));
  document.getElementById(page+"Page").classList.add("active-page");
  document.getElementById("crumb").textContent=({home:"Overview",reward:"Reward Center",student:"Student dashboard",detail:"Service details"})[page];
  document.querySelectorAll(".side-link").forEach(b=>b.classList.toggle("active",b.dataset.action===page || (page==="home"&&b.dataset.action==="home")));
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
}
function openStudent(id){currentChild=id;renderStudent();showPage("student")}
function renderHome(){
  ["abdullah","redwana"].forEach(id=>{
    const d=db[id], prefix=id==="abdullah"?"homeAbd":"homeRed";
    document.getElementById(prefix+"Coins").textContent=d.coins;
    document.getElementById(prefix+"Tasks").textContent=d.goodCount;
  });
}
function renderStudent(){
  const s=STUDENTS[currentChild];
  const banner=document.getElementById("studentBanner");
  banner.className="student-banner "+s.tone;
  banner.innerHTML=`<img src="${s.image}" alt="${esc(s.name)}" onerror="this.src='https://placehold.co/100x100/e9efff/334?text=${currentChild==='abdullah'?'A':'R'}'"><div><div class="eyebrow">PERSONAL STUDENT DASHBOARD</div><h1>${esc(s.name)}</h1><p>All learning services and records for this student.</p></div>`;
  document.getElementById("serviceGrid").innerHTML=SERVICES.map(x=>`<button class="service-card" data-service="${x.id}"><span class="service-icon">${x.icon}</span><b>${x.title}</b><small>${x.desc}</small><i>↗</i></button>`).join("");
  document.getElementById("studentMenuTitle").textContent=s.name+" — Services";
}
function openService(id){
  currentService=SERVICES.find(s=>s.id===id); if(!currentService)return;
  document.getElementById("detailStudent").textContent=STUDENTS[currentChild].name;
  document.getElementById("detailIcon").textContent=currentService.icon;
  document.getElementById("detailTitle").textContent=currentService.title;
  document.getElementById("detailSubtitle").textContent=currentService.desc;
  renderServiceContent();showPage("detail");
}
function renderServiceContent(){
  const root=document.getElementById("detailContent"), saved=(db.serviceData[currentChild]||{})[currentService.id]||[];
  const formSpecs={
    homework:{fields:[["title","বাড়ির কাজ / বিষয়","text"],["description","বিস্তারিত","textarea"],["date","জমা দেওয়ার তারিখ","date"]],button:"হোমওয়ার্ক যোগ করুন"},
    attendance:{fields:[["date","তারিখ","date"],["status","উপস্থিতি","select:উপস্থিত:Present,অনুপস্থিত:Absent,ছুটি:Leave"],["note","মন্তব্য","text"]],button:"হাজিরা সংরক্ষণ"},
    character:{fields:[["date","তারিখ","date"],["rating","মূল্যায়ন","select:চমৎকার:Excellent,ভালো:Good,উন্নতি প্রয়োজন:Needs improvement"],["note","বিস্তারিত রিপোর্ট","textarea"]],button:"রিপোর্ট সংরক্ষণ"},
    suggestion:{fields:[["title","বিষয়","text"],["description","অভিযোগ / পরামর্শ লিখুন","textarea"]],button:"জমা দিন"},
    videos:{fields:[["title","ভিডিওর নাম","text"],["url","ভিডিও লিংক (YouTube)","url"]],button:"ভিডিও লিংক যোগ করুন"},
    contact:{fields:[["title","যোগাযোগের বিষয়","text"],["description","বার্তা / যোগাযোগের তথ্য","textarea"]],button:"তথ্য সংরক্ষণ"},
    routine:{fields:[["title","ক্লাস / বিষয়","text"],["date","দিন বা তারিখ","text"],["time","সময়","text"]],button:"রুটিন যোগ করুন"},
    notice:{fields:[["title","নোটিশের শিরোনাম","text"],["description","নোটিশের বিস্তারিত","textarea"],["date","তারিখ","date"]],button:"নোটিশ যোগ করুন"},
    result:{fields:[["title","পরীক্ষা / ছুটির বিষয়","text"],["description","ফলাফল অথবা ছুটির বিস্তারিত","textarea"],["date","তারিখ","date"]],button:"তথ্য সংরক্ষণ"}
  };
  const spec=formSpecs[currentService.id];
  const fields=spec.fields.map(([name,label,type])=>{
    if(type==="textarea")return `<label>${label}<textarea name="${name}" placeholder="${label}"></textarea></label>`;
    if(type.startsWith("select:")){
      const opts=type.slice(7).split(",").map(x=>x.split(":"));
      return `<label>${label}<select name="${name}">${opts.map(([a,b])=>`<option value="${b}">${a}</option>`).join("")}</select></label>`;
    }
    return `<label>${label}<input name="${name}" type="${type}" placeholder="${label}" ${type==="date"?"":" "}></label>`;
  }).join("");
  root.innerHTML=`<form class="simple-form" id="serviceForm">${fields}<button class="form-btn" type="submit">${spec.button}</button></form><div class="saved-list">${saved.length?saved.slice().reverse().map(item=>`<div class="saved-item"><b>${esc(item.title||item.status||item.rating||"Saved update")}</b><small>${esc(item.description||item.note||item.url||item.date||"")}${item.date?" · "+esc(item.date):""}</small>${item.url?`<a href="${esc(item.url)}" target="_blank" rel="noopener">ভিডিও দেখুন ↗</a>`:""}</div>`).join(""):`<div class="empty-state"><span>${currentService.icon}</span><h3>এখনো কোনো তথ্য যোগ করা হয়নি</h3><p>উপরের ফর্ম ব্যবহার করে ${STUDENTS[currentChild].name}-এর তথ্য যোগ করুন।</p></div>`}</div>`;
  document.getElementById("serviceForm").addEventListener("submit",e=>{
    e.preventDefault();const fd=new FormData(e.currentTarget), item={};
    for(const [k,v] of fd.entries())item[k]=v;
    item.createdAt=new Date().toISOString();
    db.serviceData[currentChild][currentService.id] ||= [];
    db.serviceData[currentChild][currentService.id].push(item);save();renderServiceContent();toast("তথ্য সংরক্ষণ হয়েছে");
  });
}
function renderReward(){
  const d=db[currentChild];
  document.getElementById("rewardSwitch").innerHTML=Object.entries(STUDENTS).map(([id,s])=>`<button class="switch-chip ${id===currentChild?"selected":""}" data-reward-child="${id}">${s.name}</button>`).join("");
  document.getElementById("rewardCoins").textContent=d.coins;
  document.getElementById("rewardGood").textContent=d.goodCount;
  document.getElementById("rewardDays").textContent=new Set(d.history.map(x=>x.date)).size;
  document.getElementById("goodActivities").innerHTML=GOOD.map((a,i)=>`<div class="activity-row"><span>${a}</span><button data-activity="good" data-index="${i}">+5 Add</button></div>`).join("");
  document.getElementById("badActivities").innerHTML=BAD.map((a,i)=>`<div class="activity-row negative"><span>${a}</span><button data-activity="bad" data-index="${i}">−2 Deduct</button></div>`).join("");
  document.getElementById("rewardHistory").innerHTML=d.history.length?d.history.slice().reverse().slice(0,12).map(h=>`<div class="history-item"><span>${h.type==="good"?"🌟":"📝"} ${esc(h.label)}</span><small>${esc(h.time)}</small><b class="${h.type==="good"?"positive":"negative"}">${h.type==="good"?"+":"−"}${h.amount}</b></div>`).join(""):`<div class="empty-state"><span>🪙</span><h3>No reward history yet</h3><p>Complete an activity to start earning coins.</p></div>`;
}
function changeCoins(type,index){
  const d=db[currentChild],label=(type==="good"?GOOD:BAD)[index],amount=type==="good"?5:2;
  if(type==="bad"&&d.coins<amount){toast("পর্যাপ্ত কয়েন নেই");return;}
  d.coins+=type==="good"?amount:-amount;
  if(type==="good")d.goodCount++;
  d.history.push({type,label,amount,date:new Date().toLocaleDateString("en-CA"),time:new Date().toLocaleString()});
  save();renderReward();renderHome();toast(type==="good"?"+5 coins যোগ হয়েছে":"২ coins কাটা হয়েছে");
}
document.addEventListener("click",e=>{
  const child=e.target.closest("[data-child]");if(child){openStudent(child.dataset.child);return;}
  const act=e.target.closest("[data-action]");if(act){if(act.dataset.action==="reward"){currentChild="abdullah";renderReward();showPage("reward")}else showPage("home");return;}
  const service=e.target.closest("[data-service]");if(service){openService(service.dataset.service);return;}
  const rc=e.target.closest("[data-reward-child]");if(rc){currentChild=rc.dataset.rewardChild;renderReward();return;}
  const activity=e.target.closest("[data-activity]");if(activity){changeCoins(activity.dataset.activity,Number(activity.dataset.index));return;}
});
document.getElementById("backToServices").addEventListener("click",()=>{renderStudent();showPage("student")});
document.getElementById("resetReward").addEventListener("click",()=>{
  if(confirm("এই শিক্ষার্থীর Reward history ও coin balance reset করবেন?")){db[currentChild]=freshChild();save();renderReward();renderHome();toast("Reward data reset হয়েছে");}
});
document.getElementById("mobileMenu").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("todayText").textContent=new Date().toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
renderHome();renderReward();
