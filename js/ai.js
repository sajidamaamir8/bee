// Smart Bee AI Assistant — on-device knowledge base + farm-data analysis.
// Honesty rule: every answer is labelled Established / Recommendation / Uncertain.
window.BeeAI = (function(){
  const KNOWLEDGE=[
    {k:['varroa','فاروا','varroasis','mite','ácaro'],level:'established',title:'Varroa destructor',text:'Varroa destructor is the most damaging parasite of Apis mellifera worldwide. It feeds on fat-body tissue, spreads deformed wing virus (and DWV-Kakugo / ABPV), and weakens colonies. Monitor with a sugar-roll or alcohol wash on ~300 bees: <1 mite/100 bees = low, 1–3 = watch/treat planning, >3 in spring/summer or >2 before winter = treatment strongly indicated. Repeat measurement after treatment — never assume efficacy.',sources:'Established thresholds: COLOSS / national extension guidelines; treat product choice per local label & veterinary advice.'},
    {k:['queen','ملكة','reine','reina'],level:'established',title:'The queen',text:'One queen per colony normally. She lays up to ~1,500–2,000 eggs/day at peak (fertile queen, good season), lives 2–5 years (productivity declines after year 2). Workers feed larvae royal jelly; queen-destined larvae receive it exclusively. A failing queen shows: interrupted brood, drone brood in worker cells, or no eggs. Marking colours rotate by year (…yellow/blue… cycles) — always note marking in your hive record.',sources:'Established bee biology.'},
    {k:['worker','شغالة','ouvrière','obrera'],level:'established',title:'Worker bees',text:'Workers are females with undeveloped ovaries. Sequence: cleaning (days 1–3) → nursing (to ~day 10) → wax/honey handling → guarding → foraging (from ~day 21). Lifespan: ~6 weeks in summer, months in winter cluster. A colony may hold 10,000–60,000 workers depending on season and strength.',sources:'Established bee biology.'},
    {k:['drone','ذكر','mâle','zángano'],level:'established',title:'Drones',text:'Drones are males from unfertilised eggs (haplodiploid). They have no sting, do not forage, and exist to mate with virgin queens in flight (drone congregation areas). Colonies expel drones in autumn dearth. Excess drone brood can also signal a drone-laying queen or laying workers.',sources:'Established bee biology.'},
    {k:['life cycle','دورة الحياة','cycle','stade','larva','pupa'],level:'established',title:'Life cycle',text:'Egg (3 days) → larva (5–6 days, open feeding) → pupa (sealed cell). Total: worker 21 days, drone 24 days, queen 16 days. The queen is simply a female larva fed royal jelly throughout — diet, not genetics, determines caste. Temperature inside the brood nest is regulated at ~34–35°C.',sources:'Established bee biology.'},
    {k:['swarm','تطريد','essaim','enjambr'],level:'recommendation',title:'Swarming',text:'Swarming is natural reproduction: when the colony is crowded and the queen ages, workers raise queen cells and the old queen leaves with ~half the bees. Prevention (recommendation, not guarantee): keep space ahead of the bees, young queens, split strong colonies, equalise. Once queen cells are charged, splitting is more reliable than manipulation. Swarming is NOT a disease — do not treat it as one.',sources:'Established mechanism; management is recommendation — efficacy varies by subspecies & season.'},
    {k:['honey','عسل','miel','miel'],level:'established',title:'Honey',text:'Nectar (~40–80% water) is concentrated by fanning and enzymatic conversion (glucose oxidase → gluconic acid + H₂O₂) to ~17–18% water, then capped. Moisture above ~19% risks fermentation. Legal/quality references vary (Codex Alimentarius: ≤20 g/100g generally). Floral source drives colour/aroma: citrus (light, floral), thyme/rosemary (herbal), sidr (dark, premium in the Maghreb).',sources:'Established food science; exact legal limits = check Algerian standard (NA).'},
    {k:['wax','شمع','cire','cera'],level:'established',title:'Beeswax',text:'Wax scales are secreted by 4 pairs of abdominal glands in workers aged ~12–18 days. Building 1 kg of wax consumes roughly 6–10 kg honey-equivalent energy — so comb management is economics. Foundation sheets guide straight comb. Old dark comb accumulates residues; rotate brood comb every 3–4 years (recommendation).',sources:'Established biology; rotation interval is a recommendation.'},
    {k:['pollination','تلقيح','pollinisation','polinización'],level:'established',title:'Pollination',text:'Honey bees move pollen between flowers during foraging, enabling fruit/seed set in most crops. One colony can visit millions of flowers per season. Pollination services often exceed honey value in orchards (almond, citrus, apple around Blida and the Mitidja). Protect foragers: never spray insecticide during bloom/fly hours; coordinate with growers.',sources:'Established ecology. Algerian note: citrus & rosemary blooms are key income flows.'},
    {k:['nosema','نوزيما','nosemose'],level:'uncertain',title:'Nosema',text:'Nosema apis / N. ceranae are microsporidian gut parasites causing dysentery, poor digestion and shortened lifespan. Signs overlap with other stressors — pinpoint fecal spotting (Nosema type) vs. crawling/K-wing (viruses) is unreliable by eye. RELIABLE identification needs microscopy/lab. Uncertain diagnosis → send bees to a lab/vet, do not medicate blindly.',sources:'UNCERTAIN without lab confirmation. Recommendation: sample 30–50 bees, keep chilled, consult veterinarian.'},
    {k:['foulbrood','لوك','loque','amerikanische faulbrut','loque américaine'],level:'uncertain',title:'American / European foulbrood',text:'AFB (Paenibacillus larvae — spore-forming, notifiable in many jurisdictions) and EFB (Melissococcus plutonius) both cause brood death, but ropey smell, scale colour and pattern differ. Field tests exist but confirmation requires lab. If you suspect foulbrood: STOP moving frames/equipment, isolate the hive, photograph brood, and contact the veterinary services / ITDAS immediately. Legal duties vary — this is not a diagnosis.',sources:'⚠ UNCERTAIN — professional/veterinary diagnosis mandatory. Do not shake/store suspect frames.'},
    {k:['chalkbrood','حضنة طباشيرية','couvain plâtré'],level:'uncertain',title:'Chalkbrood',text:'Chalkbrood (Ascosphaera apis, a fungus) produces hard white/grey mummified larvae. It often follows cold, damp, nutritional stress and usually resolves when colony is strong, dry and fed. Signs can be confused with other brood problems — if pattern is atypical or spreading, get a lab ID before treating.',sources:'Established cause; individual-case diagnosis remains uncertain without inspection/lab.'},
    {k:['sahariensis','telliana','tellien','sahara','local bee','نحلة محلية','abeille locale'],level:'established',title:'Algerian local bees',text:'Algeria\'s native bees: Apis mellifera sahariensis (Sahara — heat/drought adapted, golden, strong forager, can be defensive) and A. m. telliana (Tell/coast & mountains — adapted to Mediterranean climate). Local subspecies generally outperform imported ligustica/carnica under Algerian heat, dearth and Varroa pressure, provided queens are from selected local stock. Protecting local genetics matters for adaptation & disease resistance.',sources:'Established subspecies geography; "better" is context-dependent recommendation.'},
    {k:['feed','feeding','تغذية','nourriture','sirop','syrup','sucre','سكر'],level:'recommendation',title:'Feeding',text:'Feed only when stores are critically low and bees cannot forage (dearth, winter prep, early-spring build-up). Syrup 1:1 (spring stimulation) or 2:1 (autumn heavies) by weight sugar:water; Fondant in cold weather. NEVER feed honey from unknown colonies (foulbrood risk) and never feed during a honey flow you intend to harvest. Autumn rule of thumb: leave/ensure ~15–20 kg stores for winter in the Tell (less in warm south, more in mountains) — adapt to your wilaya.',sources:'Recommendation — quantities vary by climate/colony; established that starvation kills and contaminated honey spreads disease.'},
    {k:['winter','شتاء','hiver','inverno','cluster'],level:'recommendation',title:'Wintering (Algeria)',text:'Algerian winters are mild in the Tell/lowlands but cold in the mountains (Tikjda/Djurdjura). Before winter: Varroa low (<1–2/100), young laying queen, adequate stores, reduced entrances against robbers/wasps, good ventilation to avoid condensation, and mouse guards where needed. Bees cluster and shiver to hold ~20–25°C core. Avoid opening brood nest below ~10°C.',sources:'Recommendation adapted to Algerian climate zones.'},
    {k:['inspection','فحص','inspection','visite'],level:'recommendation',title:'How to inspect',text:'Good inspection (10–15 min): calm day >15°C, smoke lightly, work from the side, lift frames by lugs, check in order: queenright? (eggs/larvae pattern), brood pattern & health, food stores, pests (Varroa test — don\'t just look), space/needs, temperament. Record everything the same day in the app — unrecorded inspections are lost data.',sources:'Recommendation — standard extension practice.'},
    {k:['pesticide','مبيد','pesticide','insecticide'],level:'established',title:'Pesticides & colony losses',text:'Acute pesticide exposure kills foragers (dead bees at entrance, trembling). Chronic/sublethal exposure impairs navigation, immunity and queen rearing. Prevention: read labels, never spray during bloom, notify neighbouring beekeepers, move or close hives before spraying, keep buffer water sources clean. Report mass kills to authorities with dated photos/samples kept frozen.',sources:'Established toxicology; reporting duties depend on local regulation — verify.'},
    {k:['profit','ربح','cost','كلفة','money','مال','budget','finance','دخل'],level:'recommendation',title:'Farm economics',text:''} // handled dynamically below
  ];
  function seasonalAdvice(month){
    const S={
      0:['Jan — Cluster period in mountains; minimal disturbance in the Tell. Check weight (heft hives), ensure stores, oxalic vapour only if Varroa data justifies it and broodless.','⚠ Winter losses often reflect autumn Varroa, not January cold.'],
      1:['Feb — First brood expansion in lowlands (Mitidja/Blida). Feed light colonies if stores <5 kg. Start Varroa monitoring calendar.','Citrus bud swell approaching — position hives near groves early.'],
      2:['Mar — Build-up month. Supers ready BEFORE citrus bloom (late Mar–Apr). Equalise colonies, replace failing queens.','Plant/protect forage: rosemary, thyme, wildflowers.'],
      3:['Apr — MAIN citrus flow in Blida/Mitidja. Watch super space daily; harvest planning; swarm checks weekly.','Rosemary/thyme flows in mountains.'],
      4:['May — Swarm season peak in the Tell. Splits, queen rearing, super management. First harvests possible.','Record kg/hive — your best colonies are your breeders.'],
      5:['Jun — Main harvest judgement by moisture (≤18.5%). Remove ripe supers, keep extracting hygiene strict.','Heat in the south: shade, ventilation, water for bees.'],
      6:['Jul — Dearth begins in much of the Tell. Reduce supers, feed only if needed, start autumn Varroa plan NOW.','Mountain late flows (thyme) continue higher up.'],
      7:['Aug — Dearth & robbing risk. Minimal opening; entrance reducers; evaluate queens for replacement.','Saharan oases: date-palm forage, heat stress watch.'],
      8:['Sep — CRITICAL month: winter-bee rearing. Varroa treatment + feeding to target stores. Young queens shine now.','This month decides winter survival more than winter itself.'],
      9:['Oct — Autumn flows (eucalyptus, ivy where present). Final Varroa checks, store winter config, mouse guards in mountains.','Sidr flow begins in some regions — premium harvests.'],
      10:['Nov — Winter prep ends. Colonies compact. Record annual production & costs while fresh.','Plan requeening & equipment orders.'],
      11:['Dec — Cluster / low activity. Market honey (winter demand, gifts). Review data: which hives/apiaries earned?','Backup your farm data (Settings → Export).']
    };
    const m=S[month]||S[0];
    return {level:'recommendation',title:'Seasonal advice — '+new Date(2026,month,1).toLocaleString('en',{month:'long'}),text:m[0]+' '+m[1],sources:'Recommendation adapted to Algerian zones (Tell / mountains / Sahara). Adjust for your wilaya & altitude.'};
  }
  function farmAnalysis(db){
    const inc=db.transactions.filter(x=>x.kind==='income').reduce((s,x)=>s+(+x.amount||0),0);
    const exp=db.transactions.filter(x=>x.kind==='expense').reduce((s,x)=>s+(+x.amount||0),0);
    const kg=db.harvests.reduce((s,x)=>s+(+x.kg||0),0);
    const perHive={}; db.harvests.forEach(h=>{perHive[h.hiveCode]=(perHive[h.hiveCode]||0)+(+h.kg||0)});
    const top=Object.entries(perHive).sort((a,b)=>b[1]-a[1]).slice(0,3);
    const weak=db.hives.filter(h=>h.strength==='weak').length;
    const varroaRisk=db.health.filter(h=>h.type.toLowerCase().includes('varroa')&&(h.varroaPer100||0)>=3).length;
    const text=`Your farm today: ${db.hives.length} hives in ${db.apiaries.length} apiaries • ${db.hives.filter(h=>h.status==='active').length} active, ${weak} weak • ${kg.toFixed(1)} kg honey recorded • Income ${inc.toLocaleString()} DZD, expenses ${exp.toLocaleString()} DZD, net ${(inc-exp).toLocaleString()} DZD. Cost per kg (expenses ÷ recorded kg): ${kg? Math.round(exp/kg).toLocaleString()+' DZD/kg':'— (no harvest recorded)'}. Top producers: ${top.map(x=>x[0]+' ('+x[1].toFixed(1)+' kg)').join(', ')||'none yet'}. ${varroaRisk? varroaRisk+' hive(s) at/above Varroa risk level — re-check & treat per label.':'No hive ≥3 mites/100 in health log.'} ${weak? weak+' weak colon'+(weak>1?'ies':'y')+' — priority: feed check, queen status, Varroa test.':''}`;
    return {level:'recommendation',title:'Farm analysis (from your records)',text,sources:'Computed live from your Smart Bee Farm data. Recommendations only — verify hive by hive in the field.'};
  }
  function farmReport(db){
    const inc=db.transactions.filter(x=>x.kind==='income').reduce((s,x)=>s+(+x.amount||0),0);
    const exp=db.transactions.filter(x=>x.kind==='expense').reduce((s,x)=>s+(+x.amount||0),0);
    const kg=db.harvests.reduce((s,x)=>s+(+x.kg||0),0);
    const lines=[
      `SMART BEE FARM — FARM REPORT (${new Date().toLocaleDateString()})`,
      `Apiaries: ${db.apiaries.length} | Hives: ${db.hives.length} (${db.hives.filter(h=>h.status==='active').length} active)`,
      `Honey recorded: ${kg.toFixed(1)} kg across ${db.harvests.length} harvests`,
      `Income: ${inc.toLocaleString()} DZD | Expenses: ${exp.toLocaleString()} DZD | NET: ${(inc-exp).toLocaleString()} DZD`,
      `Outstanding customer balances: ${db.sales.filter(s=>s.paymentStatus!=='paid').reduce((s,x)=>s+((x.amount||0)-(x.paidAmount||0)),0).toLocaleString()} DZD`,
      `Health alerts: ${db.health.filter(h=>h.severity==='high').length} high-severity record(s)`,
      `Weak colonies: ${db.hives.filter(h=>h.strength==='weak').map(h=>h.code).join(', ')||'none'}`,
      ``,`Top harvests:`, ...[...db.harvests].sort((a,b)=>b.kg-a.kg).slice(0,5).map(h=>` • ${h.hiveCode} — ${h.kg} kg ${h.product} (${h.date})`),
      ``,`— Generated by Smart Bee AI Assistant. Figures from farm records; field-verify before decisions.`
    ];
    return {level:'recommendation',title:'Farm report',text:lines.join('\n'),sources:'Generated report — open Reports page for PDF/Excel exports.'};
  }
  // ---- Article retrieval: answers from the texts given in the app (Learn articles, glossary, research records) ----
  const STOP=new Set(('the and for with that this these those from have has had are was were is be been being you your my me please tell say says about what which who whom whose how when where why can could should would will shall may might must does did done do not no yes any some more most other into onto than then them they their there here also just only very much many well much info information find search show give given article articles text texts document documents learn learning know need want like use used using over under between'.split(' ')).concat('les des une pour avec dans sur par est sont que qui quoi comment pourquoi quand aux du au de la le et ou en ce cette ces son sa ses leur leurs nous vous ils elles être avoir fait faire plus moins très bien tout tous toute toutes info informations article articles texte textes document documents trouver chercher donner donne donnez moi svp merci apprendre savoir besoin'.split(' ')).concat('في من على عن إلى الى ما ماذا هل هو هي مع هذا هذه ذلك تلك التي الذي الذين كيف لماذا متى أين و أو ثم كل بعض عن عند قد كان كانت يكون تكون ليس لا نعم من فضلك أريد أريد أن أعرف معلومة معلومات مقال مقالات نص نصوص ابحث ابحثي أعطني اعطني درس دروس'.split(' ')));
  function tokens(s){ return (String(s||'').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>w.length>=3&&!STOP.has(w)); }
  function countHits(tk,text){ const ws=(String(text||'').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]); let n=0; for(const w of ws) if(tk.includes(w)) n++; return n; }
  function articleDocs(db){
    const docs=[];
    const kb=(typeof window!=='undefined'&&window.KB)||{};
    (kb.articles||[]).forEach(a=>docs.push({section:'Learn & Education → Articles',title:a.title,text:a.body,kind:'article'}));
    (kb.glossary||[]).forEach(g=>docs.push({section:'Glossary',title:g.term,text:g.def,kind:'glossary'}));
    ((db&&db.research)||[]).forEach(r=>docs.push({section:'Research records',title:r.title,text:[r.topic,r.outcome,r.notes].filter(Boolean).join(' '),kind:'research'}));
    return docs;
  }
  function searchArticles(q,db){
    const tk=tokens(q); if(!tk.length) return [];
    return articleDocs(db).map(d=>{
      const titleHits=countHits(tk,d.title), bodyHits=countHits(tk,d.text);
      const covered=tk.filter(w=>countHits([w],d.title+d.text)>0).length;
      const score=titleHits*5+bodyHits*2+covered*3;
      return {d,score,covered};
    }).filter(x=>x.score>=4&&x.covered>=Math.min(1,Math.ceil(tk.length/2))).sort((a,b)=>b.score-a.score);
  }
  function snippet(text,words,name){
    const s=String(text||''); if(s.length<=420) return s;
    const low=s.toLowerCase(); let pos=-1;
    for(const w of words){ const p=low.indexOf(w); if(p>=0&&(pos<0||p<pos)) pos=p; }
    const start=Math.max(0,pos-120); const end=Math.min(s.length,start+420);
    return (start>0?('… '+s.slice(start,end).trim()):s.slice(0,end).trim())+(end<s.length?' …':'');
  }
  function answerFromArticles(q,db){
    const hits=searchArticles(q,db); if(!hits.length) return null;
    const top=hits[0], tk=tokens(q);
    const body=top.d.kind==='glossary'?top.d.text:snippet(top.d.text,tk,top.d.title);
    const more=hits.slice(1,3).map(h=>h.d.title);
    return {level:top.d.kind==='article'?'established':top.d.kind==='glossary'?'established':'recommendation',title:'📖 '+top.d.title,text:body,sources:'Retrieved from '+top.d.section+' (given text).'+(more.length?' See also: '+more.join('; ')+'.':''),retrieved:true};
  }
  function answer(q,db){
    const s=(q||'').toLowerCase();
    if(/\b(article|articles|document|documents|text|texts|retrieve|search)\b|recherche|texte|document|مقال|مقالات|نص|ابحث/.test(s)){ const art=answerFromArticles(q,db); if(art) return art; }
    if(/report|rapport|تقرير/.test(s)) return farmReport(db);
    if(/analy|profit|cost|money|finance|ربح|تكلفة|تحليل/.test(s)) return farmAnalysis(db);
    if(/season|month|now|today|موسم|شهر|maintenant|saison|quand/.test(s)) return seasonalAdvice(new Date().getMonth());
    for(const e of KNOWLEDGE){
      if(e.k.some(k=>s.includes(k))){
        if(e.title.endsWith('economics')) return farmAnalysis(db);
        return e;
      }
    }
    if(/hello|سلام|bonjour|مرحبا/.test(s)) return {level:'established',title:'Hello',text:'Hello! I am the Smart Bee assistant. Ask me about Varroa, queens, swarming, feeding, Algerian bees (sahariensis/telliana), honey, or type "analyse my farm" / "generate report" / "seasonal advice". I always label answers: Established science vs Recommendation vs Uncertain (needs diagnosis).',sources:'On-device assistant — no data leaves your phone/browser.'};
    if(/thank|شكرا|merci/.test(s)) return {level:'established',title:'You are welcome',text:'You are welcome! Keep recording inspections and Varroa counts — good records make every future recommendation better.',sources:''};
    const art=answerFromArticles(q,db); if(art) return art;
    return {level:'uncertain',title:'I cannot answer this reliably yet',text:`I don't have a well-established answer for "${q}". This may need a veterinarian, lab, or local extension officer (DSA / ITDAS). Try rephrasing, ask about: varroa, queen, swarm, feeding, sahariensis, honey, winter, inspection, foulbrood, nosema, pollination, or search the articles, glossary and research records. You can also type "analyse my farm".`,sources:'UNCERTAIN — I will not guess a diagnosis or dose. Consult a professional for hive-level decisions.'};
  }
  const SUGGESTIONS=['Analyse my farm','Generate farm report','Seasonal advice for this month','What is Varroa and when to treat?','Tell me about the Saharan bee','Search the articles: brood pattern gaps','Search the articles: citrus honey from blossom to jar','Honey moisture & quality'];
  return {answer, farmAnalysis, farmReport, seasonalAdvice, searchArticles, answerFromArticles, SUGGESTIONS, KNOWLEDGE};
})();
