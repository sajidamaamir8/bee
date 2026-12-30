// Algerian beekeeping knowledge content: species, diseases, flowering calendar, glossary, courses, quizzes
window.KB = {
  wilayas:['Adrar (01)','Chlef (02)','Laghouat (03)','Oum El Bouaghi (04)','Batna (05)','Béjaïa (06)','Biskra (07)','Béchar (08)','Blida (09)','Bouïra (10)','Tamanrasset (11)','Tébessa (12)','Tlemcen (13)','Tiaret (14)','Tizi Ouzou (15)','Alger (16)','Djelfa (17)','Jijel (18)','Sétif (19)','Saïda (20)','Skikda (21)','Sidi Bel Abbès (22)','Annaba (23)','Guelma (24)','Constantine (25)','Médéa (26)','Mostaganem (27)','M\'Sila (28)','Mascara (29)','Ouargla (30)','Oran (31)','El Bayadh (32)','Illizi (33)','Bordj Bou Arréridj (34)','Boumerdès (35)','El Tarf (36)','Tindouf (37)','Tissemsilt (38)','El Oued (39)','Khenchela (40)','Souk Ahras (41)','Tipaza (42)','Mila (43)','Aïn Defla (44)','Naâma (45)','Aïn Témouchent (46)','Ghardaïa (47)','Relizane (48)','El M\'Ghair (49)','El Meniaa (50)','Ouled Djellal (51)','Béni Abbès (52)','In Salah (53)','In Guezzam (54)','Touggourt (55)','Djanet (56)','El Oued / Sud (57)','Timimoun (58)'],
  species:[
    {name:'Apis mellifera sahariensis',ar:'نحلة الصحراء',fr:'Abeille saharienne',origin:'Sahara & oases — Ghardaïa, Biskra, Ouargla',traits:'Golden, heat & drought adapted, excellent forager in sparse flora, can be defensive when handled poorly. Key genetic resource for climate resilience.',temper:'Defensive (handle calmly, smoke, work fast)',honey:'Good in palm-grove & desert flows'},
    {name:'Apis mellifera telliana',ar:'نحلة التلّ',fr:'Abeille tellienne',origin:'Tell & northern mountains/coast',traits:'Adapted to Mediterranean climate: wet winters, hot dry summers. Productive in citrus, rosemary, thyme flows.',temper:'Moderate',honey:'Strong production in Blida citrus belt'},
    {name:'Apis mellifera carnica',ar:'النحلة الكرنيولية',fr:'Abeille carniolienne',origin:'Central Europe (imported)',traits:'Gentle, prolific spring build-up. Less adapted to Saharan heat/dearth — performance drops under Algerian summer stress.',temper:'Very gentle',honey:'High with feeding; watch winter stores'},
    {name:'Apis mellifera ligustica',ar:'النحلة الإيطالية',fr:'Abeille italienne',origin:'Italy (imported)',traits:'Prolific, good comb builders, but poorly adapted to hot/dry dearth without constant feeding. Higher robbing propensity reported.',temper:'Gentle',honey:'High only with intensive management'},
    {name:'Apis cerana / dorsata (context)',ar:'نحل آسيوي (للمقارنة)',fr:'Abeilles asiatiques',origin:'Asia (for comparison only)',traits:'Apis cerana co-evolved with Varroa and tolerates it better — a model for breeding research. Not farmed in Algeria; shown for science comparison.',temper:'—',honey:'—'}
  ],
  castes:[
    {name:'Queen',ar:'الملكة',fr:'La reine',count:'1 per colony',life:'2–5 years',role:'Sole egg-layer (fertile females). Regulated by pheromones (queen mandibular pheromone) suppressing worker ovaries. Mates on 1–3 flights with 10–20 drones, stores sperm for years.',facts:'Up to ~2,000 eggs/day peak • 16-day development • Marked by year-colour (2026 = ? keep your own marking log in the app).'},
    {name:'Worker',ar:'الشغّالة',fr:'L\'ouvrière',count:'10,000–60,000',life:'~6 weeks (summer), months (winter)',role:'All female work: nursing, comb building, guarding, foraging. Age-based task sequence polyethism.',facts:'21-day development • Foraging starts ~day 21 • Sees UV, dances to communicate (waggle dance).'},
    {name:'Drone',ar:'الذكر',fr:'Le mâle',count:'0–2,000 (seasonal)',life:'~24 days development',role:'Males from unfertilised eggs. Only role: mate with virgin queens at drone congregation areas. No sting, no foraging.',facts:'24-day development • Expelled in autumn • Excess drone brood in worker cells = drone-laying queen / laying workers — act fast.'}
  ],
  lifecycle:[
    {stage:'Egg',days:'Days 1–3',desc:'Laid upright in cell; queen chooses fertilisation (female) or not (male). Pheromone & feeding environment begin caste determination in larvae.'},
    {stage:'Larva',days:'Days 4–8/9',desc:'Fed royal jelly (queen-destined: exclusively, all larval life; workers: royal jelly then pollen/honey mix). Rapid growth, moults several times.'},
    {stage:'Pupa (sealed brood)',days:'Worker to day 21 • Queen to day 16 • Drone to day 24',desc:'Cell capped with wax. Metamorphosis inside. Brood nest held at ~34–35°C by worker thermoregulation.'},
    {stage:'Adult',days:'Worker 6 wks summer • Queen years',desc:'Eclosion, first tasks by age. Foragers communicate food sources by waggle dance encoding direction & distance (von Frisch).'}
  ],
  diseases:[
    {name:'Varroa destructor',ar:'الفاروا',sev:'Critical',signs:'Mites on bees, deformed wings, shortened abdomen, parasitic mite syndrome, colony collapse in autumn.',action:'Monitor (sugar roll/alcohol wash). Treat by label timing: spring/autumn, respect honey-super removal & withdrawal. Re-test after treatment.'},
    {name:'American foulbrood (AFB)',ar:'لوك أمريكي',sev:'Notifiable — vet!',signs:'Ropey brood, sunken perforated cappings, coffee-bean scale, foul smell.',action:'⚠ STOP. Isolate hive, do not move equipment, contact veterinary services immediately. Lab confirmation required.'},
    {name:'European foulbrood (EFB)',ar:'لوك أوروبي',sev:'High — vet/lab',signs:'Twisted yellow-brown larvae, patchy brood, sour smell (variable).',action:'Lab ID needed. Hygiene, requeening, feeding, vet-guided treatment only.'},
    {name:'Nosema apis / ceranae',ar:'نوزيما',sev:'Moderate — lab',signs:'Dysentery, spotting, crawling bees, poor build-up. Signs overlap other stressors.',action:'Microscopy/lab. Hygiene, water quality, stress reduction. Do not self-medicate.'},
    {name:'Chalkbrood',ar:'حضنة طباشيرية',sev:'Low–moderate',signs:'Hard white/grey mummies at entrance/in cells.',action:'Improve ventilation, dryness, nutrition, queen replacement if recurrent. Lab if atypical.'},
    {name:'Wax moth (Galleria)',ar:'عثة الشمع',sev:'Storage pest',signs:'Webbing/tunnelling in stored combs, especially weak colonies.',action:'Freeze frames 48h, clean & air stores, strong colonies patrol comb.'},
    {name:'Deformed Wing Virus (DWV)',ar:'فيروس الأجنحة المشوّهة',sev:'Varroa-linked',signs:'Crumpled wings, shortened bees — usually with high Varroa load.',action:'Treat Varroa; virus follows mite control. No direct cure.'}
  ],
  calendar:[
    // month 1-12: activity, flowering, feeding, inspection, harvest, prep
    {m:1,activity:'Winter cluster (mountains) / quiet in Tell',flower:'Early rosemary (lowlands), wild mustard',feeding:'Only if stores <4 kg',inspection:'Heft hives, emergency feed check',harvest:'— (sell stored honey)',prep:'Equipment repair, order foundation/queens'},
    {m:2,activity:'Brood rearing resumes (lowlands)',flower:'Rosemary, almond, early wildflowers',feeding:'Light colonies only',inspection:'First full check late Feb (>15°C)',harvest:'—',prep:'Varroa baseline count; citrus supers ready'},
    {m:3,activity:'Rapid build-up — CRITICAL',flower:'Citrus bud → bloom starts, rosemary, thyme (low)',feeding:'Avoid — may encourage swarming',inspection:'Weekly; equalise, super early',harvest:'Citrus starts late Mar',prep:'Splits planning, queen orders'},
    {m:4,activity:'Main citrus flow (Blida/Mitidja)',flower:'🍊 Orange/lime blossom (peak)',feeding:'None (flow)',inspection:'Every 7–10 days, swarm checks',harvest:'Citrus honey (check moisture)',prep:'Extractors/jars ready, storage labelled'},
    {m:5,activity:'Peak build-up & swarming',flower:'Citrus tail, rosemary, thyme, wildflowers',feeding:'Only splits/nucs',inspection:'Weekly swarm control',harvest:'Citrus + rosemary',prep:'Queen rearing, splits'},
    {m:6,activity:'Main harvest judgement',flower:'Thyme, lavender (mountains), eucalyptus?',feeding:'Post-harvest check stores',inspection:'Pre-harvest moisture checks',harvest:'Main mountain honey',prep:'Storage hygiene, market prep'},
    {m:7,activity:'Dearth begins (Tell)',flower:'Sparse — mountain thyme continues',feeding:'Watch stores; feed only critical',inspection:'Minimal; robbing watch',harvest:'Late mountain flows',prep:'Autumn Varroa plan — buy treatment now'},
    {m:8,activity:'Dearth & heat',flower:'Palm (south), sparse Tell',feeding:'Emergency only',inspection:'Entrance reducers, wasp watch',harvest:'Saharan flows (where present)',prep:'Queen replacement decisions'},
    {m:9,activity:'CRITICAL: winter-bee rearing',flower:'Autumn wildflowers, ivy starts',feeding:'Feed to target stores (15–20 kg Tell)',inspection:'Varroa treat + verify; queen check',harvest:'Autumn honey',prep:'Winter configuration, mouse guards'},
    {m:10,activity:'Autumn flow & tightening',flower:'Eucalyptus, ivy, sidr starts (some regions)',feeding:'Final top-up early Oct',inspection:'Last Varroa verification',harvest:'Sidr premium (regional)',prep:'Record season totals'},
    {m:11,activity:'Cluster forms (mountains)',flower:'Late ivy, rosemary flush (south)',feeding:'No opening below 10°C',inspection:'Weight checks only',harvest:'Sell premium/winter stock',prep:'Annual review, breed from best'},
    {m:12,activity:'Winter / market season',flower:'Mild-day pollen (lowlands)',feeding:'Fondant emergency only',inspection:'Minimal disturbance',harvest:'—',prep:'Plan next season, backup data'}
  ],
  honeyVarieties:[
    {name:'Citrus honey',ar:'عسل الحمضيات',region:'Blida / Mitidja',season:'Apr–May',profile:'Light, floral, fast-crystallising. Algeria\'s flagship export honey.'},
    {name:'Rosemary honey',ar:'عسل إكليل الجبل',region:'Coast & mountains',season:'Feb–May',profile:'Pale, herbal-balsamic, slow crystallisation.'},
    {name:'Thyme / Mountain honey',ar:'عسل الزعتر / الجبل',region:'Djurdjura, Aurès, Atlas',season:'May–Jul',profile:'Amber, aromatic, mineral notes. Premium.'},
    {name:'Sidr honey',ar:'عسل السدر',region:'Various (regional)',season:'Oct–Nov',profile:'Dark, rich, highest price per kg in Maghreb markets.'},
    {name:'Saharan / Palm grove honey',ar:'عسل الصحراء',region:'Ghardaïa, Biskra, Ouargla',season:'Variable',profile:'Produced by heat-adapted sahariensis bees; scarce & prized.'}
  ],
  glossary:[
    {term:'Apiary',ar:'منحل',fr:'Rucher',def:'Location where hives are kept.'},
    {term:'Brood nest',ar:'عش الحضنة',fr:'Couvain',def:'Area where brood is reared, kept at ~35°C.'},
    {term:'Super',ar:'عاسلة / طابق عسل',fr:'Hausse',def:'Box added for honey storage above brood box.'},
    {term:'Frames',ar:'إطارات',fr:'Cadres',def:'Removable frames holding comb.'},
    {term:'Queen cell',ar:'بيت ملكي',fr:'Cellule royale',def:'Large peanut-shaped cell where a queen is reared.'},
    {term:'Swarm',ar:'سرب / طرد',fr:'Essaim',def:'Group of bees leaving with old queen to found new colony.'},
    {term:'Nectar flow (miellée)',ar:'جريان الرحيق',fr:'Miellée',def:'Period when flowers secrete abundant nectar.'},
    {term:'Varroa count',ar:'عد الفاروا',fr:'Comptage Varroa',def:'Mites per 100 bees (sugar roll / alcohol wash).'},
    {term:'Oxalic acid',ar:'حمض الأكساليك',fr:'Acide oxalique',def:'Varroa treatment (vapour/dribble) — label & safety only.'},
    {term:'Therapy window',ar:'نافذة العلاج',fr:'Fenêtre de traitement',def:'Timing when treatment is effective & legal (no honey supers).'},
    {term:'Dearth',ar:'فترة شحّ غذائي',fr:'Disette',def:'Period with little forage; robbing & starvation risk.'},
    {term:'Waggle dance',ar:'رقصة الاهتزاز',fr:'Danse frétillante',def:'Figure-8 dance encoding direction/distance to food.'},
    {term:'Propolis',ar:'البروبوليس / العكبر',fr:'Propolis',def:'Resin collected by bees; antimicrobial glue/sealant.'},
    {term:'Pollen load',ar:'حمولة حبوب اللقاح',fr:'Pelote de pollen',def:'Pollen baskets on hind legs of returning foragers — sign of active flow.'},
    {term:'Winter cluster',ar:'عنقود الشتاء',fr:'Grappe hivernale',def:'Bees cluster & shiver to retain heat in cold.'},
    {term:'Supersede',ar:'استبدال الملكة',fr:'Remplacer la reine',def:'Colony rears new queen to replace failing old queen.'}
  ],
  courses:[
    {title:'Bee Biology & Colony Organisation',level:'Beginner',lessons:6,desc:'Castes, life cycle, communication, thermoregulation. Includes sahariensis/telliana comparison.',duration:'2 h'},
    {title:'Hive Inspection Masterclass',level:'Beginner–Intermediate',lessons:8,desc:'Step-by-step inspection, reading brood pattern, recording in the app.',duration:'3 h'},
    {title:'Varroa Integrated Management',level:'Intermediate',lessons:7,desc:'Monitoring, thresholds, biotechnical + treatment options, resistance management.',duration:'3.5 h'},
    {title:'Algerian Honey Marketing & Accounting',level:'All levels',lessons:5,desc:'Citrus/thyme/sidr positioning, pricing in DZD, costs per kg, customer management.',duration:'2 h'},
    {title:'Research Methods for Students',level:'Student',lessons:6,desc:'Experimental hives, controls, stats basics, writing up colony trials.',duration:'4 h'}
  ],
  quizzes:[
    {title:'Bee Biology Basics',questions:[
      {q:'How long is worker development (egg to adult)?',opts:['12 days','21 days','24 days','30 days'],a:1,explain:'Worker = 21 days (egg 3 + larva ~6 + pupa ~12). Queen 16, drone 24.'},
      {q:'What determines a queen vs worker?',opts:['Genetics','Diet (royal jelly quantity/duration)','Cell size only','Temperature alone'],a:1,explain:'Female larvae fed royal jelly throughout become queens — environmental, epigenetic.'},
      {q:'A colony with Varroa at 4 mites/100 bees in May needs…',opts:['Ignore it','Plan/execute treatment per label & re-test','Feed sugar','Add a super'],a:1,explain:'>3/100 in spring/summer = treatment indicated (COLOSS-style thresholds). Always re-test.'},
      {q:'Which bee is native & heat-adapted in Ghardaïa?',opts:['A. m. ligustica','A. m. sahariensis','A. dorsata','A. cerana'],a:1,explain:'Sahariensis is the Saharan subspecies.'},
      {q:'Best first step if foulbrood is suspected?',opts:['Shake bees into new box','Move frames to healthy hives','Isolate, stop moving equipment, call vet','Feed antibiotics immediately'],a:2,explain:'Isolate + professional/lab diagnosis. Never spread suspect equipment.'},
      {q:'Honey moisture above ~19% risks…',opts:['Crystallisation only','Fermentation','Darkening','Nothing'],a:1,explain:'High moisture → yeast fermentation. Harvest capped/ripe frames, measure.'},
      {q:'Waggle dance encodes…',opts:['Queen age','Direction & distance to food','Varroa count','Honey price'],a:1,explain:'Angle = direction vs sun; waggle duration ~ distance (von Frisch).'},
      {q:'September in Algeria is critical because…',opts:['Citrus bloom','Winter bees are reared; Varroa control now decides survival','Swarm season','Wax moth season only'],a:1,explain:'Long-lived winter bees are raised Sep–Oct healthy colonies need low Varroa then.'},
      {q:'Drones come from…',opts:['Fertilised eggs','Unfertilised eggs','Larvae fed pollen','Old queen only'],a:1,explain:'Haplodiploid: unfertilised → male.'},
      {q:'First citrus flow in Blida is typically…',opts:['January','April','August','November'],a:1,explain:'Late March–April orange blossom — Algeria\'s main flow.'}
    ]},
    {title:'Farm Finance & Records',questions:[
      {q:'Cost per kg = ?',opts:['Income ÷ hives','Expenses ÷ kg harvested','Price − profit','Sales ÷ customers'],a:1,explain:'Total production costs ÷ kg produced. Track in Finance module.'},
      {q:'Net profit = ?',opts:['Income − expenses','Income + expenses','Sales − stock','kg × price'],a:0,explain:'Revenue minus all costs (feed, treatment, labour, transport…).'},
      {q:'Why record hive-level harvests?',opts:['Tax only','Identify best breeders & compare seasons','For photos','No reason'],a:1,explain:'Selection & learning: your best hives are your future queens.'}
    ]}
  ],
  articles:[
    {title:'Why Algerian local bees matter in a warming climate',type:'Article',mins:6,body:'Apis mellifera sahariensis evolved under Saharan heat and scarce forage; telliana under Mediterranean seasonality. Research and farmer experience converge: locally selected queens sustain foraging and brood rearing under stress better than unadapted imports, with less feeding. The practical lesson is not romanticism — it is selection: breed from your calmest, most productive, lowest-Varroa local colonies, keep records per hive, and avoid flooding apiaries with imported queens of unknown adaptation. Genetic diversity within local populations is itself insurance.'},
    {title:'Reading a brood frame like a scientist',type:'Article',mins:8,body:'A solid brood pattern (≥85–90% cells filled in brood area) signals a fertile queen, good nutrition and low disease. Gaps can mean: old queen, inbreeding (diploid drones removed by workers → shotgun pattern), chilling, or disease. Always pair pattern reading with Varroa count and store assessment before concluding. Photograph frames for research records — the Research module lets students attach outcome notes to each trial.'},
    {title:'Citrus honey of Blida: from blossom to jar',type:'Video tutorial (text)',mins:10,body:'Orange blossom (late March–April) gives light, floral honey that crystallises quickly. Steps: position hives before bloom, super early, check swarm weekly, harvest only ripe capped frames (moisture ≤18.5% target), extract hygienically, settle, jar, label with harvest date/apiary. Record kg per hive — the app\'s Production module compares seasons automatically.'},
    {title:'Varroa thresholds — evidence vs habit',type:'Scientific brief',mins:7,body:'Thresholds (~3 mites/100 bees in summer, ~1–2 before winter) summarise decades of colony-loss studies: above them, virus load and winter-bee damage rise sharply. But thresholds are population guides, not guarantees for an individual hive — a count of 2.8 with DWV signs is an emergency, while 3.2 in a booming colony still demands action. Monitor monthly in season; treat by label; verify by re-counting 2–3 weeks later. Record every count in Health module.'}
  ],
  // ===== Bee forage map of Algeria (grazing areas + honeybee plants) =====
  // Zones only — labels are guides; verify flowering/harvest locally.
  beeZones:[
    {id:'z-citrus',name:'Citrus belt — Mitidja & Blida',nameFr:"Ceinture agrumicole — Mitidja & Blida",nameAr:'حزام الحمضيات — المتيجة والبليدة',color:'#f5a623',lat:36.55,lon:2.95,approx:'~36.0–36.8°N, 2.2–3.6°E',bee:'Apis mellifera telliana',beeAr:'نحلة التلّ',honeys:['Citrus honey','Rosemary honey'],climate:'Mediterranean; mild winters, hot dry summers, irrigation in groves',note:'Flagship spring flow. Move colonies in BEFORE late March; watch super space and swarm checks during bloom.'},
    {id:'z-east-coast',name:'East coast & humid Tell',nameFr:'Côte Est & Tell humide',nameAr:'الساحل الشرقي والتل الرطب',color:'#7fb069',lat:36.50,lon:6.60,approx:'~36.3–37.0°N, 5.0–7.5°E',bee:'Apis mellifera telliana',beeAr:'نحلة التلّ',honeys:['Citrus honey','Acacia (robinia) honey','Wildflower honey'],climate:'Humid Mediterranean; wetter winters, lush spring flora',note:'Long spring forage, but damp springs raise chalkbrood risk — ventilate and keep colonies strong.'},
    {id:'z-constantine',name:'Constantine high plains & hills',nameFr:'Hauts plateaux & collines de Constantine',nameAr:'هضاب وتلال قسنطينة',color:'#b7c99a',lat:35.95,lon:6.85,approx:'~35.8–36.6°N, 5.6–7.2°E',bee:'Apis mellifera telliana',beeAr:'نحلة التلّ',honeys:['Wildflower honey','Thyme honey'],climate:'Continental; cold winters, warm summers, altitude 500–1,200 m',note:'Mixed wildflower and thyme flows; winter stores and mouse guards matter more than on the coast.'},
    {id:'z-west',name:'West Tell — Tlemcen & Oran',nameFr:'Tell Ouest — Tlemcen & Oran',nameAr:'التل الغربي — تلمسان ووهران',color:'#e9c46a',lat:35.35,lon:-0.55,approx:'~34.8–35.8°N, 1.5°W–0.5°E',bee:'Apis mellifera telliana',beeAr:'نحلة التلّ',honeys:['Rosemary honey','Citrus honey','Thyme honey'],climate:'Semi-arid Mediterranean; mild coastal winter, drier interior',note:'Rosemary scrub and coastal citrus; inland summer dearth arrives early — plan Varroa control from July.'},
    {id:'z-djurdjura',name:'Djurdjura — Kabylie & Atlas mountains',nameFr:'Djurdjura — Kabylie & Atlas',nameAr:'جرجرة — القبائل والأطلس',color:'#3a9e6b',lat:36.45,lon:4.35,approx:'~36.0–36.8°N, 3.8–5.2°E',bee:'Apis mellifera telliana',beeAr:'نحلة التلّ',honeys:['Mountain / Thyme honey','Chestnut honey','Wildflower honey'],climate:'Mountain; cold snowy winters, cool summers, 900–2,300 m',note:'Thyme, lavender and chestnut flows May–July. Altitude delays bloom by weeks — scout before moving.'},
    {id:'z-aures',name:'Aurès & eastern Atlas',nameFr:'Aurès & Atlas oriental',nameAr:'الأوراس والأطلس الشرقي',color:'#8a9a5b',lat:35.45,lon:6.05,approx:'~34.8–35.8°N, 5.5–6.8°E',bee:'Apis mellifera telliana',beeAr:'نحلة التلّ',honeys:['Thyme honey','Mountain honey','Wildflower honey'],climate:'Mountain-steppe; cold winters, hot summers, 800–2,300 m',note:'Thyme and wild mountain flora; cedar/oak honeydew areas nearby support strong autumn build-up.'},
    {id:'z-tell-center',name:'Central Tell — Algiers to Sétif',nameFr:'Tell central — Alger à Sétif',nameAr:'التل الأوسط — الجزائر إلى سطيف',color:'#f4d35e',lat:36.35,lon:3.6,approx:'~35.6–36.9°N, 2.8–5.6°E',bee:'Apis mellifera telliana',beeAr:'نحلة التلّ',honeys:['Citrus honey','Rosemary honey','Wildflower honey'],climate:'Mediterranean to continental; 300–1,000 m',note:'Citrus plains plus rosemary hills; the classic year-round base for wall-to-wall colony management.'},
    {id:'z-hodonas',name:'Hodna basin & steppe edge (M\'Sila, Biskra)',nameFr:'Bassin du Hodna & bord de steppe',nameAr:'حوض الحضنة وحافة السهوب',color:'#d4a373',lat:35.45,lon:4.85,approx:'~34.6–35.8°N, 4.0–5.6°E',bee:'Apis mellifera telliana × sahariensis',beeAr:'نحلة التلّ × الصحراء',honeys:['Wildflower honey','Saharan / Palm grove honey'],climate:'Steppe edge; hot summers, cold winters, 200–900 m',note:'Transition zone: spring wildflowers, early-silking rosemary, then hot dearth — feed only when critical.'},
    {id:'z-steppe',name:'High steppe — Djelfa, Laghouat, El Bayadh',nameFr:'Haute steppe — Djelfa, Laghouat, El Bayadh',nameAr:'السهوب العليا — الجلفة والأغواط والبيض',color:'#e0aa6e',lat:34.30,lon:2.60,approx:'~33.4–34.9°N, 0.5–3.5°E',bee:'Apis mellifera sahariensis (steppe populations)',beeAr:'نحلة الصحراء (سلالات سهوب)',honeys:['Steppe wildflower honey','Rosemary honey'],climate:'Semi-arid steppe; very cold winters, hot summers, 700–1,100 m',note:'Sparse but clean forage (alfa, rosemary, wild thyme). Colonies are hardy; nectar flows are short — super early.'},
    {id:'z-mzab',name:'M\'Zab valley — Ghardaïa (Saharan classic)',nameFr:'Vallée du M\'Zab — Ghardaïa',nameAr:'وادي ميزاب — غرداية',color:'#e76f51',lat:32.5,lon:3.65,approx:'~32.0–33.0°N, 3.0–4.2°E',bee:'Apis mellifera sahariensis',beeAr:'نحلة الصحراء',honeys:['Saharan / Palm grove honey'],climate:'Saharan; extreme heat, scarce rain, palm groves & wadis 300–800 m',note:'Heat-adapted sahariensis. Shade, water and ventilation are survival tools; forage is patchy around oases.'},
    {id:'z-deep-south',name:'Deep Sahara — Tamanrasset, Illizi, Djanet',nameFr:'Sahara profond — Tamanrasset, Illizi, Djanet',nameAr:'الصحراء العميقة — تمنراست وإليزي وجانت',color:'#c97b4a',lat:24.8,lon:8.2,approx:'~23–27°N, 5–11°E',bee:'Apis mellifera sahariensis',beeAr:'نحلة الصحراء',honeys:['Saharan / Palm grove honey'],climate:'Hyper-arid Sahara; very hot, oases and mountain wadis (Hoggar/Tassili)',note:'Beekeeping is oasis-based and specialist. Local bees tolerate heat that defeats imports; never move northern colonies here untested.'},
    {id:'z-sidrs',name:'Sidr & jujube pockets (scattered)',nameFr:'Poches de jujubier (éparses)',nameAr:'جيوب السدر (متفرقة)',color:'#9a6206',lat:34.05,lon:3.30,approx:'Scattered pockets, mostly Tell & northern Sahara',bee:'Local telliana / sahariensis (by site)',beeAr:'محلية حسب الموقع',honeys:['Sidr honey'],climate:'Varie — sidr (Ziziphus) pockets in warm valleys & oases',note:'Premium dark honey Oct–Nov. Sidr is localised: confirm a real stand within flight range (~3 km) before chasing it.'}
  ],
  beePlants:[
    {name:'Orange / Citrus',nameFr:'Oranger / agrumes',nameAr:'برتقال / حمضيات',latin:'Citrus × sinensis & spp.',emoji:'🍊',zone:'z-citrus,z-west,z-tell-center,z-east-coast',honey:'Citrus honey',bee:'telliana',season:'Late Mar–Apr (peak)',flow:'Nectar + pollen',forage:5,note:'Algeria\'s flagship spring flow around Blida/Mitidja. Light, floral honey; crystallises fast. Position hives before bloom.'},
    {name:'Rosemary',nameFr:'Romarin',nameAr:'إكليل الجبل',latin:'Salvia rosmarinus',emoji:'🌿',zone:'z-citrus,z-west,z-tell-center,z-hodonas,z-steppe,z-east-coast',honey:'Rosemary honey',bee:'telliana',season:'Feb–May',flow:'Nectar + pollen',forage:4,note:'Pale, herbal-balsamic honey; slow crystallisation. Hardy scrub on hills and steppe edge.'},
    {name:'Thyme',nameFr:'Thym',nameAr:'زعتر',latin:'Thymus spp.',emoji:'🌱',zone:'z-djurdjura,z-aures,z-constantine,z-west',honey:'Thyme / Mountain honey',bee:'telliana',season:'May–Jul',flow:'Nectar',forage:5,note:'Amber, aromatic premium mountain honey. Altitude shifts bloom by weeks — scout first.'},
    {name:'Lavender',nameFr:'Lavande',nameAr:'خزامى',latin:'Lavandula spp.',emoji:'🪻',zone:'z-djurdjura,z-aures',honey:'Mountain honey',bee:'telliana',season:'Jun–Jul',flow:'Nectar + pollen',forage:4,note:'Mountain companion to thyme; good late-summer build-up before the Tell dearth.'},
    {name:'Chestnut',nameFr:'Châtaignier',nameAr:'كستناء',latin:'Castanea sativa',emoji:'🌰',zone:'z-djurdjura,z-east-coast',honey:'Chestnut honey',bee:'telliana',season:'Jun',flow:'Nectar + pollen',forage:4,note:'Dark Kabylie honey; also strong pollen for brood. Found in humid mountain forests.'},
    {name:'Sidr / Jujube',nameFr:'Jujubier (sidr)',nameAr:'سدر',latin:'Ziziphus lotus / mauritiana',emoji:'🌳',zone:'z-sidrs,z-hodonas,z-steppe,z-mzab',honey:'Sidr honey',bee:'telliana / sahariensis',season:'Oct–Nov',flow:'Nectar',forage:5,note:'Dark, rich, highest-priced honey in Maghreb markets. Localised pockets — verify a stand within ~3 km.'},
    {name:'Date palm',nameFr:'Palmier dattier',nameAr:'نخلة التمر',latin:'Phoenix dactylifera',emoji:'🌴',zone:'z-mzab,z-deep-south,z-hodonas',honey:'Saharan / Palm grove honey',bee:'sahariensis',season:'Spring (pollen)',flow:'Pollen',forage:3,note:'Mainly pollen in oases; sahariensis bees work it in extreme heat. Water & shade essential.'},
    {name:'Eucalyptus',nameFr:'Eucalyptus',nameAr:'كينا / أوكالبتوس',latin:'Eucalyptus spp.',emoji:'🌿',zone:'z-east-coast,z-tell-center,z-constantine,z-west',honey:'Eucalyptus / dark honey',bee:'telliana',season:'Sep–Mar (varies)',flow:'Nectar + pollen',forage:3,note:'Useful autumn/winter bridge flows near plantations; strong-flavoured honey.'},
    {name:'Wild mustard & crucifers',nameFr:'Moutarde sauvage & crucifères',nameAr:'خردل بري وصليبيات',latin:'Sinapis / Brassica spp.',emoji:'🌼',zone:'z-citrus,z-tell-center,z-east-coast,z-constantine',honey:'Wildflower honey',bee:'telliana',season:'Jan–Apr',flow:'Pollen + nectar',forage:3,note:'Early-season pollen booster in Tell fields and fallows; keeps brood going before citrus.'},
    {name:'Borage',nameFr:'Bourrache',nameAr:'لسان الثور',latin:'Borago officinalis',emoji:'💙',zone:'z-east-coast,z-tell-center,z-constantine',honey:'Wildflower honey',bee:'telliana',season:'Mar–May',flow:'Nectar + pollen',forage:4,note:'Excellent bee plant in humid Tell gardens and field margins.'},
    {name:'Alfalfa / Lucerne',nameFr:'Luzerne',nameAr:'فصة / برسيم حجازي',latin:'Medicago sativa',emoji:'🍀',zone:'z-constantine,z-hodonas,z-steppe',honey:'Wildflower honey',bee:'telliana / sahariensis',season:'Apr–Aug (irrigated)',flow:'Nectar + pollen',forage:3,note:'Irrigated forage crops (also sainfoin in high plains) bridge the early-summer gap.'},
    {name:'Ivy',nameFr:'Lierre',nameAr:'لبلاب',latin:'Hedera helix',emoji:'🍃',zone:'z-djurdjura,z-east-coast,z-tell-center',honey:'Autumn stores',bee:'telliana',season:'Sep–Oct',flow:'Nectar + pollen',forage:3,note:'Late autumn feed that tops up winter stores; watch that supers intended for harvest are off.'}
  ],
  // ===== Map layers: grazing/forage, water, pollution / fire / drought risk =====
  // IMPORTANT: indicative guide layers (approximate centres & radii). They are NOT official
  // monitoring data — verify locally with DSA / forest services / water authorities before acting.
  mapLayers:{
    grazing:[
      {id:'gz-mitidja',name:'Mitidja citrus plains',lat:36.50,lon:2.85,rKm:45,zone:'z-citrus',note:'Irrigated citrus groves — main spring nectar flow. Confirm spray schedules with growers; never place hives where insecticide is applied during bloom.'},
      {id:'gz-blida-rosemary',name:'Blida Atlas rosemary hills',lat:36.42,lon:2.70,rKm:35,zone:'z-citrus',note:'Rosemary scrub on Atlas slopes; reliable Feb–May flow and pollen before citrus.'},
      {id:'gz-djurdjura',name:'Djurdjura thyme & chestnut slopes',lat:36.45,lon:4.35,rKm:50,zone:'z-djurdjura',note:'Thyme, lavender and chestnut flows May–July. Altitude shifts bloom by weeks — scout before moving.'},
      {id:'gz-kabylie-coast',name:'Kabylie coastal scrub & citrus',lat:36.78,lon:5.00,rKm:45,zone:'z-east-coast',note:'Coastal maquis and citrus; long spring forage, damp springs — watch chalkbrood.'},
      {id:'gz-collo',name:'Collo coastal maquis',lat:36.90,lon:6.55,rKm:40,zone:'z-east-coast',note:'Dense coastal scrub and forest edge; strong spring build-up forage.'},
      {id:'gz-constantine',name:'Constantine wildflower hills',lat:36.15,lon:6.75,rKm:55,zone:'z-constantine',note:'Wildflower-rich hills and field margins; thyme patches on dry slopes.'},
      {id:'gz-aures',name:'Aurès thyme & cedar slopes',lat:35.45,lon:6.05,rKm:60,zone:'z-aures',note:'Mountain thyme and cedar/oak honeydew context; cold winters — ensure stores.'},
      {id:'gz-hodna',name:'Hodna spring steppe',lat:35.45,lon:4.85,rKm:65,zone:'z-hodonas',note:'Spring wildflowers on steppe edge; short flow, then hot dearth — super early.'},
      {id:'gz-alfa-steppe',name:'Alfa steppe — Djelfa / Laghouat',lat:34.30,lon:2.60,rKm:80,zone:'z-steppe',note:'Sparse but clean forage (alfa, rosemary, wild thyme); colonies hardy, flows short.'},
      {id:'gz-tlemcen',name:'Tlemcen rosemary mountains',lat:35.05,lon:-1.05,rKm:50,zone:'z-west',note:'Rosemary maquis and mountain wildflowers; early inland summer dearth.'},
      {id:'gz-biskra-palms',name:'Biskra date-palm groves',lat:34.85,lon:5.75,rKm:40,zone:'z-hodonas',note:'Palm-grove forage and oasis wildflowers; sahariensis × telliana context.'},
      {id:'gz-mzab-palms',name:'M\'Zab palm groves & wadis',lat:32.50,lon:3.65,rKm:35,zone:'z-mzab',note:'Oasis forage patches for heat-adapted sahariensis; shade and water are essential.'}
    ],
    water:[
      {id:'wa-beni-haroun',name:'Beni Haroun dam area',lat:36.52,lon:6.30,type:'Dam',note:'Major reservoir (Mila). Regional water context — bees still need a clean, close drinking source at the apiary.'},
      {id:'wa-koudiat',name:'Koudiat Acerdoune dam area',lat:36.28,lon:3.70,type:'Dam',note:'Reservoir in Bouïra. Use as regional water context; provide troughs near hives in dry periods.'},
      {id:'wa-ighil-emda',name:'Ighil Emda dam area',lat:36.62,lon:4.92,type:'Dam',note:'Béjaïa reservoir in humid Kabylie; springs and streams are usually available.'},
      {id:'wa-hamiz',name:'Hamiz / Isser water system',lat:36.68,lon:3.72,type:'Dam / river',note:'Boumerdès water system; ensure hive water stays clean and unsprayed.'},
      {id:'wa-oued-fodda',name:'Oued Fodda area',lat:36.18,lon:1.35,type:'River / dam',note:'Chlef valley water; orchards and field margins nearby.'},
      {id:'wa-smb-aouda',name:'Sidi Mohammed Ben Aouda dam area',lat:35.62,lon:0.35,type:'Dam',note:'Mascara reservoir and irrigated plains.'},
      {id:'wa-beni-bahdel',name:'Beni Bahdel area',lat:35.00,lon:-1.25,type:'Dam',note:'Tlemcen water system in the western Tell.'},
      {id:'wa-fetzara',name:'Lake Fetzara',lat:36.65,lon:7.55,type:'Lake / wetland',note:'Annaba wetland; humid microclimate, rich spring flora.'},
      {id:'wa-tonga',name:'Lake Tonga (El Kala)',lat:36.90,lon:8.52,type:'Lake / wetland',note:'El Tarf wetland complex; lush coastal forage.'},
      {id:'wa-biskra',name:'Biskra oasis water',lat:34.85,lon:5.73,type:'Oasis',note:'Palm-grove wells and channels; shade and clean water are critical in heat.'},
      {id:'wa-ghardaia',name:'M\'Zab wadi & oasis water',lat:32.49,lon:3.67,type:'Oasis / wadi',note:'Wadi M\'Zab system; water is patchy — never rely on distant sources in summer.'},
      {id:'wa-ouargla',name:'Ouargla oasis water',lat:31.95,lon:5.33,type:'Oasis',note:'Saharan oasis water points; extreme heat management required.'},
      {id:'wa-in-salah',name:'In Salah oasis water',lat:27.20,lon:2.48,type:'Oasis',note:'Deep-Sahara oasis; specialist beekeeping only, local bees and water discipline.'},
      {id:'wa-tamanrasset',name:'Tamanrasset oasis water',lat:22.79,lon:5.52,type:'Oasis / wadi',note:'Hoggar oasis pockets; very sparse water — confirm before any move.'}
    ],
    pollution:[
      {id:'po-algiers',name:'Algiers — Rouiba/Reghaïa industrial corridor',lat:36.73,lon:3.38,rKm:28,zone:'z-tell-center',note:'Indicative pollution-pressure hotspot (industry + traffic). Avoid hives downwind/inside; contaminants can concentrate in wax — favour clean forage sites.'},
      {id:'po-arzew',name:'Arzew / Oran petrochemical area',lat:35.86,lon:-0.30,rKm:32,zone:'z-west',note:'Indicative hotspot (petrochemical/port industry). Keep apiaries well away from emission sources.'},
      {id:'po-skikda',name:'Skikda industrial & petrochemical area',lat:36.90,lon:6.90,rKm:28,zone:'z-east-coast',note:'Indicative hotspot — industrial emissions pressure. Scout clean forage upwind before placing hives.'},
      {id:'po-annaba',name:'Annaba industrial area',lat:36.85,lon:7.75,rKm:26,zone:'z-east-coast',note:'Indicative hotspot (steel/industry/port). Prefer rural forage sites outside the industrial belt.'},
      {id:'po-hassi',name:'Hassi R\'Mel gas field',lat:32.93,lon:3.10,rKm:45,zone:'z-mzab',note:'Gas infrastructure and flaring context (indicative). Disturbance and emissions — specialist Sahara only.'},
      {id:'po-jebel-onk',name:'Jebel Onk phosphate mines (Tébessa)',lat:34.90,lon:8.35,rKm:35,zone:'z-constantine',note:'Phosphate-mining dust pressure (indicative). Keep hives away from mine dust drift.'},
      {id:'po-cement',name:'Sour El Ghozlane cement / quarry belt',lat:36.15,lon:3.70,rKm:22,zone:'z-tell-center',note:'Cement and quarry dust pressure (indicative). Dust coats forage — choose cleaner sites.'}
    ],
    fire:[
      {id:'fi-kabylie',name:'Kabylie — Djurdjura / Babor forests',lat:36.65,lon:4.85,rKm:65,zone:'z-djurdjura',note:'Fire-prone forest/mountain belt in hot dry summers. Keep defensible space, access and water; know your evacuation route.'},
      {id:'fi-collo',name:'Collo coastal forests',lat:36.95,lon:6.55,rKm:45,zone:'z-east-coast',note:'Dense coastal forest maquis; summer fire risk — clear dry grass around hives.'},
      {id:'fi-edough',name:'Edough — Annaba hills',lat:36.82,lon:7.72,rKm:38,zone:'z-east-coast',note:'Forested hills above Annaba; high summer fire sensitivity.'},
      {id:'fi-chrea',name:'Atlas Blidéen / Chréa',lat:36.47,lon:2.82,rKm:42,zone:'z-citrus',note:'Cedar/mixed forest above Blida; keep grass cut and a water barrel at the apiary in summer.'},
      {id:'fi-theniet',name:'Theniet El Had cedar forest',lat:35.75,lon:1.95,rKm:38,zone:'z-tell-center',note:'Cedar forest fire sensitivity in drought years.'},
      {id:'fi-aures',name:'Aurès cedar forests',lat:35.40,lon:6.20,rKm:55,zone:'z-aures',note:'Remote mountain cedar forests; access and water planning are essential.'},
      {id:'fi-tlemcen',name:'Tlemcen Traras mountains',lat:34.95,lon:-1.30,rKm:55,zone:'z-west',note:'Western mountain forests; hot, dry, windy summer risk.'},
      {id:'fi-eltarf',name:'El Tarf / Aïn Draham fringe forests',lat:36.80,lon:8.55,rKm:40,zone:'z-east-coast',note:'Humid border forests that still burn in exceptional heat waves.'}
    ],
    drought:[
      {id:'dr-hodna',name:'Hodna — M\'Sila drought-prone basin',lat:35.45,lon:4.80,rKm:85,zone:'z-hodonas',note:'Chronic drought pressure and early dearth. Provide clean water at the apiary; shade and ventilation in heat.'},
      {id:'dr-steppe-djelfa',name:'Djelfa — Laghouat high steppe',lat:34.20,lon:2.70,rKm:110,zone:'z-steppe',note:'Semi-arid steppe with recurrent drought; short flows — move only with water secured.'},
      {id:'dr-steppe-west',name:'El Bayadh — Naâma steppe',lat:33.40,lon:0.20,rKm:95,zone:'z-steppe',note:'Very dry high steppe; forage collapses after poor rains.'},
      {id:'dr-biskra-pre',name:'Biskra — Ouled Djellal pre-Sahara',lat:34.60,lon:5.20,rKm:80,zone:'z-hodonas',note:'Pre-Saharan heat and water stress; oasis water points are lifelines.'},
      {id:'dr-bechar',name:'Béchar hamada (arid west)',lat:31.60,lon:-2.20,rKm:100,zone:'z-steppe',note:'Arid hamada country; beekeeping only around reliable water.'},
      {id:'dr-in-salah',name:'In Salah — Timimoun Sahara',lat:28.50,lon:1.50,rKm:130,zone:'z-mzab',note:'Hyper-arid Saharan belt; specialist oasis beekeeping with sahariensis bees.'},
      {id:'dr-deep-south',name:'Tamanrasset — Illizi deep Sahara',lat:23.80,lon:7.80,rKm:170,zone:'z-deep-south',note:'Extreme drought context; water presence defines every possible apiary site.'}
    ],
    referenceApiaries:[
      {id:'ra-blida',name:'Blida citrus apiaries',wilaya:'Blida (09)',lat:36.47,lon:2.83,zone:'z-citrus',note:'Citrus-belt reference area (town-level, indicative — not a registry).'},
      {id:'ra-tikjda',name:'Tikjda mountain apiaries',wilaya:'Bouïra (10)',lat:36.37,lon:3.90,zone:'z-djurdjura',note:'Mountain thyme context in the Djurdjura.'},
      {id:'ra-tizi',name:'Tizi Ouzou — Kabylie apiaries',wilaya:'Tizi Ouzou (15)',lat:36.72,lon:4.05,zone:'z-djurdjura',note:'Kabylie beekeeping towns; chestnut and maquis forage.'},
      {id:'ra-bejaia',name:'Béjaïa coastal apiaries',wilaya:'Béjaïa (06)',lat:36.75,lon:5.08,zone:'z-east-coast',note:'Humid coastal forage and forest edge.'},
      {id:'ra-setif',name:'Sétif high-plains apiaries',wilaya:'Sétif (19)',lat:36.19,lon:5.41,zone:'z-constantine',note:'High-plains wildflower context.'},
      {id:'ra-constantine',name:'Constantine apiaries',wilaya:'Constantine (25)',lat:36.37,lon:6.61,zone:'z-constantine',note:'Eastern hills and plains beekeeping centre.'},
      {id:'ra-batna',name:'Batna — Aurès apiaries',wilaya:'Batna (05)',lat:35.56,lon:6.17,zone:'z-aures',note:'Aurès mountain beekeeping context.'},
      {id:'ra-ghardaia',name:'Ghardaïa — M\'Zab apiaries',wilaya:'Ghardaïa (47)',lat:32.49,lon:3.67,zone:'z-mzab',note:'Saharan classic: sahariensis bees around palm groves.'},
      {id:'ra-biskra',name:'Biskra palm-grove apiaries',wilaya:'Biskra (07)',lat:34.85,lon:5.73,zone:'z-hodonas',note:'Date-palm oasis beekeeping at the steppe edge.'},
      {id:'ra-djelfa',name:'Djelfa steppe apiaries',wilaya:'Djelfa (17)',lat:34.67,lon:2.67,zone:'z-steppe',note:'Steppe reference area; secure water before moving.'},
      {id:'ra-laghouat',name:'Laghouat apiaries',wilaya:'Laghouat (03)',lat:33.80,lon:2.88,zone:'z-steppe',note:'Northern Sahara fringe beekeeping.'},
      {id:'ra-tlemcen',name:'Tlemcen mountain apiaries',wilaya:'Tlemcen (13)',lat:34.88,lon:-1.31,zone:'z-west',note:'Western Tell rosemary and mountain forage.'},
      {id:'ra-annaba',name:'Annaba — Edough apiaries',wilaya:'Annaba (23)',lat:36.88,lon:7.77,zone:'z-east-coast',note:'Coastal/Edough context — keep clear of industrial belt.'}
    ]
  }
};
