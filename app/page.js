"use client";
import {useEffect,useMemo,useState} from "react";

const egp=n=>Math.round(n).toLocaleString("en-US")+" EGP";
const today=()=>new Date().toISOString().slice(0,10);
const addDays=(d,n)=>{const x=new Date(d+"T12:00:00");x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const daysBetween=(a,b)=>Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/864e5);
const validPhone=p=>/^01[0125][0-9]{8}$/.test(String(p).replace(/[\s-]/g,"").replace(/^\+20/,"0"));

const DEFAULT_RULES={depositPct:50,configRate:6500,oakMult:1.35,walnutMult:1.6,cleanPerM2:18,deepMult:1.8,rentalDepositPct:30};
const CARS=[
 {id:"car1",ar:"سيدان اقتصادية",en:"Economy sedan",rate:900,seats:5},
 {id:"car2",ar:"SUV عائلية",en:"Family SUV",rate:1600,seats:7},
 {id:"car3",ar:"هاتشباك مدينة",en:"City hatchback",rate:750,seats:5},
 {id:"car4",ar:"فان ١٢ راكب",en:"12-seat van",rate:2200,seats:12}];
const ZONES=[{id:"cairo",ar:"القاهرة",en:"Cairo",fee:0},{id:"giza",ar:"الجيزة",en:"Giza",fee:150},{id:"newcairo",ar:"التجمع / مدينتي",en:"New Cairo / Madinaty",fee:250},{id:"october",ar:"٦ أكتوبر / زايد",en:"6 October / Zayed",fee:300}];
const FLOWS={
 config:["new","confirmed","in_production","ready","delivered"],
 service:["new","confirmed","scheduled","done"],
 rental:["new","confirmed","picked_up","returned"],
 intake:["new","contacted","qualified","quoted","won"]};
const STATUS_AR={new:"جديد",confirmed:"مؤكد",in_production:"قيد التصنيع",ready:"جاهز",delivered:"تم التسليم",scheduled:"مجدول",done:"تم",picked_up:"تم الاستلام",returned:"تم الإرجاع",contacted:"تم التواصل",qualified:"مؤهل",quoted:"تم إرسال عرض",won:"تم الاتفاق",cancelled:"ملغي"};

function seed(){
 const t=today();
 const recs=[
  {id:1,code:"CFG-1001",type:"config",name:"أحمد سامي",phone:"01012345678",total:48500,deposit:24250,status:"in_production",date:addDays(t,-6),detail:"كنبة ٢٢٠×٩٥ — بلوط / كتان",lead:21},
  {id:2,code:"CFG-1002",type:"config",name:"منى خالد",phone:"01123456789",total:31200,deposit:15600,status:"new",date:addDays(t,-1),detail:"ترابيزة سفرة ١٨٠×٩٠ — زان",lead:18},
  {id:3,code:"SRV-2001",type:"service",name:"سارة محمود",phone:"01223456789",total:3240,deposit:0,status:"scheduled",date:addDays(t,2),detail:"تنظيف عميق ١٢٠م² — التجمع",slot:"10:00"},
  {id:4,code:"SRV-2002",type:"service",name:"كريم عادل",phone:"01523456789",total:1800,deposit:0,status:"done",date:addDays(t,-3),detail:"تنظيف دوري ١٠٠م² — مدينة نصر",slot:"12:00"},
  {id:5,code:"RNT-3001",type:"rental",name:"عمر فاروق",phone:"01098765432",total:4800,deposit:1440,status:"confirmed",date:addDays(t,3),detail:"SUV عائلية",carId:"car2",from:addDays(t,3),to:addDays(t,6)},
  {id:6,code:"RNT-3002",type:"rental",name:"هبة نبيل",phone:"01198765432",total:2700,deposit:810,status:"picked_up",date:addDays(t,-1),detail:"سيدان اقتصادية",carId:"car1",from:addDays(t,-1),to:addDays(t,2)},
  {id:7,code:"LED-4001",type:"intake",name:"يوسف حاتم",phone:"01298765432",total:0,deposit:0,status:"qualified",date:addDays(t,-2),detail:"تشطيب شقة — زايد — ميزانية ٥٠٠–٨٠٠ ألف",score:"hot"},
  {id:8,code:"LED-4002",type:"intake",name:"نور الدين",phone:"01598765432",total:0,deposit:0,status:"new",date:t,detail:"مطبخ — التجمع — ميزانية ١٥٠–٣٠٠ ألف",score:"warm"},
  {id:9,code:"CFG-1003",type:"config",name:"دينا وليد",phone:"01055554444",total:62900,deposit:31450,status:"delivered",date:addDays(t,-20),detail:"دولاب ٢٤٠×٦٠ — جوز",lead:25},
  {id:10,code:"RNT-3003",type:"rental",name:"طارق سمير",phone:"01155554444",total:6600,deposit:1980,status:"returned",date:addDays(t,-9),detail:"فان ١٢ راكب",carId:"car4",from:addDays(t,-9),to:addDays(t,-6)}];
 return {rules:{...DEFAULT_RULES},records:recs,blocks:[{id:1,carId:"car3",from:addDays(t,5),to:addDays(t,7),reason:"صيانة دورية (demo)"}],
  activity:[{at:t,msg:"Seed loaded — fictional demo data"}],seq:1004};
}

export default function Page(){
 const [lang,setLang]=useState("ar"); const ar=lang==="ar";
 const L=(a,e)=>ar?a:e;
 const [view,setView]=useState("home");
 const [db,setDb]=useState(null);
 const [user,setUser]=useState(null);
 const [msg,setMsg]=useState(""); const [err,setErr]=useState("");
 useEffect(()=>{try{const s=localStorage.getItem("d3demo");setDb(s?JSON.parse(s):seed())}catch(e){setDb(seed())}},[]);
 useEffect(()=>{if(db)localStorage.setItem("d3demo",JSON.stringify(db))},[db]);
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=ar?"rtl":"ltr"},[lang,ar]);
 const log=(d,m)=>({...d,activity:[{at:today(),msg:m},...d.activity].slice(0,60)});
 const addRecord=(type,data)=>{
   const prefix={config:"CFG",service:"SRV",rental:"RNT",intake:"LED"}[type];
   const code=prefix+"-"+db.seq;
   const rec={id:Date.now(),code,type,status:"new",date:today(),...data};
   setDb(d=>log({...d,seq:d.seq+1,records:[rec,...d.records]},"New "+type+" "+code+" — notification logged (demo, nothing sent)"));
   return rec;
 };
 if(!db)return <div className="wrap">…</div>;
 const nav=[["home",L("الرئيسية","Home")],["config",L("تصميم قطعة","Configurator")],["calc",L("حاسبة خدمة","Estimator")],["rental",L("حجز سيارة","Rental")],["intake",L("اطلب عرض سعر","Get a quote")],["track",L("تتبع طلبك","Track")],["admin",L("الإدارة","Admin")]];
 return <div>
  <div className="ribbon">{L("بيانات تجريبية وهمية — Demo data only. الأسعار والأسماء للعرض فقط","Fictional demo data — prices and names are for demonstration only")}</div>
  <header className="top"><div className="wrap">
   <div className="brand"><span className="logo"><svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M3 11.5 12 4l9 7.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M6 10v9h12v-9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="14.5" r="2.2" fill="#fff"/></svg></span><span>{L("بيت الخدمات","Bayt Services")}<small>{L("نموذج تجريبي D3 — حاسبة ومصمم وحجوزات","D3 demo — calculator, configurator & booking")}</small></span></div>
   <nav className="main">{nav.map(([v,t])=><button key={v} className={view===v?"on":""} onClick={()=>{setView(v);setErr("");setMsg("")}}>{t}</button>)}
   <button className="lang" onClick={()=>setLang(ar?"en":"ar")}>{ar?"EN":"عربي"}</button></nav>
  </div></header>
  <main className="wrap">
   {msg&&<div className="ok">{msg}</div>}{err&&<div className="err">{err}</div>}
   {view==="home"&&<Home L={L} go={setView}/>}
   {view==="config"&&<Config L={L} ar={ar} db={db} addRecord={addRecord} setMsg={setMsg} setErr={setErr} go={setView}/>}
   {view==="calc"&&<Calc L={L} ar={ar} db={db} addRecord={addRecord} setMsg={setMsg} setErr={setErr} go={setView}/>}
   {view==="rental"&&<Rental L={L} ar={ar} db={db} addRecord={addRecord} setMsg={setMsg} setErr={setErr} go={setView}/>}
   {view==="intake"&&<Intake L={L} ar={ar} addRecord={addRecord} setMsg={setMsg} setErr={setErr}/>}
   {view==="track"&&<Track L={L} ar={ar} db={db}/>}
   {view==="admin"&&<Admin L={L} ar={ar} db={db} setDb={setDb} user={user} setUser={setUser} log={log} setMsg={setMsg} setErr={setErr}/>}
  </main>
  <footer>{L("بيت الخدمات شركة وهمية للعرض التجريبي. لا يتم إرسال أي رسائل فعلياً.","Bayt Services is a fictional demo business. No messages are actually sent.")}</footer>
 </div>;
}


function Steps({L,items}){return <div className="steps">{items.map((t,i)=><span key={t} className={i===2?"dim":""}><b>{i+1}</b>{t}</span>)}</div>}
function PageHead({L,color,tag,title,sub}){return <div className="pagehead"><span className="eyebrow"><i style={{background:color}}></i>{tag}</span><h2>{title}</h2><p>{sub}</p>
<Steps L={L} items={[L("اختار","Choose"),L("خصّص وشوف السعر","Customise & price"),L("أكّد وتابع بكود","Confirm & track")]}/></div>}
function SofaSVG({fabric="#e8dcc8",wood="#a9744f",w=220}){
 const sw=Math.min(300,Math.max(190,w*1.05));
 return <svg width="100%" height="150" viewBox="0 0 340 170" role="img" aria-label="sofa preview">
 <ellipse cx="170" cy="152" rx="130" ry="10" fill="rgba(25,25,36,.12)"/>
 <rect x={170-sw/2} y="52" width={sw} height="62" rx="20" fill={fabric}/>
 <rect x={170-sw/2+14} y="62" width={sw/2-22} height="44" rx="14" fill="rgba(255,255,255,.35)"/>
 <rect x={178} y="62" width={sw/2-22} height="44" rx="14" fill="rgba(255,255,255,.35)"/>
 <rect x={170-sw/2-16} y="82" width="34" height="56" rx="15" fill={fabric}/>
 <rect x={170+sw/2-18} y="82" width="34" height="56" rx="15" fill={fabric}/>
 <rect x={170-sw/2+8} y="104" width={sw-16} height="34" rx="14" fill={fabric} stroke="rgba(25,25,36,.08)"/>
 <rect x={170-sw/2+16} y="138" width="10" height="16" rx="4" fill={wood}/>
 <rect x={170+sw/2-26} y="138" width="10" height="16" rx="4" fill={wood}/>
 <circle cx="128" cy="88" r="15" fill="#ffb020"/><circle cx="216" cy="88" r="15" fill="#ff5a5f"/>
 </svg>}
function PieceSVG({item,fabric,wood,w}){
 if(item==="sofa")return <SofaSVG fabric={fabric} wood={wood} w={w}/>;
 if(item==="table")return <svg width="100%" height="150" viewBox="0 0 340 170"><ellipse cx="170" cy="152" rx="125" ry="10" fill="rgba(25,25,36,.12)"/>
 <rect x="55" y="66" width="230" height="18" rx="8" fill={wood}/><rect x="70" y="84" width="14" height="62" rx="6" fill={wood}/><rect x="256" y="84" width="14" height="62" rx="6" fill={wood}/>
 <rect x="96" y="98" width="52" height="10" rx="5" fill={fabric}/><rect x="192" y="98" width="52" height="10" rx="5" fill={fabric}/>
 <rect x="104" y="108" width="9" height="38" fill={wood}/><rect x="135" y="108" width="9" height="38" fill={wood}/><rect x="200" y="108" width="9" height="38" fill={wood}/><rect x="231" y="108" width="9" height="38" fill={wood}/>
 <circle cx="170" cy="52" r="13" fill="#00b39b"/><rect x="166" y="58" width="8" height="10" fill="#ffb020"/></svg>;
 if(item==="wardrobe")return <svg width="100%" height="150" viewBox="0 0 340 170"><ellipse cx="170" cy="156" rx="105" ry="9" fill="rgba(25,25,36,.12)"/>
 <rect x="95" y="16" width="150" height="136" rx="12" fill={wood}/><rect x="107" y="28" width="58" height="112" rx="8" fill="rgba(255,255,255,.28)"/><rect x="175" y="28" width="58" height="112" rx="8" fill="rgba(255,255,255,.28)"/>
 <circle cx="160" cy="86" r="5" fill="#ffd166"/><circle cx="180" cy="86" r="5" fill="#ffd166"/></svg>;
 return <svg width="100%" height="150" viewBox="0 0 340 170"><ellipse cx="170" cy="152" rx="130" ry="10" fill="rgba(25,25,36,.12)"/>
 <rect x="52" y="42" width="26" height="96" rx="11" fill={wood}/><rect x="66" y="92" width="222" height="40" rx="15" fill={fabric}/>
 <rect x="80" y="76" width="66" height="30" rx="13" fill="#fff"/><rect x="150" y="92" width="138" height="40" rx="15" fill="#ffb020" opacity=".85"/>
 <rect x="78" y="132" width="10" height="16" fill={wood}/><rect x="262" y="132" width="10" height="16" fill={wood}/></svg>}
function CarSVG({color="#2f7bff"}){return <svg width="100%" height="110" viewBox="0 0 340 140"><ellipse cx="170" cy="122" rx="135" ry="9" fill="rgba(25,25,36,.12)"/>
 <path d="M38 96c4-24 22-34 52-40l28-26c8-8 20-12 34-12h44c16 0 28 5 40 16l24 22c26 5 40 16 42 40l-2 14H40z" fill={color}/>
 <path d="M104 56l22-22c5-5 12-7 22-7h8v29zM168 27h26c11 0 20 4 29 12l18 17h-73z" fill="#dff0ff"/>
 <circle cx="98" cy="110" r="19" fill="#191924"/><circle cx="98" cy="110" r="9" fill="#fff"/><circle cx="246" cy="110" r="19" fill="#191924"/><circle cx="246" cy="110" r="9" fill="#fff"/>
 <rect x="292" y="82" width="16" height="9" rx="4" fill="#ffd166"/></svg>}

function Home({L,go}){
 const tiles=[
  ["config","t-config wide",L("أثاث حسب الطلب","Made-to-order furniture"),L("صمّم قطعة أثاث","Design a furniture piece"),L("المقاس والخامة والقماش والإضافات — شوف القطعة والسعر والعربون ومدة التصنيع لحظياً قبل ما تطلب.","Dimensions, material, fabric and options — see the piece, price, deposit and lead time live before you order.")],
  ["calc","t-calc",L("خدمات منزلية","Home services"),L("احسب تكلفة خدمة","Estimate a service"),L("تنظيف بالمتر والغرف والتكرار، مع حجز موعد زيارة.","Cleaning by area, rooms and frequency, with a visit slot.")],
  ["rental","t-rental",L("إيجار سيارات","Car rental"),L("احجز سيارة","Book a rental car"),L("تقويم توافر حقيقي — الأيام المحجوزة ظاهرة قبل الحجز.","Real availability calendar — booked days shown up front.")],
  ["intake","t-intake wide",L("مشاريع وتشطيبات","Projects & finishing"),L("اطلب عرض سعر لمشروع","Request a project quote"),L("نوع المشروع والمكان والميزانية والمدة — طلب مؤهل يوصل للإدارة جاهز من غير مكالمات رايحة جاية.","Project type, location, budget and timeline — a qualified brief, ready for the team, no back-and-forth calls.")] ];
 return <div>
  <section className="hero"><div>
   <span className="eyebrow"><i style={{background:"#ff5a5f"}}></i>{L("منصة خدمات — نموذج تجريبي","Service platform — demo")}</span>
   <h1>{L("سعر واضح ","A clear price ")}<span className="hl">{L("قبل ما تكلمنا","before you call")}</span></h1>
   <p>{L("أربع طرق لطلب الخدمة في نظام واحد: مصمم قطع، حاسبة أسعار، تقويم حجوزات، ونموذج طلب مؤهل — وكل طلب له كود تتبع ولوحة إدارة واحدة.","Four ways to request a service in one system: configurator, estimator, booking calendar and qualified intake — every request gets a tracking code and one admin dashboard.")}</p>
   <div className="trust"><span>✓ {L("سعر لحظي مفصّل","Live itemised price")}</span><span>✓ {L("عربون واضح","Clear deposit")}</span><span>✓ {L("تتبع بكود","Track by code")}</span><span>✓ {L("بدون مكالمات","No phone tag")}</span></div>
  </div>
  <div className="heroart" aria-hidden="true">
   <div className="floatcard fc-sofa"><SofaSVG fabric="#f2c9a0" wood="#8a5a36" w={240}/></div>
   <div className="floatcard fc-price"><div className="muted" style={{color:"#c9c9d8"}}>{L("إجمالي تقديري","Estimated total")}</div><div className="big">EGP 27,585</div><div>{L("عربون ٥٠٪ · تصنيع ٢١ يوم","50% deposit · 21-day build")}</div></div>
   <div className="floatcard fc-cal"><b>{L("توافر السيارات","Car availability")}</b><div className="minical">{Array.from({length:21},(_,i)=><i key={i} className={i===5||i===6?"off":i>=10&&i<13?"sel":""}>{i+1}</i>)}</div></div>
  </div></section>
  <div className="bento">{tiles.map(([v,cls,tag,t,d])=><button type="button" className={"tile "+cls} key={v} onClick={()=>go(v)}>
   <span className="tag">{tag}</span><h3>{t}</h3><p>{d}</p>
   <span className="art">{v==="config"&&<SofaSVG fabric="#fff" wood="#a9744f" w={230}/>}{v==="rental"&&<CarSVG/>}
   {v==="calc"&&<svg width="100%" height="86" viewBox="0 0 300 90"><rect x="8" y="18" width="284" height="14" rx="7" fill="rgba(255,255,255,.65)"/><rect x="8" y="18" width="190" height="14" rx="7" fill="#00b39b"/><circle cx="198" cy="25" r="17" fill="#fff" stroke="#00b39b" strokeWidth="5"/></svg>}
   {v==="intake"&&<svg width="100%" height="86" viewBox="0 0 300 90"><rect x="8" y="10" width="150" height="66" rx="16" fill="rgba(255,255,255,.8)"/><rect x="24" y="26" width="92" height="10" rx="5" fill="#7c4dff"/><rect x="24" y="46" width="66" height="10" rx="5" fill="#c9b8ff"/><rect x="176" y="10" width="116" height="66" rx="16" fill="#191924"/><text x="234" y="52" fontSize="19" fontWeight="900" fill="#ffd166" textAnchor="middle">HOT lead</text></svg>}</span>
   <span className="go">{L("جرّب الآن","Try it")}<b>←</b></span></button>)}</div>
  <div className="how">
   <div className="card"><div className="num">01</div><h3>{L("اختار وخصّص","Choose & customise")}</h3><p className="muted">{L("مقاسات وخامات أو مساحة وتكرار أو تواريخ حجز — كله باختيارات بصرية سريعة.","Sizes and materials, area and frequency, or booking dates — all visual, all quick.")}</p></div>
   <div className="card"><div className="num" style={{color:"#00b39b"}}>02</div><h3>{L("شوف السعر مفصّل","See the price, itemised")}</h3><p className="muted">{L("كل بند بسعره: الأساسي والمقاس والإضافات والعربون والباقي — من غير مفاجآت.","Every line priced: base, size, options, deposit and balance — no surprises.")}</p></div>
   <div className="card"><div className="num" style={{color:"#2f7bff"}}>03</div><h3>{L("أكّد وتابع بكود","Confirm & track by code")}</h3><p className="muted">{L("طلبك يوصل للإدارة جاهز، وانت تتابع حالته برقم الطلب وموبايلك.","Your request lands ready for the team; you track it with code + mobile.")}</p></div>
  </div>
  <div className="trackstrip"><div><h3>{L("عندك طلب بالفعل؟","Already have a request?")}</h3>
  <p>{L("تابع حالة التصنيع أو الحجز بكود الطلب ورقم موبايلك — جرّب CFG-1001 مع 01012345678.","Track production or booking with your code and mobile — try CFG-1001 with 01012345678.")}</p></div>
  <button onClick={()=>go("track")}>{L("تتبع طلبك ←","Track your request →")}</button></div>
 </div>;
}

function Contact({L,f,setF}){
 return <div className="row">
  <div><label>{L("الاسم","Name")}</label><input value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder={L("اسمك","Your name")}/></div>
  <div><label>{L("رقم الموبايل (مصري)","Mobile (Egyptian)")}</label><input inputMode="tel" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})} placeholder="01xxxxxxxxx"/></div>
 </div>;
}
function checkContact(L,f,setErr){
 if(!f.name.trim()){setErr(L("من فضلك اكتب الاسم.","Please enter your name."));return false}
 if(!validPhone(f.phone)){setErr(L("رقم موبايل مصري غير صحيح — لازم يبدأ بـ 010 أو 011 أو 012 أو 015 ويكون ١١ رقم.","Invalid Egyptian mobile — must start 010/011/012/015 and be 11 digits."));return false}
 setErr("");return true;
}
function Done({L,rec,go}){
 if(!rec)return null;
 return <div className="ok">{L("تم استلام طلبك! كود التتبع:","Request received! Tracking code:")} <b dir="ltr">{rec.code}</b> — {L("احتفظ بالكود ورقم موبايلك لمتابعة الحالة.","Keep the code and your mobile to track status.")}
 <div className="row" style={{marginTop:10}}><button className="narrow" onClick={()=>go("track")}>{L("تتبع الآن","Track now")}</button>
 <button className="narrow" onClick={()=>window.print()}>{L("طباعة / PDF","Print / PDF")}</button></div></div>;
}

function Config({L,ar,db,addRecord,setMsg,setErr,go}){
 const [item,setItem]=useState("sofa");const [w,setW]=useState(220);const [d,setD]=useState(95);const [h,setH]=useState(85);
 const [mat,setMat]=useState("beech");const [fabric,setFabric]=useState("linen");const [opts,setOpts]=useState([]);
 const [f,setF]=useState({name:"",phone:""});const [done,setDone]=useState(null);
 const items={sofa:[L("كنبة","Sofa"),14000,21],table:[L("ترابيزة سفرة","Dining table"),9000,18],wardrobe:[L("دولاب","Wardrobe"),16000,25],bed:[L("سرير","Bed"),11000,20]};
 const mats={beech:[L("زان","Beech"),1],oak:[L("بلوط","Oak"),db.rules.oakMult],walnut:[L("جوز","Walnut"),db.rules.walnutMult]};
 const fabrics={linen:[L("كتان",  "Linen"),0],velvet:[L("قطيفة","Velvet"),1800],leather:[L("جلد طبيعي","Natural leather"),6500]};
 const options={storage:[L("وحدة تخزين داخلية","Internal storage"),2400],washable:[L("قماش قابل للغسيل","Washable fabric"),900],warranty:[L("ضمان ممتد ٥ سنوات","5-year extended warranty"),1500],install:[L("تركيب في المكان","On-site installation"),700]};
 const area=(w/100)*(d/100);
 const sizeCost=area*db.rules.configRate;
 const matExtra=sizeCost*(mats[mat][1]-1);
 const optCost=opts.reduce((s,o)=>s+options[o][1],0);
 const total=items[item][1]+sizeCost+matExtra+fabrics[fabric][1]+optCost;
 const deposit=total*db.rules.depositPct/100;
 const lead=items[item][2]+(w>240?5:0)+(mat==="walnut"?4:0);
 const toggle=o=>setOpts(opts.includes(o)?opts.filter(x=>x!==o):[...opts,o]);
 const submit=()=>{if(!checkContact(L,f,setErr))return;
  if(w<60||w>400||d<30||d>300){setErr(L("المقاسات خارج النطاق المسموح (العرض ٦٠–٤٠٠ سم، العمق ٣٠–٣٠٠ سم).","Dimensions out of range (width 60–400cm, depth 30–300cm)."));return}
  const rec=addRecord("config",{name:f.name,phone:f.phone,total:Math.round(total),deposit:Math.round(deposit),lead,
   detail:`${items[item][0]} ${w}×${d}×${h} — ${mats[mat][0]} / ${fabrics[fabric][0]}${opts.length?" + "+opts.map(o=>options[o][0]).join("، "):""}`});
  setDone(rec);setMsg("");};
 const fabricColor={linen:"#e8dcc8",velvet:"#7c4dff",leather:"#9a5b33"}[fabric];
 const woodColor={beech:"#c99a68",oak:"#a9744f",walnut:"#6b4226"}[mat];
 return <div><PageHead L={L} color="#ff7a45" tag={L("أثاث حسب الطلب","Made-to-order furniture")} title={L("صمّم قطعتك","Design your piece")} sub={L("قطع مصنوعة حسب الطلب. السعر تقديري تجريبي ويتأكد بعد المعاينة.","Made to order. Demo estimate, confirmed after measurement.")}/>
 <div className="layout"><div className="card">
  <div className="preview"><PieceSVG item={item} fabric={fabricColor} wood={woodColor} w={w}/>
   <span className="dims">{items[item][0]} · {w}×{d}×{h} {L("سم","cm")} · {mats[mat][0]} · {fabrics[fabric][0]}</span></div>
  <label>{L("القطعة","Item")}</label>
  <div className="choices">{Object.entries(items).map(([k,v])=><button type="button" key={k} className={"choice"+(item===k?" on":"")} onClick={()=>setItem(k)}>{v[0]}<small>{L("من","from")} {egp(v[1])}</small></button>)}</div>
  <label>{L("العرض (سم)","Width (cm)")} — {w}</label>
  <div className="sliderrow"><input type="range" min="60" max="400" value={w} onChange={e=>setW(+e.target.value)}/><output>{w} {L("سم","cm")}</output></div>
  <div className="row"><div><label>{L("العمق (سم)","Depth (cm)")}</label><input type="number" value={d} onChange={e=>setD(+e.target.value)}/></div>
  <div><label>{L("الارتفاع (سم)","Height (cm)")}</label><input type="number" value={h} onChange={e=>setH(+e.target.value)}/></div></div>
  <label>{L("الخامة","Material")}</label>
  <div className="choices">{Object.entries(mats).map(([k,v])=><button type="button" key={k} className={"choice"+(mat===k?" on":"")} onClick={()=>setMat(k)}>
   <span className="swatch" style={{background:{beech:"#c99a68",oak:"#a9744f",walnut:"#6b4226"}[k]}}></span>{v[0]}<small>×{v[1]}</small></button>)}</div>
  <label>{L("القماش / التشطيب","Fabric / finish")}</label>
  <div className="choices">{Object.entries(fabrics).map(([k,v])=><button type="button" key={k} className={"choice"+(fabric===k?" on":"")} onClick={()=>setFabric(k)}>
   <span className="swatch" style={{background:{linen:"#e8dcc8",velvet:"#7c4dff",leather:"#9a5b33"}[k]}}></span>{v[0]}<small>{v[1]?"+"+egp(v[1]):L("مشمول","included")}</small></button>)}</div>
  <label>{L("إضافات","Options")}</label>
  {Object.entries(options).map(([k,v])=><label className={"check"+(opts.includes(k)?" on":"")} key={k} style={{margin:"8px 0"}}><input type="checkbox" checked={opts.includes(k)} onChange={()=>toggle(k)}/><span>{v[0]}</span><span className="amt">+{egp(v[1])}</span></label>)}
 </div>
 <div className="card summary"><h3>{L("تفاصيل السعر","Price breakdown")}</h3><div className="breakdown">
  <div><span>{L("سعر أساسي","Base")} — {items[item][0]}</span><b>{egp(items[item][1])}</b></div>
  <div><span>{L("المقاس","Size")} {area.toFixed(2)} م² × {egp(db.rules.configRate)}</span><b>{egp(sizeCost)}</b></div>
  <div><span>{L("فرق الخامة","Material uplift")} — {mats[mat][0]}</span><b>{egp(matExtra)}</b></div>
  <div><span>{L("القماش","Fabric")} — {fabrics[fabric][0]}</span><b>{egp(fabrics[fabric][1])}</b></div>
  <div><span>{L("الإضافات","Options")}</span><b>{egp(optCost)}</b></div>
  <div className="tot"><span>{L("الإجمالي التقديري","Estimated total")}</span><span className="price">{egp(total)}</span></div>
  <div><span>{L("العربون المطلوب","Deposit due")} ({db.rules.depositPct}%)</span><b>{egp(deposit)}</b></div>
  <div><span>{L("الباقي عند الاستلام","Balance on delivery")}</span><b>{egp(total-deposit)}</b></div>
  <div><span>{L("مدة التصنيع","Production lead time")}</span><b>{lead} {L("يوم","days")}</b></div>
 </div>
 <p className="muted">✓ {L("ضمان على التصنيع · معاينة قبل التنفيذ · تتبع بكود","Build warranty · measurement first · track by code")}</p>
 <Contact L={L} f={f} setF={setF}/>
 <button className="coral" style={{marginTop:14,width:"100%"}} onClick={submit}>{L("إرسال طلب التصنيع","Submit production request")}</button>
 <Done L={L} rec={done} go={go}/>
 </div></div></div>;
}

function Calc({L,ar,db,addRecord,setMsg,setErr,go}){
 const [area,setArea]=useState(120);const [rooms,setRooms]=useState(3);const [baths,setBaths]=useState(2);
 const [type,setType]=useState("regular");const [freq,setFreq]=useState("once");const [addons,setAddons]=useState([]);
 const [zone,setZone]=useState("cairo");const [date,setDate]=useState(addDays(today(),2));const [slot,setSlot]=useState("10:00");
 const [f,setF]=useState({name:"",phone:""});const [done,setDone]=useState(null);
 const types={regular:[L("تنظيف دوري","Regular cleaning"),1],deep:[L("تنظيف عميق","Deep cleaning"),db.rules.deepMult],move:[L("قبل السكن / نقل","Move-in / move-out"),1.5]};
 const freqs={once:[L("مرة واحدة","One time"),0],weekly:[L("أسبوعي (−١٥٪)","Weekly (−15%)"),.15],biweekly:[L("كل أسبوعين (−١٠٪)","Every 2 weeks (−10%)"),.10],monthly:[L("شهري (−٥٪)","Monthly (−5%)"),.05]};
 const adds={windows:[L("شبابيك من الخارج","Exterior windows"),450],kitchen:[L("مطبخ كامل بالأجهزة","Full kitchen + appliances"),600],sofa:[L("تنظيف كنب بالبخار","Steam sofa cleaning"),800],carpet:[L("سجاد","Carpets"),500]};
 const base=area*db.rules.cleanPerM2*types[type][1];
 const roomsCost=Math.max(0,rooms-2)*120+baths*150;
 const addCost=addons.reduce((s,a)=>s+adds[a][1],0);
 const zoneFee=ZONES.find(z=>z.id===zone).fee;
 const sub=base+roomsCost+addCost+zoneFee;
 const discount=sub*freqs[freq][1];
 const total=sub-discount;
 const toggle=a=>setAddons(addons.includes(a)?addons.filter(x=>x!==a):[...addons,a]);
 const submit=()=>{if(!checkContact(L,f,setErr))return;
  if(area<30||area>2000){setErr(L("المساحة لازم تكون بين ٣٠ و٢٠٠٠ م².","Area must be 30–2000 m²."));return}
  if(date<today()){setErr(L("اختار تاريخ زيارة في المستقبل.","Pick a future visit date."));return}
  const rec=addRecord("service",{name:f.name,phone:f.phone,total:Math.round(total),deposit:0,slot,date,
   detail:`${types[type][0]} ${area}م² — ${rooms} ${L("غرف","rooms")} — ${ZONES.find(z=>z.id===zone)[ar?"ar":"en"]} — ${freqs[freq][0]}`});
  setDone(rec);};
 return <div><PageHead L={L} color="#00b39b" tag={L("خدمات منزلية","Home services")} title={L("حاسبة تكلفة الخدمة","Service cost estimator")} sub={L("سعر تقريبي تجريبي في نطاق ±١٠٪، والسعر النهائي بعد المعاينة.","Demo estimate within ±10%; final price after inspection.")}/>
 <div className="layout"><div className="card">
  <label>{L("نوع الخدمة","Service type")}</label>
  <div className="choices">{Object.entries(types).map(([k,v])=><button type="button" key={k} className={"choice"+(type===k?" on":"")} onClick={()=>setType(k)}>{v[0]}<small>×{v[1]}</small></button>)}</div>
  <label>{L("المساحة (م²)","Area (m²)")} — {area}</label>
  <div className="sliderrow"><input type="range" min="30" max="600" step="5" value={Math.min(area,600)} onChange={e=>setArea(+e.target.value)}/><output>{area} م²</output></div>
  <div className="row">
   <div><label>{L("الغرف","Rooms")}</label><div className="stepper"><button type="button" aria-label="-" onClick={()=>setRooms(Math.max(1,rooms-1))}>−</button><output>{rooms}</output><button type="button" aria-label="+" onClick={()=>setRooms(rooms+1)}>+</button></div></div>
   <div><label>{L("الحمامات","Bathrooms")}</label><div className="stepper"><button type="button" aria-label="-" onClick={()=>setBaths(Math.max(1,baths-1))}>−</button><output>{baths}</output><button type="button" aria-label="+" onClick={()=>setBaths(baths+1)}>+</button></div></div>
  </div>
  <label>{L("التكرار — كل ما زاد، الخصم زاد","Frequency — more often, more discount")}</label>
  <div className="chips">{Object.entries(freqs).map(([k,v])=><button type="button" key={k} className={"chip"+(freq===k?" on":"")} onClick={()=>setFreq(k)}>{v[0]}</button>)}</div>
  <label>{L("إضافات","Add-ons")}</label>
  {Object.entries(adds).map(([k,v])=><label className={"check"+(addons.includes(k)?" on":"")} key={k} style={{margin:"8px 0"}}><input type="checkbox" checked={addons.includes(k)} onChange={()=>toggle(k)}/><span>{v[0]}</span><span className="amt">+{egp(v[1])}</span></label>)}
  <label>{L("المنطقة","Zone")}</label><select value={zone} onChange={e=>setZone(e.target.value)}>{ZONES.map(z=><option key={z.id} value={z.id}>{ar?z.ar:z.en}{z.fee?" +"+egp(z.fee):""}</option>)}</select>
  <label>{L("تاريخ الزيارة","Visit date")}</label><input type="date" value={date} min={today()} onChange={e=>setDate(e.target.value)}/>
  <label>{L("الموعد","Time slot")}</label>
  <div className="chips">{["09:00","10:00","12:00","14:00","16:00"].map(s2=><button type="button" key={s2} className={"chip"+(slot===s2?" on":"")} onClick={()=>setSlot(s2)} dir="ltr">{s2}</button>)}</div>
 </div>
 <div className="card summary"><h3>{L("تفاصيل السعر","Price breakdown")}</h3><div className="breakdown">
  <div><span>{area} م² × {egp(db.rules.cleanPerM2)} × {types[type][1]}</span><b>{egp(base)}</b></div>
  <div><span>{L("غرف وحمامات إضافية","Extra rooms & bathrooms")}</span><b>{egp(roomsCost)}</b></div>
  <div><span>{L("الإضافات","Add-ons")}</span><b>{egp(addCost)}</b></div>
  <div><span>{L("رسوم المنطقة","Zone fee")}</span><b>{egp(zoneFee)}</b></div>
  <div><span>{L("خصم التكرار","Frequency discount")}</span><b>−{egp(discount)}</b></div>
  <div className="tot"><span>{L("النطاق التقديري","Estimated range")}</span><span className="price" dir="ltr" style={{fontSize:21,whiteSpace:"nowrap"}}>{egp(total*.9)} – {egp(total*1.1)}</span></div>
  <div><span>{L("الموعد المختار","Chosen slot")}</span><b dir="ltr">{date} {slot}</b></div>
 </div>
 <p className="muted">✓ {L("فريق موثّق · أدوات ومواد علينا · إعادة تنظيف لو مش راضي","Verified team · tools & supplies included · re-clean guarantee")}</p>
 <Contact L={L} f={f} setF={setF}/>
 <button className="coral" style={{marginTop:14,width:"100%"}} onClick={submit}>{L("حجز الزيارة","Book the visit")}</button>
 <Done L={L} rec={done} go={go}/>
 </div></div></div>;
}

function Rental({L,ar,db,addRecord,setMsg,setErr,go}){
 const [carId,setCarId]=useState("car1");const [from,setFrom]=useState(addDays(today(),7));const [to,setTo]=useState(addDays(today(),10));
 const [zone,setZone]=useState("cairo");const [f,setF]=useState({name:"",phone:""});const [done,setDone]=useState(null);
 const car=CARS.find(c=>c.id===carId);
 const busy=useMemo(()=>{const s=new Set();
  db.records.filter(r=>r.type==="rental"&&r.carId===carId&&r.status!=="cancelled"&&r.from).forEach(r=>{for(let d=r.from;d<r.to;d=addDays(d,1))s.add(d)});
  db.blocks.filter(b=>b.carId===carId).forEach(b=>{for(let d=b.from;d<=b.to;d=addDays(d,1))s.add(d)});
  return s},[db,carId]);
 const days=Math.max(0,daysBetween(from,to));
 const conflict=[];for(let d=from;d<to;d=addDays(d,1))if(busy.has(d))conflict.push(d);
 const zoneFee=ZONES.find(z=>z.id===zone).fee;
 const total=days*car.rate+zoneFee;const deposit=total*db.rules.rentalDepositPct/100;
 const monthStart=today().slice(0,8)+"01";
 const calDays=[];for(let i=0;i<42;i++)calDays.push(addDays(monthStart,i));
 const submit=()=>{if(!checkContact(L,f,setErr))return;
  if(days<1){setErr(L("تاريخ الإرجاع لازم يكون بعد تاريخ الاستلام.","Return date must be after pickup date."));return}
  if(conflict.length){setErr(L("في أيام غير متاحة في الفترة دي: ","Unavailable days in this range: ")+conflict.join(", "));return}
  const rec=addRecord("rental",{name:f.name,phone:f.phone,total:Math.round(total),deposit:Math.round(deposit),carId,from,to,
   detail:`${ar?car.ar:car.en} — ${from} ← ${to} (${days} ${L("يوم","days")}) — ${ZONES.find(z=>z.id===zone)[ar?"ar":"en"]}`});
  setDone(rec);};
 const carColor={car1:"#2f7bff",car2:"#7c4dff",car3:"#00b39b",car4:"#ff7a45"}[carId];
 return <div><PageHead L={L} color="#2f7bff" tag={L("إيجار سيارات","Car rental")} title={L("حجز سيارة","Book a rental car")} sub={L("الأيام المشطوبة محجوزة أو محظورة للصيانة — اختار فترة متاحة وشوف الإجمالي قبل التأكيد.","Crossed-out days are booked or blocked — pick an available range and see the total before confirming.")}/>
 <div className="layout"><div className="card">
  <div className="preview" style={{background:"linear-gradient(160deg,#dbe9ff,#e9e2ff 60%,#ffe7ef)"}}><CarSVG color={carColor}/>
   <span className="dims">{ar?car.ar:car.en} · {car.seats} {L("مقاعد","seats")} · {egp(car.rate)}/{L("يوم","day")}</span></div>
  <label>{L("السيارة","Car")}</label>
  <div className="choices">{CARS.map(c=><button type="button" key={c.id} className={"choice"+(carId===c.id?" on":"")} onClick={()=>setCarId(c.id)}>{ar?c.ar:c.en}<small>{egp(c.rate)}/{L("يوم","day")} · {c.seats} {L("مقاعد","seats")}</small></button>)}</div>
  <div className="row"><div><label>{L("الاستلام","Pickup")}</label><input type="date" value={from} min={today()} onChange={e=>setFrom(e.target.value)}/></div>
  <div><label>{L("الإرجاع","Return")}</label><input type="date" value={to} min={addDays(from,1)} onChange={e=>setTo(e.target.value)}/></div></div>
  <label>{L("مكان الاستلام / التوصيل","Pickup / delivery zone")}</label>
  <div className="chips">{ZONES.map(z=><button type="button" key={z.id} className={"chip"+(zone===z.id?" on":"")} onClick={()=>setZone(z.id)}>{ar?z.ar:z.en}{z.fee?" +"+egp(z.fee):" · "+L("مجاني","free")}</button>)}</div>
  <label>{L("تقويم التوافر (٦ أسابيع من أول الشهر)","Availability calendar (6 weeks from month start)")}</label>
  <div className="cal">{[L("أحد","Su"),L("إثنين","Mo"),L("ثلاثاء","Tu"),L("أربعاء","We"),L("خميس","Th"),L("جمعة","Fr"),L("سبت","Sa")].map(d=><div className="head" key={d}>{d}</div>)}
  {calDays.map(d=><button type="button" key={d} disabled={d<today()} className={(busy.has(d)?"off ":"")+(d===from||d===addDays(to,-1)?"sel":d>from&&d<to?"inrange":"")}
    onClick={()=>{if(d<from||daysBetween(from,d)>30){setFrom(d);setTo(addDays(d,3))}else setTo(addDays(d,1))}}>{+d.slice(8)}</button>)}</div>
  <div className="legend"><span><i style={{background:"#2f7bff"}}></i>{L("اختيارك","Your range")}</span>
  <span><i style={{background:"#ffe4e4"}}></i>{L("محجوز / صيانة","Booked / maintenance")}</span>
  <span><i style={{background:"#fff",border:"1.5px solid #f0e4d8"}}></i>{L("متاح","Available")}</span></div>
  <p className="muted">{L("اضغط يوم لبدء الحجز، ويوم تاني لتحديد الإرجاع.","Tap a day to start, another to set return.")}</p>
 </div>
 <div className="card summary"><h3>{L("تفاصيل السعر","Price breakdown")}</h3><div className="breakdown">
  <div><span>{ar?car.ar:car.en} × {days} {L("يوم","days")}</span><b>{egp(days*car.rate)}</b></div>
  <div><span>{L("رسوم التوصيل","Delivery fee")}</span><b>{egp(zoneFee)}</b></div>
  <div className="tot"><span>{L("الإجمالي","Total")}</span><span className="price">{egp(total)}</span></div>
  <div><span>{L("عربون الحجز","Booking deposit")} ({db.rules.rentalDepositPct}%)</span><b>{egp(deposit)}</b></div>
  <div><span>{L("التوافر","Availability")}</span><b>{conflict.length?L("غير متاح: ","Unavailable: ")+conflict.join(", "):L("متاح ✓","Available ✓")}</b></div>
 </div>
 <p className="muted">✓ {L("تأمين أساسي · إلغاء مرن قبل الاستلام · توصيل لبابك","Basic insurance · flexible cancellation · door delivery")}</p>
 <Contact L={L} f={f} setF={setF}/>
 <button className="coral" style={{marginTop:14,width:"100%"}} disabled={!!conflict.length||days<1} onClick={submit}>{L("تأكيد الحجز","Confirm booking")}</button>
 {conflict.length>0&&<p className="muted">{L("غيّر التواريخ عشان تكمل — الحجز مقفول على الأيام غير المتاحة.","Change dates to continue — booking is blocked on unavailable days.")}</p>}
 <Done L={L} rec={done} go={go}/>
 </div></div></div>;
}

function Intake({L,ar,addRecord,setMsg,setErr}){
 const [ptype,setPtype]=useState("finishing");const [loc,setLoc]=useState("");const [budget,setBudget]=useState("150-300");
 const [timeline,setTimeline]=useState("1-3m");const [desc,setDesc]=useState("");
 const [f,setF]=useState({name:"",phone:""});const [done,setDone]=useState(null);
 const types={finishing:L("تشطيب شقة / فيلا","Apartment / villa finishing"),kitchen:L("مطبخ","Kitchen"),office:L("مكتب / محل","Office / shop"),renovation:L("تجديد جزئي","Partial renovation")};
 const budgets={"<150":L("أقل من ١٥٠ ألف","Under 150k"),"150-300":L("١٥٠–٣٠٠ ألف","150–300k"),"300-500":L("٣٠٠–٥٠٠ ألف","300–500k"),"500-800":L("٥٠٠–٨٠٠ ألف","500–800k"),"800+":L("أكتر من ٨٠٠ ألف","800k+")};
 const timelines={now:L("فوراً","Immediately"),"1-3m":L("خلال ١–٣ شهور","Within 1–3 months"),"3m+":L("بعد ٣ شهور+","3+ months"),research:L("لسه بجمع أسعار","Still researching")};
 const score=(budget==="800+"||budget==="500-800")&&timeline!=="research"?"hot":timeline==="research"?"cold":"warm";
 const submit=()=>{if(!checkContact(L,f,setErr))return;
  if(!loc.trim()){setErr(L("اكتب مكان المشروع (المنطقة / المدينة).","Enter the project location."));return}
  const rec=addRecord("intake",{name:f.name,phone:f.phone,total:0,deposit:0,score,
   detail:`${types[ptype]} — ${loc} — ${L("ميزانية","budget")} ${budgets[budget]} — ${timelines[timeline]}${desc?" — "+desc:""}`});
  setDone(rec);setMsg(L("وصلنا طلبك — هنكلمك بعرض مبدئي بعد مراجعة التفاصيل.","Brief received — we will call with a preliminary quote after review."));};
 const scorePct={cold:30,warm:62,hot:94}[score];
 return <div><PageHead L={L} color="#7c4dff" tag={L("مشاريع وتشطيبات","Projects & finishing")} title={L("اطلب عرض سعر لمشروعك","Request a project quote")} sub={L("أربع أسئلة سريعة بدل مكالمات رايحة جاية — كل ما التفاصيل أوضح، العرض أدق.","Four quick questions instead of back-and-forth calls — clearer brief, sharper quote.")}/>
 <div className="layout"><div className="card">
  <label>{L("نوع المشروع","Project type")}</label>
  <div className="choices">{Object.entries(types).map(([k,v])=><button type="button" key={k} className={"choice"+(ptype===k?" on":"")} onClick={()=>setPtype(k)}>{v}</button>)}</div>
  <label>{L("مكان المشروع","Project location")}</label><input value={loc} onChange={e=>setLoc(e.target.value)} placeholder={L("مثال: التجمع الخامس","e.g. Fifth Settlement")}/>
  <label>{L("الميزانية التقريبية (جنيه)","Approximate budget (EGP)")}</label>
  <div className="chips">{Object.entries(budgets).map(([k,v])=><button type="button" key={k} className={"chip"+(budget===k?" on":"")} onClick={()=>setBudget(k)}>{v}</button>)}</div>
  <label>{L("إمتى عايز تبدأ؟","When do you want to start?")}</label>
  <div className="chips">{Object.entries(timelines).map(([k,v])=><button type="button" key={k} className={"chip"+(timeline===k?" on":"")} onClick={()=>setTimeline(k)}>{v}</button>)}</div>
  <label>{L("تفاصيل إضافية (اختياري)","Extra details (optional)")}</label><textarea rows="3" value={desc} onChange={e=>setDesc(e.target.value)}/>
 </div>
 <div className="card summary"><h3>{L("جاهزية طلبك","Brief readiness")}</h3>
  <div className="meter"><i style={{width:scorePct+"%"}}></i></div>
  <p className="muted">{score==="hot"?L("طلب قوي — ميزانية وموعد واضحين، هيترد عليك بعرض مبدئي بسرعة.","Strong brief — clear budget and timing; expect a fast preliminary quote."):
   score==="warm"?L("طلب جاهز تقريباً — كمل بياناتك وهنراجع ونرد بعرض مبدئي.","Nearly ready — add your details and we will review and reply."):
   L("لسه بتجمع أسعار؟ تمام — ابعت وهنبعتلك نطاق تقريبي يساعدك تقرر.","Still researching? Send it and we will share a ballpark range.")}</p>
  <div className="breakdown">
   <div><span>{L("المشروع","Project")}</span><b>{types[ptype]}</b></div>
   <div><span>{L("الميزانية","Budget")}</span><b>{budgets[budget]}</b></div>
   <div><span>{L("البدء","Start")}</span><b>{timelines[timeline]}</b></div>
  </div>
  <Contact L={L} f={f} setF={setF}/>
  <button className="coral" style={{marginTop:14,width:"100%"}} onClick={submit}>{L("إرسال الطلب","Send brief")}</button>
  {done&&<div className="ok">{L("كود طلبك:","Your code:")} <b dir="ltr">{done.code}</b></div>}
 </div></div></div>;
}

function Track({L,ar,db}){
 const [code,setCode]=useState("");const [phone,setPhone]=useState("");const [rec,setRec]=useState(null);const [err,setErr]=useState("");
 const find=()=>{const r=db.records.find(x=>x.code.toLowerCase()===code.trim().toLowerCase()&&x.phone.replace(/\D/g,"").endsWith(phone.replace(/\D/g,"").slice(-9)));
  if(!r){setRec(null);setErr(L("مش لاقيين طلب بالكود ورقم الموبايل دول. جرّب CFG-1001 مع 01012345678 للتجربة.","No request with that code + mobile. Try CFG-1001 with 01012345678 to test."));return}
  setErr("");setRec(r);};
 const flow=rec?FLOWS[rec.type]:[];const idx=rec?flow.indexOf(rec.status):-1;
 return <div><PageHead L={L} color="#ffb020" tag={L("متابعة لحظية","Live tracking")} title={L("تتبع طلبك","Track your request")} sub={L("كود الطلب ورقم موبايلك — والحالة قدامك مرحلة مرحلة.","Your code and mobile — status stage by stage.")}/>
 <div className="card" style={{maxWidth:760}}>
  <div className="row"><div><label>{L("كود الطلب","Request code")}</label><input value={code} onChange={e=>setCode(e.target.value)} placeholder="CFG-1001"/></div>
  <div><label>{L("رقم الموبايل","Mobile")}</label><input inputMode="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="01xxxxxxxxx"/></div></div>
  <button className="primary" style={{marginTop:14}} onClick={find}>{L("ابحث","Search")}</button>
  {err&&<div className="err">{err}</div>}
  {rec&&<div style={{marginTop:16}}><h3 dir="ltr" style={{textAlign:"start"}}>{rec.code}</h3>
   <p>{rec.detail}</p>
   <div className="lightbreak">
    <div><span>{L("الحالة","Status")}</span><span className="badge">{ar?(STATUS_AR[rec.status]||rec.status):rec.status}</span></div>
    {rec.total>0&&<div><span>{L("الإجمالي","Total")}</span><b>{egp(rec.total)}</b></div>}
    {rec.deposit>0&&<div><span>{L("العربون","Deposit")}</span><b>{egp(rec.deposit)}</b></div>}
    {rec.lead&&<div><span>{L("مدة التصنيع","Lead time")}</span><b>{rec.lead} {L("يوم","days")}</b></div>}
    <div><span>{L("تاريخ الطلب","Requested")}</span><b dir="ltr">{rec.date}</b></div>
   </div>
   <label>{L("مراحل الطلب","Progress")}</label>
   <div className="timeline">{flow.map((s,i)=><span key={s} className={i<=idx?"done":""}>{ar?STATUS_AR[s]:s}{i<=idx?" ✓":""}</span>)}</div>
   <button className="noprint" style={{marginTop:14}} onClick={()=>window.print()}>{L("طباعة العرض / الحجز","Print quote / booking")}</button>
  </div>}
 </div></div>;
}

function Admin({L,ar,db,setDb,user,setUser,log,setMsg,setErr}){
 const [email,setEmail]=useState("owner@demo.local");const [pass,setPass]=useState("demo1234");
 const [filter,setFilter]=useState("all");const [tab,setTab]=useState("queue");
 const [block,setBlock]=useState({carId:"car1",from:addDays(today(),14),to:addDays(today(),15),reason:""});
 if(!user)return <div><h2>{L("دخول الإدارة","Admin login")}</h2><div className="card" style={{maxWidth:480}}>
  <label>{L("البريد","Email")}</label><input value={email} onChange={e=>setEmail(e.target.value)}/>
  <label>{L("كلمة السر","Password")}</label><input type="password" value={pass} onChange={e=>setPass(e.target.value)}/>
  <button className="primary" style={{marginTop:14,width:"100%"}} onClick={()=>{
   const role=email.startsWith("owner")?"owner":email.startsWith("staff")?"staff":null;
   if(!role||pass!=="demo1234"){setErr(L("بيانات دخول غلط (تجريبي: owner@demo.local / demo1234).","Wrong credentials (demo: owner@demo.local / demo1234)."));return}
   setErr("");setUser({email,role});}}>{L("دخول","Log in")}</button>
  <p className="muted">{L("تجريبي: owner@demo.local أو staff@demo.local — كلمة السر demo1234. الموظف لا يعدّل قواعد الأسعار.","Demo: owner@demo.local or staff@demo.local — password demo1234. Staff cannot edit price rules.")}</p>
 </div></div>;
 const recs=db.records.filter(r=>filter==="all"||r.type===filter);
 const revenue=db.records.filter(r=>!["cancelled","new"].includes(r.status)).reduce((s,r)=>s+r.total,0);
 const setStatus=(id,status)=>setDb(d=>log({...d,records:d.records.map(r=>r.id===id?{...r,status}:r)},
   "Status "+db.records.find(r=>r.id===id)?.code+" → "+status+" — notification logged (demo)"));
 const ruleField=(k,label,step)=> <div key={k}><label>{label}</label>
  <input type="number" step={step||1} value={db.rules[k]} disabled={user.role!=="owner"}
   onChange={e=>setDb(d=>({...d,rules:{...d.rules,[k]:+e.target.value}}))}/></div>;
 const customers={};db.records.forEach(r=>{customers[r.phone]=customers[r.phone]||{name:r.name,phone:r.phone,n:0,total:0};customers[r.phone].n++;customers[r.phone].total+=r.total});
 return <div><div className="row"><h2 style={{flex:"1 1 auto"}}>{L("لوحة الإدارة","Admin dashboard")} — {user.role}</h2>
  <button className="narrow" onClick={()=>setUser(null)}>{L("خروج","Log out")}</button></div>
 <div className="grid">
  <div className="kpi-card" style={{background:"linear-gradient(150deg,#ffe4e4,#ffd9c9)"}}><div className="kpi">{db.records.filter(r=>r.status==="new").length}</div><div className="muted">{L("طلبات جديدة","New requests")}</div></div>
  <div className="kpi-card" style={{background:"linear-gradient(150deg,#dbe9ff,#cfe4ff)"}}><div className="kpi">{db.records.length}</div><div className="muted">{L("إجمالي الطلبات والعملاء المحتملين","Total requests & leads")}</div></div>
  <div className="kpi-card" style={{background:"linear-gradient(150deg,#d9f6ef,#b8ecdd)"}}><div className="kpi" style={{fontSize:26}}>{egp(revenue)}</div><div className="muted">{L("قيمة مؤكدة (تجريبي)","Confirmed value (demo)")}</div></div>
  <div className="kpi-card" style={{background:"linear-gradient(150deg,#eadfff,#ffcfe4)"}}><div className="kpi">{db.records.filter(r=>r.score==="hot").length}</div><div className="muted">{L("عملاء محتملين ساخنين","Hot leads")}</div></div>
 </div>
 <nav className="tabs noprint">
  {[["queue",L("قوائم الطلبات","Queues")],["rules",L("قواعد الأسعار","Price rules")],["calendar",L("حظر تواريخ","Block dates")],["customers",L("العملاء","Customers")],["reports",L("تقارير","Reports")],["activity",L("سجل النشاط","Activity")]].map(([t,label])=>
  <button key={t} className={tab===t?"on":""} style={{background:tab===t?"#191924":"#fff",color:tab===t?"#fff":"#191924"}} onClick={()=>setTab(t)}>{label}</button>)}
 </nav>
 {tab==="queue"&&<div className="card">
  <label>{L("تصفية بالنوع","Filter by type")}</label>
  <select value={filter} onChange={e=>setFilter(e.target.value)}>
   <option value="all">{L("الكل","All")}</option><option value="config">{L("تصنيع","Configurator")}</option>
   <option value="service">{L("خدمات","Services")}</option><option value="rental">{L("إيجار","Rentals")}</option><option value="intake">{L("عملاء محتملين","Leads")}</option></select>
  {recs.length===0?<p className="muted">{L("لا توجد طلبات هنا بعد.","No requests here yet.")}</p>:
  <div style={{overflowX:"auto"}}><table><thead><tr><th>{L("الكود","Code")}</th><th>{L("العميل","Customer")}</th><th>{L("التفاصيل","Details")}</th><th>{L("الإجمالي","Total")}</th><th>{L("الحالة","Status")}</th></tr></thead>
  <tbody>{recs.map(r=><tr key={r.id}><td dir="ltr">{r.code}{r.score&&<span className={"badge "+(r.score==="hot"?"hot":"grey")} style={{marginInlineStart:6}}>{r.score}</span>}</td>
   <td>{r.name}<br/><span className="muted" dir="ltr">{r.phone}</span></td><td>{r.detail}<br/><span className="muted" dir="ltr">{r.date}{r.slot?" "+r.slot:""}</span></td>
   <td>{r.total?egp(r.total):"—"}{r.deposit?<div className="muted">{L("عربون","dep.")} {egp(r.deposit)}</div>:null}</td>
   <td><select value={r.status} onChange={e=>setStatus(r.id,e.target.value)} style={{minWidth:130}}>
    {FLOWS[r.type].map(s=><option key={s} value={s}>{ar?STATUS_AR[s]:s}</option>)}<option value="cancelled">{ar?STATUS_AR.cancelled:"cancelled"}</option></select></td></tr>)}</tbody></table></div>}
 </div>}
 {tab==="rules"&&<div className="card"><h3>{L("قواعد الأسعار — تنعكس فوراً على الحاسبات العامة","Price rules — reflected instantly in public calculators")}</h3>
  {user.role!=="owner"&&<p className="err">{L("الموظف يقدر يشوف بس — التعديل للمالك فقط.","Staff can view only — editing is owner-only.")}</p>}
  <div className="grid">
   {ruleField("configRate",L("سعر متر التصنيع (جنيه/م²)","Configurator rate (EGP/m²)"))}
   {ruleField("oakMult",L("معامل البلوط","Oak multiplier"),0.05)}
   {ruleField("walnutMult",L("معامل الجوز","Walnut multiplier"),0.05)}
   {ruleField("depositPct",L("عربون التصنيع ٪","Production deposit %"))}
   {ruleField("cleanPerM2",L("سعر متر التنظيف (جنيه/م²)","Cleaning rate (EGP/m²)"))}
   {ruleField("deepMult",L("معامل التنظيف العميق","Deep-clean multiplier"),0.1)}
   {ruleField("rentalDepositPct",L("عربون الإيجار ٪","Rental deposit %"))}
  </div>
  <p className="muted">{L("أسعار السيارات اليومية:","Daily car rates:")} {CARS.map(c=>(ar?c.ar:c.en)+" "+egp(c.rate)).join(" · ")}</p>
 </div>}
 {tab==="calendar"&&<div className="card"><h3>{L("حظر تواريخ سيارة (صيانة / غير متاحة)","Block car dates (maintenance / unavailable)")}</h3>
  <div className="row"><div><label>{L("السيارة","Car")}</label><select value={block.carId} onChange={e=>setBlock({...block,carId:e.target.value})}>{CARS.map(c=><option key={c.id} value={c.id}>{ar?c.ar:c.en}</option>)}</select></div>
  <div><label>{L("من","From")}</label><input type="date" value={block.from} onChange={e=>setBlock({...block,from:e.target.value})}/></div>
  <div><label>{L("إلى","To")}</label><input type="date" value={block.to} onChange={e=>setBlock({...block,to:e.target.value})}/></div>
  <div><label>{L("السبب","Reason")}</label><input value={block.reason} onChange={e=>setBlock({...block,reason:e.target.value})}/></div></div>
  <button className="primary" style={{marginTop:12}} onClick={()=>{if(block.to<block.from){setErr(L("تاريخ النهاية قبل البداية.","End date is before start."));return}setErr("");
   setDb(d=>log({...d,blocks:[...d.blocks,{...block,id:Date.now()}]},"Blocked "+block.carId+" "+block.from+"→"+block.to));
   setMsg(L("تم حظر التواريخ — هتظهر مشطوبة في تقويم الحجز.","Dates blocked — they now show crossed out in the booking calendar."));}}>{L("حظر","Block")}</button>
  <table style={{marginTop:14}}><tbody>{db.blocks.map(b=><tr key={b.id}><td>{ar?CARS.find(c=>c.id===b.carId)?.ar:CARS.find(c=>c.id===b.carId)?.en}</td>
   <td dir="ltr">{b.from} → {b.to}</td><td>{b.reason}</td>
   <td><button onClick={()=>setDb(d=>({...d,blocks:d.blocks.filter(x=>x.id!==b.id)}))}>{L("إلغاء الحظر","Unblock")}</button></td></tr>)}</tbody></table>
  {db.blocks.length===0&&<p className="muted">{L("لا توجد تواريخ محظورة.","No blocked dates.")}</p>}
 </div>}
 {tab==="customers"&&<div className="card"><div style={{overflowX:"auto"}}><table><thead><tr><th>{L("الاسم","Name")}</th><th>{L("الموبايل","Mobile")}</th><th>{L("طلبات","Requests")}</th><th>{L("إجمالي القيمة","Total value")}</th></tr></thead>
  <tbody>{Object.values(customers).map(c=><tr key={c.phone}><td>{c.name}</td><td dir="ltr">{c.phone}</td><td>{c.n}</td><td>{egp(c.total)}</td></tr>)}</tbody></table></div></div>}
 {tab==="reports"&&<div className="card"><h3>{L("تقارير","Reports")}</h3>
  <table><tbody>
   {Object.keys(FLOWS).map(t=><tr key={t}><td>{t}</td><td>{db.records.filter(r=>r.type===t).length} {L("طلب","requests")}</td>
    <td>{egp(db.records.filter(r=>r.type===t).reduce((s,r)=>s+r.total,0))}</td>
    <td>{L("جديد","new")}: {db.records.filter(r=>r.type===t&&r.status==="new").length}</td></tr>)}
  </tbody></table>
  <p className="muted">{L("معدل تحويل العملاء المحتملين لعروض:","Lead-to-quote conversion:")} {db.records.filter(r=>r.type==="intake").length?Math.round(100*db.records.filter(r=>r.type==="intake"&&["quoted","won"].includes(r.status)).length/db.records.filter(r=>r.type==="intake").length):0}%</p>
 </div>}
 {tab==="activity"&&<div className="card"><h3>{L("سجل النشاط والإشعارات (تجريبي — لا يُرسل شيء فعلياً)","Activity & notification log (demo — nothing actually sent)")}</h3>
  <table><tbody>{db.activity.map((a,i)=><tr key={i}><td dir="ltr">{a.at}</td><td>{a.msg}</td></tr>)}</tbody></table>
  <button className="coral" style={{marginTop:14}} onClick={()=>{localStorage.removeItem("d3demo");setDb(seed());setMsg(L("تمت إعادة البيانات التجريبية.","Demo seed reset."));}}>{L("إعادة تعيين البيانات التجريبية","Reset demo seed")}</button>
 </div>}
 </div>;
}
