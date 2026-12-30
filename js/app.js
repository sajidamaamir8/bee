// Smart Bee Farm — main application (vanilla JS, hash router, offline-first)
(function(){
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtDZD=n=>Number(n||0).toLocaleString('en-US')+' DZD';
  const t=k=>window.t(k);
  const LANG=()=>DB.lang.get();
  const user=()=>DB.session.get();
  const isAdmin=()=>user()&&user().role==='admin';
  const isFarmer=()=>user()&&user().role==='farmer';
  const canEditFarm=()=>isAdmin()||isFarmer();
  const ROLES={farmer:t('farmer'),student:t('student'),admin:t('admin')};
  function roleLabel(r){return r==='farmer'?t('farmer'):r==='student'?t('student'):t('admin');}

  // ---------- global chrome ----------
  function setLang(l){ DB.lang.set(l); window.__lang=l; document.documentElement.lang=l; document.documentElement.dir=(l==='ar'?'rtl':'ltr'); render(); }
  function toast(msg){ setTimeout(()=>{ const d=document.createElement('div'); d.className='toast'; d.textContent=msg; document.body.appendChild(d); setTimeout(()=>d.remove(),2600); },0); }
  window.addEventListener('sbf-sync',()=>{ const p=$('#syncPill'); if(p) updateSync(); });
  function updateSync(){
    const pend=DB.pendingCount(), on=navigator.onLine;
    const el=$('#syncPill'); if(!el) return;
    el.innerHTML=`<span class="dot ${on?'':'off'}"></span> ${on? t('online')+' ✓' : t('offline')}${pend? ' • '+pend+' '+t('pending'):''}`;
    if(on&&pend>0){ setTimeout(()=>{ DB.flushQueue(); toast(t('synced')); },1200); }
  }

  // ---------- auth ----------
  let authMode='login';
  function renderAuth(){
    const su=authMode==='signup';
    document.body.innerHTML=`
    <div class="authwrap"><div class="authcard">
      <div style="text-align:center;font-size:34px">🐝</div>
      <h1 style="text-align:center;margin:6px 0 2px;font-size:24px">Smart Bee Farm</h1>
      <p style="text-align:center;color:var(--muted);margin:0 0 4px">${esc(t('tagline'))}</p>
      <div style="display:flex;gap:6px;justify-content:center;margin:12px 0">
        ${['en','fr','ar'].map(l=>`<button class="langbtn ${LANG()===l?'on':''}" onclick="window.__setLang('${l}')">${l==='en'?'English':l==='fr'?'Français':'العربية'}</button>`).join('')}
      </div>
      <h3 style="margin:8px 0 12px">${esc(t(su?'signUpTitle':'loginTitle'))}</h3>
      <form id="loginForm">
        ${su?`<label>${esc(t('nameWord'))}</label><input id="li-name" type="text" required placeholder="${esc(t('nameWord'))}">
        <label style="margin-top:10px">${esc(t('email'))}</label>`:`<label>${esc(t('email'))}</label>`}
        <input id="li-email" type="email" required placeholder="farmer@bee.dz">
        <label style="margin-top:10px">${esc(t('password'))}</label><input id="li-pass" type="password" required minlength="${su?6:1}" placeholder="••••••">
        ${su?`<label style="margin-top:10px">${esc(t('role'))}</label><select id="li-role"><option value="farmer">👩‍🌾 ${esc(t('farmer'))}</option><option value="student">🎓 ${esc(t('student'))}</option></select>`:''}
        <div id="loginErr" style="color:var(--red);font-size:13px;min-height:18px;margin-top:6px"></div>
        <button class="btn" style="width:100%;margin-top:6px" type="submit">${su?'📝 '+esc(t('signUp')):'🐝 '+esc(t('signIn'))}</button>
      </form>
      <p style="text-align:center;margin-top:12px;font-size:13px"><a href="#" id="authSwitch" style="color:var(--honey-dark,#b7791f);font-weight:700">${esc(su?t('haveAccount')+' '+t('signIn'):t('createAccount'))}</a></p>
      ${su?'':`<p class="hint" style="margin:16px 0 6px">${esc(t('demo'))} (123456):</p>
      ${DB.db.users.filter(u=>['farmer@bee.dz','student@bee.dz','admin@bee.dz'].includes(u.email)).map(u=>`<div class="demoacct" onclick="document.getElementById('li-email').value='${esc(u.email)}';document.getElementById('li-pass').value='${esc(u.password)}'"><b>${esc(u.name)}</b> — ${esc(roleLabel(u.role))}<br><span class="mono">${esc(u.email)}</span></div>`).join('')}`}
      <p class="hint" style="text-align:center;margin-top:14px">${esc(t('authFooter'))}</p>
    </div></div>`;
    $('#authSwitch').onclick=e=>{ e.preventDefault(); authMode=su?'login':'signup'; renderAuth(); };
    $('#loginForm').addEventListener('submit',e=>{
      e.preventDefault();
      const em=$('#li-email').value.trim().toLowerCase(), pw=$('#li-pass').value, fail=m=>{ $('#loginErr').textContent=m; };
      if(su){
        const nm=($('#li-name').value||'').trim(), role=$('#li-role').value==='farmer'?'farmer':'student';
        if(!nm) return fail(t('nameRequired'));
        if(DB.db.users.some(x=>x.email.toLowerCase()===em)) return fail(t('emailExists'));
        if(pw.length<6) return fail(t('passwordMin'));
        const nu=DB.add('users',{name:nm,email:em,password:pw,role,farm:'',status:'active',created:DB.today()});
        DB.session.set({id:nu.id,name:nu.name,email:nu.email,role:nu.role});
        authMode='login'; location.hash='#/dashboard'; render(); toast(t('welcome')); return;
      }
      const u=DB.db.users.find(x=>x.email.toLowerCase()===em&&String(x.password)===pw);
      if(!u){ fail(LANG()==='ar'?'بيانات الدخول غير صحيحة':LANG()==='fr'?'Identifiants invalides':'Invalid credentials — try a demo account above.'); return; }
      if(u.status==='suspended'){ fail(L3('This account is suspended. Contact an administrator.','Ce compte est suspendu. Contactez un administrateur.','هذا الحساب موقوف. تواصل مع المسؤول.')); return; }
      DB.session.set({id:u.id,name:u.name,email:u.email,role:u.role});
      authMode='login'; location.hash='#/dashboard'; render();
    });
  }
  window.__setLang=setLang;

  // ---------- layout ----------
  const NAV=[
    ['dashboard','🏠','dashboard'],['apiaries','📍','apiaries'],['hives','🐝','hives'],['inspections','🔍','inspections'],
    ['production','🍯','production'],['health','🏥','health'],['finance','💰','finance'],['customers','🧾','customers'],
    ['calendar','🗓️','calendar'],['beemap','🗺️','beeMap'],['learn','📚','learn'],['quiz','✍️','quiz'],['glossary','📖','glossary'],
    ['research','🔬','research'],['ai','🤖','assistant'],['reports','📊','reports'],['users','👥','users'],['settings','⚙️','settings']
  ];
  function route(){ const h=location.hash.replace('#/','').split('?')[0]||'dashboard'; return NAV.some(n=>n[0]===h)?h:'dashboard'; }
  function renderShell(){
    const r=route(), u=user();
    document.body.innerHTML=`
    <div id="app">
      <aside class="sidebar">
        <div class="logo">🐝 Smart<span>Bee</span>Farm</div><div class="tag">${esc(t('tagline'))}</div>
        ${NAV.map(n=>`<a class="navitem ${r===n[0]?'active':''}" href="#/${n[0]}"><span class="ic">${n[1]}</span><span class="lbl">${esc(t(n[2]))}</span></a>`).join('')}
        <div style="margin-top:16px;padding:10px;border-top:1px solid rgba(255,255,255,.12)">
          <div style="font-size:13px;font-weight:700;color:#fff">${esc(u.name)}</div>
          <div style="font-size:11.5px;color:#cdb894">${esc(roleLabel(u.role))}</div>
          <button class="btn sm" id="logoutBtn" style="margin-top:8px;width:100%">${esc(t('logout'))}</button>
        </div>
      </aside>
      <div class="main">
        <div class="topbar">
          <h1>${esc(t((NAV.find(n=>n[0]===r)||[])[2]||'dashboard'))}</h1>
          <span class="pill" id="syncPill"></span>
          <div class="spacer"></div>
          <input id="globalSearch" style="max-width:240px" placeholder="${esc(t('search'))}">
          <span style="display:flex;gap:5px">${['en','fr','ar'].map(l=>`<button class="langbtn ${LANG()===l?'on':''}" onclick="window.__setLang('${l}')">${l.toUpperCase()}</button>`).join('')}</span>
          <span class="pill">🐝 ${esc(u.name.split(' ')[0])}</span>
        </div>
        <div class="content" id="view"></div>
      </div>
    </div><div id="modalRoot"></div>`;
    $('#logoutBtn').onclick=()=>{ DB.session.clear(); render(); };
    $('#globalSearch').addEventListener('keydown',e=>{ if(e.key==='Enter'){ location.hash='#/hives'; sessionStorage.setItem('sbf_q',e.target.value); render(); }});
    updateSync(); renderView();
  }

  // ---------- helpers ----------
  function stats(){
    const db=DB.db;
    const inc=db.transactions.filter(x=>x.kind==='income').reduce((s,x)=>s+(+x.amount||0),0);
    const exp=db.transactions.filter(x=>x.kind==='expense').reduce((s,x)=>s+(+x.amount||0),0);
    const kg=db.harvests.reduce((s,x)=>s+(+x.kg||0),0);
    return {inc,exp,net:inc-exp,kg,
      active:db.hives.filter(h=>h.status==='active').length,
      weak:db.hives.filter(h=>h.strength==='weak'&&h.status==='active').length,
      overdue:db.hives.filter(h=>h.nextInspection && h.nextInspection<=DB.today()).length};
  }
  function badgeStrength(s){ return s==='strong'?'<span class="badge b-green">'+esc(lbl('strong'))+'</span>':s==='medium'?'<span class="badge b-amber">'+esc(lbl('medium'))+'</span>':'<span class="badge b-red">'+esc(lbl('weak'))+'</span>'; }
  function badgePay(s){ return s==='paid'?'<span class="badge b-green">'+t('paid')+'</span>':s==='partial'?'<span class="badge b-amber">'+t('partial')+'</span>':'<span class="badge b-red">'+t('unpaid')+'</span>'; }
  function lvlBadge(level){ const m={established:['b-green',t('established'),'🔬'],recommendation:['b-amber',t('recommendation'),'💡'],uncertain:['b-red',t('uncertain'),'⚠']}; const x=m[level]||m.recommendation; return `<span class="badge ${x[0]}">${x[2]} ${x[1]}</span>`; }
  function emptyState(){ return `<div class="card empty">🐝<br><b>${esc(t('noData'))}</b></div>`; }
  // ---------- treatment withdrawal helpers ----------
  const L3=(en,fr,ar)=>LANG()==='ar'?ar:LANG()==='fr'?fr:en;
  const addDays=(iso,n)=>{ const d=new Date(iso+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+(+n||0)); return d.toISOString().slice(0,10); };
  const wEnd=tr=>addDays(tr.date,tr.withdrawalDays);
  const wActive=(tr,date)=>{ const e=wEnd(tr); return tr.date<=date && date<e; };
  const withdrawalOn=(hiveId,date)=>(DB.db.treatments||[]).find(x=>x.hiveId===hiveId&&wActive(x,date));
  const activeWithdrawals=()=>{ const td=DB.today(); return (DB.db.treatments||[]).filter(x=>wActive(x,td)); };
  const daysBetween=(a,b)=>Math.round((new Date(b+'T00:00:00Z')-new Date(a+'T00:00:00Z'))/86400000);
  // ---------- stored-value labels (values stay in English, display is translated) ----------
  const LBL={ strong:'strong', medium:'medium', weak:'weakShort',
    present:'queenPresent', missing:'queenMissing', suspected:'queenSuspected',
    active:'statusActive', inactive:'statusInactive',
    low:'sevLow', moderate:'sevMed', high:'sevHigh',
    Routine:'pRoutine','Varroa check':'pVarroa','Queen check':'pQueen','Pre-harvest':'pPreHarvest','Feeding':'pFeeding','Swarm check':'pSwarm','Post-treatment':'pPostTreat',
    'Varroa monitoring':'hVarroa','Brood disease — suspected':'hBrood','Nosema suspected':'hNosema','Queen problem':'hQueen','Wax moth':'hWax','Pollen/Feed issue':'hPollen','Other':'hOther',
    Premium:'qPremium', Standard:'qStandard','Dark / Sidr':'qDark',
    Cash:'cash','Bank transfer':'bankTransfer',Cheque:'cheque','CIB / Edahabia':'cib',
    'Varroa treatment':'tVarroa', Antibiotic:'tAntibiotic',
    established:'establishedOpt', recommendation:'recommendationOpt', uncertain:'uncertainOpt',
    none:'noneColor', yellow:'yellow', blue:'blue', white:'white', red:'red', green:'green',
    'Retail shop':'cRetail', Wholesaler:'cWholesale', HoReCa:'cHoreca', 'Direct consumer':'cDirect', Exporter:'cExport',
    ongoing:'rOngoing', completed:'rCompleted', planned:'rPlanned', suspended:'statusSuspended' };
  const lbl=v=>LBL[v]?t(LBL[v]):v;
  function lockNote(){ return canEditFarm()?'':`<span class="badge b-grey">🔒 ${esc(t('lockNote'))}</span>`; }
  function barChart(elId,data,color='#f5a623'){ // data: [{label,value}]
    requestAnimationFrame(()=>{ const c=document.getElementById(elId); if(!c) return; const dpr=window.devicePixelRatio||1; const W=c.clientWidth||600,H=210; c.width=W*dpr;c.height=H*dpr; c.style.height=H+'px'; const x=c.getContext('2d'); x.scale(dpr,dpr);
      const max=Math.max(...data.map(d=>d.value),1), padL=8,padB=30,padT=16, cw=(W-padL*2)/Math.max(data.length,1);
      x.strokeStyle='#f0e3cc'; x.beginPath(); x.moveTo(padL,H-padB); x.lineTo(W-padL,H-padB); x.stroke();
      data.forEach((d,i)=>{ const h=(H-padB-padT)*(d.value/max), bx=padL+i*cw+cw*0.18, bw=cw*0.64; x.fillStyle=color; x.beginPath(); x.roundRect(bx,H-padB-h,bw,Math.max(h,2),5); x.fill();
        x.fillStyle='#33291f'; x.font='bold 11px sans-serif'; x.textAlign='center'; x.fillText(Math.round(d.value).toLocaleString(),bx+bw/2,H-padB-h-5);
        x.fillStyle='#8a7a68'; x.font='10px sans-serif'; const lb=String(d.label); x.fillText(lb.length>10?lb.slice(0,9)+'…':lb,bx+bw/2,H-10); });
    }); }
  function lineChart(elId,data,color='#3a9e6b'){ requestAnimationFrame(()=>{ const c=document.getElementById(elId); if(!c||!data.length) return; const dpr=window.devicePixelRatio||1; const W=c.clientWidth||600,H=200; c.width=W*dpr;c.height=H*dpr;c.style.height=H+'px'; const x=c.getContext('2d'); x.scale(dpr,dpr);
      const max=Math.max(...data.map(d=>d.v),1), min=0, pad=36;
      x.strokeStyle='#f0e3cc'; for(let i=0;i<4;i++){ const y=pad+(H-2*pad)*i/3; x.beginPath(); x.moveTo(pad,y); x.lineTo(W-pad,y); x.stroke(); }
      x.beginPath(); data.forEach((d,i)=>{ const px=pad+(W-2*pad)*i/Math.max(data.length-1,1), py=H-pad-(H-2*pad)*(d.v-min)/(max-min||1); i?x.lineTo(px,py):x.moveTo(px,py); });
      x.strokeStyle=color;x.lineWidth=2.5;x.stroke();
      data.forEach((d,i)=>{ const px=pad+(W-2*pad)*i/Math.max(data.length-1,1), py=H-pad-(H-2*pad)*(d.v-min)/(max-min||1); x.fillStyle='#fff';x.beginPath();x.arc(px,py,4,0,7);x.fill();x.strokeStyle=color;x.lineWidth=2;x.stroke();
        x.fillStyle='#33291f';x.font='bold 11px sans-serif';x.textAlign='center';x.fillText(d.v,px,py-10); x.fillStyle='#8a7a68';x.font='10px sans-serif';x.fillText(d.l,px,H-8); });
    }); }

  // ---------- modal CRUD ----------
  let modalCleanup=null;
  function openModal(title,fields,initial,onSave){
    const root=$('#modalRoot');
    root.innerHTML=`<div class="overlay" id="ovl"><div class="modal">
      <h3>${esc(title)}</h3>
      <form id="mform"><div class="formgrid">
      ${fields.map(f=>`<div class="${f.full?'full':''}"><label>${esc(f.label)}${f.req?' *':''}</label>
        ${f.type==='select'?`<select name="${f.name}">${f.options.map(o=>`<option value="${esc(o.v??o)}" ${String((initial&&initial[f.name])??'')===String(o.v??o)?'selected':''}>${esc(o.l??o)}</option>`).join('')}</select>`
        :f.type==='textarea'?`<textarea name="${f.name}" rows="2">${esc((initial&&initial[f.name])||'')}</textarea>`
        :`<input name="${f.name}" type="${f.input||'text'}" value="${esc((initial&&initial[f.name])??'')}" ${f.req?'required':''} ${f.step?`step="${f.step}"`:''} ${f.min!==undefined?`min="${f.min}"`:''} placeholder="${esc(f.ph||'')}">`}
      </div>`).join('')}
      </div>
      <div id="merr" style="color:var(--red);font-size:13px;min-height:18px;margin-top:8px"></div>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:10px">
        <button type="button" class="btn ghost" id="mcancel">${esc(t('cancel'))}</button>
        <button class="btn" type="submit">🐝 ${esc(t('save'))}</button></div>
      </form></div></div>`;
    $('#mcancel').onclick=closeModal;
    $('#ovl').addEventListener('click',e=>{ if(e.target.id==='ovl') closeModal(); });
    $('#mform').onsubmit=e=>{ e.preventDefault(); const fd=new FormData(e.target); const obj={}; fields.forEach(f=>{ obj[f.name]=fd.get(f.name); if(f.num) obj[f.name]=parseFloat(obj[f.name])||0; });
      const err=onSave(obj); if(err){ $('#merr').textContent=err; return; } closeModal(); toast(t('saved')); render(); };
  }
  function closeModal(){ $('#modalRoot').innerHTML=''; }
  function confirmDel(fn){ if(confirm(t('confirmDelete'))){ fn(); toast(t('deleted')); render(); } }
  function rowActions(editFn,delFn){ return canEditFarm()? `<button class="btn sm ghost" onclick="window.__edit()">✏️</button> <button class="btn danger" onclick="window.__del()">🗑</button>`:''; }

  // ---------- views ----------
  function vDashboard(){
    const s=stats(), db=DB.db;
    const upcoming=db.hives.filter(h=>h.nextInspection).sort((a,b)=>a.nextInspection.localeCompare(b.nextInspection)).slice(0,6);
    const recentTx=[...db.transactions].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
    const perApiary=db.apiaries.map(ap=>({label:ap.name.split('—')[1]?.trim().slice(0,14)||ap.name.slice(0,14), value:db.hives.filter(h=>h.apiaryId===ap.id).length}));
    const monthly={}; db.transactions.forEach(x=>{ const m=x.date.slice(0,7); monthly[m]=monthly[m]||{i:0,e:0}; monthly[m][x.kind==='income'?'i':'e']+=+x.amount||0; });
    const mkeys=Object.keys(monthly).sort().slice(-6);
    $('#view').innerHTML=`
      <div class="pagehead"><div><h2>🐝 ${esc(t('welcome'))}, ${esc(user().name.split(' ')[0])}!</h2><p>${esc(new Date().toLocaleDateString(LANG()==='ar'?'ar-DZ':LANG()==='fr'?'fr-DZ':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))} • ${esc(roleLabel(user().role))}</p></div><div style="flex:1"></div>${lockNote()}</div>
      <div class="grid g4">
        <div class="card stat"><div class="lbl">${esc(t('totalApiaries'))}</div><div class="num">${db.apiaries.length}</div><div class="sub">${esc(db.apiaries.map(a=>a.wilaya.split('(')[1]?.replace(')','')||'').join(' '))}</div></div>
        <div class="card stat"><div class="lbl">${esc(t('totalHives'))}</div><div class="num">${db.hives.length} <span style="font-size:14px;color:var(--green)">(${s.active} ${esc(t('active').toLowerCase())})</span></div><div class="sub">${s.weak} ${esc(t('weak').toLowerCase())} • ${s.overdue} ${esc(t('dueOverdue'))}</div></div>
        <div class="card stat"><div class="lbl">${esc(t('honeyTotal'))}</div><div class="num">${s.kg.toFixed(1)} <span style="font-size:15px">kg</span></div><div class="sub">${db.harvests.length} ${esc(t('harvestsRecorded'))}</div></div>
        <div class="card stat"><div class="lbl">${esc(t('netProfit'))}</div><div class="num" style="color:${s.net>=0?'var(--green)':'var(--red)'}">${s.net.toLocaleString()}</div><div class="sub">${esc(t('income'))} ${s.inc.toLocaleString()} • ${esc(t('expenses'))} ${s.exp.toLocaleString()} DZD</div></div>
      </div>
      <div class="grid g2" style="margin-top:16px">
        <div class="card"><h3>📍 ${esc(t('hives'))} ${LANG()==='ar'?'حسب المنحل':LANG()==='fr'?'par rucher':'per apiary'}</h3><canvas id="chApiary" style="width:100%"></canvas><div class="sub">${esc(t('inProduction'))}</div></div>
        <div class="card"><h3>💰 ${esc(t('incomeVsExp'))} — ${esc(t('monthly'))}</h3><canvas id="chFin" style="width:100%"></canvas><div class="legend"><span>${esc(t('legendFin'))}</span></div></div>
      </div>
      <div class="grid g2" style="margin-top:16px">
        <div class="card"><h3>⏰ ${esc(t('upcoming'))}</h3>
          ${upcoming.length? `<table><tr><th>${esc(t('hiveId'))}</th><th>${esc(t('date'))}</th><th>${esc(t('status'))}</th></tr>${upcoming.map(h=>{const due=h.nextInspection<=DB.today();return `<tr><td><b>${esc(h.code)}</b></td><td>${esc(h.nextInspection)}</td><td>${due?'<span class="badge b-red">'+esc(t('dueNow'))+'</span>':'<span class="badge b-amber">'+esc(t('scheduled'))+'</span>'}</td></tr>`}).join('')}</table>`:'<p class="sub">'+esc(t('noUpcoming'))+'</p>'}
          <a href="#/calendar" class="btn sm ghost" style="margin-top:10px;display:inline-block">🗓️ ${esc(t('calendar'))}</a> <a href="#/ai" class="btn sm" style="display:inline-block">🤖 ${esc(t('assistant'))}</a>
        </div>
        <div class="card"><h3>🧾 ${LANG()==='ar'?'آخر الحركات المالية':LANG()==='fr'?'Dernières transactions':'Latest transactions'}</h3>
          <table><tr><th>${esc(t('date'))}</th><th>${esc(t('category'))}</th><th>${esc(t('amount'))}</th></tr>
          ${recentTx.map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.description||x.category)}</td><td style="font-weight:700;color:${x.kind==='income'?'var(--green)':'var(--red)'}">${x.kind==='income'?'+':'−'} ${Number(x.amount).toLocaleString()}</td></tr>`).join('')||'<tr><td colspan="3" class="sub">—</td></tr>'}</table>
        </div>
      </div>
      <div class="grid g3" style="margin-top:16px">
        <div class="okbox"><b>✅ ${esc(t('seasonTip'))}</b><br>${esc(BeeAI.seasonalAdvice(new Date().getMonth()).text.slice(0,220))}… <a href="#/calendar">${esc(t('calendar'))} →</a></div>
        <div class="warnbox"><b>⚠ ${esc(t('healthWatch'))}</b><br>${db.health.filter(h=>h.severity==='high').length} ${esc(t('highSeverityRecords'))}. ${esc(t('varroaHigh'))} ${db.health.filter(h=>(h.varroaPer100||0)>=3).map(h=>esc(h.hiveCode)).join(', ')||esc(t('none'))}. <a href="#/health">${esc(t('healthLink'))}</a></div>
        <div class="card"><h3>🏆 ${esc(t('topProducers'))}</h3>${(()=>{const m={};db.harvests.forEach(h=>m[h.hiveCode]=(m[h.hiveCode]||0)+(+h.kg||0));return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,3).map((x,i)=>`<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--line)"><span>${['🥇','🥈','🥉'][i]} <b>${esc(x[0])}</b></span><b>${x[1].toFixed(1)} kg</b></div>`).join('')||'<span class="sub">'+esc(t('noHarvests'))+'</span>'})()}</div>
      </div>`;
    barChart('chApiary',perApiary); barChart('chFin',mkeys.map(k=>({label:k,value:monthly[k].i-monthly[k].e})),'#3a9e6b');
  }

  function vApiaries(){
    const db=DB.db;
    $('#view').innerHTML=`<div class="pagehead"><div><h2>📍 ${esc(t('apiaries'))}</h2><p>${db.apiaries.length} ${esc(t('apiaries').toLowerCase())} • ${db.hives.length} ${esc(t('hives').toLowerCase())}</p></div><div style="flex:1"></div>${canEditFarm()?`<button class="btn" id="addApiary">➕ ${esc(t('add'))}</button>`:lockNote()}</div>
    <div class="grid g3">${db.apiaries.map(ap=>{const hs=db.hives.filter(h=>h.apiaryId===ap.id);const kg=db.harvests.filter(h=>hs.some(x=>x.id===h.hiveId)).reduce((s,x)=>s+x.kg,0);
      return `<div class="card"><h3>${esc(ap.name)}</h3><div class="sub">${esc(ap.nameAr||'')}</div>
      <p style="font-size:13.5px;line-height:1.6">📍 ${esc(ap.location)}<br>🗺️ ${esc(ap.wilaya)} • ⛰️ ${esc(ap.elevation)} m<br>🐝 ${esc(ap.subspecies)}<br>📅 ${esc(ap.established)}</p>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><span class="badge b-honey">${hs.length} ${esc(t('hives'))}</span><span class="badge b-green">${kg.toFixed(1)} kg 🍯</span><span class="badge b-grey">${hs.filter(h=>h.strength==='weak').length} ${esc(t('weakShort').toLowerCase())}</span></div>
      ${canEditFarm()?`<div style="margin-top:10px;display:flex;gap:8px"><button class="btn sm ghost" onclick="window.__editApiary('${ap.id}')">✏️ ${esc(t('edit'))}</button><button class="btn sm danger" onclick="window.__delApiary('${ap.id}')">🗑</button></div>`:''}
      </div>`}).join('')||emptyState()}</div>`;
    window.__editApiary=id=>{ const ap=db.apiaries.find(a=>a.id===id); openApiary(ap); };
    window.__delApiary=id=>{ if(db.hives.some(h=>h.apiaryId===id)){ alert(t('apiaryHasHives')); return;} confirmDel(()=>DB.remove('apiaries',id)); };
    const b=$('#addApiary'); if(b) b.onclick=()=>openApiary({});
    function openApiary(ap){ openModal(ap.id?('✏️ '+ap.name):('➕ '+t('apiaries')),[
      {name:'name',label:t('nameWord'),req:1},{name:'nameAr',label:t('nameAr'),ph:'منحل …'},
      {name:'wilaya',label:t('wilaya'),type:'select',options:KB.wilayas.map(w=>({v:w,l:w}))},
      {name:'location',label:t('location')},{name:'elevation',label:L3('Elevation (m)','Altitude (m)','الارتفاع (م)'),num:1,input:'number'},
      {name:'established',label:t('installed'),input:'date'},{name:'subspecies',label:t('subspecies'),ph:'Apis mellifera sahariensis'},
      {name:'notes',label:t('notes'),type:'textarea',full:1}],ap||{},o=>{
        if(!o.name.trim()) return t('nameRequired');
        if(ap.id) DB.update('apiaries',ap.id,o); else DB.add('apiaries',o); }); }
  }

  function vHives(){
    const db=DB.db, q=(sessionStorage.getItem('sbf_q')||'').toLowerCase();
    const fApiary=sessionStorage.getItem('sbf_f_apiary')||'', fStrength=sessionStorage.getItem('sbf_f_strength')||'';
    let list=db.hives.filter(h=>(!fApiary||h.apiaryId===fApiary)&&(!fStrength||h.strength===fStrength)&&(!q||h.code.toLowerCase().includes(q)||(db.apiaries.find(a=>a.id===h.apiaryId)||{}).name?.toLowerCase().includes(q)));
    $('#view').innerHTML=`<div class="pagehead"><div><h2>🐝 ${esc(t('hives'))}</h2><p>${list.length} / ${db.hives.length} ${esc(t('hives'))} • ${esc(t('queen'))}: ${db.hives.filter(h=>h.queenStatus==='present').length} ${esc(t('presentCount'))}</p></div><div style="flex:1"></div>${canEditFarm()?`<button class="btn" id="addHive">➕ ${esc(t('add'))} ${esc(t('hiveId'))}</button>`:lockNote()}</div>
    <div class="toolbar">
      <select id="fApiary" style="max-width:220px"><option value="">${esc(t('apiaries'))} — ${esc(t('all'))}</option>${db.apiaries.map(a=>`<option value="${a.id}" ${fApiary===a.id?'selected':''}>${esc(a.name)}</option>`).join('')}</select>
      <select id="fStrength" style="max-width:180px"><option value="">${esc(t('strength'))} — ${esc(t('all'))}</option>${['strong','medium','weak'].map(s=>`<option value="${s}" ${fStrength===s?'selected':''}>${esc(lbl(s))}</option>`).join('')}</select>
      ${q?`<span class="pill">🔎 "${esc(q)}" <a href="#" id="clrQ">✕</a></span>`:''}
    </div>
    ${list.length?`<div class="card" style="overflow-x:auto"><table><tr><th>${esc(t('hiveId'))}</th><th>${esc(t('apiaries'))}</th><th>${esc(t('type'))}</th><th>${esc(t('queen'))}</th><th>${esc(t('strength'))}</th><th>${esc(t('frames'))}</th><th>${esc(t('status'))}</th><th>${esc(t('actions'))}</th></tr>
    ${list.map(h=>{const ap=db.apiaries.find(a=>a.id===h.apiaryId);const kg=db.harvests.filter(x=>x.hiveId===h.id).reduce((s,x)=>s+(+x.kg||0),0);
      return `<tr><td><b>${esc(h.code)}</b><br><span class="hint">${esc(h.installed||'')}</span></td><td>${esc(ap?ap.name:'—')}<br><span class="hint">${esc(ap?ap.wilaya:'')}</span></td><td>${esc(h.type)}</td>
      <td>${h.queenStatus==='present'?'<span class="badge b-green">👑 '+esc(lbl('present'))+(h.queenMarked&&h.queenMarked!=='none'?' ('+esc(lbl(h.queenMarked))+')':'')+'</span>':'<span class="badge b-red">⚠ '+esc(lbl('missing'))+'</span>'}</td>
      <td>${badgeStrength(h.strength)}</td><td>${esc(h.frames)} (${esc(h.broodFrames)} ${esc(t('broodShort'))})</td>
      <td>${h.status==='active'?'<span class="badge b-green">'+esc(lbl('active'))+'</span>':'<span class="badge b-grey">'+esc(lbl('inactive'))+'</span>'}<br><span class="hint">🍯 ${kg.toFixed(1)} kg</span></td>
      <td style="white-space:nowrap">${canEditFarm()?`<button class="btn sm ghost" onclick="window.__editHive('${h.id}')">✏️</button> <button class="btn sm ghost" onclick="window.__histHive('${h.id}')">📈</button> <button class="btn danger" onclick="window.__delHive('${h.id}')">🗑</button>`:'<span class="hint">—</span>'}</td></tr>`}).join('')}</table></div>`
    :emptyState()}
    <p class="hint" style="margin-top:8px">${esc(t('hivesHint'))}</p>`;
    $('#fApiary').onchange=e=>{sessionStorage.setItem('sbf_f_apiary',e.target.value);render();};
    $('#fStrength').onchange=e=>{sessionStorage.setItem('sbf_f_strength',e.target.value);render();};
    const cq=$('#clrQ'); if(cq) cq.onclick=e=>{e.preventDefault();sessionStorage.removeItem('sbf_q');render();};
    window.__editHive=id=>openHive(db.hives.find(h=>h.id===id));
    window.__delHive=id=>{ const h=db.hives.find(x=>x.id===id)||{}; const n=c=>DB.db[c].filter(x=>x.hiveId===id).length;
      const msg=L3(`Delete hive ${h.code}? This also deletes its linked records: ${n('inspections')} inspections, ${n('harvests')} harvests, ${n('treatments')} treatments, ${n('health')} health records.`,
        `Supprimer la ruche ${h.code} ? Cela supprime aussi ses enregistrements liés : ${n('inspections')} inspections, ${n('harvests')} récoltes, ${n('treatments')} traitements, ${n('health')} fiches santé.`,
        `حذف الخلية ${h.code}؟ سيحذف هذا أيضاً السجلات المرتبطة بها: ${n('inspections')} فحوصات، ${n('harvests')} عمليات جمع، ${n('treatments')} علاجات، ${n('health')} سجلات صحية.`);
      if(!confirm(msg)) return;
      DB.remove('hives',id);
      ['inspections','harvests','treatments','health'].forEach(c=>{ DB.db[c]=DB.db[c].filter(x=>x.hiveId!==id); });
      DB.save({}); toast(t('deleted')); render(); };
    window.__histHive=id=>{ const h=db.hives.find(x=>x.id===id); const ins=db.inspections.filter(x=>x.hiveId===id).sort((a,b)=>a.date.localeCompare(b.date));
      openModal('📈 '+h.code+' — '+t('inspections'),[{name:'_info',label:t('histRecord'),full:1,type:'textarea'}],{_info: ins.length? ins.map(x=>`${x.date} • ${x.frames} ${t('frames').toLowerCase()} (${x.brood} ${t('broodShort')}) • ${t('healthWord')} ${x.healthScore}/10 • ${t('varroaShort')} ${x.varroaCount}`).join('\n') : t('noInspYet')},()=>{}); };
    const b=$('#addHive'); if(b) b.onclick=()=>openHive({});
    function openHive(h){ openModal(h.id?('✏️ '+h.code):('➕ '+t('hives')),[
      {name:'code',label:t('hiveId')+' *',req:1,ph:'DZ-09-020'},
      {name:'apiaryId',label:t('apiaries'),type:'select',options:db.apiaries.map(a=>({v:a.id,l:a.name})),req:1},
      {name:'type',label:t('type'),type:'select',options:['Langstroth','Warre','Top-bar','Traditional (fixed)'].map(x=>({v:x,l:x==='Traditional (fixed)'?t('traditional'):x}))},
      {name:'installed',label:t('installed'),input:'date'},
      {name:'queenStatus',label:t('queen'),type:'select',options:[{v:'present',l:'👑 '+t('queenPresent')},{v:'missing',l:'⚠ '+t('queenMissing')},{v:'suspected',l:t('queenSuspected')}]},
      {name:'queenMarked',label:L3('Queen mark colour','Couleur de la marque de la reine','لون علامة الملكة'),type:'select',options:['none','yellow','blue','white','red','green'].map(x=>({v:x,l:lbl(x)}))},
      {name:'strength',label:t('strength'),type:'select',options:['strong','medium','weak'].map(x=>({v:x,l:lbl(x)}))},
      {name:'status',label:t('status'),type:'select',options:[{v:'active',l:lbl('active')},{v:'inactive',l:lbl('inactive')}]},
      {name:'frames',label:t('frames'),num:1,input:'number',min:0},{name:'broodFrames',label:t('broodFrames'),num:1,input:'number',min:0},
      {name:'nextInspection',label:t('nextInspection'),input:'date'},{name:'notes',label:t('notes'),type:'textarea',full:1}],h||{type:'Langstroth',queenStatus:'present',strength:'medium',status:'active',frames:8,broodFrames:5,installed:DB.today()},o=>{
        o.code=o.code.trim().toUpperCase();
        if(!o.code) return t('hiveCodeRequired');
        if(db.hives.some(x=>x.code.toUpperCase()===o.code&&x.id!==h.id)) return t('codeExists')+' '+o.code;
        if(h.id) DB.update('hives',h.id,o); else DB.add('hives',o); }); }
  }

  function vInspections(){
    const db=DB.db;
    $('#view').innerHTML=`<div class="pagehead"><div><h2>🔍 ${esc(t('inspections'))}</h2><p>${db.inspections.length} ${esc(t('inspectionsRecorded'))} • ${esc(t('upcoming'))}: ${db.hives.filter(h=>h.nextInspection&&h.nextInspection<=DB.today()).length} ${esc(t('due'))}</p></div><div style="flex:1"></div>${canEditFarm()?`<button class="btn" id="addInsp">➕ ${esc(t('add'))}</button>`:lockNote()}</div>
    ${db.inspections.length?`<div class="card" style="overflow-x:auto"><table><tr><th>${esc(t('date'))}</th><th>${esc(t('hiveId'))}</th><th>${esc(t('purpose'))}</th><th>${esc(t('frames'))}</th><th>${esc(t('queen'))}</th><th>${esc(t('varroa'))}</th><th>${esc(t('healthWord'))}</th><th>${esc(t('actionTaken'))}</th><th></th></tr>
    ${[...db.inspections].sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<tr><td>${esc(x.date)}</td><td><b>${esc(x.hiveCode)}</b></td><td>${esc(lbl(x.purpose))}</td><td>${esc(x.frames)} (${esc(x.brood)} ${esc(t('broodShort'))})</td><td>${x.queenSeen?'<span class="badge b-green">'+esc(t('seen'))+'</span>':'<span class="badge b-grey">'+esc(t('notSeen'))+'</span>'}</td><td>${esc(x.varroaCount)} <span class="hint">/100</span></td><td><b>${esc(x.healthScore)}/10</b><br><span class="hint">${esc(x.diseaseSigns)}</span></td><td>${esc(x.actionTaken)}<br><span class="hint">${esc(x.notes)}</span></td>
    <td style="white-space:nowrap">${canEditFarm()?`<button class="btn sm ghost" onclick="window.__editInsp('${x.id}')">✏️</button> <button class="btn danger" onclick="window.__delInsp('${x.id}')">🗑</button>`:''}</td></tr>`).join('')}</table></div>`:emptyState()}
    <div class="card" style="margin-top:14px"><h3>🗓️ ${esc(t('upcoming'))} ${esc(t('inspections'))}</h3><table><tr><th>${esc(t('hiveId'))}</th><th>${esc(t('date'))}</th><th>${esc(t('status'))}</th></tr>${db.hives.filter(h=>h.nextInspection).sort((a,b)=>a.nextInspection.localeCompare(b.nextInspection)).slice(0,10).map(h=>`<tr><td><b>${esc(h.code)}</b></td><td>${esc(h.nextInspection)}</td><td>${h.nextInspection<=DB.today()?'<span class="badge b-red">'+esc(t('dueNow'))+'</span>':'<span class="badge b-amber">'+esc(t('scheduled'))+'</span>'}</td></tr>`).join('')}</table></div>`;
    window.__editInsp=id=>openInsp(db.inspections.find(x=>x.id===id));
    window.__delInsp=id=>confirmDel(()=>DB.remove('inspections',id));
    const b=$('#addInsp'); if(b) b.onclick=()=>openInsp({});
    function openInsp(x){ const hiveOpts=db.hives.map(h=>({v:h.id,l:h.code})); openModal((x.id?'✏️ ':'➕ ')+t('inspections'),[
      {name:'hiveId',label:t('hiveId'),type:'select',options:hiveOpts,req:1},{name:'date',label:t('date'),input:'date',req:1},
      {name:'purpose',label:t('purpose'),type:'select',options:['Routine','Varroa check','Queen check','Pre-harvest','Feeding','Swarm check','Post-treatment'].map(v=>({v,l:lbl(v)}))},
      {name:'healthScore',label:t('healthScore'),num:1,input:'number',min:0},{name:'frames',label:t('frames'),num:1,input:'number',min:0},{name:'brood',label:t('broodFrames'),num:1,input:'number',min:0},
      {name:'queenSeen',label:t('queenSeen'),type:'select',options:[{v:'true',l:t('yes')},{v:'false',l:t('no')}]},
      {name:'varroaCount',label:t('varroa'),num:1,input:'number',min:0},{name:'diseaseSigns',label:t('diseaseSigns'),ph:'None / Chalkbrood…'},
      {name:'actionTaken',label:t('actionTaken')},{name:'notes',label:t('notes'),type:'textarea',full:1}],x.id?{...x,queenSeen:String(x.queenSeen)}:{date:DB.today(),purpose:'Routine',healthScore:8,frames:8,brood:5,queenSeen:'true',varroaCount:1},o=>{
        const hv=db.hives.find(h=>h.id===o.hiveId); if(!hv) return t('selectHive');
        o.hiveCode=hv.code; o.queenSeen=o.queenSeen==='true';
        if(x.id) DB.update('inspections',x.id,o); else DB.add('inspections',o);
        // auto-update hive next inspection + strength hint
        DB.update('hives',hv.id,{nextInspection:addDays(o.date,14), lastInspection:o.date>((hv.lastInspection)||'')?o.date:hv.lastInspection, frames:o.frames, broodFrames:o.brood}); }); }
  }

  function vProduction(){
    const db=DB.db;
    const perHive={}; db.harvests.forEach(h=>perHive[h.hiveCode]=(perHive[h.hiveCode]||0)+(+h.kg||0));
    const seasons={}; db.harvests.forEach(h=>seasons[h.season||h.date.slice(0,4)]=(seasons[h.season||h.date.slice(0,4)]||0)+(+h.kg||0));
    $('#view').innerHTML=`<div class="pagehead"><div><h2>🍯 ${esc(t('production'))}</h2><p>${db.harvests.length} ${esc(t('harvestsWord'))} • ${db.harvests.reduce((s,x)=>s+(+x.kg||0),0).toFixed(1)} kg ${esc(t('kgTotal'))}</p></div><div style="flex:1"></div>${canEditFarm()?`<button class="btn" id="addHv">➕ ${esc(t('add'))}</button>`:lockNote()}</div>
    <div class="grid g2"><div class="card"><h3>🏆 ${esc(t('productionPerHive'))} (kg)</h3><canvas id="chProd" style="width:100%"></canvas></div>
    <div class="card"><h3>🗓️ ${esc(t('season'))} ${esc(t('comparisonKg'))}</h3><canvas id="chSeason" style="width:100%"></canvas><div class="hint">${esc(t('prodHint'))}</div></div></div>
    <div class="card" style="margin-top:14px;overflow-x:auto"><table><tr><th>${esc(t('date'))}</th><th>${esc(t('hiveId'))}</th><th>${esc(t('product'))}</th><th>${esc(t('honeyKg'))}</th><th>${esc(t('quality'))}</th><th>${esc(t('moisturePct'))}</th><th>${esc(t('storage'))}</th><th>${esc(t('season'))}</th><th></th></tr>
    ${[...db.harvests].sort((a,b)=>b.date.localeCompare(a.date)).map(h=>`<tr><td>${esc(h.date)}${h.withdrawalWarning?`<br><span class="badge b-red">⚠ ${esc(t('inWithdrawal'))}</span>`:''}</td><td><b>${esc(h.hiveCode)}</b></td><td>${esc(h.product)}</td><td><b>${esc(h.kg)} kg</b></td><td><span class="badge ${h.quality==='Premium'?'b-honey':'b-grey'}">${esc(lbl(h.quality))}</span></td><td>${esc(h.moisture||'')} %</td><td>${esc(h.storage)}</td><td>${esc(h.season)}</td>
    <td style="white-space:nowrap">${canEditFarm()?`<button class="btn sm ghost" onclick="window.__editHv('${h.id}')">✏️</button> <button class="btn danger" onclick="window.__delHv('${h.id}')">🗑</button>`:''}</td></tr>`).join('')||`<tr><td colspan="9" class="sub">${esc(t('noData'))}</td></tr>`}</table></div>`;
    barChart('chProd',Object.entries(perHive).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>({label:k,value:v})));
    barChart('chSeason',Object.entries(seasons).sort().map(([k,v])=>({label:k,value:v})),'#3a9e6b');
    window.__editHv=id=>openHv(db.harvests.find(x=>x.id===id));
    window.__delHv=id=>confirmDel(()=>DB.remove('harvests',id));
    const b=$('#addHv'); if(b) b.onclick=()=>openHv({});
    function openHv(h){ openModal((h.id?'✏️ ':'➕ ')+t('production'),[
      {name:'hiveId',label:t('hiveId'),type:'select',options:db.hives.map(x=>({v:x.id,l:x.code}))},
      {name:'date',label:t('date'),input:'date',req:1},{name:'product',label:t('product'),type:'select',options:KB.honeyVarieties.map(v=>({v:v.name,l:v.name+' — '+v.region}))},
      {name:'kg',label:t('honeyKg'),num:1,input:'number',min:0,req:1},{name:'quality',label:t('quality'),type:'select',options:['Premium','Standard','Dark / Sidr'].map(v=>({v,l:lbl(v)}))},
      {name:'moisture',label:t('moistureTarget'),num:1,input:'number'},{name:'storage',label:t('storage')},
      {name:'season',label:t('season'),ph:'Spring 2026'}],h.id?h:{date:DB.today(),product:'Citrus honey',quality:'Premium',moisture:17.5,season:'Spring 2026'},o=>{
        const hv=db.hives.find(x=>x.id===o.hiveId); if(!hv) return L3('Select hive','Choisissez une ruche','اختر خلية'); o.hiveCode=hv.code;
        const w=withdrawalOn(hv.id,o.date);
        if(w){
          const end=wEnd(w), left=daysBetween(o.date,end);
          const ok=confirm(L3(`⚠ Withdrawal period: hive ${hv.code} was treated with ${w.product} on ${w.date}. Do not harvest honey before ${end}.\nHarvest date ${o.date} is ${left} day(s) inside this period.\nRecord this harvest anyway?`,
            `⚠ Délai d'attente : la ruche ${hv.code} a été traitée avec ${w.product} le ${w.date}. Ne récoltez pas de miel avant le ${end}.\nLa date de récolte ${o.date} est ${left} jour(s) avant la fin du délai.\nEnregistrer quand même cette récolte ?`,
            `⚠ فترة الانتظار: الخلية ${hv.code} عولجت بـ ${w.product} بتاريخ ${w.date}. لا تجمع العسل قبل ${end}.\nتاريخ الجمع ${o.date} يقع ضمن فترة الانتظار (${left} يوم متبقٍ).\nهل تريد تسجيل هذا الجمع رغم ذلك؟`));
          if(!ok) return L3(`⛔ Harvest not saved: withdrawal period ends ${end}.`,'⛔ Récolte non enregistrée : le délai d\'attente finit le '+end+'.',`⛔ لم يُحفظ الجمع: فترة الانتظار تنتهي في ${end}.`);
          o.withdrawalWarning=true;
        } else { o.withdrawalWarning=false; }
        if(h.id) DB.update('harvests',h.id,o); else DB.add('harvests',o); }); }
  }

  function vHealth(){
    const db=DB.db;
    const high=db.health.filter(h=>h.severity==='high');
    const trs=[...(db.treatments||[])].sort((a,b)=>b.date.localeCompare(a.date));
    const aw=activeWithdrawals(), td=DB.today();
    $('#view').innerHTML=`<div class="pagehead"><div><h2>🏥 ${esc(t('health'))}</h2><p>${db.health.length} ${esc(t('recordsWord'))} • ${high.length} ${esc(t('highSeverity'))} • 💊 ${trs.length} ${esc(t('treatment').toLowerCase())}(s)</p></div><div style="flex:1"></div>${canEditFarm()?`<button class="btn ghost" id="addTr">💊 ${esc(t('add'))} ${esc(t('treatment'))}</button> <button class="btn" id="addHe">➕ ${esc(t('add'))}</button>`:lockNote()}</div>
    ${high.length?`<div class="warnbox" style="margin-bottom:14px">⚠ <b>${esc(t('attentionHigh'))}</b> — ${high.map(h=>esc(h.hiveCode)+' ('+esc(lbl(h.type))+')').join(', ')}. ${esc(t('vetDiagNote'))} <a href="#/ai">🤖 ${esc(t('assistant'))}</a></div>`:''}
    ${aw.length?`<div class="warnbox" style="margin-bottom:14px">💊 <b>${esc(t('inWithdrawal'))}</b> — ${aw.map(x=>`<b>${esc(x.hiveCode)}</b> (${esc(x.product)}, ${esc(x.withdrawalDays)} ${L3('days','jours','يوم')}, ${L3('until','jusqu\'au','حتى')} <b>${esc(wEnd(x))}</b>)`).join(' • ')}. ${L3('Do not harvest honey from these hives before the end date.','Ne récoltez pas de miel de ces ruches avant la date de fin.','لا تجمع العسل من هذه الخلايا قبل تاريخ الانتهاء.')}</div>`:''}
    <div class="grid g2">
      <div class="card"><h3>🦠 ${esc(t('varroaMonitoring'))}</h3><canvas id="chVar" style="width:100%"></canvas><div class="hint">${esc(t('varroaHint'))}</div></div>
      <div class="card"><h3>📚 ${esc(t('diseasesRef'))}</h3><div style="max-height:300px;overflow:auto">${KB.diseases.map(d=>`<div style="border-bottom:1px solid var(--line);padding:9px 2px"><b>${esc(d.name)}</b> <span class="badge ${d.sev.includes('vet')||d.sev.includes('Notifiable')||d.sev.includes('Critical')?'b-red':d.sev.includes('Moderate')?'b-amber':'b-green'}">${esc(d.sev)}</span><br><span class="hint">${esc(d.signs)}</span><br><span style="font-size:13px">${esc(d.action)}</span></div>`).join('')}</div></div>
    </div>
    <div class="card" style="margin-top:14px;overflow-x:auto"><h3>📋 ${esc(t('observationsLog'))}</h3>
    <table><tr><th>${esc(t('date'))}</th><th>${esc(t('hiveId'))}</th><th>${esc(t('type'))}</th><th>${esc(t('varroa'))}</th><th>${esc(t('symptoms'))}</th><th>${esc(t('treatmentIntervention'))}</th><th>${esc(t('status'))}</th><th></th></tr>
    ${[...db.health].sort((a,b)=>b.date.localeCompare(a.date)).map(h=>`<tr><td>${esc(h.date)}</td><td><b>${esc(h.hiveCode)}</b></td><td>${esc(lbl(h.type))}<br><span class="badge ${h.severity==='high'?'b-red':h.severity==='moderate'?'b-amber':'b-green'}">${esc(lbl(h.severity))}</span></td><td><b>${esc(h.varroaPer100)}</b></td><td>${esc(h.symptoms)}</td><td>${esc(h.treatment)}${h.vet?'<br><span class="badge b-blue">🩺 '+esc(t('vetInvolved'))+'</span>':''}</td><td>${lvlBadge(h.diagnosisStatus||'recommendation')}</td>
    <td style="white-space:nowrap">${canEditFarm()?`<button class="btn sm ghost" onclick="window.__editHe('${h.id}')">✏️</button> <button class="btn danger" onclick="window.__delHe('${h.id}')">🗑</button>`:''}</td></tr>`).join('')||`<tr><td colspan="8" class="sub">${esc(t('noData'))}</td></tr>`}</table></div>
    <div class="card" style="margin-top:14px;overflow-x:auto"><h3>💊 ${esc(t('treatments'))}</h3>
    <table><tr><th>${esc(t('date'))}</th><th>${esc(t('hiveId'))}</th><th>${esc(t('product'))}</th><th>${esc(t('type'))}</th><th>${esc(t('dose'))}</th><th>${esc(t('withdrawalDays'))}</th><th>${esc(t('ends'))}</th><th>${esc(t('status'))}</th><th></th></tr>
    ${trs.map(x=>{ const e=wEnd(x), active=wActive(x,td), left=daysBetween(td,e);
      return `<tr><td>${esc(x.date)}</td><td><b>${esc(x.hiveCode)}</b></td><td>${esc(x.product)}${x.vet?' <span class="badge b-blue">🩺</span>':''}</td><td>${esc(lbl(x.type||''))}</td><td>${esc(x.dose||'—')}</td><td>${esc(x.withdrawalDays)}</td><td><b>${esc(e)}</b></td>
      <td>${active?`<span class="badge b-red">⛔ ${esc(t('inWithdrawal'))} — ${left} ${L3('day(s) left','jour(s) restant(s)','يوم متبقٍ')}</span>`:`<span class="badge b-green">✓ ${esc(t('clear'))}</span>`}${x.notes?'<br><span class="hint">'+esc(x.notes)+'</span>':''}</td>
      <td style="white-space:nowrap">${canEditFarm()?`<button class="btn sm ghost" onclick="window.__editTr('${x.id}')">✏️</button> <button class="btn danger" onclick="window.__delTr('${x.id}')">🗑</button>`:''}</td></tr>`; }).join('')||`<tr><td colspan="9" class="sub">${esc(t('noData'))}</td></tr>`}</table>
    <p class="hint" style="margin-top:8px">${L3('Withdrawal end date = treatment date + withdrawal days. Honey harvest is blocked with a warning while a hive is inside this period. Follow the product label or your vet.','Date de fin = date du traitement + délai d\'attente. La récolte de miel est bloquée par un avertissement pendant cette période. Suivez l\'étiquette du produit ou votre vétérinaire.','تاريخ الانتهاء = تاريخ العلاج + أيام الانتظار. يُنبَّه عند جمع العسل خلال هذه الفترة. اتبع ملصق المنتج أو الطبيب البيطري.')}</p></div>`;
    window.__editTr=id=>openTr(trs.find(x=>x.id===id));
    window.__delTr=id=>confirmDel(()=>DB.remove('treatments',id));
    const btr=$('#addTr'); if(btr) btr.onclick=()=>openTr({});
    function openTr(tr){ openModal((tr.id?'✏️ ':'➕ ')+t('treatment'),[
      {name:'hiveId',label:t('hiveId'),type:'select',options:db.hives.map(x=>({v:x.id,l:x.code})),req:1},
      {name:'date',label:t('date'),input:'date',req:1},
      {name:'product',label:t('product'),req:1,ph:'Apiguard / Oxalic acid…'},
      {name:'type',label:t('type'),type:'select',options:['Varroa treatment','Antibiotic','Other'].map(v=>({v,l:lbl(v)}))},
      {name:'dose',label:t('dose')},
      {name:'withdrawalDays',label:t('withdrawalDays'),num:1,input:'number',min:0,req:1},
      {name:'vet',label:t('vetInvolvedQ'),type:'select',options:[{v:'false',l:t('no')},{v:'true',l:t('yes')}]},
      {name:'notes',label:t('notes'),type:'textarea',full:1}],tr.id?{...tr,vet:String(!!tr.vet)}:{date:DB.today(),type:'Varroa treatment',withdrawalDays:0,vet:'false'},o=>{
        const hv=db.hives.find(x=>x.id===o.hiveId); if(!hv) return t('selectHive');
        if(!String(o.product||'').trim()) return L3('Product required','Produit requis','المنتج مطلوب');
        o.hiveCode=hv.code; o.vet=o.vet==='true';
        if(tr.id) DB.update('treatments',tr.id,o); else DB.add('treatments',o); }); }
    const vd=db.health.filter(h=>h.varroaPer100!=null).slice(-12);
    if(vd.length) lineChart('chVar',vd.map(h=>({l:h.hiveCode,v:+h.varroaPer100})),'#d9534f');
    window.__editHe=id=>openHe(db.health.find(x=>x.id===id));
    window.__delHe=id=>confirmDel(()=>DB.remove('health',id));
    const b=$('#addHe'); if(b) b.onclick=()=>openHe({});
    function openHe(h){ openModal((h.id?'✏️ ':'➕ ')+t('health'),[
      {name:'hiveId',label:t('hiveId'),type:'select',options:db.hives.map(x=>({v:x.id,l:x.code}))},
      {name:'date',label:t('date'),input:'date',req:1},
      {name:'type',label:t('type'),type:'select',options:['Varroa monitoring','Brood disease — suspected','Nosema suspected','Queen problem','Wax moth','Pollen/Feed issue','Other'].map(v=>({v,l:lbl(v)}))},
      {name:'severity',label:L3('Severity','Gravité','الخطورة'),type:'select',options:['low','moderate','high'].map(v=>({v,l:lbl(v)}))},
      {name:'varroaPer100',label:t('varroa'),num:1,input:'number'},
      {name:'diagnosisStatus',label:t('diagConfidence'),type:'select',options:[{v:'established',l:t('establishedOpt')},{v:'recommendation',l:t('recommendationOpt')},{v:'uncertain',l:t('uncertainOpt')}]},
      {name:'symptoms',label:t('symptoms'),type:'textarea',full:1},{name:'treatment',label:t('intervention'),type:'textarea',full:1},
      {name:'vet',label:t('vetInvolvedQ'),type:'select',options:[{v:'false',l:t('no')},{v:'true',l:t('yes')}]},
      {name:'notes',label:t('notes'),type:'textarea',full:1}],h.id?{...h,vet:String(!!h.vet)}:{date:DB.today(),type:'Varroa monitoring',severity:'low',varroaPer100:1,vet:'false',diagnosisStatus:'established'},o=>{
        const hv=db.hives.find(x=>x.id===o.hiveId); if(!hv) return t('selectHive'); o.hiveCode=hv.code; o.vet=o.vet==='true';
        if(h.id) DB.update('health',h.id,o); else DB.add('health',o); }); }
  }

  function txTable(list){ return `<table><tr><th>${esc(t('date'))}</th><th>${esc(t('category'))}</th><th>${esc(t('descriptionCol'))}</th><th>${esc(t('methodCol'))}</th><th>${esc(t('amount'))}</th><th></th></tr>
    ${list.map(x=>`<tr><td>${esc(x.date)}</td><td><span class="badge ${x.kind==='income'?'b-green':'b-red'}">${esc(x.category)}</span></td><td>${esc(x.description)}${x.ref?'<br><span class="hint mono">'+esc(x.ref)+'</span>':''}</td><td>${esc(lbl(x.method||''))}</td><td style="font-weight:700;color:${x.kind==='income'?'var(--green)':'var(--red)'}">${x.kind==='income'?'+':'−'} ${Number(x.amount).toLocaleString()}</td>
    <td style="white-space:nowrap">${canEditFarm()?`<button class="btn sm ghost" onclick="window.__editTx('${x.id}')">✏️</button> <button class="btn danger" onclick="window.__delTx('${x.id}')">🗑</button>`:''}</td></tr>`).join('')||`<tr><td colspan="6" class="sub">${esc(t('noData'))}</td></tr>`}</table>`; }
  function vFinance(){
    const db=DB.db, s=stats();
    const expCats=['Feed','Equipment','Veterinary / Treatment','Transport','Labour','Jars & Packaging','Land / Apiary rent','Other'];
    const incCats=['Honey sale','Wax sale','Pollen & propolis','Queen sales / nucs','Pollination service','Other income'];
    $('#view').innerHTML=`<div class="pagehead"><div><h2>💰 ${esc(t('finance'))}</h2><p>${esc(t('netProfit'))}: <b style="color:${s.net>=0?'var(--green)':'var(--red)'}">${fmtDZD(s.net)}</b> • ${s.kg?('Cost/kg ≈ '+Math.round(s.exp/s.kg).toLocaleString()+' DZD/kg'):''}</p></div><div style="flex:1"></div>${canEditFarm()?`<button class="btn" id="addTx">➕ ${esc(t('add'))}</button>`:lockNote()}</div>
    <div class="grid g4">
      <div class="card stat"><div class="lbl">💚 ${esc(t('income'))}</div><div class="num" style="color:var(--green)">${s.inc.toLocaleString()}</div><div class="sub">DZD</div></div>
      <div class="card stat"><div class="lbl">🔴 ${esc(t('expenses'))}</div><div class="num" style="color:var(--red)">${s.exp.toLocaleString()}</div><div class="sub">DZD</div></div>
      <div class="card stat"><div class="lbl">🍯 ${esc(t('honeyTotal'))}</div><div class="num">${s.kg.toFixed(1)} kg</div><div class="sub">${s.kg?Math.round(s.inc/Math.max(s.kg,1)).toLocaleString()+' '+esc(t('avgRevenue')):''}</div></div>
      <div class="card stat"><div class="lbl">🧾 ${esc(t('receivables'))}</div><div class="num">${db.sales.filter(x=>x.paymentStatus!=='paid').reduce((a,x)=>a+((x.amount||0)-(x.paidAmount||0)),0).toLocaleString()}</div><div class="sub">${esc(t('outstanding'))}</div></div>
    </div>
    <div class="card" style="margin-top:14px;overflow-x:auto"><h3>📒 ${esc(t('ledger'))}</h3>${txTable([...db.transactions].sort((a,b)=>b.date.localeCompare(a.date)))}</div>
    <p class="hint" style="margin-top:10px">💡 ${esc(t('financeHint'))} <a href="#/reports">📊 ${esc(t('reports'))} →</a></p>`;
    window.__editTx=id=>openTx(db.transactions.find(x=>x.id===id));
    window.__delTx=id=>confirmDel(()=>DB.remove('transactions',id));
    const b=$('#addTx'); if(b) b.onclick=()=>openTx({});
    function openTx(x){ openModal((x.id?'✏️ ':'➕ ')+t('finance'),[
      {name:'kind',label:LANG()==='ar'?'النوع':'Type',type:'select',options:[{v:'income',l:'💚 Income / Recette — مدخل'},{v:'expense',l:'🔴 Expense / Dépense — مخرج'}]},
      {name:'date',label:t('date'),input:'date',req:1},
      {name:'category',label:t('category'),ph:'Honey sale / Feed…'},
      {name:'description',label:t('descriptionCol'),full:1},
      {name:'amount',label:t('amount'),num:1,input:'number',min:0,req:1},
      {name:'method',label:t('payMethod'),type:'select',options:['Cash','Bank transfer','Cheque','CIB / Edahabia'].map(v=>({v,l:lbl(v)}))},
      {name:'ref',label:t('reference')}],x.id?x:{date:DB.today(),kind:'expense',category:'Feed',method:'Cash'},o=>{
        if(!o.category.trim()) return t('categoryRequired');
        o.amount=+o.amount;
        if(x.id) DB.update('transactions',x.id,o); else DB.add('transactions',o); }); }
  }

  function vCustomers(){
    const db=DB.db;
    $('#view').innerHTML=`<div class="pagehead"><div><h2>🧾 ${esc(t('customers'))} & ${esc(t('salesWord'))}</h2><p>${db.customers.length} ${esc(t('customersWord'))} • ${db.sales.length} ${esc(t('salesWord'))}</p></div><div style="flex:1"></div>
    ${canEditFarm()?`<button class="btn ghost" id="addCust">➕ ${esc(t('customer'))}</button> <button class="btn" id="addSale">➕ ${esc(t('sale'))}</button>`:lockNote()}</div>
    <div class="grid g3">${db.customers.map(c=>{const sold=db.sales.filter(s=>s.customerId===c.id);const bal=sold.reduce((a,x)=>a+((x.amount||0)-(x.paidAmount||0)),0);
      return `<div class="card"><h3>${esc(c.name)}</h3><div class="sub">${esc(lbl(c.type))} • ${esc(c.city||'')}</div>
      <p style="font-size:13px">📞 ${esc(c.phone||'—')}<br>✉️ ${esc(c.email||'—')}<br>${esc(c.notes||'')}</p>
      <span class="badge ${bal>0?'b-amber':'b-green'}">${bal>0? esc(t('owes'))+' '+bal.toLocaleString()+' DZD':'✓ '+esc(t('settled'))}</span>
      ${canEditFarm()?`<div style="margin-top:8px"><button class="btn sm ghost" onclick="window.__editCust('${c.id}')">✏️</button> <button class="btn danger" onclick="window.__delCust('${c.id}')">🗑</button></div>`:''}</div>`}).join('')||emptyState()}</div>
    <div class="card" style="margin-top:14px;overflow-x:auto"><h3>🛒 ${esc(t('salesPayments'))} <span class="hint">(total ${fmtDZD(db.sales.reduce((a,x)=>a+(x.amount||0),0))})</span></h3>
    <table><tr><th>${esc(t('date'))}</th><th>${esc(t('customer'))}</th><th>${esc(t('product'))}</th><th>kg</th><th>${esc(t('amount'))}</th><th>${esc(t('status'))}</th><th></th></tr>
    ${[...db.sales].sort((a,b)=>b.date.localeCompare(a.date)).map(s=>`<tr><td>${esc(s.date)}</td><td>${esc(s.customer)}</td><td>${esc(s.product)}</td><td>${esc(s.qtyKg)}</td><td><b>${Number(s.amount).toLocaleString()}</b><br><span class="hint">${esc(t('paid'))} ${Number(s.paidAmount||0).toLocaleString()}</span></td><td>${badgePay(s.paymentStatus)}</td>
    <td style="white-space:nowrap">${canEditFarm()?`<button class="btn sm ghost" onclick="window.__editSale('${s.id}')">✏️</button> <button class="btn danger" onclick="window.__delSale('${s.id}')">🗑</button>`:''}</td></tr>`).join('')||`<tr><td colspan="7" class="sub">${esc(t('noData'))}</td></tr>`}</table></div>`;
    window.__editCust=id=>openCust(db.customers.find(c=>c.id===id));
    window.__delCust=id=>confirmDel(()=>DB.remove('customers',id));
    window.__editSale=id=>openSale(db.sales.find(s=>s.id===id));
    window.__delSale=id=>confirmDel(()=>DB.remove('sales',id));
    const bc=$('#addCust'); if(bc) bc.onclick=()=>openCust({});
    const bs=$('#addSale'); if(bs) bs.onclick=()=>openSale({});
    function openCust(c){ openModal((c.id?'✏️ ':'➕ ')+t('customer'),[
      {name:'name',label:t('nameWord'),req:1},{name:'type',label:t('type'),type:'select',options:['Retail shop','Wholesaler','HoReCa','Direct consumer','Exporter'].map(v=>({v,l:lbl(v)}))},
      {name:'phone',label:t('phone')},{name:'email',label:t('email')},{name:'city',label:t('city')},{name:'notes',label:t('notes'),type:'textarea',full:1}],c.id?c:{type:'Retail shop'},o=>{ if(c.id) DB.update('customers',c.id,o); else DB.add('customers',o); }); }
    function openSale(s){ openModal((s.id?'✏️ ':'➕ ')+t('sale'),[
      {name:'customerId',label:t('customer'),type:'select',options:db.customers.map(c=>({v:c.id,l:c.name}))},
      {name:'date',label:t('date'),input:'date',req:1},{name:'product',label:t('product'),ph:'Citrus honey'},
      {name:'qtyKg',label:t('quantityKg'),num:1,input:'number'},{name:'unitPrice',label:t('unitPrice'),num:1,input:'number'},
      {name:'amount',label:t('amount'),num:1,input:'number',req:1,ph:L3('auto if 0','auto si 0','تلقائي إذا 0')},
      {name:'paymentStatus',label:t('status'),type:'select',options:[{v:'paid',l:t('paid')},{v:'partial',l:t('partial')},{v:'unpaid',l:t('unpaid')}]},
      {name:'paidAmount',label:t('paidDzd'),num:1,input:'number'},
      {name:'notes',label:t('notes'),type:'textarea',full:1}],s.id?s:{date:DB.today(),paymentStatus:'unpaid',paidAmount:0},o=>{
        const cu=db.customers.find(c=>c.id===o.customerId); if(cu) o.customer=cu.name;
        if(!(+o.amount) && o.qtyKg && o.unitPrice) o.amount=+o.qtyKg*+o.unitPrice;
        if(s.id) DB.update('sales',s.id,o); else DB.add('sales',o); }); }
  }

  function vCalendar(){
    const db=DB.db, cur=new Date().getMonth()+1;
    const sel=sessionStorage.getItem('sbf_cal')||String(cur);
    const due=db.hives.filter(h=>h.nextInspection&&h.nextInspection<=DB.daysFromNow(14)).sort((a,b)=>a.nextInspection.localeCompare(b.nextInspection));
    $('#view').innerHTML=`<div class="pagehead"><div><h2>🗓️ ${esc(t('calendar'))}</h2><p>${esc(t('harvestCalendar'))} • ${L3('Adapted to Algerian conditions','Adapté aux conditions algériennes','مكيّف لظروف الجزائر')}</p></div><div style="flex:1"></div>
    <select id="calMonth" style="max-width:200px">${t('monthNames').map((m,i)=>`<option value="${i+1}" ${String(i+1)===sel?'selected':''}>${esc(m)}${i+1===cur?' ★':''}</option>`).join('')}</select></div>
    <div id="calBody"></div>
    <div class="card" style="margin-top:14px"><h3>⏰ ${esc(t('upcoming'))} ${esc(t('next14'))}</h3>${due.length?`<table><tr><th>${esc(t('hiveId'))}</th><th>${esc(t('date'))}</th><th>${esc(t('status'))}</th></tr>${due.map(h=>`<tr><td><b>${esc(h.code)}</b></td><td>${esc(h.nextInspection)}</td><td>${h.nextInspection<=DB.today()?'<span class="badge b-red">'+esc(t('dueNow'))+'</span>':'<span class="badge b-amber">'+esc(t('within14'))+'</span>'}</td></tr>`).join('')}</table>`:'<p class="sub">'+esc(t('noDue14'))+'</p>'}</div>`;
    function show(m){
      const c=KB.calendar.find(x=>x.m===+m), mn=t('monthNames')[+m-1];
      $('#calBody').innerHTML=`<div class="grid g3">
        <div class="card" style="border-top:5px solid var(--honey)"><h3>🌸 ${esc(t('floweringFlow'))}</h3><p style="line-height:1.6">${esc(c.flower)}</p><h3 style="margin-top:12px">🍯 ${esc(t('harvestWord'))}</h3><p>${esc(c.harvest)}</p></div>
        <div class="card" style="border-top:5px solid var(--green)"><h3>🔍 ${esc(t('inspections'))}</h3><p style="line-height:1.6">${esc(c.inspection)}</p><h3 style="margin-top:12px">🍼 ${esc(t('feedingWord'))}</h3><p>${esc(c.feeding)}</p></div>
        <div class="card" style="border-top:5px solid var(--blue)"><h3>🐝 ${esc(t('activityWord'))} — ${esc(mn)} ${+m===cur?'<span class="badge b-honey">★ '+t('thisMonth')+'</span>':''}</h3><p style="line-height:1.6">${esc(c.activity)}</p><h3 style="margin-top:12px">🛠️ ${esc(t('preparationWord'))}</h3><p>${esc(c.prep)}</p></div>
      </div>
      <div class="card" style="margin-top:14px;overflow-x:auto"><h3>📅 ${esc(t('harvestCalendar'))} — ${esc(t('annualView'))}</h3><table><tr><th>${esc(t('monthWord'))}</th><th>${esc(t('floweringWord'))}</th><th>${esc(t('harvestWord'))}</th></tr>
      ${KB.calendar.map(x=>`<tr style="${+m===x.m?'background:#fff3d6;font-weight:700':''}"><td>${esc(t('monthNames')[x.m-1])}</td><td>${esc(x.flower)}</td><td>${esc(x.harvest)}</td></tr>`).join('')}</table>
      <p class="hint">${esc(t('calendarHint'))}</p></div>`;
    }
    show(sel);
    $('#calMonth').onchange=e=>{ sessionStorage.setItem('sbf_cal',e.target.value); show(e.target.value); };
  }

  // ---------- Bee forage map of Algeria ----------
  // Real wilaya borders (69 wilayas, WGS84) from alaeddine3006/Algeria-Cities
  // (derived from OpenStreetMap, ODbL 1.0; simplified Douglas-Peucker 0.02deg, vendored
  // locally in data/wilayas-69.geojson so the app stays offline-first).
  const MAP_BOUNDS={minLon:-8.9,maxLon:12.1,minLat:18.8,maxLat:37.25}; const MAP_SCALE=((37.25-18.8)/(12.1-(-8.9))).toFixed(3)*1; const MAP_H=(100*MAP_SCALE).toFixed(1);
  function dzXY(lat,lon){ const b=MAP_BOUNDS; return [((lon-b.minLon)/(b.maxLon-b.minLon)*100).toFixed(2), (((b.maxLat-lat)/(b.maxLat-b.minLat)*100)*MAP_SCALE).toFixed(2)]; }
  const WILAYA_ZONE={ '01':'z-steppe','02':'z-tell-center','03':'z-steppe','04':'z-constantine','05':'z-aures','06':'z-east-coast','07':'z-hodonas','08':'z-steppe','09':'z-citrus','10':'z-djurdjura','11':'z-deep-south','12':'z-constantine','13':'z-west','14':'z-tell-center','15':'z-djurdjura','16':'z-tell-center','17':'z-steppe','18':'z-east-coast','19':'z-constantine','20':'z-west','21':'z-east-coast','22':'z-west','23':'z-east-coast','24':'z-east-coast','25':'z-constantine','26':'z-tell-center','27':'z-west','28':'z-hodonas','29':'z-west','30':'z-hodonas','31':'z-west','32':'z-steppe','33':'z-deep-south','34':'z-tell-center','35':'z-tell-center','36':'z-east-coast','37':'z-steppe','38':'z-tell-center','39':'z-hodonas','40':'z-aures','41':'z-constantine','42':'z-citrus','43':'z-constantine','44':'z-tell-center','45':'z-steppe','46':'z-west','47':'z-mzab','48':'z-west','49':'z-steppe','50':'z-mzab','51':'z-hodonas','52':'z-steppe','53':'z-mzab','54':'z-deep-south','55':'z-hodonas','56':'z-deep-south','57':'z-hodonas','58':'z-mzab','59':'z-steppe','60':'z-aures','61':'z-hodonas','62':'z-constantine','63':'z-west','64':'z-tell-center','65':'z-tell-center','66':'z-steppe','67':'z-tell-center','68':'z-hodonas','69':'z-steppe' };
  let __wilGeo=null, __wilPromise=null;
  function loadWilayas(){ if(__wilPromise) return __wilPromise; __wilPromise=fetch('data/wilayas-69.geojson').then(r=>{ if(!r.ok) throw new Error('geo http '+r.status); return r.json(); }).then(j=>{ __wilGeo=j; return j; }).catch(e=>{ console.warn('Wilaya geo load failed, falling back to zone markers',e); __wilGeo=null; return null; }); return __wilPromise; }
  function ringToPath(ring){ if(!ring||ring.length<3) return ''; let d=''; for(let i=0;i<ring.length;i++){ const [x,y]=dzXY(ring[i][1],ring[i][0]); d+=(i===0?'M':'L')+x+','+y; } return d+'Z'; }
  function geomToPath(g){ if(!g) return ''; if(g.type==='Polygon') return (g.coordinates||[]).map(ringToPath).join(''); if(g.type==='MultiPolygon') return (g.coordinates||[]).map(p=>(p||[]).map(ringToPath).join('')).join(''); return ''; }
  function pointInRing(lat,lon,ring){ let inside=false; for(let i=0,j=ring.length-1;i<ring.length;j=i++){ const xi=ring[i][0],yi=ring[i][1],xj=ring[j][0],yj=ring[j][1]; const hit=((yi>lat)!==(yj>lat))&&(lon<(xj-xi)*(lat-yi)/(yj-yi)+xi); if(hit) inside=!inside; } return inside; }
  function pointInGeom(lat,lon,g){ if(!g) return false; const polys=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[]; for(const poly of polys){ if(!poly||!poly.length) continue; if(pointInRing(lat,lon,poly[0])){ let hole=false; for(let k=1;k<poly.length;k++){ if(pointInRing(lat,lon,poly[k])){ hole=true; break; } } if(!hole) return true; } } return false; }
  function wilayaAt(lat,lon){ if(!__wilGeo) return null; for(const f of __wilGeo.features){ if(pointInGeom(lat,lon,f.geometry)) return f; } return null; }
  function wilayaColor(f){ const code=f.properties.code_str||String(f.properties.code).padStart(2,'0'); const zid=WILAYA_ZONE[code]; const z=(KB.beeZones||[]).find(x=>x.id===zid); return z? z.color : '#d9c9a3'; }
  function wilayaZone(f){ const code=f.properties.code_str||String(f.properties.code).padStart(2,'0'); return WILAYA_ZONE[code]||''; }
  const apiaryLatLon={ 'Blida (09)':[36.47,2.83], 'Bouïra (10)':[36.35,3.90], 'Ghardaïa (47)':[32.49,3.67] };
  const WILAYA_COORDS={'Blida (09)':[36.47,2.83],'Bouïra (10)':[36.35,3.90],'Ghardaïa (47)':[32.49,3.67],'Alger (16)':[36.75,3.06],'Oran (31)':[35.70,-0.64],'Constantine (25)':[36.37,6.61],'Tlemcen (13)':[34.88,-1.31],'Biskra (07)':[34.85,5.73],'Annaba (23)':[36.88,7.77],'Tamanrasset (11)':[22.79,5.52],'Sétif (19)':[36.19,5.41],'Ouargla (30)':[31.95,5.33]};
  function wilayaCoord(w){ if(WILAYA_COORDS[w]) return WILAYA_COORDS[w]; const m=String(w||'').match(/\((\d+)\)/); const code=m?m[1]:''; const zoneByCode={'01':[27.8,-0.3],'02':[36.2,0.8],'03':[33.1,2.9],'04':[35.9,7.6],'05':[35.6,6.2],'06':[36.7,5.1],'08':[31.6,-2.2],'12':[35.4,8.1],'14':[35.7,1.5],'15':[36.7,4.2],'17':[34.7,2.7],'18':[36.8,5.7],'20':[35.3,0.3],'21':[36.9,6.9],'22':[35.2,-0.6],'24':[36.5,7.4],'26':[36.3,2.8],'27':[35.9,0.1],'28':[35.7,4.5],'29':[35.4,0.2],'32':[33.2,-0.2],'33':[26.5,9.5],'34':[36.1,4.8],'35':[36.7,3.5],'36':[36.8,8.3],'37':[30.4,-8.5],'38':[35.7,1.3],'39':[33.4,6.9],'40':[35.2,6.9],'41':[36.5,8.1],'42':[36.6,2.2],'43':[36.5,6.2],'44':[36.3,1.4],'45':[32.7,-0.3],'46':[35.1,-1.2],'48':[35.7,0.6],'49':[33.5,5.0],'50':[30.6,2.9],'51':[35.1,5.0],'52':[30.5,-2.2],'53':[27.7,1.5],'54':[21.5,4.0],'55':[33.5,6.1],'56':[25.5,9.5],'57':[31.0,6.5],'58':[29.2,-0.2]}; return zoneByCode[code]||[34.5,3.0]; }
  function vBeeMap(){
    const db=DB.db;
    const lang=LANG();
    const L=(en,fr,ar)=> lang==='ar'?ar: lang==='fr'?fr: en;
    const zones=KB.beeZones||[], plants=KB.beePlants||[];
    const selZone=sessionStorage.getItem('sbf_map_zone')||'';
    const selMonth=sessionStorage.getItem('sbf_map_month')||String(new Date().getMonth()+1);
    const showApiaries=sessionStorage.getItem('sbf_map_apiaries')!=='0';
    const ML=KB.mapLayers||{};
    const LAYER_DEFS=[
      {k:'grazing',icon:'🌿',color:'#3a9e6b',en:'Grazing / forage areas',fr:'Zones de pâturage',ar:'مناطق الرعي والمرعى'},
      {k:'water',icon:'💧',color:'#3b82c4',en:'Water points',fr:'Points d’eau',ar:'نقاط الماء'},
      {k:'pollution',icon:'🏭',color:'#8e44ad',en:'Pollution-prone areas',fr:'Zones à risque de pollution',ar:'مناطق معرضة للتلوث'},
      {k:'fire',icon:'🔥',color:'#e74c3c',en:'Fire-prone forests',fr:'Forêts exposées au feu',ar:'الغابات المعرضة للحرائق'},
      {k:'drought',icon:'🏜️',color:'#d35400',en:'Drought-prone areas',fr:'Zones exposées à la sécheresse',ar:'المناطق المعرضة للجفاف'},
      {k:'referenceApiaries',icon:'🐝',color:'#2b2118',en:'Nearby / reference apiaries',fr:'Ruchers de référence proches',ar:'مناحل مرجعية قريبة'}
    ];
    const layerState={}; LAYER_DEFS.forEach(d=>{ layerState[d.k]=sessionStorage.getItem('sbf_map_layer_'+d.k)!=='0'; });
    const showNear=sessionStorage.getItem('sbf_map_near')!=='0';
    function layerName(k){ const d=LAYER_DEFS.find(x=>x.k===k); return d? L3(d.en,d.fr,d.ar) : k; }
    function distKm(aLat,aLon,bLat,bLon){ const R=6371, dLat=(bLat-aLat)*Math.PI/180, dLon=(bLon-aLon)*Math.PI/180; const s=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(aLat*Math.PI/180)*Math.cos(bLat*Math.PI/180)*Math.sin(dLon/2)*Math.sin(dLon/2); return 2*R*Math.asin(Math.min(1,Math.sqrt(s))); }
    function apiaryCoords(ap){ return (ap.lat&&ap.lon)?[+ap.lat,+ap.lon]:wilayaCoord(ap.wilaya); }
    const monthNames=t('monthNames');
    function inSeason(p,m){ const s=String(p.season).toLowerCase(); const MN=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']; const found=[]; MN.forEach((mn,i)=>{ const pos=s.indexOf(mn); if(pos>=0) found.push({m:i+1,pos:pos}); }); found.sort((a,b)=>a.pos-b.pos); const hits=found.map(f=>f.m); if(hits.length>=2){ const a=hits[0], b=hits[1], mm=+m; return a<=b ? (mm>=a&&mm<=b) : (mm>=a||mm<=b); } if(hits.length===1) return hits[0]===+m; if(s.includes('spring')) return [3,4,5].includes(+m); if(s.includes('summer')) return [6,7,8].includes(+m); if(s.includes('autumn')||s.includes('fall')) return [9,10,11].includes(+m); if(s.includes('winter')) return [12,1,2].includes(+m); return false; }
    function plantForZone(zid){ return plants.filter(p=>String(p.zone||'').split(',').includes(zid)); }
    function zoneForPlant(p){ return zones.filter(z=>String(p.zone||'').split(',').includes(z.id)); }
    function apiaryZone(ap){ const c=(ap.lat&&ap.lon)?[+ap.lat,+ap.lon]:wilayaCoord(ap.wilaya); const wf=wilayaAt(c[0],c[1]); if(wf){ const z=zones.find(x=>x.id===wilayaZone(wf)); if(z) return z; } let best=null,bd=1e9; zones.forEach(z=>{ const d=Math.hypot(z.lat-c[0],z.lon-c[1]); if(d<bd){bd=d;best=z;} }); return best; }
    function bloomPlants(month){ return plants.filter(p=>inSeason(p,+month)); }
    // (No schematic outline: real wilaya borders load from data/wilayas-69.geojson.)
    function zoneXY(z){ return dzXY(z.lat,z.lon); }
    const SHORT={ 'z-citrus':'Citrus belt','z-east-coast':'East coast','z-constantine':'Constantine','z-west':'West Tell','z-djurdjura':'Djurdjura','z-aures':'Aurès','z-tell-center':'Central Tell','z-hodonas':'Hodna','z-steppe':'High steppe','z-mzab':"M'Zab",'z-deep-south':'Deep Sahara','z-sidrs':'Sidr pockets' };
    function markerHTML(z){
      const [x,y]=zoneXY(z); const sel=selZone===z.id;
      const label=SHORT[z.id]||z.name.split('—')[0].trim().slice(0,16);
      const lx=Math.min(88,Math.max(12,+x)), ly=+y;
      return `<g class="dz-zone ${sel?'sel':''}" data-zone="${esc(z.id)}" transform="translate(${x},${y})" style="cursor:pointer" tabindex="0" role="button" aria-label="${esc(z.name)}">
        <circle r="3.1" fill="${esc(z.color)}" stroke="#fff" stroke-width="0.7"/>
        <circle r="1.3" fill="#fff" opacity="0.9"/>
        <text y="0.9" text-anchor="middle" font-size="2.3" font-weight="800" fill="#2b2118">${zones.indexOf(z)+1}</text>
        <title>${esc(z.name)}</title>
      </g>`;
    }
    function apiaryMarkers(){
      if(!showApiaries) return '';
      return db.apiaries.map(ap=>{ const c=ap._latLon|| wilayaCoord(ap.wilaya); const [la,lo]=(ap.lat&&ap.lon)?[+ap.lat,+ap.lon]:c; const [x,y]=dzXY(la,lo);
        return `<g class="dz-apiary" data-ap="${esc(ap.id)}" transform="translate(${x},${y})" style="cursor:pointer"><title>${esc(ap.name)}</title>
          <path d="M0,-3.4 L3.2,0 L0,3.4 L-3.2,0 Z" fill="#2b2118" stroke="#fff" stroke-width="0.6"/>
          <text y="1.1" text-anchor="middle" font-size="2.4" fill="#f5a623" font-weight="800">🐝</text></g>`; }).join('');
    }
    function nearRings(){
      if(!showNear||!showApiaries) return '';
      return db.apiaries.map(ap=>{ const [la,lo]=apiaryCoords(ap); const [x,y]=dzXY(la,lo);
        const [rx,ry]=ringRadii(150,la);
        return `<ellipse class="dz-near-ring" cx="${x}" cy="${y}" rx="${Math.max(rx,2.5).toFixed(2)}" ry="${Math.max(ry,2.5).toFixed(2)}" fill="none" stroke="#2b2118" stroke-width="0.45" stroke-dasharray="1.6 1.2" opacity="0.55" pointer-events="none"><title>${esc(ap.name)} — ${L3('~150 km context ring','anneau ~150 km','نطاق ~150 كم')}</title></ellipse>`; }).join('');
    }
    // Radius in SVG units (viewBox is 100 wide for 21 degrees of longitude, so x and y have the same degrees-per-unit scale).
    function ringRadii(rKm,lat){ const u=100/((MAP_BOUNDS.maxLon-MAP_BOUNDS.minLon)*111.32); const ry=rKm*u, rx=ry/Math.max(0.35,Math.cos(lat*Math.PI/180)); return [rx,ry]; }
    function layerMarkersHTML(){
      let out='';
      LAYER_DEFS.forEach(d=>{
        if(!layerState[d.k]) return;
        const items=ML[d.k]||[];
        items.forEach(it=>{
          const [x,y]=dzXY(it.lat,it.lon);
          if(d.k==='pollution'||d.k==='fire'||d.k==='drought'||d.k==='grazing'){
            const rKm=it.rKm||25; const [rx,ry]=ringRadii(rKm,it.lat);
            out+=`<g class="dz-layer-item" data-layer="${esc(d.k)}" data-id="${esc(it.id)}" transform="translate(${x},${y})" style="cursor:pointer"><title>${esc(it.name)}</title><ellipse rx="${Math.max(rx,1.5).toFixed(2)}" ry="${Math.max(ry,1.5).toFixed(2)}" fill="${esc(d.color)}" fill-opacity="0.10" stroke="${esc(d.color)}" stroke-width="0.5" stroke-dasharray="1.2 0.9"/><circle r="1.4" fill="${esc(d.color)}" stroke="#fff" stroke-width="0.5"/><text y="0.7" text-anchor="middle" font-size="1.8" fill="#fff">${esc(d.icon)}</text></g>`;
          } else if(d.k==='water'){
            out+=`<g class="dz-layer-item" data-layer="${esc(d.k)}" data-id="${esc(it.id)}" transform="translate(${x},${y})" style="cursor:pointer"><title>${esc(it.name)}</title><circle r="2.4" fill="#3b82c4" stroke="#fff" stroke-width="0.7"/><text y="0.9" text-anchor="middle" font-size="2.1" fill="#fff">💧</text></g>`;
          } else if(d.k==='referenceApiaries'){
            out+=`<g class="dz-layer-item" data-layer="${esc(d.k)}" data-id="${esc(it.id)}" transform="translate(${x},${y})" style="cursor:pointer"><title>${esc(it.name)}</title><circle r="2.3" fill="#fff" stroke="#2b2118" stroke-width="0.7"/><text y="0.9" text-anchor="middle" font-size="2">🐝</text></g>`;
          }
        });
      });
      return out;
    }
    function nearestToMyApiaries(it){
      if(!db.apiaries.length) return null;
      let best=null,bd=1e9;
      db.apiaries.forEach(ap=>{ const [la,lo]=apiaryCoords(ap); const d=distKm(la,lo,it.lat,it.lon); if(d<bd){bd=d;best=ap;} });
      return best? {ap:best,dKm:bd} : null;
    }
    function layerItemHTML(kind,it){
      const def=LAYER_DEFS.find(d=>d.k===kind)||{};
      const z=zones.find(x=>x.id===it.zone);
      const near=nearestToMyApiaries(it);
      const wf=wilayaAt(it.lat,it.lon);
      const wname=wf? ((wf.properties.code_str||'')+' — '+(lang==='ar'?(wf.properties.name_ar||wf.properties.name_fr):(wf.properties.name_fr||wf.properties.name_ar||''))) : '';
      const sevBadge = kind==='pollution'? `<span class="badge b-red">🏭 ${L3('Pollution pressure — indicative','Pression de pollution — indicatif','ضغط تلوث — إرشادي')}</span>`
        : kind==='fire'? `<span class="badge b-red">🔥 ${L3('Fire risk — indicative','Risque d’incendie — indicatif','خطر حريق — إرشادي')}</span>`
        : kind==='drought'? `<span class="badge b-amber">🏜️ ${L3('Drought-prone — indicative','Exposé à la sécheresse — indicatif','معرض للجفاف — إرشادي')}</span>`
        : kind==='water'? `<span class="badge b-blue">💧 ${esc(it.type||'Water')}</span>`
        : kind==='grazing'? `<span class="badge b-green">🌿 ${L3('Grazing / forage area','Zone de pâturage','منطقة رعي')}</span>`
        : `<span class="badge b-honey">🐝 ${L3('Reference apiary area','Zone de ruchers de référence','منطقة مناحل مرجعية')}</span>`;
      return `<div class="card" style="border-top:6px solid ${esc(def.color||'#f5a623')}">
        <h3>${esc(def.icon||'📍')} ${esc(it.name)}</h3>
        <div class="sub">${esc(layerName(kind))}${it.rKm? ' • ~'+esc(it.rKm)+' km':''}${wname? ' • '+esc(wname):''}</div>
        <p style="margin:8px 0">${sevBadge} ${z?`<span class="badge" style="background:${esc(z.color)}33;color:#7a4d00">${esc(z.name)}</span>`:''}</p>
        <p style="font-size:13.5px;line-height:1.65">${esc(it.note||'')}</p>
        ${near?`<p style="font-size:13px"><b>📍 ${L3('Nearest of your apiaries','Votre rucher le plus proche','أقرب منحلك')}:</b> ${esc(near.ap.name)} — ${L3('about','environ','حوالي')} <b>${Math.round(near.dKm)} km</b></p>`:''}
        ${z?`<button class="btn sm ghost" onclick="window.__mapZone('${esc(z.id)}')">🗺️ ${esc(z.name)}</button>`:''}
        <button class="btn sm ghost" id="closeZone">${L3('Close','Fermer','إغلاق')}</button>
      </div>`;
    }
    function zonePlantsHTML(z){
      const ps=plantForZone(z.id);
      if(!ps.length) return `<p class="hint">${L('No key plants listed for this zone yet.','Aucune plante clé listée pour cette zone.','لا توجد نباتات رئيسية مدرجة لهذه المنطقة بعد.')}</p>`;
      return `<div class="grid g2">${ps.map(p=>`
        <div class="card" style="padding:12px">
          <h3 style="font-size:14px">${esc(p.emoji||'🌸')} ${esc(p.name)} <span class="hint">${esc(p.latin||'')}</span></h3>
          <div class="sub">${esc(lang==='ar'?(p.nameAr||p.name):lang==='fr'?(p.nameFr||p.name):p.name)} • 🗓️ ${esc(p.season)} • ${esc(p.flow)}</div>
          <p style="font-size:13px;line-height:1.6;margin:6px 0"><span class="badge b-honey">🍯 ${esc(p.honey)}</span> <span class="badge b-grey">🐝 ${esc(p.bee)}</span><br>${esc(p.note||'')}</p>
          <div class="hint">${L('Forage value','Valeur fourragère','قيمة المرعى')}: ${'★'.repeat(p.forage||3)}${'☆'.repeat(5-(p.forage||3))}</div>
        </div>`).join('')}</div>`;
    }
    function wilayaDetailHTML(f){
      const p=f.properties; const code=p.code_str||String(p.code).padStart(2,'0');
      const zid=wilayaZone(f); const z=zones.find(x=>x.id===zid);
      const myApis=db.apiaries.filter(ap=>{ const c=(ap.lat&&ap.lon)?[+ap.lat,+ap.lon]:wilayaCoord(ap.wilaya); const m=String(ap.wilaya||'').match(/\((\d+)\)/); return (m&&m[1]===code)||pointInGeom(c[0],c[1],f.geometry); });
      return `<div class="card" style="border-top:6px solid ${esc(z?z.color:'#d9c9a3')}">
        <h3>${esc(code)} — ${esc(lang==='ar'?(p.name_ar||p.name_fr):lang==='fr'?(p.name_fr||p.name_ar):(p.name_fr||p.name_ar))}</h3>
        <div class="sub">${esc(p.name_fr||'')} • ${esc(p.name_ar||'')}</div>
        ${z?`<p style="font-size:13.5px;line-height:1.7;margin:10px 0">
          🗺️ <b>${L('Forage zone','Zone fourragère','منطقة المرعى')}:</b> ${esc(z.name)}<br>
          🐝 <b>${L('Grazing bee','Abeille de pâturage','نحل المرعى')}:</b> ${esc(z.bee)} (${esc(z.beeAr)})<br>
          🍯 <b>${L('Honeys','Miels','الأعسال')}:</b> ${z.honeys.map(h=>`<span class="badge b-honey">${esc(h)}</span>`).join(' ')}<br>
          🌡️ ${esc(z.climate)}<br>${esc(z.note)}
        </p>
        <h3 style="margin-top:12px">🌸 ${L('Honeybee plants here','Plantes mellifères ici','نباتات العسل هنا')}</h3>
        ${zonePlantsHTML(z)}`:`<p class="hint" style="margin-top:10px">${L('No forage-zone assignment for this wilaya.','Aucune zone fourragère assignée à cette wilaya.','لا توجد منطقة مرعى مخصصة لهذه الولاية.')}</p>`}
        ${myApis.length?`<p style="font-size:13px;margin-top:10px"><b>📍 ${L('Your apiaries in this wilaya','Vos ruchers dans cette wilaya','مناحلك في هذه الولاية')}:</b> ${myApis.map(a=>esc(a.name)+' ('+esc(a.wilaya)+')').join(' • ')}</p>`:''}
        <p class="hint" style="margin-top:8px">${L('Borders: OpenStreetMap contributors (ODbL 1.0), via alaeddine3006/Algeria-Cities.','Frontières : contributeurs OpenStreetMap (ODbL 1.0), via alaeddine3006/Algeria-Cities.','الحدود: مساهمو OpenStreetMap (ODbL 1.0)، عبر alaeddine3006/Algeria-Cities.')}</p>
        <button class="btn sm ghost" id="closeZone">${L('Close','Fermer','إغلاق')}</button>
      </div>`;
    }
    function detailHTML(zid){
      const z=zones.find(x=>x.id===zid);
      if(!z) return `<div class="card"><h3>🗺️ ${L('Select a coloured zone on the map','Sélectionnez une zone colorée sur la carte','اختر منطقة ملونة على الخريطة')}</h3><p class="hint">${L('Coloured areas are broad forage regions. Click a marker (or a zone card below) for its grazing bees, honeys, climate and honeybee plants.','Les zones colorées sont de grandes régions fourragères. Cliquez sur un marqueur (ou une carte de zone ci-dessous) pour ses abeilles, miels, climat et plantes mellifères.','المناطق الملونة هي مناطق مراعي واسعة. انقر على علامة (أو بطاقة منطقة أدناه) لمعرفة نحلها وعسلها ومناخها ونباتات عسلها.')}</p></div>`;
      const myApis=db.apiaries.map(ap=>({...ap,_z:apiaryZone(ap)})).filter(x=>x._z&&x._z.id===z.id);
      return `<div class="card" style="border-top:6px solid ${esc(z.color)}">
        <h3>${esc(z.name)}</h3><div class="sub">${esc(z.nameFr)} • ${esc(z.nameAr)} • 📍 ${esc(z.approx)}</div>
        <p style="font-size:13.5px;line-height:1.7;margin:10px 0">
          🐝 <b>${L('Grazing bee','Abeille de pâturage','نحل المرعى')}:</b> ${esc(z.bee)} (${esc(z.beeAr)})<br>
          🍯 <b>${L('Honeys','Miels','الأعسال')}:</b> ${z.honeys.map(h=>`<span class="badge b-honey">${esc(h)}</span>`).join(' ')}<br>
          🌡️ <b>${L('Climate','Climat','المناخ')}:</b> ${esc(z.climate)}<br>
          ${esc(z.note)}
        </p>
        ${myApis.length?`<p style="font-size:13px"><b>📍 ${L('Your apiaries here','Vos ruchers ici','مناحلك هنا')}:</b> ${myApis.map(a=>esc(a.name)+' ('+esc(a.wilaya)+')').join(' • ')}</p>`:''}
        <h3 style="margin-top:14px">🌸 ${L('Honeybee plants in this zone','Plantes mellifères de cette zone','نباتات العسل في هذه المنطقة')}</h3>
        ${zonePlantsHTML(z)}
        <p class="hint" style="margin-top:8px">${lvlBadge('recommendation')} ${L('Zone boundaries & seasons are guides — altitude, exposure and year-to-year weather shift flowering by weeks. Scout locally before moving hives.','Les limites et saisons sont indicatives — altitude, exposition et météo décalent la floraison de plusieurs semaines. Vérifiez localement avant de déplacer les ruches.','حدود المناطق والمواسم إرشادية — الارتفاع والتعرض والطقس يغيران الإزهار بأسابيع. تحقق محلياً قبل نقل الخلايا.')}</p>
        <button class="btn sm ghost" id="closeZone">${L('Close','Fermer','إغلاق')}</button>
      </div>`;
    }
    const bloom=bloomPlants(selMonth);
    $('#view').innerHTML=`
      <div class="pagehead"><div><h2>🗺️ ${esc(t('beeMap'))}</h2><p>${L('Bee grazing areas (forage zones) and honeybee plants across Algeria — click a coloured area to explore.','Zones de pâturage apicole et plantes mellifères en Algérie — cliquez sur une zone colorée pour explorer.','مناطق رعي النحل ونباتات العسل في الجزائر — انقر على منطقة ملونة للاستكشاف.')}</p></div><div style="flex:1"></div><span class="badge b-amber">${lvlBadge('recommendation')}</span></div>
      <div class="tagrow">
        <label style="margin:0;align-self:center">${L('Month','Mois','الشهر')}</label>
        <select id="mapMonth" style="max-width:180px;width:auto">${monthNames.map((mn,i)=>`<option value="${i+1}" ${String(i+1)===selMonth?'selected':''}>${esc(mn)}</option>`).join('')}</select>
        <button class="chip ${showApiaries?'on':''}" id="tglApis">🐝 ${L('My apiaries','Mes ruchers','مناحلي')}</button>
        <span class="hint" style="align-self:center">${L('Real wilaya borders (69) — click a wilaya or a numbered zone.','Frontières réelles des 69 wilayas — cliquez sur une wilaya ou une zone numérotée.','حدود حقيقية للولايات (69) — انقر على ولاية أو منطقة مرقمة.')}</span>
      </div>
      <div class="tagrow" id="mapLayersRow">
        <span class="hint" style="align-self:center">${L('Layers','Calques','الطبقات')}:</span>
        ${LAYER_DEFS.map(d=>`<button class="chip ${layerState[d.k]?'on':''}" data-mlayer="${esc(d.k)}" aria-pressed="${layerState[d.k]?'true':'false'}">${d.icon} ${esc(layerName(d.k))}</button>`).join('')}
      </div>
      <div class="grid" style="grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;align-items:start" id="mapGrid">
        <div class="card" style="padding:10px">
          <svg id="dzMap" viewBox="0 0 100 86.4" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block;background:linear-gradient(180deg,#eaf4fb,#fdf8ef)">
            <g id="wilLayer"><text x="50" y="43" text-anchor="middle" font-size="3" fill="#8a7a68">${L('Loading wilaya borders…','Chargement des frontières…','جاري تحميل حدود الولايات…')}</text></g>
            <g id="riskLayer">${layerMarkersHTML()}</g>
            <g id="nearLayer">${nearRings()}</g>
            <g id="zoneMarkerLayer">${zones.map(markerHTML).join('')}</g>
            <g id="apiaryLayer">${apiaryMarkers()}</g>
          </svg>
          <div class="hint" style="margin-top:4px">🗺️ ${L('Wilaya borders © OpenStreetMap contributors (ODbL 1.0), via alaeddine3006/Algeria-Cities. Zones are guides.','Frontières des wilayas © contributeurs OpenStreetMap (ODbL 1.0), via alaeddine3006/Algeria-Cities. Les zones sont indicatives.','حدود الولايات © مساهمو OpenStreetMap (ODbL 1.0)، عبر alaeddine3006/Algeria-Cities. المناطق إرشادية.')}</div>
          <div class="legend"><span>🗺️ ${L('Wilaya (click) coloured by forage zone','Wilaya (cliquez) colorée par zone','ولاية (انقر) ملونة حسب منطقة المرعى')}</span><span>● ${L('Zone centre','Centre de zone','مركز المنطقة')}</span><span>◆ 🐝 ${L('Your apiary','Votre rucher','منحلك')}</span><span>🌸 ${L('in bloom this month','en fleurs ce mois-ci','مزهر هذا الشهر')}</span></div>
        </div>
        <div id="mapDetail">${detailHTML(selZone)}</div>
      </div>
      <div class="card" style="margin-top:16px">
        <h3>🌸 ${L('In bloom in','En fleurs en','مزهرة في')} ${esc(monthNames[+selMonth-1])} <span class="hint">(${bloom.length} ${L('plants','plantes','نباتات')})</span></h3>
        <div class="tagrow" style="margin-top:10px">${bloom.map(p=>`<button class="chip" data-plant="${esc(p.name)}" title="${esc(p.latin||'')}">${esc(p.emoji||'🌸')} ${esc(p.name)} — ${esc(p.honey)}</button>`).join('')||`<span class="hint">${L('No listed plant in flower this month (dearth period — check local flora).','Aucune plante listée en fleurs ce mois-ci (période de disette — vérifiez la flore locale).','لا نبات مدرج مزهر هذا الشهر (فترة شح — تحقق من النباتات المحلية).')}</span>`}</div>
        <div id="plantDetail"></div>
      </div>
      <div class="card" style="margin-top:16px"><h3>🗺️ ${L('All forage zones','Toutes les zones fourragères','كل مناطق المرعى')}</h3>
        <div class="grid g3">${zones.map(z=>{ const ps=plantForZone(z.id); return `<button class="card" data-zonepick="${esc(z.id)}" style="text-align:left;border-top:6px solid ${esc(z.color)};cursor:pointer">
          <h3 style="font-size:14px"><span class="badge" style="background:${esc(z.color)};color:#2b2118">${zones.indexOf(z)+1}</span> ${esc(z.name)}</h3><div class="sub">${esc(z.approx)}</div>
          <p style="font-size:12.5px;line-height:1.6;margin:7px 0">🐝 ${esc(z.bee)}<br>🍯 ${z.honeys.map(h=>esc(h)).join(' • ')}<br>🌸 ${ps.length} ${L('bee plants','plantes mellifères','نباتات عسل')}</p>
          <span class="badge b-grey">${L('Tap to open','Cliquer pour ouvrir','انقر للفتح')}</span></button>`;}).join('')}</div>
      </div>
      <div class="card" style="margin-top:16px;overflow-x:auto"><h3>🌸 ${L('Honeybee plants directory','Répertoire des plantes mellifères','دليل نباتات العسل')}</h3>
        <table><tr><th>${L('Plant','Plante','النبات')}</th><th>${L('Latin','Latin','الاسم العلمي')}</th><th>${L('Season','Saison','الموسم')}</th><th>${L('Flow','Miellée','الإفراز')}</th><th>${L('Honey','Miel','العسل')}</th><th>${L('Bee','Abeille','النحل')}</th><th>${L('Zones','Zones','المناطق')}</th><th>★</th></tr>
        ${plants.map(p=>`<tr><td><b>${esc(p.emoji||'🌸')} ${esc(p.name)}</b><br><span class="hint">${esc(lang==='ar'?(p.nameAr||''):lang==='fr'?(p.nameFr||''):p.nameFr||'' )}</span></td><td><i>${esc(p.latin||'')}</i></td><td>${esc(p.season)}</td><td>${esc(p.flow)}</td><td><span class="badge b-honey">${esc(p.honey)}</span></td><td>${esc(p.bee)}</td><td>${zoneForPlant(p).map(z=>`<span class="badge" style="background:${esc(z.color)}33;color:#7a4d00">${esc(z.name.split('—')[0].trim().slice(0,18))}</span>`).join(' ')}</td><td>${'★'.repeat(p.forage||3)}</td></tr>`).join('')}
        </table>
        <p class="hint">${L('Forage ★ = relative nectar/pollen value for bees in Algeria (guide). Always confirm with local observation and your seasonal calendar.','Valeur fourragère ★ = valeur indicative nectar/pollen en Algérie. Confirmez toujours par observation locale et votre calendrier saisonnier.','قيمة المرعى ★ = قيمة إرشادية للرحيق وحبوب اللقاح في الجزائر. أكّد دائماً بالملاحظة المحلية وتقويمك الموسمي.')} <a href="#/calendar">🗓️ ${esc(t('calendar'))} →</a></p>
      </div>`;
    function pickZone(zid){ sessionStorage.setItem('sbf_map_zone',zid||''); sessionStorage.removeItem('sbf_map_wilaya'); const d=$('#mapDetail'); if(d){ d.innerHTML=detailHTML(zid); const c=$('#closeZone'); if(c) c.onclick=()=>pickZone(''); $$('#dzMap .dz-zone').forEach(g=>g.classList.toggle('sel',g.dataset.zone===zid)); $$('#dzMap .dz-wil').forEach(p=>p.classList.toggle('sel',p.dataset.zone===zid)); } }
    function pickLayer(kind,id){ const it=(ML[kind]||[]).find(x=>x.id===id); if(!it) return; sessionStorage.removeItem('sbf_map_wilaya'); const d=$('#mapDetail'); if(!d) return; d.innerHTML=layerItemHTML(kind,it); const c=$('#closeZone'); if(c) c.onclick=()=>pickZone(''); $$('#dzMap .dz-zone').forEach(g=>g.classList.remove('sel')); $$('#dzMap .dz-wil').forEach(p=>p.classList.remove('sel')); }
    function pickWilaya(f){ if(!f) return; const code=f.properties.code_str||String(f.properties.code).padStart(2,'0'); sessionStorage.setItem('sbf_map_wilaya',code); sessionStorage.removeItem('sbf_map_zone'); const d=$('#mapDetail'); if(d){ d.innerHTML=wilayaDetailHTML(f); const c=$('#closeZone'); if(c) c.onclick=()=>pickZone(''); } $$('#dzMap .dz-wil').forEach(p=>p.classList.toggle('sel',p.dataset.code===code)); $$('#dzMap .dz-zone').forEach(g=>g.classList.remove('sel')); }
    function drawWilayas(){
      const layer=$('#wilLayer'); if(!layer) return;
      const geo=__wilGeo;
      if(!geo||!geo.features){ layer.innerHTML=`<text x="50" y="43" text-anchor="middle" font-size="2.6" fill="#8a7a68">${L('Wilaya borders unavailable offline — zone markers still work.','Frontières indisponibles hors ligne — les marqueurs fonctionnent.','حدود الولايات غير متاحة دون اتصال — العلامات تعمل.')}</text>`; return; }
      layer.innerHTML=geo.features.map(f=>{ const code=f.properties.code_str||String(f.properties.code).padStart(2,'0'); const nm=lang==='ar'?(f.properties.name_ar||f.properties.name_fr):(f.properties.name_fr||f.properties.name_ar||code); return `<path class="dz-wil" data-code="${esc(code)}" data-zone="${esc(wilayaZone(f))}" d="${geomToPath(f.geometry)}" fill="${esc(wilayaColor(f))}" fill-opacity="0.55" stroke="#fff" stroke-width="0.55" stroke-linejoin="round" style="cursor:pointer"><title>${esc(code+' — '+nm)}</title></path>`; }).join('');
      $$('#dzMap .dz-wil').forEach(p=>p.addEventListener('click',()=>{ const f=geo.features.find(x=>(x.properties.code_str||String(x.properties.code).padStart(2,'0'))===p.dataset.code); if(f) pickWilaya(f); }));
      const savedW=sessionStorage.getItem('sbf_map_wilaya'); if(savedW){ const f=geo.features.find(x=>(x.properties.code_str||String(x.properties.code).padStart(2,'0'))===savedW); if(f){ pickWilaya(f); return; } }
      if(selZone) pickZone(selZone);
    }
    loadWilayas().then(drawWilayas);
    function pickPlant(name){ const p=plants.find(x=>x.name===name); const el=$('#plantDetail'); if(!p||!el) return;
      el.innerHTML=`<div class="okbox" style="margin-top:10px"><b>${esc(p.emoji||'🌸')} ${esc(p.name)}</b> <i>(${esc(p.latin||'')})</i><br><span style="font-size:13.5px">🗓️ ${esc(p.season)} • ${esc(p.flow)} • <span class="badge b-honey">🍯 ${esc(p.honey)}</span> <span class="badge b-grey">🐝 ${esc(p.bee)}</span><br>${esc(p.note||'')}</span><br><span class="hint">${L('Best zones','Meilleures zones','أفضل المناطق')}: ${zoneForPlant(p).map(z=>`<button class="btn sm ghost" onclick="window.__mapZone('${esc(z.id)}')">${esc(z.name)}</button>`).join(' ')}</span></div>`; }
    window.__mapZone=id=>pickZone(id);
    $$('#dzMap .dz-zone').forEach(g=>{ g.addEventListener('click',()=>pickZone(g.dataset.zone)); g.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); pickZone(g.dataset.zone);} }); });
    $$('#dzMap .dz-apiary').forEach(g=>g.addEventListener('click',()=>{ const ap=db.apiaries.find(a=>a.id===g.dataset.ap); if(!ap) return; const z=apiaryZone(ap); if(z) pickZone(z.id); }));
    $$('#dzMap .dz-layer-item').forEach(g=>g.addEventListener('click',()=>pickLayer(g.dataset.layer,g.dataset.id)));
    $$('[data-mlayer]').forEach(b=>b.addEventListener('click',()=>{ const k=b.dataset.mlayer; layerState[k]=!layerState[k]; sessionStorage.setItem('sbf_map_layer_'+k, layerState[k]?'1':'0'); render(); }));
    $$('[data-zonepick]').forEach(b=>b.addEventListener('click',()=>{ pickZone(b.dataset.zonepick); window.scrollTo({top:0,behavior:'smooth'}); }));
    $$('[data-plant]').forEach(b=>b.addEventListener('click',()=>pickPlant(b.dataset.plant)));
    const cz=$('#closeZone'); if(cz) cz.onclick=()=>pickZone('');
    const mm=$('#mapMonth'); if(mm) mm.onchange=e=>{ sessionStorage.setItem('sbf_map_month',e.target.value); render(); };
    const tg=$('#tglApis'); if(tg) tg.onclick=()=>{ sessionStorage.setItem('sbf_map_apiaries', showApiaries?'0':'1'); render(); };
    pickZone(selZone);
  }

  function vLearn(){
    const tab=sessionStorage.getItem('sbf_learn')||'species';
    const tabs=[['species','🐝 '+t('learnSpecies')],['castes','👑 '+t('learnCastes')],['honey','🍯 '+t('learnHoneys')],['articles','📖 '+t('learnArticles')]];
    let body='';
    if(tab==='species') body=`<div class="grid g2">${KB.species.map(s=>`<div class="card"><h3>${esc(s.name)}</h3><div class="sub">${esc(s.ar)} • ${esc(s.fr)}</div><p style="font-size:13.5px;line-height:1.6">📍 ${esc(s.origin)}<br>${esc(s.traits)}<br>🌡️ ${esc(t('temperament'))}: ${esc(s.temper)}<br>🍯 ${esc(s.honey)}</p></div>`).join('')}</div>`;
    else if(tab==='castes'){ body=`<div class="grid g3">${KB.castes.map(c=>`<div class="card"><h3>${esc(c.name)}</h3><div class="sub">${esc(c.ar)} • ${esc(c.fr)}</div><p style="font-size:13.5px;line-height:1.6"><b>${esc(c.count)}</b> • ${esc(c.life)}<br>${esc(c.role)}<br><span class="hint">${esc(c.facts)}</span></p></div>`).join('')}</div>
      <div class="card" style="margin-top:14px"><h3>🔄 ${esc(t('lifecycle'))}</h3><table><tr><th>${esc(t('stage'))}</th><th>${esc(t('duration'))}</th><th>${esc(t('description'))}</th></tr>${KB.lifecycle.map(l=>`<tr><td><b>${esc(l.stage)}</b></td><td>${esc(l.days)}</td><td>${esc(l.desc)}</td></tr>`).join('')}</table>
      <p class="hint">${esc(t('lifecycleHint'))}</p></div>`; }
    else if(tab==='honey') body=`<div class="grid g3">${KB.honeyVarieties.map(h=>`<div class="card"><h3>🍯 ${esc(h.name)}</h3><div class="sub">${esc(h.ar)}</div><p style="font-size:13.5px">📍 ${esc(h.region)} • 🗓️ ${esc(h.season)}<br>${esc(h.profile)}</p></div>`).join('')}</div>
      <div class="card" style="margin-top:14px"><h3>🎓 ${esc(t('coursesTitle'))} <span class="hint">— ${esc(t('studentModule'))}</span></h3>${KB.courses.map(c=>`<div style="border-bottom:1px solid var(--line);padding:10px 2px"><b>${esc(c.title)}</b> <span class="badge b-blue">${esc(c.level)}</span> <span class="hint">${esc(c.lessons)} ${esc(t('lessonsWord'))} • ${esc(c.duration)}</span><br><span style="font-size:13.5px">${esc(c.desc)}</span></div>`).join('')}</div>`;
    else body=`<div class="grid g2">${KB.articles.map((a,i)=>`<div class="card"><span class="badge b-amber">${esc(a.type)}</span> <span class="hint">⏱ ${a.mins} min</span><h3 style="margin-top:8px">${esc(a.title)}</h3><p style="font-size:13.5px;line-height:1.7">${esc(a.body)}</p><button class="btn sm ghost" onclick="window.__readArt(${i})">📖 ${esc(t('readWord'))} / ${lvlBadgeText('established')}</button></div>`).join('')}</div>`;
    $('#view').innerHTML=`<div class="pagehead"><div><h2>📚 ${esc(t('learn'))}</h2><p>${L3('Reliable scientific & practical information about bees','Informations scientifiques et pratiques fiables sur les abeilles','معلومات علمية وعملية موثوقة عن النحل')}</p></div></div>
    <div class="tagrow">${tabs.map(tb=>`<button class="chip ${tab===tb[0]?'on':''}" data-tab="${tb[0]}">${tb[1]}</button>`).join('')}</div>${body}`;
    $$('.chip').forEach(ch=>ch.onclick=()=>{ sessionStorage.setItem('sbf_learn',ch.dataset.tab); render(); });
    window.__readArt=i=>{ const a=KB.articles[i]; openModal('📖 '+a.title,[{name:'_b',label:a.type+' • '+a.mins+' min',type:'textarea',full:1}],{_b:a.body},()=>{}); };
  }
  function lvlBadgeText(l){ return l==='established'?t('established'):l; }

  function vQuiz(){
    const db=DB.db;
    const active=sessionStorage.getItem('sbf_quiz');
    if(active){
      const quiz=KB.quizzes.find(q=>q.title===active); let idx=+sessionStorage.getItem('sbf_qi')||0, score=+sessionStorage.getItem('sbf_qs')||0, picked=sessionStorage.getItem('sbf_qp');
      if(!quiz||idx>=quiz.questions.length){ sessionStorage.removeItem('sbf_quiz'); }
      else{
        const q=quiz.questions[idx];
        $('#view').innerHTML=`<div class="pagehead"><div><h2>✍️ ${esc(quiz.title)}</h2><p>${esc(t('questionWord'))} ${idx+1}/${quiz.questions.length} • ${esc(t('scoreWord'))}: ${score}</p></div></div>
        <div class="card" style="max-width:680px"><div class="progress"><i style="width:${idx/quiz.questions.length*100}%"></i></div>
        <h3 style="margin:16px 0 12px">${esc(q.q)}</h3>
        ${q.opts.map((o,i)=>`<button class="btn ghost" style="display:block;width:100%;text-align:left;margin:8px 0;${picked!==null&&picked!==''?(i===q.a?'border-color:var(--green);background:#e8f6ee':(+picked===i?'border-color:var(--red);background:#fdecea':'opacity:.75')):''}" onclick="window.__pick(${i})">${'ABCD'[i]}. ${esc(o)}</button>`).join('')}
        ${picked!==null&&picked!==''?`<div class="${+picked===q.a?'okbox':'warnbox'}" style="margin-top:12px">${+picked===q.a?esc(t('correct')):'❌ '+esc(t('correctAnswer'))+': '+'ABCD'[q.a]}<br><span style="font-size:13px">${esc(q.explain)}</span></div>
        <button class="btn" style="margin-top:12px" onclick="window.__nextQ()">${idx===quiz.questions.length-1?esc(t('seeResult')):esc(t('nextWord'))} →</button>`:''}
        </div>`;
        window.__pick=i=>{ sessionStorage.setItem('sbf_qp',String(i)); if(i===q.a) sessionStorage.setItem('sbf_qs',String(score+1)); render(); };
        window.__nextQ=()=>{ if(idx===quiz.questions.length-1){ const total=quiz.questions.length; const sc=+sessionStorage.getItem('sbf_qs')||0;
            DB.add('quizResults',{user:user().name,quiz:quiz.title,score:sc,total,date:DB.today()});
            sessionStorage.removeItem('sbf_quiz'); sessionStorage.removeItem('sbf_qi'); sessionStorage.removeItem('sbf_qs'); sessionStorage.removeItem('sbf_qp');
            sessionStorage.setItem('sbf_quiz_done',quiz.title+'|'+sc+'/'+total); render(); toast('🎓 '+sc+'/'+total); }
          else { sessionStorage.setItem('sbf_qi',String(idx+1)); sessionStorage.removeItem('sbf_qp'); render(); } };
        return;
      }
    }
    const done=sessionStorage.getItem('sbf_quiz_done');
    $('#view').innerHTML=`<div class="pagehead"><div><h2>✍️ ${esc(t('quiz'))}</h2><p>${esc(t('quizIntro'))}</p></div></div>
    ${done?`<div class="okbox" style="margin-bottom:14px">🎓 <b>${esc(done.split('|')[0])}</b> — ${esc(t('yourScore'))}: <b>${esc(done.split('|')[1])}</b> ${(+done.split('|')[1].split('/')[0]/+done.split('|')[1].split('/')[1]>=0.7)?'🏆':'— '+esc(t('reviewRetry'))}</div>`:''}
    <div class="grid g2">${KB.quizzes.map(qz=>`<div class="card"><h3>${esc(qz.title)}</h3><p class="sub">${qz.questions.length} ${esc(t('questionsWord'))} • ~${Math.ceil(qz.questions.length*1.5)} min</p><button class="btn" onclick="window.__startQuiz('${esc(qz.title)}')">▶ ${esc(t('startWord'))}</button></div>`).join('')}</div>
    <div class="card" style="margin-top:14px"><h3>🏆 ${esc(t('myResults'))}</h3><table><tr><th>${esc(t('quizWord'))}</th><th>${esc(t('scoreWord'))}</th><th>${esc(t('date'))}</th></tr>
    ${db.quizResults.filter(r=>isAdmin()||r.user===user().name).map(r=>`<tr><td>${esc(r.quiz)}</td><td><b>${esc(r.score)}/${esc(r.total)}</b></td><td>${esc(r.date)}</td></tr>`).join('')||`<tr><td colspan="3" class="sub">${esc(t('noQuizResults'))}</td></tr>`}</table></div>
    <div class="card" style="margin-top:14px"><h3>🛠️ ${esc(t('practicalExercises'))}</h3>
    ${[t('ex1'),t('ex2'),t('ex3'),t('ex4')].map((ex,i)=>`<div style="padding:8px 2px;border-bottom:1px solid var(--line)"><b>${i+1}.</b> ${esc(ex)} <span class="badge b-blue">${esc(t('practicalWord'))}</span></div>`).join('')}</div>`;
    window.__startQuiz=title=>{ sessionStorage.setItem('sbf_quiz',title); sessionStorage.setItem('sbf_qi','0'); sessionStorage.setItem('sbf_qs','0'); sessionStorage.removeItem('sbf_qp'); sessionStorage.removeItem('sbf_quiz_done'); render(); };
  }

  function vGlossary(){
    const q=(sessionStorage.getItem('sbf_gloss')||'').toLowerCase();
    const list=KB.glossary.filter(g=>!q||g.term.toLowerCase().includes(q)||g.ar.includes(q)||g.fr.toLowerCase().includes(q)||g.def.toLowerCase().includes(q));
    $('#view').innerHTML=`<div class="pagehead"><div><h2>📖 ${esc(t('glossary'))}</h2><p>${esc(t('glossaryIntro'))}</p></div></div>
    <div class="toolbar"><input id="glossQ" class="grow" style="max-width:360px" placeholder="🔎 varroa • فاروا • couvain…" value="${esc(q)}"></div>
    <div class="grid g3">${list.map(g=>`<div class="card"><h3>${esc(g.term)}</h3><div class="sub">${esc(g.ar)} • ${esc(g.fr)}</div><p style="font-size:13.5px;line-height:1.6">${esc(g.def)}</p></div>`).join('')||emptyState()}</div>`;
    $('#glossQ').addEventListener('input',e=>{ sessionStorage.setItem('sbf_gloss',e.target.value); const v=e.target.value; render(); const el=$('#glossQ'); el.focus(); el.setSelectionRange(v.length,v.length); });
  }

  function vResearch(){
    const db=DB.db;
    $('#view').innerHTML=`<div class="pagehead"><div><h2>🔬 ${esc(t('research'))}</h2><p>${esc(t('researchIntro'))}</p></div><div style="flex:1"></div>${isAdmin()||user().role==='farmer'||user().role==='student'?`<button class="btn" id="addRes">➕ ${esc(t('newRecord'))}</button>`:''}</div>
    ${db.research.length?`<div class="grid g2">${db.research.map(r=>`<div class="card"><span class="badge ${r.status==='completed'?'b-green':'b-amber'}">${esc(lbl(r.status))}</span> <span class="hint">${esc(r.topic)} • ${esc(r.date)}</span><h3 style="margin-top:8px">${esc(r.title)}</h3><p style="font-size:13.5px;line-height:1.6">👤 ${esc(r.researcher)}<br>✅ ${esc(r.outcome||'—')}<br><span class="hint">${esc(r.notes||'')}</span></p>
    <div style="display:flex;gap:8px"><button class="btn sm ghost" onclick="window.__editRes('${r.id}')">✏️</button><button class="btn danger" onclick="window.__delRes('${r.id}')">🗑</button></div></div>`).join('')}</div>`:emptyState()}
    <div class="card" style="margin-top:14px"><h3>📈 ${esc(t('studentProgress'))}</h3><table><tr><th>${esc(t('studentWord'))}</th><th>${esc(t('lastQuiz'))}</th><th>${esc(t('researchWord'))}</th></tr>
    ${db.users.filter(u=>u.role==='student').map(u=>{const last=[...db.quizResults].filter(r=>r.user===u.name).pop();const rc=db.research.filter(r=>r.researcher.includes(u.name.split(' ')[0])).length;
      return `<tr><td><b>${esc(u.name)}</b><br><span class="hint">${esc(u.farm||'')}</span></td><td>${last?esc(last.quiz)+' — '+esc(last.score)+'/'+esc(last.total):'<span class="sub">—</span>'}</td><td>${rc}</td></tr>`}).join('')||'<tr><td colspan="3" class="sub">'+esc(t('noStudents'))+'</td></tr>'}</table></div>`;
    window.__editRes=id=>openRes(db.research.find(r=>r.id===id));
    window.__delRes=id=>confirmDel(()=>DB.remove('research',id));
    const b=$('#addRes'); if(b) b.onclick=()=>openRes({});
    function openRes(r){ openModal((r.id?'✏️ ':'➕ ')+t('research'),[
      {name:'title',label:t('titleWord'),full:1,req:1},{name:'topic',label:t('topicWord'),ph:'Varroa / Local subspecies…'},
      {name:'date',label:t('date'),input:'date'},{name:'status',label:t('status'),type:'select',options:['ongoing','completed','planned'].map(v=>({v,l:lbl(v)}))},
      {name:'researcher',label:t('researcherWord')},{name:'outcome',label:t('outcomeWord'),type:'textarea',full:1},{name:'notes',label:t('notes'),type:'textarea',full:1}],r.id?r:{date:DB.today(),status:'ongoing',researcher:user().name},o=>{ if(r.id) DB.update('research',r.id,o); else DB.add('research',o); }); }
  }

  function vAI(){
    let msgs=[]; try{ msgs=JSON.parse(sessionStorage.getItem('sbf_chat')||'[]'); }catch(e){}
    if(!msgs.length) msgs=[{role:'bot',text:'🐝 '+ (LANG()==='ar'?'مرحباً! أنا مساعد النحل الذكي. اسألني عن الفاروا، الملكة، التطريد، التغذية، السلالات المحلية (الصحراوية/التلية)، أو اكتب "حلّل مزرعتي". كل إجابة مصنّفة: حقيقة علمية / توصية / غير مؤكد يحتاج تشخيصاً.':LANG()==='fr'?'Bonjour ! Je suis l\'assistant apicole. Posez-moi vos questions sur Varroa, la reine, l\'essaimage, l\'alimentation, les abeilles locales, ou tapez « analyser ma ferme ». Chaque réponse est étiquetée : science établie / recommandation / incertain.':'Hello! I\'m the Smart Bee AI assistant. Ask about Varroa, queens, swarming, feeding, local bees (sahariensis/telliana), or type "analyse my farm". Every answer is labelled: Established science / Recommendation / Uncertain (needs diagnosis).'),level:'established',title:'Smart Bee Assistant'}];
    function draw(){
      $('#chatMsgs').innerHTML=msgs.map(m=> m.role==='user'
        ? `<div class="msg user">${esc(m.text)}</div>`
        : `<div class="msg bot"><b>${esc(m.title||'🤖 Assistant')}</b><br>${esc(m.text)}${m.level?`<div class="lvl">${lvlBadge(m.level)} ${m.sources?'<span class="hint">'+esc(m.sources)+'</span>':''}</div>`:''}</div>`).join('');
      $('#chatMsgs').scrollTop=1e9;
    }
    $('#view').innerHTML=`<div class="pagehead"><div><h2>🤖 ${esc(t('assistant'))}</h2><p>${esc(t('aiIntro'))} • ${esc(t('aiOffline'))}</p></div></div>
    <div class="grid" style="grid-template-columns:1fr 320px;gap:16px" id="aiGrid">
      <div class="card"><div class="chatbox" id="chatMsgs"></div>
        <form id="chatForm" style="display:flex;gap:10px;margin-top:12px"><input id="chatIn" placeholder="${esc(t('aiPlaceholder'))}" autocomplete="off"><button class="btn" type="submit">➤</button></form>
      </div>
      <div>
        <div class="card"><h3>💬 ${esc(t('suggestedQ'))}</h3><div class="sug">${BeeAI.SUGGESTIONS.map(s=>`<button class="chip" onclick="window.__sug(this.textContent)">${esc(s)}</button>`).join('')}</div></div>
        <div class="card" style="margin-top:14px"><h3>📊 ${esc(t('quickAnalysis'))}</h3><p style="font-size:13.5px;line-height:1.65">${esc(BeeAI.farmAnalysis(DB.db).text)}</p><button class="btn sm" onclick="window.__sug('Generate farm report')">📄 ${esc(t('generateReport'))}</button></div>
        <div class="card" style="margin-top:14px"><h3>🗓️ ${esc(t('calendar'))}</h3><p style="font-size:13.5px;line-height:1.6">${esc(BeeAI.seasonalAdvice(new Date().getMonth()).text)}</p></div>
      </div>
    </div>
    <style>@media(max-width:900px){#aiGrid{grid-template-columns:1fr!important}}</style>`;
    draw();
    function send(text){
      if(!text.trim()) return;
      msgs.push({role:'user',text}); sessionStorage.setItem('sbf_chat',JSON.stringify(msgs.slice(-40))); draw();
      setTimeout(()=>{ const a=BeeAI.answer(text,DB.db); msgs.push({role:'bot',...a}); sessionStorage.setItem('sbf_chat',JSON.stringify(msgs.slice(-40))); draw(); },350);
    }
    window.__sug=s=>{ $('#chatIn').value=''; send(s); };
    $('#chatForm').onsubmit=e=>{ e.preventDefault(); const v=$('#chatIn').value; $('#chatIn').value=''; send(v); };
  }

  function vReports(){
    const db=DB.db, s=stats();
    const now=new Date(), ym=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`, yr=String(now.getFullYear());
    const mTx=db.transactions.filter(x=>x.date.startsWith(ym)), yTx=db.transactions.filter(x=>x.date.startsWith(yr));
    const sum=list=>({i:list.filter(x=>x.kind==='income').reduce((a,x)=>a+(+x.amount||0),0), e:list.filter(x=>x.kind==='expense').reduce((a,x)=>a+(+x.amount||0),0)});
    const ms=sum(mTx), ys=sum(yTx);
    const seasons={}; db.harvests.forEach(h=>seasons[h.season||h.date.slice(0,4)]=(seasons[h.season||h.date.slice(0,4)]||0)+(+h.kg||0));
    const trs=[...(db.treatments||[])].sort((a,b)=>b.date.localeCompare(a.date)), td=DB.today(), aw=activeWithdrawals();
    $('#view').innerHTML=`<div class="pagehead"><div><h2>📊 ${esc(t('reports'))}</h2><p>${esc(t('reportsIntro'))}</p></div><div style="flex:1"></div>
    <button class="btn ghost" id="expExcel">📗 ${esc(t('exportExcel'))}</button> <button class="btn" id="expPdf">🖨️ ${esc(t('exportPdf'))}</button></div>
    <div class="grid g3">
      <div class="card"><h3>📅 ${esc(t('daily'))} — ${esc(DB.today())}</h3><p style="font-size:14px;line-height:1.7">💚 ${esc(t('incomeWord'))}: <b>${fmtDZD(db.transactions.filter(x=>x.date===DB.today()&&x.kind==='income').reduce((a,x)=>a+(+x.amount||0),0))}</b><br>🔴 ${esc(t('expenses'))}: <b>${fmtDZD(db.transactions.filter(x=>x.date===DB.today()&&x.kind==='expense').reduce((a,x)=>a+(+x.amount||0),0))}</b><br>🍯 ${esc(t('inspectionsToday'))}: <b>${db.inspections.filter(x=>x.date===DB.today()).length}</b></p></div>
      <div class="card"><h3>🗓️ ${esc(t('monthly'))} — ${esc(ym)}</h3><p style="font-size:14px;line-height:1.7">💚 ${fmtDZD(ms.i)}<br>🔴 ${fmtDZD(ms.e)}<br>${esc(t('netWord'))}: <b style="color:${ms.i-ms.e>=0?'var(--green)':'var(--red)'}">${fmtDZD(ms.i-ms.e)}</b></p></div>
      <div class="card"><h3>🏆 ${esc(t('annual'))} — ${esc(yr)}</h3><p style="font-size:14px;line-height:1.7">💚 ${fmtDZD(ys.i)}<br>🔴 ${fmtDZD(ys.e)}<br>${esc(t('netWord'))}: <b style="color:${ys.i-ys.e>=0?'var(--green)':'var(--red)'}">${fmtDZD(ys.i-ys.e)}</b><br>🍯 ${s.kg.toFixed(1)} kg ${esc(t('recorded'))}</p></div>
    </div>
    <div class="grid g2" style="margin-top:14px">
      <div class="card" style="overflow-x:auto"><h3>🗓️ ${esc(t('monthly'))} ${esc(t('allMonths'))}</h3><table><tr><th>${esc(t('monthWord'))}</th><th>💚 DZD</th><th>🔴 DZD</th><th>${esc(t('netWord'))}</th></tr>
      ${(()=>{const m={};db.transactions.forEach(x=>{m[x.date.slice(0,7)]=m[x.date.slice(0,7)]||{i:0,e:0};m[x.date.slice(0,7)][x.kind==='income'?'i':'e']+=+x.amount||0});return Object.entries(m).sort().map(([k,v])=>`<tr><td><b>${esc(k)}</b></td><td>${v.i.toLocaleString()}</td><td>${v.e.toLocaleString()}</td><td style="font-weight:700;color:${v.i-v.e>=0?'var(--green)':'var(--red)'}">${(v.i-v.e).toLocaleString()}</td></tr>`).join('')||'<tr><td colspan="4" class="sub">—</td></tr>'})()}</table></div>
      <div class="card"><h3>🍯 ${esc(t('season'))} ${esc(t('prodProfit'))}</h3><canvas id="chRepSeason" style="width:100%"></canvas>
      <table style="margin-top:10px"><tr><th>${esc(t('season'))}</th><th>kg</th><th>${esc(t('shareWord'))} %</th></tr>${Object.entries(seasons).sort().map(([k,v])=>`<tr><td><b>${esc(k)}</b></td><td>${v.toFixed(1)}</td><td>${s.kg?(v/s.kg*100).toFixed(0):0}%</td></tr>`).join('')}</table></div>
    </div>
    <div class="card" style="margin-top:14px;overflow-x:auto"><h3>💊 ${esc(t('treatments'))}</h3>
    ${aw.length?`<div class="warnbox" style="margin-bottom:10px">💊 <b>${esc(t('inWithdrawal'))}</b> — ${aw.map(x=>`<b>${esc(x.hiveCode)}</b> (${esc(x.product)}, ${L3('until','jusqu\'au','حتى')} <b>${esc(wEnd(x))}</b>)`).join(' • ')}</div>`:''}
    ${trs.length?`<table><tr><th>${esc(t('date'))}</th><th>${esc(t('hiveId'))}</th><th>${esc(t('product'))}</th><th>${esc(t('type'))}</th><th>${esc(t('dose'))}</th><th>${esc(t('withdrawalDays'))}</th><th>${esc(t('ends'))}</th><th>${esc(t('status'))}</th><th>${esc(t('notes'))}</th></tr>
    ${trs.map(x=>{ const e=wEnd(x), active=wActive(x,td); return `<tr><td>${esc(x.date)}</td><td><b>${esc(x.hiveCode)}</b></td><td>${esc(x.product)}${x.vet?' 🩺':''}</td><td>${esc(lbl(x.type||''))}</td><td>${esc(x.dose||'—')}</td><td>${esc(x.withdrawalDays)}</td><td><b>${esc(e)}</b></td><td>${active?`<span class="badge b-red">⛔ ${esc(t('inWithdrawal'))}</span>`:`<span class="badge b-green">✓ ${esc(t('clear'))}</span>`}</td><td>${esc(x.notes||'')}</td></tr>`; }).join('')}</table>`:`<p class="sub">${esc(t('noData'))}</p>`}
    </div>`;
    barChart('chRepSeason',Object.entries(seasons).sort().map(([k,v])=>({label:k,value:v})),'#3a9e6b');
    $('#expExcel').onclick=()=>exportExcel();
    $('#expPdf').onclick=()=>window.print();
  }
  function exportExcel(){
    const db=DB.db;
    const rows=[
      ['SMART BEE FARM — EXPORT', new Date().toISOString()],
      [],['APIARIES'],['Name','Wilaya','Location','Subspecies','Hives'],...db.apiaries.map(a=>[a.name,a.wilaya,a.location,a.subspecies,db.hives.filter(h=>h.apiaryId===a.id).length]),
      [],['HIVES'],['Code','Apiary','Type','Queen','Strength','Frames','Status'],...db.hives.map(h=>[h.code,(db.apiaries.find(a=>a.id===h.apiaryId)||{}).name,h.type,h.queenStatus,h.strength,h.frames,h.status]),
      [],['HARVESTS'],['Date','Hive','Product','Kg','Quality','Moisture','Storage'],...db.harvests.map(h=>[h.date,h.hiveCode,h.product,h.kg,h.quality,h.moisture,h.storage]),
      [],['FINANCE (DZD)'],['Date','Kind','Category','Description','Amount','Method'],...db.transactions.map(x=>[x.date,x.kind,x.category,x.description,x.amount,x.method]),
      [],['SALES'],['Date','Customer','Product','Qty kg','Amount','Paid','Status'],...db.sales.map(x=>[x.date,x.customer,x.product,x.qtyKg,x.amount,x.paidAmount,x.paymentStatus]),
      [],['HEALTH'],['Date','Hive','Type','Varroa/100','Severity','Symptoms','Treatment'],...db.health.map(x=>[x.date,x.hiveCode,x.type,x.varroaPer100,x.severity,x.symptoms,x.treatment]),
      [],['TREATMENTS'],['Date','Hive','Product','Type','Dose','Withdrawal days','Withdrawal ends','Status','Vet involved','Notes'],...(db.treatments||[]).map(x=>[x.date,x.hiveCode,x.product,x.type||'',x.dose||'',x.withdrawalDays,wEnd(x),(wActive(x,DB.today())?'In withdrawal':'Clear'),x.vet?'Yes':'No',x.notes||''])
    ];
    const html='<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"></head><body><table>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c??'')+'</td>').join('')+'</tr>').join('')+'</table></body></html>';
    const blob=new Blob(['\ufeff'+html],{type:'application/vnd.ms-excel'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='smart-bee-farm-report.xls'; a.click(); URL.revokeObjectURL(a.href); toast('📗 Excel ✓');
  }

  function vUsers(){
    const db=DB.db;
    if(!isAdmin()){ $('#view').innerHTML=`<div class="pagehead"><div><h2>👥 ${esc(t('users'))}</h2></div></div><div class="warnbox">🔒 ${esc(t('usersRestricted'))} <b>${esc(user().name)}</b> (${esc(roleLabel(user().role))})<br><span class="hint">Admin demo: admin@bee.dz / 123456</span></div>`; return; }
    $('#view').innerHTML=`<div class="pagehead"><div><h2>👥 ${esc(t('users'))}</h2><p>${db.users.length} ${esc(t('usersCountWord'))} • 👩‍🌾 ${esc(t('farmer'))} • 🎓 ${esc(t('student'))} • 👨‍🏫 ${esc(t('admin'))}</p></div><div style="flex:1"></div><button class="btn" id="addUser">➕ ${esc(t('add'))} ${esc(t('user'))}</button></div>
    <div class="card" style="overflow-x:auto"><table><tr><th>${esc(t('nameWord'))}</th><th>${esc(t('email'))}</th><th>${esc(t('role'))}</th><th>${esc(t('farmInst'))}</th><th>${esc(t('status'))}</th><th></th></tr>
    ${db.users.map(u=>`<tr><td><b>${esc(u.name)}</b></td><td class="mono">${esc(u.email)}</td><td><span class="badge ${u.role==='admin'?'b-blue':u.role==='farmer'?'b-honey':'b-green'}">${u.role==='admin'?'👨‍🏫 ':u.role==='farmer'?'👩‍🌾 ':'🎓 '}${esc(roleLabel(u.role))}</span></td><td>${esc(u.farm||'—')}</td><td><span class="badge b-green">${esc(lbl(u.status||'active'))}</span></td>
    <td style="white-space:nowrap"><button class="btn sm ghost" onclick="window.__editUser('${u.id}')">✏️</button> ${u.id!==user().id?`<button class="btn danger" onclick="window.__delUser('${u.id}')">🗑</button>`:''}</td></tr>`).join('')}</table></div>
    <div class="grid g3" style="margin-top:14px">
      <div class="card"><h3>👩‍🌾 ${esc(t('farmer'))}</h3><p style="font-size:13.5px">${esc(t('roleFarmerDesc'))}</p></div>
      <div class="card"><h3>🎓 ${esc(t('student'))}</h3><p style="font-size:13.5px">${esc(t('roleStudentDesc'))}</p></div>
      <div class="card"><h3>👨‍🏫 ${esc(t('admin'))}</h3><p style="font-size:13.5px">${esc(t('roleAdminDesc'))}</p></div>
    </div>`;
    window.__editUser=id=>openUser(db.users.find(u=>u.id===id));
    window.__delUser=id=>{ if(db.users.length<=1){alert(t('keepOneUser'));return;} confirmDel(()=>DB.remove('users',id)); };
    $('#addUser').onclick=()=>openUser({});
    function openUser(u){ openModal((u.id?'✏️ ':'➕ ')+(u.name||t('user')),[
      {name:'name',label:t('nameWord'),req:1},{name:'email',label:t('email'),req:1},
      {name:'password',label:t('password'),req:u.id?0:1},{name:'role',label:t('role'),type:'select',options:[{v:'farmer',l:'👩‍🌾 '+t('farmer')},{v:'student',l:'🎓 '+t('student')},{v:'admin',l:'👨‍🏫 '+t('admin')}]},
      {name:'farm',label:t('farmInst'),full:1},{name:'status',label:t('status'),type:'select',options:['active','suspended'].map(v=>({v,l:lbl(v)}))}],u.id?{...u,password:''}:{role:'student',status:'active',password:'123456'},o=>{
        if(db.users.some(x=>x.email.toLowerCase()===o.email.toLowerCase()&&x.id!==u.id)) return t('emailExists');
        if(u.id){ if(!o.password) o.password=u.password; DB.update('users',u.id,o); if(u.id===user().id) DB.session.set({...user(),name:o.name,role:o.role}); }
        else DB.add('users',o); }); }
  }

  function vSettings(){
    const db=DB.db;
    $('#view').innerHTML=`<div class="pagehead"><div><h2>⚙️ ${esc(t('settings'))}</h2><p>${esc(t('settingsIntro'))}</p></div></div>
    <div class="grid g2">
      <div class="card"><h3>🌐 ${esc(t('interfaceLang'))}</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${[['en','English'],['fr','Français'],['ar','العربية (RTL)']].map(l=>`<button class="chip ${LANG()===l[0]?'on':''}" onclick="window.__setLang('${l[0]}')">${l[1]}</button>`).join('')}</div>
        <p class="hint" style="margin-top:10px">${esc(t('rtlNote'))}</p></div>
      <div class="card"><h3>📶 ${esc(t('offlineSync'))}</h3>
        <p style="font-size:14px;line-height:1.7">${navigator.onLine?'🟢 '+esc(t('online')):'🔴 '+esc(t('offline'))}<br>${DB.pendingCount()} ${esc(t('pending'))}</p>
        <p class="hint">${esc(t('offlineSyncHint'))}</p>
        <button class="btn sm" id="syncNow">🔄 ${esc(t('syncNow'))}</button></div>
      <div class="card"><h3>💾 ${esc(t('backup'))}</h3><p class="hint">${esc(t('backupHint'))}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="expBackup">⬇️ ${esc(t('backup'))}</button>
        <label class="btn ghost" style="display:inline-flex;align-items:center;cursor:pointer;margin:0">${esc(t('importBackup'))}<input type="file" id="impFile" accept=".json" hidden></label>${DB.hasPrev()?`<button class="btn ghost" id="restorePrev">↩️ ${esc(t('restorePrev'))}</button>`:''}</div></div>
      <div class="card"><h3>🗑️ ${esc(t(DB.isOwnData()?'resetData':'demoData'))}</h3><p class="hint">${esc(t(DB.isOwnData()?'resetHintOwn':'resetHint'))}</p>
        <button class="btn danger" id="resetBtn">↺ ${esc(t('resetData'))}</button>
        ${DB.isOwnData()?'':`<p class="hint" style="margin-top:10px">Accounts: farmer@bee.dz • student@bee.dz • admin@bee.dz (123456)</p>`}</div>
    </div>
    <div class="card" style="margin-top:14px"><h3>ℹ️ ${esc(t('aboutTitle'))}</h3>
    <p style="font-size:13.5px;line-height:1.7">${esc(t('aboutText'))}</p></div>`;
    $('#syncNow').onclick=()=>{ DB.flushQueue(); toast(t('synced')); render(); };
    $('#expBackup').onclick=()=>{ const blob=new Blob([DB.exportJSON()],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='smart-bee-farm-backup-'+DB.today()+'.json'; a.click(); URL.revokeObjectURL(a.href); };
    const cntLine=d=>{ const c=DB.counts(d); return [['apiaries','cApiaries'],['hives','cHives'],['inspections','cInspections'],['harvests','cHarvests'],['transactions','cTransactions'],['customers','cCustomers'],['sales','cSales'],['health','cHealth'],['treatments','cTreatments'],['research','cResearch'],['users','cUsers'],['quizResults','cQuiz']].map(([k,key])=>c[k]+' '+t(key)).join(', '); };
    $('#impFile').addEventListener('change',e=>{ const el=e.target; const f=el.files[0]; if(!f) return; f.text().then(txt=>{ let bk;
      try{ bk=DB.validateBackup(txt); }catch(err){ alert(t('invalidBackup')+' '+err.message); el.value=''; return; }
      const msg=t('importConfirm')+'\n\n'+t('backupFile')+': '+cntLine(bk)+'\n'+t('currentData')+': '+cntLine(DB.db);
      if(!confirm(msg)){ el.value=''; return; }
      try{ DB.importJSON(txt); toast(t('importDone')); render(); }catch(err){ alert(t('invalidBackup')+' '+err.message); }
      el.value=''; }); });
    if($('#restorePrev')) $('#restorePrev').onclick=()=>{ if(!confirm(t('restorePrevConfirm'))) return; if(DB.restorePrev()){ toast(t('restoredPrev')); render(); } };
    $('#resetBtn').onclick=()=>{ const own=DB.isOwnData(); if(confirm(t(own?'resetConfirmOwn':'resetConfirm'))){ DB.reset(); toast(t(own?'resetDone':'demoRestored')); render(); } };
  }

  // ---------- router ----------
  const VIEWS={dashboard:vDashboard,apiaries:vApiaries,hives:vHives,inspections:vInspections,production:vProduction,health:vHealth,finance:vFinance,customers:vCustomers,calendar:vCalendar,beemap:vBeeMap,learn:vLearn,quiz:vQuiz,glossary:vGlossary,research:vResearch,ai:vAI,reports:vReports,users:vUsers,settings:vSettings};
  function renderView(){ const r=route(); (VIEWS[r]||vDashboard)(); window.scrollTo(0,0); }
  function render(){
    document.documentElement.lang=LANG(); document.documentElement.dir=(LANG()==='ar'?'rtl':'ltr');
    if(!user()) renderAuth(); else renderShell();
  }
  window.addEventListener('hashchange',()=>{ if(user()) renderShell(); });
  render();
})();
