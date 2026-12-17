/* 486 工作台 · 无机化学实验室引擎（简化规则版，按课本常见反应） */
(function(global){
'use strict';

const REAGENTS = [
  { id:'HCl', name:'盐酸 HCl', conc:0.1, ions:{H:1,Cl:1}, kind:'strongAcid' },
  { id:'H2SO4', name:'硫酸 H₂SO₄', conc:0.1, ions:{H:2,SO4:1}, kind:'strongAcid' },
  { id:'HNO3', name:'硝酸 HNO₃', conc:0.1, ions:{H:1,NO3:1}, kind:'strongAcid' },
  { id:'HAc', name:'醋酸 HAc', conc:0.1, ions:{HAc:1}, kind:'weakAcid' },
  { id:'NaOH', name:'氢氧化钠 NaOH', conc:0.1, ions:{Na:1,OH:1}, kind:'strongBase' },
  { id:'NH3', name:'氨水 NH₃·H₂O', conc:0.2, ions:{NH3:1}, kind:'weakBase' },
  { id:'NH4Cl', name:'氯化铵 NH₄Cl', conc:0.1, ions:{NH4:1,Cl:1} },
  { id:'FeCl3', name:'三氯化铁 FeCl₃', conc:0.1, ions:{Fe3:1,Cl:3} },
  { id:'FeSO4', name:'硫酸亚铁 FeSO₄', conc:0.1, ions:{Fe2:1,SO4:1} },
  { id:'CuSO4', name:'硫酸铜 CuSO₄', conc:0.5, ions:{Cu2:1,SO4:1} },
  { id:'ZnSO4', name:'硫酸锌 ZnSO₄', conc:0.5, ions:{Zn2:1,SO4:1} },
  { id:'AgNO3', name:'硝酸银 AgNO₃', conc:0.1, ions:{Ag:1,NO3:1} },
  { id:'NaCl', name:'氯化钠 NaCl', conc:0.1, ions:{Na:1,Cl:1} },
  { id:'Na2SO4', name:'硫酸钠 Na₂SO₄', conc:0.1, ions:{Na:2,SO4:1} },
  { id:'Na2CO3', name:'碳酸钠 Na₂CO₃', conc:0.1, ions:{Na:2,CO3:1} },
  { id:'NaHCO3', name:'碳酸氢钠 NaHCO₃', conc:0.1, ions:{Na:1,HCO3:1} },
  { id:'Na2S', name:'硫化钠 Na₂S', conc:0.1, ions:{Na:2,S:1} },
  { id:'KI', name:'碘化钾 KI', conc:0.1, ions:{K:1,I:1} },
  { id:'KBr', name:'溴化钾 KBr', conc:0.1, ions:{K:1,Br:1} },
  { id:'KSCN', name:'硫氰酸钾 KSCN', conc:0.1, ions:{K:1,SCN:1} },
  { id:'PbNO3', name:'硝酸铅 Pb(NO₃)₂', conc:0.02, ions:{Pb:1,NO3:2} },
  { id:'BaCl2', name:'氯化钡 BaCl₂', conc:0.1, ions:{Ba:1,Cl:2} },
  { id:'CaCl2', name:'氯化钙 CaCl₂', conc:0.1, ions:{Ca:1,Cl:2} },
  { id:'MgCl2', name:'氯化镁 MgCl₂', conc:0.1, ions:{Mg:1,Cl:2} },
  { id:'K2CrO4', name:'铬酸钾 K₂CrO₄', conc:0.1, ions:{K:2,CrO4:1} },
  { id:'K2Cr2O7', name:'重铬酸钾 K₂Cr₂O₇', conc:0.05, ions:{K:2,Cr2O7:1} },
  { id:'KMnO4', name:'高锰酸钾 KMnO₄', conc:0.01, ions:{K:1,MnO4:1} },
  { id:'H2O2', name:'过氧化氢 H₂O₂(3%)', conc:1, ions:{H2O2:1} },
  { id:'Na2C2O4', name:'草酸钠 Na₂C₂O₄', conc:0.05, ions:{Na:2,C2O4:1} },
  { id:'Zn', name:'锌片 Zn', conc:0, ions:{Zn:1}, solid:true, kind:'metal' },
  { id:'Cu', name:'铜片 Cu', conc:0, ions:{}, solid:true, kind:'metal', metal:'Cu' },
  { id:'Fe', name:'铁钉 Fe', conc:0, ions:{}, solid:true, kind:'metal', metal:'Fe' },
  { id:'gelatin', name:'明胶溶液(0.5%)', conc:0, ions:{}, special:'gelatin' },
  { id:'water', name:'蒸馏水', conc:0, ions:{}, special:'water' },
  { id:'hotwater', name:'沸水（加热）', conc:0, ions:{}, special:'hotwater' },
  { id:'oil', name:'菜籽油', conc:0, ions:{}, special:'oil' },
  { id:'soap', name:'洗洁精', conc:0, ions:{}, special:'soap' },
  { id:'soil', name:'土壤', conc:0, ions:{}, special:'soil' }
  ,{ id:'CCl4', name:'四氯化碳 CCl₄', conc:0, ions:{}, special:'ccl4' }
  ,{ id:'benzene', name:'苯 C₆H₆', conc:0, ions:{}, special:'benzene' }
  ,{ id:'ethanol', name:'乙醇 C₂H₅OH', conc:0, ions:{}, special:'miscible' }
  ,{ id:'litmus', name:'石蕊溶液', conc:0, ions:{}, special:'litmus' }
  ,{ id:'phenol', name:'酚酞溶液', conc:0, ions:{}, special:'phenolphthalein' }
  ,{ id:'MO', name:'甲基橙', conc:0, ions:{}, special:'methylorange' }
  ,{ id:'NiSO4', name:'硫酸镍 NiSO₄', conc:0.1, ions:{Ni2:1,SO4:1} }
  ,{ id:'CoCl2', name:'氯化钴 CoCl₂', conc:0.1, ions:{Co2:1,Cl:2} }
  ,{ id:'K3FeCN6', name:'铁氰化钾 K₃[Fe(CN)₆]', conc:0.05, ions:{FeCN6_3:1,K:3} }
  ,{ id:'K4FeCN6', name:'亚铁氰化钾 K₄[Fe(CN)₆]', conc:0.05, ions:{FeCN6_4:1,K:4} }
];
const R = {}; REAGENTS.forEach(r=>R[r.id]=r);
  function registerReagent(r){ if(!r||!r.id) return; R[r.id]=r; if(!REAGENTS.some(x=>x.id===r.id)) REAGENTS.push(r); if(r.cat && global.Chem && global.Chem.CATS){ /* filled later */ } }

const PRECIPS = [
  // cat, an, m(个阳离子数), n(个阴离子数), 名称, 颜色, Ksp
  ['Ag','Cl',1,1,'AgCl','白色',1.8e-10],
  ['Ag','Br',1,1,'AgBr','浅黄色',5.4e-13],
  ['Ag','I',1,1,'AgI','黄色',8.5e-17],
  ['Ag','S',2,1,'Ag₂S','黑色',6.3e-50],
  ['Ag','CO3',2,1,'Ag₂CO₃','白色',8.1e-12],
  ['Ag','CrO4',2,1,'Ag₂CrO₄','砖红色',1.1e-12],
  ['Ag','OH',2,2,'Ag₂O','棕黑色',2e-8],
  ['Ba','SO4',1,1,'BaSO₄','白色',1.1e-10],
  ['Ba','CO3',1,1,'BaCO₃','白色',5.1e-9],
  ['Ba','CrO4',1,1,'BaCrO₄','黄色',1.2e-10],
  ['Pb','SO4',1,1,'PbSO₄','白色',1.6e-8],
  ['Pb','Cl',1,2,'PbCl₂','白色',1.7e-5],
  ['Pb','I',1,2,'PbI₂','黄色',8.5e-9],
  ['Pb','CrO4',1,1,'PbCrO₄','黄色',2.8e-13],
  ['Pb','S',1,1,'PbS','黑色',3e-28],
  ['Pb','CO3',1,1,'PbCO₃','白色',8e-14],
  ['Ca','CO3',1,1,'CaCO₃','白色',3.4e-9],
  ['Ca','C2O4',1,1,'CaC₂O₄','白色',2.3e-9],
  ['Ca','SO4',1,1,'CaSO₄','白色',4.9e-5],
  ['Mg','OH',1,2,'Mg(OH)₂','白色',5.6e-12],
  ['Mg','CO3',1,1,'MgCO₃','白色',3.5e-8],
  ['Fe3','OH',1,3,'Fe(OH)₃','红褐色',4e-38],
  ['Fe2','OH',1,2,'Fe(OH)₂','白色→灰绿→红褐',8e-16],
  ['Cu2','OH',1,2,'Cu(OH)₂','蓝色',2.2e-20],
  ['Cu2','S',1,1,'CuS','黑色',6.3e-36],
  ['Zn2','OH',1,2,'Zn(OH)₂','白色',3e-17],
  ['Zn2','S',1,1,'ZnS','白色',1.6e-24]
];

const ION_COLOR = {
  Fe3:'黄色', Cu2:'蓝色', Fe2:'浅绿色', Cr3:'绿色', MnO4:'紫色',
  Cr2O7:'橙色', I2:'棕黄色', Ni2:'绿色', Co2:'粉红色', Mn2:'极浅粉色',
  Ag:'无色', Zn:'无色', Pb:'无色', Ba:'无色', Ca:'无色', Mg:'无色',
  Na:'无色', K:'无色', NH4:'无色', H:'无色', OH:'无色', Cl:'无色', Br:'无色',
  I:'无色', SCN:'无色', SO4:'无色', NO3:'无色', CO3:'无色', HCO3:'无色',
  S:'无色', CrO4:'黄色', C2O4:'无色', HAc:'无色', Ac:'无色', NH3:'无色',
  Br2:'橙红色', FeCN6_3:'无色', FeCN6_4:'无色', Ni2:'绿色', Co2:'粉红色'
};
const ION_DISPLAY = {
  H:'H⁺', OH:'OH⁻', Cl:'Cl⁻', SO4:'SO₄²⁻', NO3:'NO₃⁻', Na:'Na⁺', K:'K⁺',
  NH4:'NH₄⁺', NH3:'NH₃·H₂O', Fe3:'Fe³⁺', Fe2:'Fe²⁺', Cu2:'Cu²⁺', Zn2:'Zn²⁺',
  Ag:'Ag⁺', Pb:'Pb²⁺', Ba:'Ba²⁺', Ca:'Ca²⁺', Mg:'Mg²⁺', CO3:'CO₃²⁻',
  HCO3:'HCO₃⁻', S:'S²⁻', I:'I⁻', Br:'Br⁻', SCN:'SCN⁻', CrO4:'CrO₄²⁻',
  Cr2O7:'Cr₂O₇²⁻', MnO4:'MnO₄⁻', C2O4:'C₂O₄²⁻', HAc:'HAc', Ac:'Ac⁻',
  I2:'I₂', O2:'O₂', Br2:'Br₂', Ni2:'Ni²⁺', Co2:'Co²⁺',
  FeCN6_3:'[Fe(CN)₆]³⁻', FeCN6_4:'[Fe(CN)₆]⁴⁻'
};
const f = x => (Math.abs(x) < 1e-12 ? 0 : Number(x.toPrecision(4)));
const sup = s => s;

function simulate(items, opts){
  opts = opts || {};
  const obs = [], eqs = [];
  const seen = new Set();
  const addObs = t => { if(!seen.has(t)){ seen.add(t); obs.push(t); } };
  const addEq = t => { if(!seen.has('#'+t)){ seen.add('#'+t); eqs.push(t); } };

  // 总体积
  let V = 0, hasLiquidVol = false;
  items.forEach(it => { const rr = R[it.id]; if(rr && (rr.solid || rr.kind === 'metal')) return; const vv = (it.vol || 0); if(vv > 0) hasLiquidVol = true; V += vv/1000; });
  if(V <= 0) V = 0.01;

  const moles = {};
  const solids = [];
  let hasOil=false, hasSoap=false, hasGelatin=false, hasSoil=false, hasHotwater=false, hasWater=false;
  let concH2SO4=0, diluteH2SO4=0;
  let hasCCl4=false, hasBenzene=false, hasMiscible=false;
  let hasLitmus=false, hasPhenol=false, hasMO=false;
  for(const it of items){
    const r = R[it.id]; if(!r) continue;
    if(r.special){
      if(r.special==='oil') hasOil=true;
      if(r.special==='soap') hasSoap=true;
      if(r.special==='gelatin') hasGelatin=true;
      if(r.special==='soil') hasSoil=true;
      if(r.special==='hotwater') hasHotwater=true;
      if(r.special==='water') hasWater=true;
      if(r.special==='ccl4') hasCCl4=true;
      if(r.special==='benzene') hasBenzene=true;
      if(r.special==='miscible') hasMiscible=true;
      if(r.special==='litmus') hasLitmus=true;
      if(r.special==='phenolphthalein') hasPhenol=true;
      if(r.special==='methylorange') hasMO=true;
      continue;
    }
    if(r.solid){ solids.push({id:r.id, name:r.name, moles:(it.vol||1)/1000*0.05, powder: it.form === 'powder'}); continue; }
    const c = (it.conc==null||it.conc==='') ? r.conc : Number(it.conc);
    const n = c * (it.vol/1000);
    if(r.id==='H2SO4'){ if(c >= 10) concH2SO4 += n; else diluteH2SO4 += n; }
    for(const k in r.ions){ moles[k] = (moles[k]||0) + n*r.ions[k]; }
  }
  const get = k => moles[k] || 0;
  const add = (k, v) => { moles[k] = (moles[k]||0) + v; };
  const sub = (k, v) => { moles[k] = (moles[k]||0) - v; };
  const C = k => get(k)/V;

  /* ---------- 特殊：胶体/乳浊液 ---------- */
  if(hasHotwater && get('Fe3') > 0){
    addObs('FeCl₃ 滴入沸水，加热水解，得到红褐色透明胶体（Fe(OH)₃ 溶胶）；光束照过可见丁达尔现象。');
    addEq('FeCl₃ + 3H₂O --△--> Fe(OH)₃(胶体) + 3HCl');
    sub('Fe3', get('Fe3')); sub('Cl', Math.min(get('Cl'), get('Cl')));
    if(hasGelatin) addObs('加入了明胶：高分子保护剂吸附在胶粒表面，溶胶更稳定。');
    return finish(obs, eqs, '红褐色（透明）', null, '胶体');
  }
  if(hasOil){
    if(hasSoap){
      addObs('油、水、洗洁精用力振荡：形成稳定的乳白色乳浊液（表面活性剂降低界面张力并形成保护膜），静置较久才分层。');
      addEq('（乳化，非化学变化）');
    } else {
      addObs('油与水分层，油在上层；用力振荡后形成乳浊液，但静置片刻很快又分成两层。');
    }
    if(hasGelatin) addObs('明胶等高分子也有一定乳化/稳定作用。');
    return finish(obs, eqs, '分层 / 乳白色', null, '乳浊液');
  }

  /* ---------- 活泼金属 + 水（爆炸/气泡） ---------- */
  const anyWater = hasWater || hasHotwater || get('H2O') > 0 || hasLiquidVol;
  const cntEl = sym => solids.filter(x => x.id === 'E_' + sym || (R[x.id] && R[x.id].elem === sym)).length;
  if(anyWater && cntEl('Na') > 0){
    const nNa = cntEl('Na');
    const nPow = solids.filter(x => x.id === 'E_Na' && x.powder).length;
    if(nPow > 0) addObs('钠粉撒下去，“刺啦”一声铺满水面，细碎的火星乱窜，气泡密密麻麻地翻腾起来（H₂↑）。');
    else addObs('“噗——”钠块浮在水面上，熔成一颗银亮的小球，嘶嘶作响、四处游动，水里冒出细密的气泡（H₂↑）。');
    addEq('2Na + 2H₂O = 2NaOH + H₂↑');
    add('Na', 0.02 * nNa); add('OH', 0.02 * nNa);
    if(nNa + nPow >= 2){
      addObs('没过几秒——“轰！”放出的热把氢气点着了，火球从杯里猛地蹿起，玻璃当场炸裂，钠块和碱液四处飞溅——**爆炸**！');
      addEq('2H₂ + O₂ --点燃--> 2H₂O');
    }
  }
  if(anyWater && cntEl('K') > 0){
    addObs('钾比钠凶猛十倍：还没落稳就“砰”地一下窜起紫色火焰，烧杯炸成碎片——**爆炸**！');
    addEq('2K + 2H₂O = 2KOH + H₂↑');
    add('K', 0.02); add('OH', 0.02);
  }
  if(anyWater && cntEl('Ca') > 0){
    addObs('钙块沉在杯底，表面咕嘟咕嘟地冒着气泡，溶液渐渐变浑（Ca(OH)₂ 微溶）。');
    addEq('Ca + 2H₂O = Ca(OH)₂ + H₂↑');
    add('Ca', 0.01); add('OH', 0.02);
  }
  if(anyWater && cntEl('Li') > 0){
    addObs('锂块轻飘飘地在水面上游动，安静地冒着气泡（反应比钠平缓得多）。');
    addEq('2Li + 2H₂O = 2LiOH + H₂↑');
    add('Li', 0.02); add('OH', 0.02);
  }

  /* ---------- 强酸强碱中和 ---------- */
  const nH = get('H'), nOH = get('OH');
  if(nH > 0 && nOH > 0){
    const k = Math.min(nH, nOH);
    sub('H', k); sub('OH', k); add('H2O', k);
    addObs('酸碱中和，放热（溶液温度略升高）。');
    addEq('H⁺ + OH⁻ = H₂O');
  }
  // 弱酸弱碱中和
  if(get('HAc')>0 && get('OH')>0){
    const k = Math.min(get('HAc'), get('OH'));
    sub('HAc', k); sub('OH', k); add('Ac', k); add('H2O', k);
    addObs('醋酸与碱反应，生成醋酸根。');
    addEq('HAc + OH⁻ = Ac⁻ + H₂O');
  }
  if(get('NH3')>0 && get('H')>0){
    const k = Math.min(get('NH3'), get('H'));
    sub('NH3', k); sub('H', k); add('NH4', k);
    addObs('氨与酸反应生成铵盐。');
    addEq('NH₃·H₂O + H⁺ = NH₄⁺ + H₂O');
  }

  /* ---------- 气体 ---------- */
  if(get('H') > 0 && get('CO3') > 0){
    const k = Math.min(get('H')/2, get('CO3'));
    sub('H', 2*k); sub('CO3', k); add('CO2', k);
    addObs('“咕嘟咕嘟”，杯底冒起一串串气泡，气体能让澄清石灰水变浑浊：CO₂↑');
    addEq('CO₃²⁻ + 2H⁺ = CO₂↑ + H₂O');
  }
  if(get('H') > 0 && get('HCO3') > 0){
    const k = Math.min(get('H'), get('HCO3'));
    sub('H', k); sub('HCO3', k); add('CO2', k);
    addObs('“咕嘟咕嘟”冒出气泡（CO₂↑）。');
    addEq('HCO₃⁻ + H⁺ = CO₂↑ + H₂O');
  }
  if(get('H') > 0 && get('S') > 0){
    const k = Math.min(get('H')/2, get('S'));
    sub('H', 2*k); sub('S', k); add('H2S', k);
    addObs('一股臭鸡蛋味飘出来（H₂S↑，有毒，记得通风）。');
    addEq('S²⁻ + 2H⁺ = H₂S↑');
  }
  if(get('NH4') > 0 && get('OH') > 0 && opts.heat){
    const k = Math.min(get('NH4'), get('OH'));
    sub('NH4', k); sub('OH', k); add('NH3gas', k);
    addObs('加热后产生有刺激性气味的气体，能使湿润红色石蕊试纸变蓝：NH₃↑');
    addEq('NH₄⁺ + OH⁻ --△--> NH₃↑ + H₂O');
  }

  /* ---------- 氧化还原（常见几对） ---------- */
  // Fe3+ + I-
  if(get('Fe3')>0 && get('I')>0){
    const k = Math.min(get('Fe3')/2, get('I')/2);
    sub('Fe3', 2*k); sub('I', 2*k); add('Fe2', 2*k); add('I2', k);
    addObs('溶液由黄色变为棕黄色：I₂ 生成（可加 CCl₄ 萃取，下层紫红）。');
    addEq('2Fe³⁺ + 2I⁻ = 2Fe²⁺ + I₂');
  }
  // MnO4- + I- (酸性)
  if(get('MnO4')>0 && get('I')>0 && get('H')>0){
    const k = Math.min(get('MnO4')/2, get('I')/10, get('H')/16);
    if(k>0){
      sub('MnO4', 2*k); sub('I', 10*k); sub('H', 16*k); add('Mn2', 2*k); add('I2', 5*k);
      addObs('紫红色褪去，溶液呈棕黄色（I₂ 生成）。');
      addEq('2MnO₄⁻ + 10I⁻ + 16H⁺ = 2Mn²⁺ + 5I₂ + 8H₂O');
    }
  }
  // Cr2O7 + I- (酸性)
  if(get('Cr2O7')>0 && get('I')>0 && get('H')>0){
    const k = Math.min(get('Cr2O7'), get('I')/6, get('H')/14);
    if(k>0){
      sub('Cr2O7', k); sub('I', 6*k); sub('H', 14*k); add('Cr3', 2*k); add('I2', 3*k);
      addObs('橙色变绿色（Cr³⁺），同时有 I₂ 生成呈棕色。');
      addEq('Cr₂O₇²⁻ + 6I⁻ + 14H⁺ = 2Cr³⁺ + 3I₂ + 7H₂O');
    }
  }
  // MnO4- + Fe2+ (酸性)
  if(get('MnO4')>0 && get('Fe2')>0 && get('H')>0){
    const k = Math.min(get('MnO4'), get('Fe2')/5, get('H')/8);
    if(k>0){
      sub('MnO4', k); sub('Fe2', 5*k); sub('H', 8*k); add('Mn2', k); add('Fe3', 5*k);
      addObs('紫红色褪去，溶液变黄（Fe³⁺）。');
      addEq('MnO₄⁻ + 5Fe²⁺ + 8H⁺ = Mn²⁺ + 5Fe³⁺ + 4H₂O');
    }
  }
  // MnO4- + H2O2 (酸性) → O2
  if(get('MnO4')>0 && get('H2O2')>0 && get('H')>0){
    const k = Math.min(get('MnO4')/2, get('H2O2')/5, get('H')/6);
    if(k>0){
      sub('MnO4', 2*k); sub('H2O2', 5*k); sub('H', 6*k); add('Mn2', 2*k); add('O2', 5*k);
      addObs('紫红色慢慢褪尽，气泡“咕嘟嘟”地翻上来（O₂↑）。');
      addEq('2MnO₄⁻ + 5H₂O₂ + 6H⁺ = 2Mn²⁺ + 5O₂↑ + 8H₂O');
    }
  }
  // H2O2 + I- (酸性) → I2
  if(get('H2O2')>0 && get('I')>0 && get('H')>0){
    const k = Math.min(get('H2O2'), get('I')/2, get('H')/2);
    if(k>0){
      sub('H2O2', k); sub('I', 2*k); sub('H', 2*k); add('I2', k); add('H2O', 2*k);
      addObs('溶液变棕黄色（I₂ 生成）。');
      addEq('H₂O₂ + 2I⁻ + 2H⁺ = I₂ + 2H₂O');
    }
  }
  // H2O2 分解（Fe3+ 催化）
  if(get('H2O2')>0 && get('Fe3')>0 && opts.heat){
    const k = get('H2O2');
    sub('H2O2', k); add('O2', k);
    addObs('加入 FeCl₃ 后迅速产生大量气泡（O₂↑），带火星木条复燃。');
    addEq('2H₂O₂ --Fe³⁺--> 2H₂O + O₂↑');
  }
  // MnO4- + C2O4^2- (酸性) → CO2
  if(get('MnO4')>0 && get('C2O4')>0 && get('H')>0 && opts.heat){
    const k = Math.min(get('MnO4')/2, get('C2O4')/5, get('H')/16);
    if(k>0){
      sub('MnO4', 2*k); sub('C2O4', 5*k); sub('H', 16*k); add('Mn2', 2*k); add('CO2', 10*k);
      addObs('加热后紫红色褪去，有气泡（CO₂↑）。（诱导期较长，Mn²⁺ 自催化）');
      addEq('2MnO₄⁻ + 5C₂O₄²⁻ + 16H⁺ = 2Mn²⁺ + 10CO₂↑ + 8H₂O');
    }
  }
  // 铜与浓硫酸（加热）
  if(opts.heat && concH2SO4 > 0 && solids.some(s=>s.id==='Cu')){
    const sc = solids.find(s=>s.id==='Cu');
    const k = Math.min(sc.moles, get('H')/4, get('SO4')/2, concH2SO4/2);
    if(k>0){
      sub('H', 4*k); sub('SO4', 2*k); add('Cu2', k); add('SO2', k); add('H2O', 2*k); sc.moles -= k;
      addObs('铜片表面冒起小气泡，溶液渐渐变蓝；放出的气体有刺激性气味，能使品红溶液褪色：SO₂↑（需要加热）。');
      addEq('Cu + 2H₂SO₄(浓) --△--> CuSO₄ + SO₂↑ + 2H₂O');
    }
  }
  if(solids.some(s=>s.id==='Cu') && diluteH2SO4 > 0 && concH2SO4 <= 0){
    addObs('铜片在稀硫酸里安安静静，没有气泡——Cu 排在金属活动性顺序中氢的后面，不与稀酸反应。');
  }
  // 金属与酸 (Zn/Fe)
  for(const s of solids){
    if((s.id==='Zn' || s.id==='Fe') && get('H')>0){
      const k = Math.min(get('H')/2, s.moles);
      if(k>0){
        sub('H', 2*k); add(s.id==='Zn'?'Zn2':'Fe2', k); add('H2', k);
        s.moles -= k;
        addObs('金属表面密密麻麻鼓着气泡（H₂↑），金属一点点变细、溶解。');
        addEq((s.id==='Zn'?'Zn':'Fe') + ' + 2H⁺ = ' + (s.id==='Zn'?'Zn²⁺':'Fe²⁺') + ' + H₂↑');
      }
    }
  }
  // 金属置换
  for(const s of solids){
    if(s.id==='Zn' && get('Cu2')>0){
      const k = Math.min(s.moles, get('Cu2'));
      if(k>0){
        sub('Cu2', k); add('Zn2', k); add('Cu(s)', k); s.moles -= k;
        addObs('锌片表面一颗颗析出红色固体（Cu），溶液像兑了水一样蓝色变浅。');
        addEq('Zn + Cu²⁺ = Zn²⁺ + Cu');
      }
    }
    if(s.id==='Fe' && get('Cu2')>0){
      const k = Math.min(s.moles, get('Cu2'));
      if(k>0){
        sub('Cu2', k); add('Fe2', k); add('Cu(s)', k); s.moles -= k;
        addObs('铁钉表面裹上一层红色的铜，溶液由蓝慢慢转成浅绿。');
        addEq('Fe + Cu²⁺ = Fe²⁺ + Cu');
      }
    }
    if(s.id==='Cu' && get('Fe3')>0){
      const k = Math.min(s.moles, get('Fe3')/2);
      if(k>0){
        sub('Fe3', 2*k); add('Fe2', 2*k); add('Cu2', k); s.moles -= k;
        addObs('铜片溶解，溶液变蓝绿色（Fe³⁺ 被还原为 Fe²⁺）。');
        addEq('Cu + 2Fe³⁺ = Cu²⁺ + 2Fe²⁺');
      }
    }
  }
  // Fe3+ + SCN- 配位
  if(get('Fe3')>0 && get('SCN')>0){
    addObs('溶液变血红色：Fe³⁺ 与 SCN⁻ 生成配离子 [Fe(SCN)]²⁺（检验 Fe³⁺ 的特征反应）。');
    addEq('Fe³⁺ + nSCN⁻ = [Fe(SCN)ₙ]³⁻ⁿ （血红色）');
  }
  // Cu2+ + NH3 过量 → 深蓝
  if(get('Cu2')>0 && get('NH3')>4*get('Cu2')){
    addObs('溶液变为深蓝色：[Cu(NH₃)₄]²⁺ 生成（氨过量）。');
    addEq('Cu²⁺ + 4NH₃ = [Cu(NH₃)₄]²⁺');
  }
  // Ni2+ + 过量 NH3 → [Ni(NH3)6]2+ 深蓝
  if(get('Ni2')>0 && get('NH3')>6*get('Ni2')){
    addObs('绿（蓝绿）→ 深蓝：Ni²⁺ 与过量氨水生成 [Ni(NH₃)₆]²⁺。');
    addEq('Ni²⁺ + 6NH₃ = [Ni(NH₃)₆]²⁺');
  }
  // Co2+ + 浓 Cl- + 加热 → [CoCl4]2-
  if(get('Co2')>0 && get('Cl')>10*get('Co2') && opts.heat){
    addObs('粉红色溶液变为蓝色：[CoCl₄]²⁻ 生成（浓 Cl⁻ / 加热促进）。');
    addEq('Co²⁺ + 4Cl⁻ = [CoCl₄]²⁻（蓝色）');
  }
  // Fe3+ + [Fe(CN)6]4- → 普鲁士蓝
  if(get('Fe3')>0 && get('FeCN6_4')>0){
    addObs('立即生成深蓝色沉淀（普鲁士蓝 KFe[Fe(CN)₆]）——检验 Fe³⁺ 的特征反应。');
    addEq('Fe³⁺ + K⁺ + [Fe(CN)₆]⁴⁻ = KFe[Fe(CN)₆]↓（深蓝）');
  }
  // Fe2+ + [Fe(CN)6]3- → 滕氏蓝
  if(get('Fe2')>0 && get('FeCN6_3')>0){
    addObs('立即生成深蓝色沉淀（滕氏蓝）——检验 Fe²⁺ 的特征反应。');
    addEq('Fe²⁺ + [Fe(CN)₆]³⁻ = KFe[Fe(CN)₆]↓（深蓝）');
  }
  // H2O2 氧化 Br- → Br2
  if(get('H2O2')>0 && get('Br')>0 && get('H')>0){
    const k = Math.min(get('H2O2'), get('Br')/2, get('H')/2);
    if(k>0){
      sub('H2O2', k); sub('Br', 2*k); sub('H', 2*k); add('Br2', k); add('H2O', 2*k);
      addObs('溶液变橙红色：Br₂ 生成（可用 CCl₄ 萃取，下层橙红色）。');
      addEq('H₂O₂ + 2Br⁻ + 2H⁺ = Br₂ + 2H₂O');
    }
  }

  /* ---------- 沉淀（迭代） ---------- */
  let changed = true, guard = 0;
  const pptNames = [];
  while(changed && guard++ < 30){
    changed = false;
    for(const [cat, an, m, n, f, color, ksp] of PRECIPS){
      const cCat = C(cat), cAn = C(an);
      if(cCat <= 1e-12 || cAn <= 1e-12) continue;
      if(cat==='Ag' && an==='Cl' && get('NH3') > 2*get('Ag')){
        continue; // 氨过量，AgCl 溶解成 [Ag(NH3)2]+
      }
      if((cat==='Ca'||cat==='Mg'||cat==='Ag') && (an==='CO3'||an==='OH')) {
        if(get('H') > 0) continue; // 酸里不沉碳酸盐/氢氧化物
      }
      const Q = Math.pow(cCat, m) * Math.pow(cAn, n);
      if(Q > ksp){
        const cap = Math.min(get(cat)/m, get(an)/n);
        if(cap > 1e-10){
          sub(cat, cap*m); sub(an, cap*n);
          addObs('生成 ' + color + ' 沉淀：' + f + '↓');
          addEq((m>1?m:'') + (ION_DISPLAY[cat]||cat) + ' + ' + (n>1?n:'') + (ION_DISPLAY[an]||an) + ' = ' + f + '↓');
          pptNames.push(f);
          changed = true;
        }
      }
    }
  }
  // 沉淀溶解：过量 NH3 溶 AgCl
  if(get('Ag')>0 && get('NH3')>2*get('Ag') && pptNames.includes('AgCl')){
    addObs('AgCl 沉淀溶于过量氨水：生成 [Ag(NH₃)₂]⁺。');
    addEq('AgCl + 2NH₃ = [Ag(NH₃)₂]⁺ + Cl⁻');
  }
  if(get('Zn2')>0 && (get('OH')>4*get('Zn2') || get('NH3')>4*get('Zn2'))){
    addObs('Zn(OH)₂ 溶于过量强碱或氨水（两性 / 形成配离子）。');
  }
  if(get('Ag')>0 && get('NH3')>2*get('Ag') && !pptNames.length){
    addObs('Ag⁺ 与过量氨水形成 [Ag(NH₃)₂]⁺（无色溶液）。');
  }
  if(get('SO4')>0 && get('Ba')>0) addObs('白色沉淀 BaSO₄：不溶于稀盐酸（区别于 BaCO₃）。');

  /* ---------- 颜色 ---------- */
  const colorCandidates = [];
  if(get('I2')>0) colorCandidates.push('棕黄色（含 I₂）');
  if(get('Fe3')>0) colorCandidates.push('黄色（含 Fe³⁺）');
  if(get('Cu2')>0) colorCandidates.push('蓝色（含 Cu²⁺）');
  if(get('Fe2')>0) colorCandidates.push('浅绿色（含 Fe²⁺）');
  if(get('Cr3')>0) colorCandidates.push('绿色（含 Cr³⁺）');
  if(get('MnO4')>0) colorCandidates.push('紫红色（含 MnO₄⁻）');
  if(get('Cr2O7')>0) colorCandidates.push('橙色（含 Cr₂O₇²⁻）');
  if(get('CrO4')>0) colorCandidates.push('黄色（含 CrO₄²⁻）');
  if(get('Fe(OH)3')) colorCandidates.push('红褐色');
  let solutionColor = colorCandidates.length ? colorCandidates.join(' / ') : '无色（或很浅）';
  if(pptNames.length) solutionColor += '；沉淀：' + [...new Set(pptNames)].join('、');

  /* ---------- pH ---------- */
  let pH = null;
  const cH = C('H'), cOH = C('OH');
  if(cH > 1e-12 && cOH < 1e-12) pH = -Math.log10(cH);
  else if(cOH > 1e-12 && cH < 1e-12) pH = 14 + Math.log10(cOH);
  if(get('HAc')>0 && pH===null){
    const c = C('HAc'), ka = 1.8e-5;
    pH = -Math.log10(Math.sqrt(ka*c));
  }
  if(get('NH3')>0 && pH===null){
    const c = C('NH3'), kb = 1.8e-5;
    pH = 14 + Math.log10(Math.sqrt(kb*c));
  }
  if(get('NH4')>0 && pH===null && get('Ac')===0 && get('Cl')>0 && C('NH4')>0){
    // 强酸弱碱盐近似
    const c = C('NH4');
    pH = 0.5*(14 + 4.74 + Math.log10(Math.max(c,1e-9)));
  }
  if(hasGelatin) addObs('明胶溶液：高分子保护剂。');

  /* ---------- 指示剂 ---------- */
  let indColor = null;
  const pHv = (pH===null ? 7 : pH);
  if(hasLitmus){
    let c;
    if(pHv < 5) c = '红色';
    else if(pHv <= 8) c = '紫色';
    else c = '蓝色';
    addObs('滴入石蕊溶液：变' + c + '（石蕊：pH<5 红、5~8 紫、>8 蓝）。');
    indColor = c;
  }
  if(hasPhenol){
    let c;
    if(pHv < 8.2) c = '无色';
    else if(pHv <= 10) c = '粉红色';
    else c = '红色';
    addObs('滴入酚酞：' + (c==='无色' ? '无色（pH<8.2 不显色）' : '变' + c + '（酚酞变色范围 pH 8.2~10）') + '。');
    if(c!=='无色') indColor = c;
  }
  if(hasMO){
    let c;
    if(pHv < 3.1) c = '红色';
    else if(pHv <= 4.4) c = '橙色';
    else c = '黄色';
    addObs('滴入甲基橙：变' + c + '（甲基橙：pH<3.1 红、3.1~4.4 橙、>4.4 黄）。');
    indColor = c;
  }
  /* ---------- 有机溶剂分层 ---------- */
  const layers = [];
  if(hasCCl4){
    addObs('加入 CCl₄ 振荡后静置：液体分成两层，CCl₄ 密度 1.59 g/cm³，沉在下层（水在上层）。');
    let cl = '无色', hasExtract = false;
    if(get('I2')>0){ cl = '紫红色'; hasExtract = true; addObs('下层 CCl₄ 变为紫红色：I₂ 被萃取进 CCl₄ 层。'); }
    if(get('Br2')>0){ cl = (cl==='紫红色' ? '紫红带橙红' : '橙红色'); hasExtract = true; addObs('下层 CCl₄ 变为橙红色：Br₂ 被萃取进 CCl₄ 层。'); }
    if(!hasExtract) addObs('两层均无明显颜色，CCl₄ 只是与水不相溶分层。');
    layers.push({ name:'CCl₄ 层', pos:'bottom', color:cl });
    layers.push({ name:'水层', pos:'top', color:(get('I2')>0?'棕黄色':get('Fe3')>0?'黄色':get('Cu2')>0?'蓝色':'无色') });
  }
  if(hasBenzene){
    addObs('加入苯振荡后静置：液体分成两层，苯密度 0.88 g/cm³，浮在上层。');
    let cl = '无色';
    if(get('I2')>0){ cl = '紫红色'; addObs('上层苯层变为紫红色：I₂ 被萃取进苯层。'); }
    if(get('Br2')>0){ cl = '橙红色'; addObs('上层苯层变为橙红色：Br₂ 被萃取进苯层。'); }
    layers.push({ name:'苯层', pos:'top', color:cl });
    layers.push({ name:'水层', pos:'bottom', color:(get('I2')>0?'棕黄色':'无色') });
  }
  if(hasMiscible) addObs('乙醇与水互溶，看不到分层（不是萃取剂）。');

  const res = finish(obs, eqs, solutionColor, pH, '溶液');
  res.layers = layers;
  res.indicator = indColor;
  return res;
}

function finish(obs, eqs, color, pH, kind){
  return { obs, eqs, color, pH: pH===null ? null : Number(pH.toFixed(2)), kind };
}

/* ---------- 电化学 ---------- */
const ELECTRODES = [
  { id:'Li',  name:'Li⁺/Li', E:-3.04, n:1 },
  { id:'K',   name:'K⁺/K', E:-2.93, n:1 },
  { id:'Ca',  name:'Ca²⁺/Ca', E:-2.87, n:2 },
  { id:'Na',  name:'Na⁺/Na', E:-2.71, n:1 },
  { id:'Mg',  name:'Mg²⁺/Mg', E:-2.37, n:2 },
  { id:'Al',  name:'Al³⁺/Al', E:-1.66, n:3 },
  { id:'Zn',  name:'Zn²⁺/Zn', E:-0.7618, n:2 },
  { id:'Fe2', name:'Fe²⁺/Fe', E:-0.44, n:2 },
  { id:'H',   name:'2H⁺/H₂', E:0, n:2 },
  { id:'Cu',  name:'Cu²⁺/Cu', E:0.340, n:2 },
  { id:'I2',  name:'I₂/I⁻', E:0.5355, n:2 },
  { id:'Fe3', name:'Fe³⁺/Fe²⁺', E:0.771, n:1 },
  { id:'Ag',  name:'Ag⁺/Ag', E:0.7996, n:1 },
  { id:'O2',  name:'O₂/H₂O', E:1.229, n:4 },
  { id:'Cr',  name:'Cr₂O₇²⁻/Cr³⁺', E:1.33, n:6 },
  { id:'Cl2', name:'Cl₂/Cl⁻', E:1.3583, n:2 },
  { id:'MnO4',name:'MnO₄⁻/Mn²⁺', E:1.51, n:5 },
  { id:'F2',  name:'F₂/F⁻', E:2.87, n:2 }
];

/* ---------- 试剂分类 ---------- */
const CATS = {
  indicator: ['litmus','phenol','MO'],
  organic: ['HAc','CCl4','benzene','ethanol'],
  mixture: ['NH3','oil','soap','gelatin','soil','hotwater']
};

/* ---------- 电化学：原电池 / 电解池 ---------- */
function electrodeNernst(id, conc){
  const e = ELECTRODES.find(x=>x.id===id); if(!e) return null;
  const c = (conc===null||conc===undefined||conc===''||isNaN(Number(conc))) ? 1 : Number(conc);
  return { e, c, E: e.E + (0.0592/e.n) * Math.log10(Math.max(c, 1e-12)) };
}
function galvanic(anodeId, cathodeId, cAn, cCat){
  const a = electrodeNernst(anodeId, cAn), c = electrodeNernst(cathodeId, cCat);
  if(!a || !c) return null;
  const E0 = c.e.E - a.e.E;
  const E = c.E - a.E;
  const n = Math.max(a.e.n, c.e.n);
  const dG = -n * 96485 * E / 1000;
  const obs = [], eqs = [];
  obs.push('原电池：负极（阳极）发生氧化（' + a.e.name + '）；正极（阴极）发生还原（' + c.e.name + '）。');
  obs.push('电池符号：(-) ' + a.e.name + ' ｜电解质｜ ' + c.e.name + ' (+)');
  obs.push('标准电动势 E° = ' + E0.toFixed(3) + ' V；能斯特修正后 E = ' + E.toFixed(3) + ' V；ΔrGm = ' + dG.toFixed(2) + ' kJ/mol。');
  if(E > 0) obs.push('E > 0，所选方向可自发进行，电子由负极经外电路流向正极。');
  else obs.push('E ≤ 0，按这个方向不自发；把正负极对调才是自发的。');
  eqs.push('正极：' + c.e.name + '（还原）');
  eqs.push('负极：' + a.e.name + '（氧化）');
  eqs.push('E° = φ°(正) - φ°(负) = ' + c.e.E.toFixed(3) + ' - (' + a.e.E.toFixed(3) + ') = ' + E0.toFixed(3) + ' V');
  return { E, E0, dG, obs, eqs, n };
}
function electrolysis(electrolyteId, anodeMaterial, cathodeMaterial, conc){
  const r = R[electrolyteId]; if(!r || !r.ions) return null;
  const c = (conc===null||conc===undefined||conc===''||isNaN(Number(conc))) ? r.conc : Number(conc);
  const ions = {};
  for(const k in r.ions) ions[k] = r.ions[k] * c;
  const obs = [], eqs = [];
  const active = { Cu:'Cu2', Zn:'Zn2', Fe:'Fe2', Ag:'Ag' };
  obs.push('电解池：电解 ' + r.name + '（c = ' + c + ' mol/L），阳极材料 ' + anodeMaterial + '、阴极材料 ' + cathodeMaterial + '。外接电源提供电流。');
  // 阳极
  if(active[anodeMaterial]){
    obs.push('阳极：' + anodeMaterial + ' 是活性电极，优先溶解（' + anodeMaterial + ' 失电子）。');
    eqs.push(anodeMaterial + ' - 2e⁻ = ' + active[anodeMaterial]);
  } else if(ions.Cl > 0){
    obs.push('阳极（惰性电极）：Cl⁻ 失电子，产生黄绿色刺激性气体 Cl₂（湿润的淀粉-KI 试纸变蓝）。');
    eqs.push('2Cl⁻ - 2e⁻ = Cl₂↑');
  } else if(ions.I > 0){
    obs.push('阳极（惰性电极）：I⁻ 失电子生成 I₂（溶液呈棕黄色）。');
    eqs.push('2I⁻ - 2e⁻ = I₂');
  } else if(ions.Br > 0){
    obs.push('阳极（惰性电极）：Br⁻ 失电子生成 Br₂（橙红色）。');
    eqs.push('2Br⁻ - 2e⁻ = Br₂');
  } else {
    obs.push('阳极（惰性电极）：水/OH⁻ 失电子，产生无色无味气体 O₂（带火星木条复燃）。');
    eqs.push('4OH⁻ - 4e⁻ = O₂↑ + 2H₂O');
  }
  // 阴极
  const order = [['Ag','Ag⁺','Ag'],['Cu2','Cu²⁺','Cu'],['Fe3','Fe³⁺','Fe'],['Fe2','Fe²⁺','Fe'],['Zn2','Zn²⁺','Zn'],['Ni2','Ni²⁺','Ni'],['Co2','Co²⁺','Co']];
  let done = false;
  for(const [ion, label, metal] of order){
    if(!done && ions[ion] > 0){
      obs.push('阴极：' + label + ' 得电子析出 ' + metal + '。');
      eqs.push(label + ' + ne⁻ = ' + metal);
      done = true;
    }
  }
  if(!done){
    if(ions.H > 0){
      obs.push('阴极：H⁺ 得电子，产生无色气体 H₂。');
      eqs.push('2H⁺ + 2e⁻ = H₂↑');
    } else {
      obs.push('阴极：水得电子，产生无色气体 H₂，同时生成 OH⁻（滴入酚酞变红）。');
      eqs.push('2H₂O + 2e⁻ = H₂↑ + 2OH⁻');
    }
  }
  return { obs, eqs, color:'无色', pH:null, kind:'电化学' };
}

function cell(cathodeId, anodeId, n, opts){
  opts = opts || {};
  const c = ELECTRODES.find(e=>e.id===cathodeId), a = ELECTRODES.find(e=>e.id===anodeId);
  if(!c || !a) return null;
  const E0 = c.E - a.E;
  n = n || c.n;
  const R=8.314, T=298.15, F=96485;
  const lnQ = (opts.lnQ || 0);
  const E = E0 - (R*T/(n*F)) * lnQ;
  const dG = -n * F * E / 1000; // kJ/mol
  const logK = n * E0 / 0.0592;
  return { E0, E, dG, logK, cathode:c, anode:a, n };
}

global.Chem = { REAGENTS, R, registerReagent, simulate, ELECTRODES, cell, PRECIPS, ION_DISPLAY, CATS, galvanic, electrolysis };
})(typeof window !== 'undefined' ? window : globalThis);
