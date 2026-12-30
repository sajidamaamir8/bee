// Local database (localStorage) + offline sync queue + seed data (Algerian farm)
(function(){
  const KEY='sbf_db_v1', PREVKEY='sbf_db_prev', QKEY='sbf_sync_queue', LKEY='sbf_lang', UKEY='sbf_session';
  const uid=()=> 'id-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const ymd=d=> d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const today=()=>ymd(new Date());
  const daysFromNow=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
  const monthsAgo=n=>{const d=new Date();d.setMonth(d.getMonth()-n);return ymd(d)};

  function seed(){
    const apiaries=[
      {id:'ap1',name:'Bee Tech — Blida Citrus Apiary',nameAr:'منحل البليدة للحمضيات',wilaya:'Blida (09)',location:'Ouled Yaïch, citrus groves',elevation:120,established:'2022-03-15',subspecies:'Apis mellifera sahariensis × telliana',notes:'Main production apiary near orange blossom.'},
      {id:'ap2',name:'Mountain Apiary — Tikjda',nameAr:'منحل جبلي — تكجدة',wilaya:'Bouïra (10)',location:'Tikjda, Djurdjura foothills',elevation:1050,established:'2021-11-02',subspecies:'Apis mellifera telliana',notes:'Thyme & mountain honey, cooler climate.'},
      {id:'ap3',name:'Saharan Classic — Ghardaïa',nameAr:'منحل الصحراء — غرداية',wilaya:'Ghardaïa (47)',location:'M\'Zab valley, palm grove edge',elevation:450,established:'2023-01-20',subspecies:'Apis mellifera sahariensis',notes:'Heat-adapted local bee, strong foraging.'}
    ];
    const hives=[];
    const codes=[]; let n=1;
    apiaries.forEach(ap=>{ for(let i=0;i< (ap.id==='ap1'?8: ap.id==='ap2'?6:5); i++){
      const code='DZ-'+ap.wilaya.match(/\d+/)[0].padStart(2,'0')+'-'+String(n++).padStart(3,'0'); codes.push(code);
      const strength = i%5===4? 'weak' : i%4===3? 'medium':'strong';
      hives.push({id:'h'+n, code:code, apiaryId:ap.id, type: i%3===0?'Langstroth':'Warre', installed: monthsAgo(8+i),
        queenStatus: i%7===6?'missing':'present', queenMarked: i%2===0?'yellow':'none', queenBorn: monthsAgo(14+i),
        strength, frames: strength==='strong'?10: strength==='medium'?7:4, broodFrames: strength==='strong'?7: strength==='medium'?5:2,
        status: i%9===8?'inactive':'active', nextInspection: daysFromNow((i*3)%21-4), lastInspection: monthsAgo(1)+'' , notes:''});
    }});
    const inspections = hives.slice(0,12).map((h,i)=>({id:'insp'+i, hiveId:h.id, hiveCode:h.code, date: monthsAgo(i%3), inspector:'A. Benali',
      purpose:['Routine','Varroa check','Queen check','Pre-harvest','Feeding'][i%5], frames:i%3+5, brood:i%3+3,
      queenSeen:i%4!==3, honeyStores:(i%4)+3, pollen:i%3+1, diseaseSigns: i%6===5?'Chalkbrood (suspected)':'None', varroaCount:i%5===4?6:i%4,
      actionTaken: i%6===5?'Isolated, sample sent to vet':'None needed', healthScore: 6+(i%4), notes:'Normal activity, good temper.'}));
    const harvests=[
      {id:'hv1',hiveId:'h1',hiveCode:codes[0],date:monthsAgo(4),product:'Citrus honey',kg:18.5,quality:'Premium',moisture:17.2,storage:'Barrels A1-A3, store room',season:'Spring 2026'},
      {id:'hv2',hiveId:'h2',hiveCode:codes[1],date:monthsAgo(4),product:'Citrus honey',kg:16.0,quality:'Premium',moisture:17.8,storage:'Barrels A1-A3, store room',season:'Spring 2026'},
      {id:'hv3',hiveId:'h3',hiveCode:codes[2],date:monthsAgo(4),product:'Citrus honey',kg:12.4,quality:'Standard',moisture:18.4,storage:'Jar stock',season:'Spring 2026'},
      {id:'hv4',hiveId:'h4',hiveCode:codes[3],date:monthsAgo(2),product:'Mountain / Thyme honey',kg:14.2,quality:'Premium',moisture:16.9,storage:'Barrels M1, cool room',season:'Summer 2026'},
      {id:'hv5',hiveId:'h5',hiveCode:codes[4],date:monthsAgo(2),product:'Mountain / Thyme honey',kg:11.8,quality:'Standard',moisture:17.5,storage:'Barrels M1, cool room',season:'Summer 2026'},
      {id:'hv6',hiveId:'h6',hiveCode:codes[5],date:monthsAgo(7),product:'Sidr honey (local)',kg:9.6,quality:'Premium',moisture:16.5,storage:'Small jars, premium shelf',season:'Autumn 2025'},
      {id:'hv7',hiveId:'h7',hiveCode:codes[6],date:monthsAgo(11),product:'Citrus honey',kg:15.1,quality:'Premium',moisture:17.0,storage:'Sold',season:'Spring 2025'},
      {id:'hv8',hiveId:'h8',hiveCode:codes[7],date:monthsAgo(13),product:'Rosemary honey',kg:13.3,quality:'Standard',moisture:18.1,storage:'Sold',season:'2025'}
    ];
    const tx=[
      {id:'tx1',date:monthsAgo(4),kind:'income',category:'Honey sale',description:'Citrus honey 120 kg wholesale',amount:840000,method:'Bank transfer',ref:'INV-2026-014'},
      {id:'tx2',date:monthsAgo(4),kind:'expense',category:'Feed',description:'Sugar syrup 200 kg + pollen substitute',amount:68000,method:'Cash',ref:''},
      {id:'tx3',date:monthsAgo(3),kind:'expense',category:'Equipment',description:'10 Langstroth supers + frames',amount:145000,method:'Bank transfer',ref:''},
      {id:'tx4',date:monthsAgo(3),kind:'expense',category:'Veterinary',description:'Varroa strips (Apistan) + oxalic acid',amount:42000,method:'Cash',ref:''},
      {id:'tx5',date:monthsAgo(2),kind:'income',category:'Honey sale',description:'Mountain thyme honey 85 kg retail',amount:765000,method:'Cash',ref:'INV-2026-031'},
      {id:'tx6',date:monthsAgo(2),kind:'income',category:'Wax sale',description:'Beeswax blocks 40 kg to candle maker',amount:96000,method:'Bank transfer',ref:''},
      {id:'tx7',date:monthsAgo(1),kind:'expense',category:'Transport',description:'Fuel & transport to markets (Blida/Algiers)',amount:38000,method:'Cash',ref:''},
      {id:'tx8',date:monthsAgo(1),kind:'income',category:'Pollen & propolis',description:'Pollen 12 kg + propolis tincture',amount:124000,method:'Cash',ref:''},
      {id:'tx9',date:monthsAgo(0),kind:'expense',category:'Labour',description:'Seasonal help — harvest week',amount:90000,method:'Bank transfer',ref:''},
      {id:'tx10',date:monthsAgo(5),kind:'income',category:'Honey sale',description:'Sidr honey premium jars',amount:310000,method:'Cash',ref:'INV-2025-098'}
    ];
    const customers=[
      {id:'c1',name:'Sarl Douceur d\'Alger',type:'Wholesaler',phone:'+213 23 00 00 00',email:'orders@douceur.dz',city:'Algiers',balance:0,notes:'Monthly 100 kg citrus.'},
      {id:'c2',name:'Boutique Bio — Blida',type:'Retail shop',phone:'+213 25 00 00 00',email:'bio@blida.dz',city:'Blida',balance:45000,notes:'Pays in 30 days.'},
      {id:'c3',name:'Hotel Atlas Garden',type:'HoReCa',phone:'+213 7 00 00 00 00',email:'fandb@atlas.dz',city:'Algiers',balance:22000,notes:'Breakfast honey service.'}
    ];
    const sales=[
      {id:'s1',date:monthsAgo(2),customerId:'c1',customer:'Sarl Douceur d\'Alger',product:'Citrus honey',qtyKg:120,unitPrice:7000,amount:840000,paymentStatus:'paid',paidAmount:840000,notes:''},
      {id:'s2',date:monthsAgo(1),customerId:'c2',customer:'Boutique Bio — Blida',product:'Mountain thyme honey',qtyKg:25,unitPrice:9000,amount:225000,paymentStatus:'partial',paidAmount:180000,notes:'Balance due.'},
      {id:'s3',date:monthsAgo(0),customerId:'c3',customer:'Hotel Atlas Garden',product:'Mixed honey jars 250g',qtyKg:40,unitPrice:5500,amount:220000,paymentStatus:'unpaid',paidAmount:0,notes:''}
    ];
    const health=[
      {id:'he1',date:monthsAgo(1),hiveId:'h3',hiveCode:codes[2],type:'Varroa monitoring',severity:'moderate',varroaPer100:4.5,symptoms:'Varroa 4.5/100 bees',treatment:'Thymol strips, re-check in 14 days',vet:false,diagnosisStatus:'established',notes:'Sugar-roll test.'},
      {id:'he2',date:monthsAgo(0),hiveId:'h5',hiveCode:codes[4],type:'Brood disease — suspected',severity:'high',varroaPer100:2.0,symptoms:'Sunken/discoloured cappings, patchy brood',treatment:'Sample to lab, isolate hive',vet:true,diagnosisStatus:'uncertain',notes:'⚠ Professional diagnosis required — do NOT treat blindly.'},
      {id:'he3',date:monthsAgo(2),hiveId:'h1',hiveCode:codes[0],type:'Wax moth',severity:'low',varroaPer100:1.2,symptoms:'Webbing in stored supers',treatment:'Freeze frames 48h, clean store',vet:false,diagnosisStatus:'established',notes:''},
      {id:'he4',date:monthsAgo(3),hiveId:'h2',hiveCode:codes[1],type:'Queen problem',severity:'moderate',varroaPer100:1.5,symptoms:'No eggs seen, queen cells started',treatment:'Order replacement queen (sahariensis)',vet:false,diagnosisStatus:'recommendation',notes:''}
    ];
    const treatments=[
      {id:'tr1',hiveId:'h3',hiveCode:codes[2],date:daysFromNow(-10),product:'Thymol strips (Apiguard)',type:'Varroa treatment',dose:'2 strips',withdrawalDays:30,vet:false,notes:'Re-check Varroa after the treatment ends.'},
      {id:'tr2',hiveId:'h1',hiveCode:codes[0],date:monthsAgo(3),product:'Oxalic acid (sublimation)',type:'Varroa treatment',dose:'1 g per brood box',withdrawalDays:0,vet:false,notes:'No honey supers on the hive.'}
    ];
    const research=[
      {id:'r1',title:'Varroa levels vs honey yield in Blida citrus apiaries (2024–2026)',topic:'Varroa',date:monthsAgo(6),status:'ongoing',researcher:'A. Benali',outcome:'Colonies kept <3 mites/100 bees yielded +22% honey.',notes:'n=19 hives, sugar-roll monthly.'},
      {id:'r2',title:'Adaptation of Apis mellifera sahariensis to heat stress in Ghardaïa',topic:'Local subspecies',date:monthsAgo(9),status:'completed',researcher:'Student — Univ. Blida',outcome:'Sahariensis maintained foraging at 42°C better than imported ligustica.',notes:''}
    ];
    const users=[
      {id:'u1',name:'Amine Benali',email:'farmer@bee.dz',password:'123456',role:'farmer',farm:'Bee Tech Farm, Blida',status:'active',created:'2024-01-10'},
      {id:'u2',name:'Sara Mansouri',email:'student@bee.dz',password:'123456',role:'student',farm:'University Blida 1 — Agronomy',status:'active',created:'2024-09-01'},
      {id:'u3',name:'Dr. Karim Haddad',email:'admin@bee.dz',password:'123456',role:'admin',farm:'ITDAS / Teacher',status:'active',created:'2023-06-15'}
    ];
    const quizResults=[{id:'qz1',user:'Sara Mansouri',quiz:'Bee Biology Basics',score:8,total:10,date:monthsAgo(0)}];
    return {apiaries,hives,inspections,harvests,transactions:tx,customers,sales,health,treatments,research,users,quizResults,createdAt:today()};
  }
  const COLLS=['apiaries','hives','inspections','harvests','transactions','customers','sales','health','treatments','research','users','quizResults'];
  function norm(d){ if(!d||typeof d!=='object') d={}; COLLS.forEach(k=>{ if(!Array.isArray(d[k])) d[k]=[]; }); return d; }
  function parseBackup(txt){
    let d; try{ d=JSON.parse(txt); }catch(e){ throw new Error('file is not valid JSON'); }
    if(!d||typeof d!=='object'||Array.isArray(d)) throw new Error('backup must be a JSON object');
    const found=COLLS.filter(k=>k in d);
    if(!found.length) throw new Error('backup has no farm records');
    found.forEach(k=>{ if(!Array.isArray(d[k])) throw new Error('record list "'+k+'" is not a list');
      if(d[k].some(x=>!x||typeof x!=='object'||Array.isArray(x))) throw new Error('record list "'+k+'" has a bad entry'); });
    return d;
  }
  function counts(d){ const o={}; COLLS.forEach(k=>{ o[k]=Array.isArray(d&&d[k])?d[k].length:0; }); return o; }
  // Farm data is separate for each signed-up user. The 3 demo accounts share the seeded demo farm.
  const DEMO_EMAILS=['farmer@bee.dz','student@bee.dz','admin@bee.dz'];
  const userKey=id=>'sbf_db_u_'+id, userPrevKey=id=>'sbf_db_prev_'+id;
  function emptyData(){ return norm({createdAt:today()}); }
  function readMain(){ try{ const r=localStorage.getItem(KEY); if(r) return norm(JSON.parse(r)); }catch(e){} const s=seed(); localStorage.setItem(KEY,JSON.stringify(s)); return s; }
  function queue(){ let q=[]; try{q=JSON.parse(localStorage.getItem(QKEY)||'[]')}catch(e){} q.push({at:new Date().toISOString()}); localStorage.setItem(QKEY,JSON.stringify(q)); window.dispatchEvent(new CustomEvent('sbf-sync')); }
  function pendingCount(){ try{return JSON.parse(localStorage.getItem(QKEY)||'[]').length}catch(e){return 0} }
  function flushQueue(){ localStorage.setItem(QKEY,'[]'); window.dispatchEvent(new CustomEvent('sbf-sync')); }
  let mainDoc=readMain(), sharedUsers=mainDoc.users, owner='demo', db=mainDoc;
  function writeMain(){ mainDoc.users=sharedUsers; localStorage.setItem(KEY,JSON.stringify(mainDoc)); }
  function activate(u){
    const em=String((u&&u.email)||'').toLowerCase();
    owner=(u&&u.id&&!DEMO_EMAILS.includes(em)&&sharedUsers.some(x=>x.id===u.id))?u.id:'demo';
    if(owner==='demo') db=mainDoc;
    else { let d=null; try{ const r=localStorage.getItem(userKey(owner)); if(r) d=JSON.parse(r); }catch(e){} db=norm(d||emptyData()); }
    db.users=sharedUsers;
    return db;
  }
  function save(silent){
    if(owner==='demo'){ mainDoc=db; sharedUsers=db.users=Array.isArray(db.users)?db.users:sharedUsers; writeMain(); }
    else { const d=Object.assign({},db); delete d.users; localStorage.setItem(userKey(owner),JSON.stringify(d)); writeMain(); }
    if(!silent) queue();
  }
  const prevKey=()=>owner==='demo'?PREVKEY:userPrevKey(owner);
  window.DB={
    get db(){return db},
    save(patch){ Object.assign(db,patch||{}); save(); },
    add(coll,item){ item.id=item.id||uid(); db[coll].unshift(item); save(); return item; },
    update(coll,id,patch){ const i=db[coll].find(x=>x.id===id); if(i) Object.assign(i,patch); save(); return i; },
    remove(coll,id){ db[coll]=db[coll].filter(x=>x.id!==id); if(coll==='users'){ try{ localStorage.removeItem(userKey(id)); localStorage.removeItem(userPrevKey(id)); }catch(e){} } save(); },
    reset(){
      if(owner==='demo'){
        const keep=sharedUsers.filter(u=>!DEMO_EMAILS.includes(String(u.email||'').toLowerCase()));
        const s=seed(); s.users=s.users.concat(keep); sharedUsers=s.users; mainDoc=s; db=mainDoc;
        localStorage.removeItem(QKEY); writeMain();
      } else { db=emptyData(); db.users=sharedUsers; localStorage.removeItem(QKEY); save(true); }
    },
    exportJSON(){ if(owner==='demo') return JSON.stringify(db,null,2); const d=Object.assign({},db); delete d.users; return JSON.stringify(d,null,2); },
    validateBackup(txt){ return parseBackup(txt); },
    counts,
    importJSON(txt){ const d=parseBackup(txt); localStorage.setItem(prevKey(),JSON.stringify(db));
      if(owner==='demo'){ const nd=norm(d); sharedUsers=nd.users; mainDoc=nd; mainDoc.users=sharedUsers; db=mainDoc; save(); }
      else { db=norm(d); db.users=sharedUsers; save(); } },
    hasPrev(){ return !!localStorage.getItem(prevKey()); },
    restorePrev(){ try{ const r=localStorage.getItem(prevKey()); if(!r) return false; const d=parseBackup(r);
      if(owner==='demo'){ db=norm(d); db.users=Array.isArray(d.users)?d.users:sharedUsers; sharedUsers=db.users; mainDoc=db; }
      else { db=norm(d); db.users=sharedUsers; }
      save(true); localStorage.removeItem(prevKey()); return true; }catch(e){ return false; } },
    isOwnData(){ return owner!=='demo'; },
    pendingCount, flushQueue, uid, today, daysFromNow, monthsAgo,
    session:{ get(){ try{return JSON.parse(localStorage.getItem(UKEY)||'null')}catch(e){return null} },
      set(u){ localStorage.setItem(UKEY,JSON.stringify(u)); activate(u); }, clear(){ localStorage.removeItem(UKEY); activate(null); } },
    lang:{ get(){return localStorage.getItem(LKEY)||'en'}, set(v){localStorage.setItem(LKEY,v); window.__lang=v;} }
  };
  activate(window.DB.session.get());
  window.__lang = window.DB.lang.get();
  window.addEventListener('online',()=>{ if(pendingCount()){ setTimeout(flushQueue,600);} window.dispatchEvent(new CustomEvent('sbf-sync')); });
  window.addEventListener('offline',()=>window.dispatchEvent(new CustomEvent('sbf-sync')));
})();
