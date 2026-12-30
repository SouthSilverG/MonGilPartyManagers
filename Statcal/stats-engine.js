/* Pure calculation core. Source values use 100 = 1 percentage point. */
(function(root){
 'use strict';
 const fields={70:'ultimateGauge',112:'brawler',114:'destroyer',116:'slayer',118:'supporter',5:'roleFlat',111:'brawlerFlat',113:'destroyerFlat',115:'slayerFlat',117:'supporterFlat',1:'atkFlat',2:'defFlat',3:'hpFlat',85:'atk',86:'def',96:'hp',4:'crit',6:'critDmg',8:'penetration',97:'suppress',108:'groggy',73:'weakness',98:'fireRes',99:'iceRes',100:'windRes',101:'lightningRes',102:'earthRes',103:'physicalRes',104:'waterRes',105:'darkRes',77:'tagCooldown',109:'normal',110:'boss',78:'support',107:'brawl',11:'fire',13:'ice',15:'lightning',17:'wind',19:'earth',29:'physical',76:'cooldown'};
 const positionWeights=[0,2083,1889,1724,1588,1334,1250,1177,1111,1053,935,874,819,772,730,660,629,600,574,551,510,485,462,442,423,395,380,366,353,341,322,282,273,264,256,244,237,230,224,218,209,191,186,181,176,170,166,162,158,154,149,139,136,133,130,126,123,121,118,116,113,107,104,102,100,98,96,94,92,91,89,85,83,81,80,78,77,76,74,73,72,69,68,67,65,64,63,62,61,60,59,57,56,56,55,54,53,52,51,51,49];
 const roleConversions={1:{from:'brawlerFlat',to:'brawl'},2:{from:'slayerFlat',to:'suppress'},3:{from:'destroyerFlat',to:'groggy'},4:{from:'supporterFlat',to:'support'}};
 const elements={1:'physical',2:'fire',3:'ice',4:'lightning',5:'wind',6:'earth'};
 const names={...{"daisyAll":"모든 스킬 피해","daisySpecial":"특수 스킬 총 피해","daisyRetreat":"퇴각 스킬 총 피해","daisySnowman":"눈사람 총 피해","daisyBasic":"기본 공격 총 피해","daisySnow":"눈 내리는 날 총 피해","daisyCooldown":"특수 스킬 재사용 대기시간 감소"},rooEnhancedBasicTotal:'루 강화 기본 공격 1~3단 총 피해',rooDodgeDamage:'회피 반격 피해',rooPlungeDamage:'급습 공격 피해',supportSkillDamage:'지원 스킬 피해',retreatSkillDamage:'퇴각 스킬 피해',esdeEnhancedBasicDamage:'강화 기본 공격 피해',esdeBasicDamage:'예리도 강화 기본 공격 3단 피해',esdeSupportDamage:'예리도 지원 스킬 피해',windBasicDamage:'바람 속성 기본 공격 피해',windSpecialDamage:'바람 속성 특수 스킬 피해',windmillDamage:'윈드밀 킥 총 피해',nextSpecialDamage:'다음 특수 스킬 총 피해',highPunchDamage:'고속 펀치 피해',normal:'일반 몬스터 피해',cooldown:'특수 스킬 재사용 대기시간 감소',tagCooldown:'캐릭터 교체 재사용 대기시간 감소',physicalRes:'물리 속성 저항',fireRes:'불 속성 저항',iceRes:'얼음 속성 저항',windRes:'바람 속성 저항',lightningRes:'번개 속성 저항',earthRes:'땅 속성 저항',waterRes:'물 속성 저항',darkRes:'암흑 속성 저항',specialAtk:'특수 스킬 한정 공격력 증가',basicDamage:'기본 공격 피해',specialDamage:'특수 스킬 피해',ultimateDamage:'궁극 스킬 피해',tagDamage:'교체 스킬 피해',damageReduction:'받는 피해 감소',ultimateGauge:'궁극 스킬 충전율',roleFlat:'역할 특화',brawlerFlat:'난투',destroyerFlat:'파괴',slayerFlat:'암살',supporterFlat:'지원',atk:'공격력',def:'방어력',hp:'체력',crit:'치명타 확률',critDmg:'치명타 피해',penetration:'관통률',suppress:'제압 피해',groggy:'무력화 피해',weakness:'약점 속성 피해',boss:'보스 몬스터 피해',support:'지원 피해 증가',brawl:'난전 피해',fire:'불 속성 피해',ice:'얼음 속성 피해',lightning:'번개 속성 피해',wind:'바람 속성 피해',earth:'땅 속성 피해',physical:'물리 속성 피해'};
 const plain=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/\\n/g,'\n');
 Object.assign(names,{madDuckDamage:'오리 폭탄 총 피해',madSpecialTotalDamage:'매드 특수 스킬 총 피해',madIgnitedSkillDamage:'발화 대상 스킬 총 피해'});
 function make(data){
  const T=data.tables,L=data.local,tableRows=new Map(),rows=n=>{if(!tableRows.has(n))tableRows.set(n,Object.values(T[n]||{}));return tableRows.get(n);},loc=k=>plain(L[k]||''),by=(n,f,v)=>rows(n).filter(r=>r[f]===v);
  const cache=new Map(),parameterGroups=new Map(),cantoOverrides=new Map();
  for(const [id,p] of Object.entries(T.ABILITY_PARAMETER)){const list=parameterGroups.get(p.ABILITY_GROUP_ID)||[];list.push({...p,sourceId:Number(id)});parameterGroups.set(p.ABILITY_GROUP_ID,list);}
  for(const p of rows('ABILITY_PARAMETER_CANTO')){const list=cantoOverrides.get(p.ABILITY_PARAMETER_ID)||[];list.push(p);cantoOverrides.set(p.ABILITY_PARAMETER_ID,list);}
  function resolve(token,canto,level){
   if(!token.includes(':'))return Number.isFinite(Number(token))?Number(token):null;
   let [kind,id]=token.split(':');id=id.replace('+LV',String(Math.max(1,level||1)).padStart(2,'0'));
   let p=T.ABILITY_PARAMETER[id];
   if(kind.startsWith('AbilityCanto'))p=T.ABILITY_PARAMETER_CANTO[id];
   if(p){
    const override=rows('ABILITY_PARAMETER_CANTO').find(r=>r.ABILITY_PARAMETER_ID===Number(id)&&r.CANTO_LEVEL_MIN<=canto&&r.CANTO_LEVEL_MAX>=canto);
    p=override?{...p,...override}:p;
    const m=kind.match(/_P([1-6])/);
    if(m){let v=p['PARAM_'+m[1]];if(kind.includes('Skill_Type')||kind.endsWith('_S_T'))return ({0:'기본 공격',1:'특수 스킬',2:'궁극 스킬',3:'교체 스킬',7:'지원 스킬'})[v]||v;if(kind.includes('Elemental_Type'))return names[elements[v]]?.replace(' 속성 피해','')||v;if(kind.includes('Status_Type')||kind.endsWith('_Stat'))return names[fields[v]]||v;if(kind.endsWith('_R'))return v/(p.ABILITY_TYPE===1389&&m[1]==='2'?100000:100);if(kind.endsWith('_T'))return v/1000;return v;}
    if(kind==='Ability_Elemental_Type')return names[elements[p.ELEMENTAL_TYPE]]?.replace(' 속성 피해','')||p.ELEMENTAL_TYPE;
    if(kind==='Ability_Max_Stack')return p.MAX_STACK;if(kind==='Ability_Tick')return p.TICK/1000;
   }
   if(/TIME$/i.test(kind)){let r=T.ITEM_ABILITY_GROUP[id]||T.SKILL_ABILITY_GROUP[id]||T.SYSTEM_ABILITY_GROUP[id];if(r)return r.TIME/1000;}
   if(kind.startsWith('BOOSTER_VALUE')&&T.BOOSTER[id])return T.BOOSTER[id].VALUE/(kind.endsWith('_R')?100:1);
   return null;
  }
  function description(key,tokens,canto=0,level=1){const vals=String(tokens||'').split(',').map(t=>resolve(t,canto,level));return loc(key).replace(/\{(\d+)\}/g,(m,i)=>vals[i]===null||vals[i]===undefined?m:String(vals[i]));}
  function compile(gid,canto=0,level=1){
   const ck=[gid,canto,level].join(':');if(cache.has(ck))return cache.get(ck);
   let info=T.ABILITY_GROUP_INFO[String(gid)]||{},text=description(info.ABILITY_GROUP_DESC_LOCAL,info.ABILITY_GROUP_DESC_LOCAL_PARAM,canto,level);
   let pars=parameters(gid,canto,level);
   let conversions=[],deltas=[],remainder=[];
   // Conversion parameters directly name the source and destination status codes.
   for(const p of pars){
    if(p.ABILITY_TYPE===1389&&fields[p.PARAM_1]&&fields[p.PARAM_3])conversions.push({from:fields[p.PARAM_1],to:fields[p.PARAM_3],truncatePercent:true,ratio:p.PARAM_2/1000000,cap:p.PARAM_4/(String(fields[p.PARAM_3]).endsWith('Flat')?1:100)});
    if(p.ABILITY_TYPE===10093&&fields[p.PARAM_1]&&({0:'basicDamage',1:'specialDamage',2:'ultimateDamage',3:'tagDamage',7:'supportSkillDamage',9:'retreatSkillDamage'})[p.PARAM_3])conversions.push({from:fields[p.PARAM_1],to:({0:'basicDamage',1:'specialDamage',2:'ultimateDamage',3:'tagDamage',7:'supportSkillDamage',9:'retreatSkillDamage'})[p.PARAM_3],ratio:p.PARAM_2/10000,cap:p.PARAM_4/100});
    if(p.ABILITY_TYPE===10048&&fields[p.PARAM_1]&&fields[p.PARAM_3])conversions.push({from:fields[p.PARAM_1],to:fields[p.PARAM_3],ratio:p.PARAM_2/10000,cap:p.PARAM_4/(String(fields[p.PARAM_3]).endsWith('Flat')?1:100)});
    if(p.ABILITY_TYPE===10100&&fields[p.PARAM_1]&&fields[p.PARAM_3])conversions.push({from:fields[p.PARAM_1],to:fields[p.PARAM_3],ratio:p.PARAM_2/10000,cap:p.PARAM_4/100,sourceTarget:true});
   }
   const keyAliases=[['지원 스킬 피해','supportSkillDamage'],['퇴각 스킬 피해','retreatSkillDamage'],['기본 공격 피해','basicDamage'],['특수 스킬 피해','specialDamage'],['궁극 스킬 피해','ultimateDamage'],['교체 스킬 피해','tagDamage'],['공격력','atk'],['방어력','def'],['최대 체력','hp'],['치명타 확률','crit'],['치명타 피해','critDmg'],['관통률','penetration'],['제압 피해','suppress'],['무력화 피해','groggy'],['약점 속성 피해','weakness'],['보스 몬스터 피해','boss'],['지원 피해','support'],['난전 피해','brawl'],['불 속성 피해','fire'],['얼음 속성 피해','ice'],['바람 속성 피해','wind'],['번개 속성 피해','lightning'],['땅 속성 피해','earth'],['물리 속성 피해','physical']];
   if(!conversions.length)for(const [label,key] of keyAliases){
    const rx=new RegExp(label+'(?:가|이|은|는|의)?\\s*([0-9]+(?:\\.[0-9]+)?)%?\\s*(?:로\\s*)?증가','g');let m;
    while((m=rx.exec(text))){const before=text.slice(Math.max(0,m.index-22),m.index);if(/(?:특수 스킬|기본 공격|궁극 스킬|교체 스킬)(?:의|에만|에\s+한정)\s*$/.test(before)&&!['groggy','boss'].includes(key)){remainder.push(m[0]+' (특정 스킬 한정)');continue;}deltas.push({key,value:Number(m[1])});}
   }
   for(const p of pars)if(p.ABILITY_TYPE===1157){const key=({0:'basicDamage',1:'specialDamage',2:'ultimateDamage',3:'tagDamage',7:'supportSkillDamage',9:'retreatSkillDamage'})[p.PARAM_1];if(key&&!deltas.some(d=>d.key===key))deltas.push({key,value:p.PARAM_2/100});}
   if(!text&&conversions.length)text=conversions.map(c=>(names[c.from]||c.from)+'의 '+(c.ratio*100)+'%만큼 '+(names[c.to]||c.to)+' 증가'+(c.cap?' (최대 '+c.cap+'%)':'')).join(' / ');
   if(!deltas.some(d=>d.key==='penetration'))for(const p of pars)if(p.ABILITY_TYPE===1395)deltas.push({key:'penetration',value:p.PARAM_1/100});
   if(!deltas.some(d=>d.key==='damageReduction'))for(const p of pars)if(p.ABILITY_TYPE===10016)deltas.push({key:'damageReduction',value:p.PARAM_1/100});
   const max=Math.max(1,...pars.map(p=>p.MAX_STACK||1),Number((text.match(/최대\s*(\d+)\s*(?:회|중첩)/)||[])[1])||1);
   const result={gid:Number(gid),title:loc(info.ABILITY_GROUP_TITLE_LOCAL)||'효과 '+gid,text,deltas,conversions,maxStack:max,conditional:/시[,\s]|동안|중첩|보유|적중|성공|피격|발동|일정|공격 시/.test(text),team:/모든 팀원|팀원의|팀원에게|파티원/.test(text),unsupported:!deltas.length&&!conversions.length,remainder};cache.set(ck,result);return result;
  }
  function parameters(gid,canto=0,level=1){const all=parameterGroups.get(Number(gid))||[];const chosen=Math.max(1,...all.filter(p=>p.ABILITY_SKILL_LEVEL<=level).map(p=>p.ABILITY_SKILL_LEVEL));return all.filter(p=>p.ABILITY_SKILL_LEVEL===chosen).map(p=>{const ov=(cantoOverrides.get(p.sourceId)||[]).find(r=>r.CANTO_LEVEL_MIN<=canto&&r.CANTO_LEVEL_MAX>=canto);return ov?{...p,...ov}:p;});}
  function linkedEffects(roots,canto,level){const found=new Map(),visited=new Set();function visit(gid,team=false,targetElement=0){const key=[gid,team,targetElement].join(':');if(!gid||visited.has(key))return;visited.add(key);const e=compile(gid,canto,level);if(!e.unsupported)found.set(gid,{...e,team:e.team||team,targetElement});for(const p of parameters(gid,canto,level)){if(p.ABILITY_TYPE===501){const cond=T.ABILITY_CONDITION[p.PARAM_1];visit(p.PARAM_4,team,cond?.ABILITY_CONDITION_INVOKE===2&&T.CHARACTER_LIST[cond.CONDITION_VALUE]&&cond.TARGET_ELEMENTAL?cond.TARGET_ELEMENTAL:targetElement);}if(p.ABILITY_TYPE===503)visit(p.PARAM_2,p.PARAM_1===6||team,p.PARAM_1===6&&elements[p.PARAM_4]?p.PARAM_4:targetElement);}}for(const g of roots)visit(g);return [...found.values()];}
  function sanctuaryEffect(cid,q){const c=T.CHARACTER_LIST[cid];const unlocked=rows('DUNGEON_ELEMENTAL_BONUS').filter(r=>r.ELEMENTAL===c.ELEMENTAL_TYPE&&r.BONUS_TYPE===1&&r.LEVEL<=q.sanctuary).reduce((n,r)=>n+(r.PARAM1||0),0);if(!unlocked)return null;const candidates=rows('DUNGEON_ELEMENTAL_SKILL').filter(r=>r.CHARACTER_ID===cid&&r.CANTO<=q.canto&&r.SKILL_LEVEL<=unlocked).sort((a,b)=>b.CANTO-a.CANTO||b.SKILL_LEVEL-a.SKILL_LEVEL);const row=candidates[0];if(!row)return null;const text=description(row.ABIL_LOCAL_DESC,row.ABIL_LOCAL_DESC_PARAM,q.canto,row.SKILL_LEVEL),deltas=[];const aliases=[['공격력','atk'],['치명타 확률','crit'],['치명타 피해','critDmg'],['관통률','penetration'],['기본 공격 피해','basicDamage'],['특수 스킬 피해','specialDamage'],['궁극 스킬 피해','ultimateDamage'],['불 속성 피해','fire'],['얼음 속성 피해','ice'],['바람 속성 피해','wind'],['번개 속성 피해','lightning'],['땅 속성 피해','earth']];for(const [label,key] of aliases){const rx=new RegExp(label+'(?:가|이|은|는)?\\s*([\\d.]+)%\\s*증가','g');for(const m of text.matchAll(rx))deltas.push({key,value:Number(m[1])});}const reduced=text.match(/받는 피해가?\s*([\d.]+)%\s*감소/);if(reduced)deltas.push({key:'damageReduction',value:Number(reduced[1])});let targetElement=0;for(const [label,id] of [['물리',1],['불',2],['얼음',3],['번개',4],['바람',5],['땅',6]])if(text.replace(/편성된 [^,.]+명 이상[^,.]*[,.]?/g,'').includes(label+' 속성 팀원'))targetElement=id;const team=/모든 팀원|속성 팀원|교체된 팀원/.test(text);const count=text.match(/편성된 (불|얼음|번개|바람|땅) 속성 팀원이 (\d+)명 이상/);return {gid:row.ABIL_GROUP_ID[0],title:loc(row.ABIL_LOCAL_TITLE)||'성소 해금 스킬',text,deltas,conversions:[],maxStack:Number(text.match(/최대\s*(\d+)중첩/)?.[1])||1,team,targetElement,conditional:true,unsupported:false,nonStat:!deltas.length,conditionCount:count?{element:({불:2,얼음:3,번개:4,바람:5,땅:6})[count[1]],count:Number(count[2])}:null,level:row.SKILL_LEVEL,remainder:[]};}
  function artifactEffects(aid,ov,q){
   const root=compile(ov.OPTION_VALUE,q.canto,q.skillLevel),found=[],seen=new Set();
   if(aid>=1100056&&aid<=1100059){
    const base=ov.OPTION_VALUE;
    const value=(offset,type)=>parameters(base+offset).find(p=>p.ABILITY_TYPE===type).PARAM_1/100;
    const node=(offset,label,deltas,maxStack=1,team=false)=>({...root,gid:base+offset,title:label,label:'패스 아티팩트 · '+label,team,maxStack,deltas,conversions:[],conditional:true,unsupported:false,scopeUnverified:false,nonStat:false});
    if(aid===1100056)return [
     node(3,'교체 또는 특수 사용',[{key:'atk',value:value(3,1105)}]),
     node(1,'직접 조작 중 공격 적중',[{key:'crit',value:value(1,1111)},{key:'critDmg',value:value(2,1131)}],5)];
    if(aid===1100057)return [node(1,'공격 적중 · 3중첩 시 치명타 피해 추가',[{key:'atk',value:value(1,1105)},{key:'critDmg',value:value(2,1131),minStacks:3,stacks:1}],3)];
    if(aid===1100058)return [
     node(1,'교체 또는 지원 사용',[{key:'critDmg',value:value(1,1131)},{key:'crit',value:value(1,1111)}]),
     node(2,'교체·지원 효과 중 공격 적중',[{key:'atk',value:value(2,1105)}])];
    return [node(1,'공격 적중 · 모든 팀원',[{key:'atk',value:value(1,1105)},{key:'crit',value:value(2,1111)}],1,true),
     {...node(3,'궁극 사용 · 팀 회복',[],1,true),nonStat:true}];
   }
   if(aid===1100054){
    const node=(offset,label,keys)=>{
     const gid=ov.OPTION_VALUE+offset;
     const deltas=parameters(gid).map(p=>({key:keys[p.ABILITY_TYPE===1105?0:p.PARAM_1],value:(p.ABILITY_TYPE===1105?p.PARAM_1:p.PARAM_2)/100}));
     return {...root,gid,label:'겨울나기 · '+label,title:label,conditional:true,team:false,unsupported:false,maxStack:1,deltas,conversions:[],text:deltas.map(d=>names[d.key]+' +'+d.value+'%').join(' / ')};
    };
    return [node(1,'무력화 피해 증가 획득',{0:'atk',9:'retreatSkillDamage'}),node(2,'적 무력화 저항 감소 부여',{3:'tagDamage'})];
   }
   if(aid===1100053){
    const teamGid=ov.OPTION_VALUE+2,selfGid=ov.OPTION_VALUE+3,teamPars=parameters(teamGid,q.canto,q.skillLevel),selfPars=parameters(selfGid,q.canto,q.skillLevel);
    const attack=teamPars.find(p=>p.ABILITY_TYPE===1105),conversions=teamPars.filter(p=>p.ABILITY_TYPE===10048).map(p=>({from:fields[p.PARAM_1],to:fields[p.PARAM_3],ratio:p.PARAM_2/10000,cap:p.PARAM_4/100,sourceCap:100}));
    const selfDeltas=selfPars.map(p=>({key:p.ABILITY_TYPE===10044?elements[p.PARAM_1]:p.ABILITY_TYPE===1131?'critDmg':p.ABILITY_TYPE===1395?'penetration':null,value:(p.ABILITY_TYPE===10044?p.PARAM_2:p.PARAM_1)/100,stacks:1})).filter(d=>d.key);
    const ratios=conversions.map(c=>names[c.to]+' '+c.ratio+'%').join(' / ');
    return [{...root,gid:teamGid,ownerRole:4,label:'아티팩트 · 글리치 블레이드 / 다른 번개 팀원',text:'번개 퇴각 스킬 사용 후 15초: 자신을 제외한 번개 팀원 공격력 '+attack.PARAM_1/100+'% 증가. 장착자의 치확 1%당 '+ratios+' 증가.',team:true,excludeOwner:true,targetElement:4,deltas:[{key:'atk',value:attack.PARAM_1/100,stacks:1}],conversions,maxStack:1,unsupported:false},
     {...root,gid:selfGid,ownerRole:4,label:'아티팩트 · 글리치 블레이드 / 글리치 데이터',text:'번개 기본 공격 적중 후 4초: '+selfDeltas.map(d=>names[d.key]+' '+d.value+'%').join(', ')+' 증가.',team:false,targetElement:0,deltas:selfDeltas,conversions:[],maxStack:1,unsupported:false}];
   }

   const skillKeys={0:'basicDamage',1:'specialDamage',2:'ultimateDamage',3:'tagDamage',7:'supportSkillDamage',9:'retreatSkillDamage'};
   function visit(gid){if(!gid||seen.has(gid))return;seen.add(gid);const ps=parameters(gid,q.canto,q.skillLevel),deltas=[],conversions=[];
    for(const p of ps){const direct={1105:'atk',1106:'atk',1111:'crit',1131:'critDmg',1385:'groggy',1159:'ultimateGauge'}[p.ABILITY_TYPE];
     if(direct)deltas.push({key:direct,value:p.PARAM_1/100*(p.ABILITY_TYPE===1106?-1:1),stacks:Math.max(1,p.MAX_STACK||1)});
     if(p.ABILITY_TYPE===10044&&elements[p.PARAM_1])deltas.push({key:elements[p.PARAM_1],value:p.PARAM_2/100,stacks:Math.max(1,p.MAX_STACK||1)});
     if(p.ABILITY_TYPE===1157&&skillKeys[p.PARAM_1])deltas.push({key:skillKeys[p.PARAM_1],value:p.PARAM_2/100,stacks:Math.max(1,p.MAX_STACK||1)});
     if([10048,10093,1389].includes(p.ABILITY_TYPE)){const e=compile(gid,q.canto,q.skillLevel);for(const c of e.conversions)if(!conversions.some(x=>JSON.stringify(x)===JSON.stringify(c)))conversions.push({...c,offset:p.ABILITY_TYPE===10093?p.PARAM_5/100:0});}
     if(p.ABILITY_TYPE===501)visit(p.PARAM_4);if(p.ABILITY_TYPE===503)visit(p.PARAM_2);if([200,205,1393].includes(p.ABILITY_TYPE))visit(p.PARAM_3);
    }
    if(!deltas.length&&!conversions.length)return;
    let team=false,targetElement=0,targetRange=0;
    const child=gid!==Number(ov.OPTION_VALUE);
    if(aid===1100011&&child)team=true;
    if(aid===1100024&&child)team=true;
    if([1100032,1100038,1100050,1100051].includes(aid))team=true;
    if(aid===1100036){team=true;const edge=parameters(ov.OPTION_VALUE,q.canto,q.skillLevel).find(p=>p.PARAM_4===gid);targetElement=edge?.PARAM_1===10134?3:0;}
    if(aid===1100050&&deltas.some(d=>d.key==='basicDamage'))targetElement=6;
    if(aid===1100051&&deltas.some(d=>d.key==='critDmg'))targetElement=2;
    if(aid===1100042)targetRange=2;
    if(aid===1100031&&deltas.some(d=>d.key==='groggy'&&d.value<15))return; // strengthened state replaces its base state
    if(aid===1100047)for(const d of deltas){if(d.key==='basicDamage')d.key='windBasicDamage';if(d.key==='specialDamage')d.key='windSpecialDamage';}
    if(aid===1100048)for(const c of conversions)if(c.to==='atk')c.to='specialAtk';
    found.push({...root,gid,team,targetElement,targetRange,deltas,conversions,maxStack:Math.max(1,...deltas.map(d=>d.stacks)),conditional:child||root.conditional,unsupported:false,label:'아티팩트 · '+loc(T.ITEM_CUBE[aid].ITEM_NAME_LOCAL)+(targetElement?' / '+names[elements[targetElement]]+' 캐릭터':'')});
   }
   visit(ov.OPTION_VALUE);
   if(!found.length)found.push({...root,deltas:[],conversions:[],unsupported:true,label:'아티팩트 · '+loc(T.ITEM_CUBE[aid].ITEM_NAME_LOCAL),remainder:['캐릭터 스탯 증가 외 효과: 보호막·회복·자원 충전 등은 합산 제외']});
   return found;
  }
  function emptySlot(){return {level:60,levelGrade:4,canto:0,artifactLevel:60,artifactGrade:4,overlap:1,skillLevel:1,sanctuary:0,ring:{ring1:{grade:5,slot:'A',level:60,levelGrade:0,values:[0,0,0,0]},ring2:{grade:5,slot:'A',level:60,levelGrade:0,values:[0,0,0,0]},ring3:{grade:5,slot:'A',level:60,levelGrade:0,values:[0,0,0,0]}},legend:{grade:5,slot:'A',level:60,levelGrade:4,values:[0,0,0,0],types:[null,null,null,null]},equipment:{},effects:{}};}
  function defaults(){return {version:3,autoEffects:true,foodMain:null,foodSide:null,legendOptions:{},sanctuaryLevels:{},slots:[emptySlot(),emptySlot(),emptySlot()]};}
  function sanitize(raw){const d=defaults(),num=(v,min,max,def)=>Number.isFinite(Number(v))?Math.min(max,Math.max(min,Number(v))):def;if(!raw||typeof raw!=='object')return d;
   d.autoEffects=raw.autoEffects!==false;
   const uniqueTypes=a=>{const seen=new Set();return Array.from({length:4},(_,i)=>{const v=a?.[i];if(typeof v!=='string'||seen.has(v))return null;seen.add(v);return v;});};
   for(const [id,a] of Object.entries(raw.legendOptions||{}))if(data.maps.legends[id])d.legendOptions[id]=uniqueTypes(a);
   for(const [elm,v] of Object.entries(raw.sanctuaryLevels||{}))if(elements[elm])d.sanctuaryLevels[elm]=num(v,0,50,0);
   for(const f of ['foodMain','foodSide'])if(typeof raw[f]==='string'&&T.ITEM_LIST[raw[f]]?.ITEM_TYPE===41)d[f]=raw[f];
   if(d.foodMain===d.foodSide)d.foodSide=null;
   if(raw.slots?.length===9)d.slots=Array.from({length:9},emptySlot);
   d.slots=d.slots.map((s,i)=>{let r=raw.slots?.[i];if(!r||typeof r!=='object')return s;for(const [f,min,max] of [['level',1,60],['levelGrade',0,6],['canto',0,6],['artifactLevel',1,60],['artifactGrade',0,5],['overlap',1,5],['skillLevel',1,16],['sanctuary',0,50]])s[f]=num(r[f],min,max,s[f]);
    for(const k of ['ring1','ring2','ring3','legend']){let q=k==='legend'?r.legend:r.ring?.[k],z=k==='legend'?s.legend:s.ring[k];if(q){for(const [f,min,max] of [['grade',1,5],['level',1,60],['levelGrade',0,4]])z[f]=num(q[f],min,max,z[f]);z.grade=5;z.level=60;z.slot=['A','B','C'].includes(q.slot)?q.slot:'A';z.values=Array.from({length:4},(_,j)=>num(q.values?.[j],0,10000,0));if(k==='legend'){z.types=uniqueTypes(q.types);z.monsterId=typeof q.monsterId==='string'?q.monsterId:null;}}}
    for(const [k,q] of Object.entries(r.equipment||{}))if(['hat','top','gloves','shoes'].includes(k)&&q&&typeof q==='object')s.equipment[k]={atk:num(raw.version>=2?q.atk:0,0,100000,0),crit:num(q.crit,0,10000,0),critDmg:num(q.critDmg,0,10000,0),mainType:fields[Number(q.mainType)]?Number(q.mainType):1,mainValue:num(q.mainValue,0,100000,0)};
    for(const [k,q] of Object.entries(r.effects||{}))if(/^[-\w:]+$/.test(k)&&q&&typeof q==='object')s.effects[k]={on:q.on===true,stacks:num(q.stacks,1,100,1),scope:q.scope==='team'?'team':'self'};s.level=60;s.levelGrade=4;s.artifactLevel=60;s.artifactGrade=4;return s;});return d;
  }
  function shared(party,raw){const d=sanitize(raw);
   while(d.slots.length<party.slots.length)d.slots.push(emptySlot());
   d.slots.length=party.slots.length;
   party.slots.forEach((s,i)=>{const id=s.legendMonster,q=d.slots[i].legend;if(id&&!Object.hasOwn(d.legendOptions,id)){const candidates=party.slots.map((other,j)=>({other,q:d.slots[j].legend})).filter(x=>x.other.legendMonster===id&&(!x.q.monsterId||x.q.monsterId===id));const chosen=candidates.find(x=>x.q.types.some(Boolean));d.legendOptions[id]=chosen?[...chosen.q.types]:[null,null,null,null];}if(id){q.types=[...d.legendOptions[id]];q.monsterId=id;}else{q.types=[null,null,null,null];q.monsterId=null;}
    const elm=character(s.character)?.ELEMENTAL_TYPE;if(elm&&!Object.hasOwn(d.sanctuaryLevels,elm))d.sanctuaryLevels[elm]=Math.max(...party.slots.map((x,j)=>character(x.character)?.ELEMENTAL_TYPE===elm?d.slots[j].sanctuary:0));
   });party.slots.forEach((s,i)=>{const elm=character(s.character)?.ELEMENTAL_TYPE;if(elm)d.slots[i].sanctuary=d.sanctuaryLevels[elm];});return d;
  }
  function character(id){const cid=Number(data.maps.characters[id]);return T.CHARACTER_LIST[cid]||null;}
  function card(id,kind,grade){let first=T.ITEM_CARD[data.maps[kind][id]];if(!first)return null;return rows('ITEM_CARD').find(r=>r.MONSTER_ID===first.MONSTER_ID&&r.RARE_GRADE===grade)||first;}
  function optionKey(id,element){const k={trait_atk:'atk',trait_def:'def',trait_hp:'hp',trait_crit_rate:'crit',trait_crit_dmg:'critDmg',trait_support_dmg:'support',trait_suppress_dmg:'suppress',trait_brawl_dmg:'brawl',trait_incap_dmg:'groggy',trait_normal_monster_dmg:'normal',trait_skill_cd:'cooldown',trait_skill_cooldown:'cooldown',trait_boss_monster_dmg:'boss',trait_earth_res:'earthRes',trait_weak_dmg:'weakness',trait_weakness_dmg:'weakness',trait_physical_dmg:'physical',trait_fire_dmg:'fire',trait_ice_dmg:'ice',trait_wind_dmg:'wind',trait_lightning_dmg:'lightning',trait_earth_dmg:'earth'}[id];return k||null;}
  function primeOption(id,cardRow){const key=optionKey(id),code=Object.keys(fields).find(n=>fields[n]===key);if(!code||!cardRow)return null;const candidates=by('CARD_OPTION_GROUP','STATUS_GROUP',cardRow.CARD_STATUS_GROUP).filter(r=>r.STATUS_TYPE===Number(code)&&r.CARD_OPTION_RANK===5);const row=candidates[0];return row?{key,value:row.STATUS_VALUE/(key.endsWith('Flat')?1:100),row}:null;}
  function effectList(party,detail){let out=[];
   party.slots.forEach((s,i)=>{const c=character(s.character),q=detail.slots[i];if(!c)return;
    const push=(gid,key,label,forced={})=>{const e=compile(gid,q.canto,q.skillLevel);let targetElement=0;for(const [name,n] of [['물리',1],['불',2],['얼음',3],['번개',4],['바람',5],['땅',6]])if(new RegExp(name+'\\s*속성(?:인|의)?\\s*(?:캐릭터|팀원)').test(e.text))targetElement=n;if(/같은 속성/.test(e.text))targetElement=c.ELEMENTAL_TYPE;out.push({...e,owner:i,key:i+':'+key,label,targetElement,...forced});};
    const sets={};for(const id of Object.values(s.equipment)){const group=data.maps.equipmentSets?.[id];if(group)sets[group]=(sets[group]||0)+1;}for(const [group,count] of Object.entries(sets))for(const r of rows('EQUIP_SET'))if(r.SET_OPTION_GROUP===Number(group)&&r.SET_COUNT<=count)push(r.ITEM_ABILITY_GROUP,'set-'+r.ITEM_ABILITY_GROUP,'장비 '+r.SET_COUNT+'세트');
    let aid=Number(data.maps.artifacts[s.artifact]),a=T.ITEM_CUBE[aid],role=aid>=1100056&&aid<=1100059?({1100056:1,1100057:3,1100058:2,1100059:4})[aid]:({1100047:1,1100052:2,1100053:4,1100054:3})[aid]||0,ov=a&&rows('CUBE_OVERLAP').find(r=>r.CUBE_ID===Number(data.maps.artifacts[s.artifact])&&r.OVERLAP_LEVEL===q.overlap);if(ov){push(ov.OPTION_VALUE,'artifact','아티팩트');for(const n of [3,5])if(q.overlap>=n&&ov['FUSION_VALUE_'+n])push(ov['FUSION_VALUE_'+n],'artifact-fusion-'+n,'아티팩트 결합 '+n+'단계',role?{ownerRole:role}:{});}
    if(ov){out=out.filter(e=>e.key!==i+':artifact');for(const e of artifactEffects(Number(data.maps.artifacts[s.artifact]),ov,q))out.push({...e,ownerRole:role,owner:i,key:i+':artifact-node-'+e.gid});}
    for(const rk of ['ring1','ring2','ring3']){let r=card(s.ringMonsters[rk],'monsters',q.ring[rk].grade);if(r){
     const g=r.ABILITY_VALUE,holiday=g>=4360111&&g<=4361511,team=g<4361111;
     const p=holiday&&parameters(g+1000000)[0];
     push(g,rk,rk.replace('ring','몬스터링 '),holiday?{team,conditional:true,targetElement:0,maxStack:1,scopeUnverified:false,unsupported:false,nonStat:false,deltas:[{key:team?'earth':'support',value:(team?p.PARAM_2:p.PARAM_1)/100}]}:{});
    }}
    let legend=card(s.legendMonster,'legends',q.legend.grade);if(legend)for(const f of ['ABILITY_VALUE','ABILITY_LEGEND_01','ABILITY_LEGEND_02'])if(legend[f])push(legend[f],'legend-'+f,'전설 몬스터링');
    // Verified activation/target rules for the example party. Enhanced versions replace their base versions.
    const cid=Number(data.maps.characters[s.character]);
    let verified=[];
    const replacements=[];
    const replace=(family,gid,label,rules={})=>{replacements.push(...family);verified.push([gid,label,{conditional:true,...rules}]);};
    if(cid===101701){
     const base=q.canto>=2?101731:101705,modifier=q.canto>=4?101742:q.canto>=2?101733:101707;
     const windParam=parameters(modifier,q.canto,q.skillLevel).find(p=>p.ABILITY_TYPE===1390&&p.PARAM_2===2);
     const atkParam=parameters(modifier,q.canto,q.skillLevel).find(p=>p.ABILITY_TYPE===1390&&p.PARAM_2===1);
     const deltas=[{key:'wind',value:10+(windParam?.PARAM_4||0)/100}];
     if(q.canto>=2)deltas.push({key:'atk',value:2+(atkParam?.PARAM_4||0)/100});
     if(q.canto>=6)deltas.push({key:'specialDamage',value:20},{key:'ultimateDamage',value:20});
     replace([101705,101731,101707,101733,101742,101749,101750,101755],base,'지원 · 천상의 선율 / 최대 단계',{team:true,deltas});
    }
    if(cid===100401)replace([100416,100425],q.canto>=4?100425:100416,'프란시스 · 검진 결과',{team:true,exclusiveGroup:'medical-check'});
    if(cid===101801){replace([101806,101816],q.canto>=6?101816:101806,'가비 · 목상 / 팀 땅 피해',{team:true});replace([101804,101817],q.canto>=6?101817:101804,'가비 · 목상 / 팀 방어력',{team:true});}
    if(cid===103101){replace([103107,103111],q.canto>=2?103111:103107,'오필리아 · 자안의 마녀');replace([103114,103115],q.canto>=1?103115:103114,'오필리아 · 특수 스킬 / 지원 피해');}
    if(cid===103501){replace([103503,103518],q.canto>=1?103518:103503,'엔젤 · 지원 후 교체 / 불 피해',{team:q.canto>=4});verified.push([10135,'엔젤 · 특수 스킬 / 피해 감소',{conditional:true}]);}
    if(cid===103701)verified.push([103731,'브리셸 · 기본 공격 사용 중 / 제압 피해→모든 속성 저항',{conditional:true}]);
    if(cid===103701){replace([103701,103706],q.canto>=6?103706:103701,'브리셸 · 관심 과부하');if(q.canto>=6)verified.push([103722,'브리셸 · 돌파 6 / 제압 피해 환산',{conditional:true}]);}
    if(cid===103901){replace([103902,103919],q.canto>=6?103919:103902,'서머 베르나 · 불씨 / 최대 중첩');verified.push([103901,'서머 베르나 · 불타는 의지',{conditional:true}]);if(q.canto>=2)verified.push([103918,'서머 베르나 · 돌파 2 / 지원 피해',{conditional:true}]);
     if(q.canto>=6){
      // 103912 stacks crit stats; 103913 grants its bonus once at maximum stacks.
      const stackParams=parameters(103912,q.canto,q.skillLevel),maxStack=Math.max(1,...stackParams.map(p=>p.MAX_STACK||1));
      const keys={1131:'critDmg',1111:'crit',1005:'atk',1395:'penetration'};
      const deltas=stackParams.filter(p=>keys[p.ABILITY_TYPE]).map(p=>({key:keys[p.ABILITY_TYPE],value:p.PARAM_1/100}));
      for(const p of parameters(103913,q.canto,q.skillLevel))if(keys[p.ABILITY_TYPE])deltas.push({key:keys[p.ABILITY_TYPE],value:p.PARAM_1/100,stacks:1,minStacks:maxStack});
      replace([103912,103913],103912,'서머 베르나 · 돌파 6 / 불 적중 및 최대 중첩',{deltas,maxStack,team:false});
     }
    }
    // Verified C2 description references missing from the action-root graph.
    if(cid===100101&&q.canto>=2)verified.push([100104,'베르나 · 돌파 2 / 고유 특성 활성 중 치확',{conditional:true}]);
    if(cid===100201&&q.canto>=2)verified.push([100216,'클라우드 · 돌파 2 / 얼음 결정 획득 구간 해제 (12초)',{conditional:true}]);
    if(cid===103001&&q.canto>=2)verified.push([103007,'엘리 · 돌파 2 / 베개 팡! 후 팀 땅 피해 (5초)',{conditional:true,team:true}]);
    // Bonney's weapon-change passive and C2 horn buff are applied by character actions.
    if(cid===103401){
     verified.push([103409,'보니 · 고유 특성 / 악기 변경 후 5초 치확',{conditional:true}]);
     if(q.canto>=2)verified.push([103429,'보니 · 돌파 2 / 호른 연주 중 팀 치피 (5초)',{conditional:true,team:true}]);
    }
    if(cid===104401){
     const n=q.canto,level=12+(rows('CHARACTER_CANTO').find(r=>r.CHARACTER_ID===cid&&r.CANTO_LEVEL===n)?.SKLEVEL_ADD||0);
     const add=(gid,label,team=false,conditional=true,extra={})=>{
      const e=compile(gid,n,level);
      verified.push([gid,'데이지: 블루밍 윈터 · '+label,{...e,team,conditional,maxStack:1,unsupported:false,targetElement:0,...extra}]);
     };
     const bonus=(gid,label,key,value,conditional=false)=>add(gid,label,false,conditional,{title:label,text:names[key]+' '+value+'%',deltas:[{key,value}],conversions:[]});
     add(n>=1?104413:104410,'특수 스킬 / 지원 피해',true);
     add(n>=4?104415:104403,'교체 스킬 / 무력화 피해');
     add(104408,'교체 또는 기본 공격 4단 적중');
     const snow=n>=6?104421:104420;
     bonus(snow,'눈 내리는 날 생성','daisyAll',parameters(snow)[0].PARAM_2/100,true);
     if(n>=6)add(104431,'고유 특성 / 팀 전환',true,false);
     else for(const gid of [104401,104402])add(gid,'고유 특성 / 자신 전환',false,false);
     if(n>=1)bonus(1044011,'1돌 특수 스킬','daisySpecial',50);
     if(n>=2){bonus(1044012,'2돌 퇴각 스킬','daisyRetreat',200);bonus(104423,'2돌 눈사람','daisySnowman',50);}
     if(n>=3)bonus(10607,'3돌 특수 스킬','daisyCooldown',parameters(10607)[0].PARAM_1/100);
     if(n>=4){add(104422,'왕솔방울');bonus(1044014,'4돌 기본 공격','daisyBasic',50);}
     if(n>=5)bonus(10601,'5돌 기본 공격','basicDamage',parameters(10601)[0].PARAM_2/100);
     if(n>=6)bonus(1044016,'6돌 눈 내리는 날','daisySnow',100);
    }
    if(cid===104301){
     const levelBonus=rows('CHARACTER_CANTO').find(r=>r.CHARACTER_ID===cid&&r.CANTO_LEVEL===q.canto)?.SKLEVEL_ADD||0;
     const rooSkillLevel=Math.min(16,12+levelBonus);
     const roleCondition=party.slots.slice(0,4).filter(slot=>{const ch=character(slot.character);return ch&&ch.STATUS_TYPE!==4;}).length>=2;
     const skillKeys={0:'basicDamage',1:'specialDamage',2:'ultimateDamage',5:'rooDodgeDamage',8:'rooPlungeDamage'};
     const skillDeltas=gid=>parameters(gid,q.canto,rooSkillLevel).filter(p=>p.ABILITY_TYPE===1157&&skillKeys[p.PARAM_1]).map(p=>({key:skillKeys[p.PARAM_1],value:p.PARAM_2/100}));
     const val=(gid,type,param='PARAM_1')=>parameters(gid,q.canto,rooSkillLevel).find(p=>p.ABILITY_TYPE===type)?.[param]/100||0;
     verified=[];replacements.push(...Array.from({length:100},(_,n)=>104300+n));
     const buff=(gid,label,rules={})=>verified.push([gid,label,{conditional:true,maxStack:1,team:false,unsupported:false,title:label.replace('루 · ',''),...rules}]);
     if(roleCondition){
      buff(104317,'루 · 분석 - 섬멸 모드 / 다른 역할 팀원 2명',{deltas:skillDeltas(104317),conversions:[],text:'자신과 다른 역할의 팀원 2명 이상 편성 시: 기본·특수·궁극·회피 반격·급습 피해 200% 증가.'});
      const deltas=skillDeltas(104312),value=deltas[0]?.value||0;
      buff(104312,'루 · 분석 - 섬멸 데이터 공유',{team:true,excludeOwner:true,targetElement:4,deltas,conversions:[],text:'자신과 다른 역할의 팀원 2명 이상 편성 시: 자신을 제외한 번개 팀원의 기본·특수·궁극·회피 반격·급습 피해 '+value+'% 증가.'});
     }
     const lightning=val(104315,10044,'PARAM_2'),critParam=parameters(104315,q.canto,rooSkillLevel).find(p=>p.ABILITY_TYPE===10048);
     buff(104315,'루 · 퇴각 후 해킹 데이터 / 다른 번개 팀원',{team:true,excludeOwner:true,targetElement:4,deltas:[{key:'lightning',value:lightning}],conversions:[{from:'crit',to:'critDmg',ratio:critParam.PARAM_2/10000,cap:0,sourceCap:100}],text:'스킬 '+rooSkillLevel+'레벨 (기본 12 + 돌파 '+levelBonus+') 기준, 퇴각 후 자신을 제외한 번개 팀원: 번개 피해 '+lightning+'% 증가, 루 치확 1%당 치피 '+critParam.PARAM_2/10000+'% 증가.'});
     buff(104337,'루 · 방화벽 프로토콜',{team:true,targetElement:4,nonStat:true,deltas:[],conversions:[],text:'특수 스킬 시 자신'+(q.canto>=1?' 및 번개 팀원':'')+' 보호막. 퇴각 시 약점 데이터 최대 중첩이면 다른 번개 팀원에게도 부여. 보호막·경직 방지와 치확에 따른 보호막 추가량은 일반 능력치에 합산하지 않습니다.'});
     if(q.canto>=1){buff(104334,'루 · 돌파 1 / 치명타 확률',{deltas:[{key:'crit',value:val(104334,1111)}],conversions:[],text:'치명타 확률 15% 증가.'});buff(104322,'루 · 돌파 1 / 특수 후 번개 팀 공격력',{team:true,targetElement:4,deltas:[{key:'atk',value:val(104322,1005)}],conversions:[],text:'특수 스킬 사용 후 20초간 번개 팀원 공격력 20% 증가.'});}
     if(q.canto>=2){buff(104323,'루 · 돌파 2 / 퇴각 데이터 소모',{team:true,excludeOwner:true,targetElement:4,maxStack:4,deltas:[{key:'lightning',value:val(104323,10044,'PARAM_2')}],conversions:[],text:'퇴각 데이터 소모 중첩당 다른 번개 팀원 번개 피해 7% 증가. 최대 4중첩, 15초.'});buff(104324,'루 · 돌파 2 / 기본 5단·강화 기본 데이터 소모',{deltas:[{key:'lightning',value:val(104324,10044,'PARAM_2')}],conversions:[],text:'기본 5단 또는 강화 기본으로 데이터 소모 후 3초, 자신 번개 피해 25% 증가.'});buff(104332,'루 · 돌파 2 / 비조작 지원 스킬',{nonStat:true,deltas:[],conversions:[],text:'비조작 중 다른 팀원 특수 사용 시 600% 공격 2회·5초 번개 약화·번개 팀원 체력 회복(루 공격력 15%). 발동 간격 6초. 직접 타격 피해·회복량은 일반 스탯에 합산하지 않습니다.'});}
     if(q.canto>=3)buff(10607,'루 · 돌파 3 / 특수 재사용 감소',{conditional:false,deltas:[{key:'cooldown',value:val(10607,10098)}],conversions:[],text:'특수 스킬 재사용 대기시간 4.5% 감소.'});
     if(q.canto>=4)buff(1043014,'루 · 강화 기본 공격 1~3단 총 피해',{deltas:[{key:'rooEnhancedBasicTotal',value:q.canto>=6?96:16}],conversions:[],text:'강화 기본 공격 1~3단 각각 총 피해 '+(q.canto>=6?'16% + 80% = 96':'16')+'% 증가. 일반 기본 공격 피해와 별도입니다.'});
     if(q.canto>=5)buff(10601,'루 · 돌파 5 / 기본 공격 피해',{conditional:false,deltas:[{key:'basicDamage',value:6}],conversions:[],text:'기본 공격 피해 6% 증가.'});
     if(q.canto>=6)buff(104326,'루 · 돌파 6 / 퇴각·오버플로우 후 번개 팀원',{team:true,targetElement:4,maxStack:1,deltas:[{key:'critDmg',value:val(104326,1131)},{key:'boss',value:val(104326,1388)}],conversions:[],text:'퇴각 또는 오버플로우 진입 후 15초: 치피 18.6%·보스 피해 5.6% 증가. 설명에 명시된 1회 발동 수치를 적용합니다.',remainder:['재발동 시 합산·갱신 여부는 미확인입니다. 원본 최대 중첩 필드만으로 8배 합산하지 않습니다. 오버차지는 강화 기본 3단에서 데이터 대신 소모되며 일반 스탯에 합산하지 않습니다.']});
     buff(1043013,'루 · 돌파 스킬 레벨 / 자원 규칙',{nonStat:true,deltas:[],conversions:[],text:'기본·교체·특수·궁극 스킬 레벨 '+levelBonus+' 증가. 약점 데이터 최대 4중첩, 1돌 특수 사용 시 수집 3중첩. 교체 스킬 해킹 데이터의 수치형 버프에는 스킬 레벨 증가분을 반영합니다. 데이터 수집·오버플로우·오버차지 및 직접 타격 계수는 일반 능력치에 합산하지 않습니다.'});
    }
    if(cid===104201){
     if(q.canto>=3)verified.push([10605,'매드 · 돌파 3 / 지원 스킬 피해',{title:'첫 번째 폭음',conditional:false,text:'지원 스킬 피해 6% 증가.'}]);
     if(q.canto>=5)verified.push([10602,'매드 · 돌파 5 / 특수 스킬 피해',{title:'연쇄 폭발의 열기',conditional:false,text:'특수 스킬 피해 6% 증가.'}]);
     if(q.canto>=3)verified.push([1042013,'매드 · 돌파 스킬 레벨 증가',{title:"돌파 스킬 레벨",conditional:false,unsupported:false,nonStat:true,deltas:[],maxStack:1,text:'기본·교체·특수·궁극 스킬 레벨 '+(q.canto>=5?4:2)+' 증가. 지원 스킬 피해 6%'+(q.canto>=5?', 특수 스킬 피해 6%':'')+'는 별도 돌파 스탯으로 반영합니다.',remainder:['스킬 레벨 증가는 직접 타격 계수에 대한 효과이며, 이 정적 스탯 에디터는 실제 타격 피해를 계산하지 않습니다.']}]);
     if(q.canto>=1)verified.push([104225,'매드 · 돌파 1 / 오리 폭탄 적중 관통률 (10초)',{conditional:true}]);
     if(q.canto>=2)verified.push([1042012,'매드 · 돌파 2 / 오리 폭탄 한정',{title:"타오르는 도화선",conditional:true,unsupported:false,deltas:[{key:'madDuckDamage',value:50}],maxStack:1,text:'급강하 오리 폭탄 6개·추적 오리 폭탄 4개 추가. 모든 급강하·추적 오리 폭탄 총 피해 50% 증가.',remainder:['오리 폭탄에만 적용. 일반 지원 피해에 합산하지 않으며 실제 폭탄 타수는 계산하지 않습니다.']}]);
     if(q.canto>=4)verified.push([1042014,'매드 · 돌파 4 / 특수 스킬·연쇄 발화',{title:"멈출 줄 모르는 시한폭탄",conditional:true,unsupported:false,deltas:[{key:'madSpecialTotalDamage',value:50}],maxStack:1,text:'특수 스킬 총 피해 50% 증가. 연쇄 발화 지속시간 3초 증가, 추가 피해 비율 30%로 대체.',remainder:['특수 스킬 총 피해와 일반 특수 피해를 구분합니다. 추가 피해 30%는 스탯에 더하지 않습니다.']}]);
     if(q.canto>=6)verified.push([1042016,'매드 · 돌파 6 / 발화 보유 적 대상',{title:"가장 찬란한 폭발",conditional:true,unsupported:false,deltas:[{key:'madIgnitedSkillDamage',value:50}],maxStack:1,text:'발화 보유 적에게 자신의 스킬 총 피해 50% 증가. 발화는 공격력 330% 지속 피해 및 적 받는 약점 속성 피해 12%로 강화.',remainder:['발화 대상 조건 가정. 330%는 추가타 계수, 12%는 적 디버프로 아군 스탯에 합산하지 않습니다.']}]);
    }
    if(cid===102501){
     replace([102508],102508,'클로에 · 궁극 후 고속 펀치 / 관통률');
     replace([102510],102510,'클로에 · 하이 템포 / 특수 1·2단 또는 교체 후');
     // Energy branches are alternatives: automatic mode assumes maximum energy, never their sum.
     replace([102512,102513,102523,102524],102512,'클로에 · 윈드밀 킥 / 에너지 100%',{deltas:[{key:'windmillDamage',value:q.canto>=2?180:100}],text:'윈드밀 킥 총 피해 '+(q.canto>=2?180:100)+'% 증가 (에너지 100% 기준)',remainder:['윈드밀 킥에만 적용. 에너지 50~99%: '+(q.canto>=2?50:20)+'%, 100%: '+(q.canto>=2?180:100)+'%. 서로 합산하지 않음.']});
     if(q.canto>=4)verified.push([102516,'클로에 · 돌파 4 / 돌풍 적 방어력 감소',{conditional:true}]);
     if(q.canto>=6)verified.push([102524,'클로에 · 돌파 6 / 다음 특수 스킬',{conditional:true,deltas:[{key:'nextSpecialDamage',value:150}],text:'다음 특수 스킬 총 피해: 에너지 50% 미만 80%, 50% 이상 150% 증가.',remainder:['에너지 50% 미만 80%, 50% 이상 150%. 자동 모드는 후자만 가정. 총 피해 배율은 일반 특수 피해와 합산하지 않음.']}]);
    }
    if(cid===103601){
     replace([103667],103667,'나기 · 신혹발현 / 비조작 전투 참여 후 22초, 자신 제외',{team:true,excludeOwner:true});
     const yorParams=parameters(103645,q.canto,q.skillLevel),yorValue=type=>(yorParams.find(p=>p.ABILITY_TYPE===type)?.PARAM_1||0)/100;
     replace([103643,103645],103645,'나기 · 요린 보유 중 신령궤도 사용',{unsupported:false,deltas:[{key:'atk',value:yorValue(1005)},{key:'groggy',value:yorValue(1385)},{key:'damageReduction',value:yorValue(10016)}],text:'요린 보유 중 신령궤도 사용 시 자신 공격력 '+yorValue(1005)+'%, 무력화 피해 '+yorValue(1385)+'% 증가, 받는 피해 '+yorValue(10016)+'% 감소.',remainder:['요린: 회피 반격 후 4초 / 교체 스킬 후 '+(q.canto>=1?15:5)+'초. 피해 무시 '+(q.canto>=1?2:1)+'회는 수치 합산 제외.']});
     const sovereign=q.canto>=6?103650:103649;
     replace([103649,103650],sovereign,'나기 · 요황군림 / 바람 추가타 5초',{unsupported:false,nonStat:true,deltas:[],text:'바람 속성 공격 적중 시 해당 피해의 '+(q.canto>=6?350:100)+'%만큼 바람 추가 피해. 지속 5초. 일반 바람 속성 피해 증가에 합산하지 않음.'});
     if(q.canto>=2){const grace=q.canto>=6?103652:103651;replace([103651,103652],grace,'나기 · 돌파 2 / 비조작 전투 참여 시 팀 요황은택 22초',{team:true,unsupported:false,nonStat:true,deltas:[],text:'나기를 조작 중이 아닐 때 전투 참여 시 팀원에게 22초간 요황은택. 바람 속성 공격 적중 시 해당 피해의 '+(q.canto>=6?230:120)+'%만큼 추가 피해. 일반 바람 속성 피해 증가에 합산하지 않음.'});}
    }
    if(cid===103301){
     if(q.canto>=4)verified.push([103310,'에스데 · 돌파 4 / 특수 스킬 후 10초 치피',{conditional:true}]);
     if(q.canto>=6)verified.push([1033016,'에스데 · 돌파 6 / 강화 기본 공격',{conditional:true,unsupported:false,deltas:[{key:'esdeEnhancedBasicDamage',value:125}],text:'강화 기본 공격 피해량 125% 증가. 강화 기본 공격 3단 공격 범위 증가.',remainder:['강화 기본 공격에만 적용하며 일반 기본 공격 피해와 구분합니다.']}]);
     verified.push([103305,'에스데 · 연막 안 / 공격력',{conditional:true}]);
     for(const [gid,label,key] of [[103308,'예리도 소모 / 강화 기본 공격 3단','esdeBasicDamage'],[103309,'예리도 소모 / 지원 스킬','esdeSupportDamage'],[103317,'예리도 소모 / 궁극 스킬','ultimateDamage']]){
      const p=parameters(gid,q.canto,q.skillLevel).find(p=>p.ABILITY_TYPE===1157);
      replace([gid],gid,'에스데 · '+label,{deltas:[{key,value:(p?.PARAM_2||0)/100}],text:label+' 피해 '+((p?.PARAM_2||0)/100)+'% 증가 (예리도 1개 소모)'});
     }
    }
    if(cid===103301)verified.push([103319,'에스데 · 연막 / 바람 팀원 받는 피해 감소',{conditional:true,team:true,targetElement:5}]);
    if(cid===103801)verified.push([103818,'메이벨 · 스킬 / 받는 피해 감소',{conditional:true}]);
    // The skill action applies this team buff in the character asset, not ACTION_ABILITY_GROUP_ID.
    if(cid===104101){
     verified=[[104107,'비비안 · 특수 스킬 / 환상적인 무대',{team:true,conditional:true}],
      [104133,'비비안 · 특수 스킬 / 받는 피해 감소',{team:true,conditional:true}],
      [104111,'비비안 · 지원 스킬 / 보스 카드 마술',{team:true,conditional:true}],
      [104118,'비비안 · 고유 특성 / 근거리 팀원 불 피해',{team:true,targetRange:1}],
      [104113,'비비안 · 고유 특성 / 팀원 자신의 제압 피해 환산',{team:true}]];
     if(q.canto>=1)verified.push([104125,'비비안 · 돌파 1 / 팀 공격력',{team:true,conditional:true}]);
     if(q.canto>=6)verified.push([104140,'비비안 · 돌파 6 / 화끈한 연출',{team:true,conditional:true}]);
    }
    if(cid===101401)verified=[[q.canto>=4?101435:101406,'나래 · 특수 스킬 / 얼음 팀원',{team:true,targetElement:3,conditional:true}], [101416,'나래 · 보호막 보유',{conditional:true}]];
    if(cid===101401)verified.push([q.canto>=4?101436:101432,'나래 · 얼음 팀원 특수 스킬 피해',{team:true,targetElement:3,conditional:true}],[q.canto>=4?101437:101433,'나래 · 얼음 외 원거리 팀원 특수 스킬 피해',{team:true,excludeElement:3,targetRange:2,conditional:true}]);
    if(cid===101401&&q.canto>=2)verified.push([101418,'나래 · 돌파 2 / 보호막 획득',{team:true,conditional:true}]);
    if(cid===101901)verified=[[101929,'이자벨라 · 빙결 발동',{conditional:true}],[101928,'이자벨라 · 빙결 / 무력화 피해 전환',{conditional:true}]];
    if(cid===101901)verified.push([101938,'이자벨라 · 특수 스킬 / 에너지 100 소모',{conditional:true}]);
    if(cid===101901)verified.push([101940,'이자벨라 · 특수 스킬 / 에너지 피해 최대 중첩',{conditional:true}],[10136,'이자벨라 · 특수 스킬 / 받는 피해 감소',{conditional:true}]);
    if(cid===101901&&q.canto>=6)verified.push([101952,'이자벨라 · 돌파 6 / 빙결 발동',{conditional:true}]);
    if(cid===101901&&q.canto>=2)verified.push([101954,'이자벨라 · 에너지 획득',{conditional:true}]);
    if(cid===104001)verified=[[q.canto>=6?104009:104007,'서머 프란시스 · 여름 검진 결과',{team:true,conditional:true,exclusiveGroup:'medical-check'}],[q.canto>=6?104008:104006,'서머 프란시스 · 땅 팀원',{team:true,targetElement:6,conditional:true}]];
    if(cid===104001&&q.canto>=2)verified.push([104003,'서머 프란시스 · 돌파 2 / 지원·궁극 스킬',{team:true,conditional:true,maxStack:3}]);
    if(verified.length)for(const [gid,label,rules] of verified)push(gid,'skill-'+gid,label,rules);
    const skillRoots=rows('CHARACTER_SKILL_LEVEL').filter(r=>{const sk=T.CHARACTER_SKILL[r.SKILL_ID];return sk&&sk.SKILL_SET_ID===c.SKILL_SET_ID&&[1,2,3,4,7].includes(sk.SKILL_TYPE)&&sk.CANTO_LEVEL<=q.canto&&r.SKILL_LEVEL===q.skillLevel;}).flatMap(r=>r.ACTION_ABILITY_GROUP_ID||[]);
    const excluded=new Set([...replacements,...verified.map(v=>v[0]),...(cid===101401?[101406,101435,101416,101418,101432,101433,101436,101437]:[]),...(cid===104001?[104003,104006,104007,104008,104009]:[]),...(cid===101901?[101929,101928,101938,101952,101954]:[])]);
    for(const e of [104201,104301,104401].includes(cid)?[]:linkedEffects(skillRoots,q.canto,q.skillLevel))if(!excluded.has(e.gid)&&!out.some(x=>x.owner===i&&x.gid===e.gid))out.push({...e,owner:i,key:i+':linked-'+e.gid,label:'패시브·교체·전투 스킬',conditional:true});
    const sanctuary=sanctuaryEffect(cid,q);if(sanctuary)out.push({...sanctuary,owner:i,key:i+':sanctuary-'+sanctuary.gid,label:'성소 해금 '+sanctuary.level+'레벨'});
    for(const [id,r] of Object.entries(T.CHARACTER_CANTO))if(r.CHARACTER_ID===cid&&r.CANTO_LEVEL<=q.canto)for(const g of r.ABILITY_GROUP_ADD||[])if(g&&!verified.some(v=>v[0]===g)&&!out.some(e=>e.owner===i&&e.gid===g))push(g,'canto-'+r.CANTO_LEVEL+'-'+g,'돌파 '+r.CANTO_LEVEL,{conditional:true});
   });return out;
  }
  function stackInfo(gid,canto=0,level=1){
   const rule=data.effectRules?.[gid]||{},e=compile(gid,canto,level);
   return {maxStack:e.maxStack,duration:(rule.TIME||0)/1000,priorityGroup:rule.PRIORITY_GROUP_ID||0,priority:rule.PRIORITY||0,overlapCode:rule.OVERLAP_TYPE??null};
  }
  function enemyNotes(party,detail){
   const notes=[];
   party.slots.forEach((slot,owner)=>{if(!character(slot.character))return;const q=detail.slots[owner];
    const refs=[...(data.enemyReferences?.[slot.character]||[])];if(slot.character==='char_game_104201')for(const gid of [q.canto>=6?104216:104206,q.canto>=4?104229:104204])if(!refs.some(r=>r.gid===gid))refs.push({gid,minCanto:0,origins:['MAD skill/canto source']});
    if(slot.character==='char_game_104401'){
     const level=12+(q.canto>=5?4:q.canto>=3?2:0);
     for(const gid of [10018,q.canto>=2?104414:104404,...(q.canto>=6?[104427]:[])]){
      const e=compile(gid,q.canto,level);
      notes.push({owner,gid,title:e.title,text:e.text,origins:[gid===104427?'6돌 눈 내리는 날':gid===10018?'궁극·퇴각 스킬':'퇴각 스킬'],kind:'enemy',...stackInfo(gid,q.canto,level)});
     }
    }
    if(slot.character==='char_game_104301')for(const gid of [q.canto>=4?104325:104314,q.canto>=4?104336:104335,10015])if(!refs.some(r=>r.gid===gid))refs.push({gid,minCanto:0,origins:['Roo skill/canto source; mutually exclusive weakness branches']});
    // Include enemy nodes already reached from the selected equipment/skill graph too.
    for(const e of effectList({slots:[slot]}, {slots:[q]}))if(data.effectRules?.[e.gid]?.BUFF===2&&!refs.some(r=>r.gid===e.gid))refs.push({gid:e.gid,minCanto:0,origins:[e.label]});
    for(const ref of refs){if(ref.minCanto>q.canto)continue;if(slot.character==='char_game_104201'&&((ref.gid===104206&&q.canto>=6)||(ref.gid===104216&&q.canto<6)||(ref.gid===104204&&q.canto>=4)||(ref.gid===104229&&q.canto<4)))continue;const e=compile(ref.gid,q.canto,q.skillLevel);if(!e.text||/\{\d+\}/.test(e.text))continue;
     notes.push({owner,gid:ref.gid,title:e.title,text:e.text,origins:ref.origins,kind:'enemy',...stackInfo(ref.gid,q.canto,q.skillLevel)});
    }
   });return notes;
  }
  function stackingWarnings(effects){
   const groups=new Map();for(const e of effects.filter(e=>e.applied)){const owners=groups.get(e.gid)||new Set();owners.add(e.owner);groups.set(e.gid,owners);}
   return [...groups].filter(([,owners])=>owners.size>1).map(([gid,owners])=>({gid,owners:[...owners],text:'동일 효과의 여러 시전자 중첩은 미확인입니다. 기존 합산 가정이며 실게임 결과와 다를 수 있습니다.'}));
  }
  function equipmentPrimary(part,id){const item=data.equipmentById?.[id];return item?(item.part===part?item:null):data.equipmentMax?.[part]||null;}
  function calculate(party,raw){const detail=shared(party,raw),effects=effectList(party,detail);let logs=[],missing=[];
   const battle=party.slots.length===9 ? party.allOutBattle||{} : null;
   const seasonMap=!battle?{}:typeof ALL_SEASON!=='undefined'?ALL_SEASON:typeof require==='function'?require('../allout-roles.js'):{};
   const traits=id=>seasonMap[id]||[];
   const strikerCount=party.slots.slice(4).filter(s=>character(s.character)).length;
   const present=i=>i<4||battle?.mode==='max'||battle?.mode==='burst'||
     (battle?.mode==='call'&&battle.calls?.slice(0,2).includes(party.slots[i].character));
   function permitted(e){
     if(!battle||e.owner<4||battle.mode==='max'||!e.conditional)return true;
     if(!present(e.owner))return false;
     // Strikers use their swap skill. Other trigger types require separate evidence.
     return /교체 스킬|교체 시|교체 또는|왕솔방울/.test(e.label)||
       (!/패시브·교체·전투/.test(e.label)&&/교체 스킬 (사용|적중)|교체로 등장/.test(e.text||''));
   }
   function recipients(e,team){
     if(!team)return [e.owner];
     if(!battle)return result.map((_,i)=>i);
     if(!present(e.owner)&&!(battle.passive&&!e.conditional))return [e.owner];
     return result.map((_,i)=>i).filter(i=>present(i)||i===e.owner);
   }


   const result=party.slots.map((s,i)=>{const c=character(s.character),q=detail.slots[i],v={atkFlat:0,defFlat:0,hpFlat:0,atk:0,def:0,hp:0,crit:T.CHARACTER_CONFIG.BASE_CRITICAL_RATE.VALUE/100,critDmg:T.CHARACTER_CONFIG.BASE_CRITICAL_DMG_RATE.VALUE/100,weakness:T.CHARACTER_CONFIG.BASE_WEAKNESS_ATK.VALUE/100,support:0,ultimateGauge:T.CHARACTER_CONFIG.GET_ULTIMATE_GAUGE_RATE.VALUE/100};
    if(!c)return {selected:false,values:v,element:null,logs:[],warnings:[]};let warnings=[];
    const add=(key,value,label)=>{v[key]=(v[key]||0)+value;logs.push({slot:i,key,value,label});};
    if(battle){
      const tags=traits(s.character);
      add('aoDamage',10*strikerCount,'스트라이커 편성');
      add('aoSuppress',40*strikerCount,'스트라이커 편성');
      if(i<4&&tags.includes(1)){
        add('groggy',20,'순수함 · 팀원');
        add('aoSuppress',30,'순수함 · 팀원');
      }
      if(i>=4&&tags.includes(16)){
        add('aoDamage',50,'기상천외 · 스트라이커');
        add('aoCooldown',30,'기상천외 · 스트라이커');
      }
    }
    let base=by('CHARACTER_STATUS','STATUS_GROUP_ID',c.STATUS_GROUP_ID).filter(r=>r.LEVEL===q.level).sort((a,b)=>Math.abs(a.LEVEL_GRADE-q.levelGrade)-Math.abs(b.LEVEL_GRADE-q.levelGrade))[0];if(base){add('atkFlat',base.ATK,'캐릭터 기본');add('defFlat',base.DEF,'캐릭터 기본');add('hpFlat',base.HP,'캐릭터 기본');for(const [col,key] of [['BRAWLER','brawlerFlat'],['DESTROYER','destroyerFlat'],['SLAYER','slayerFlat'],['SUPPORTER','supporterFlat']])if(base[col])add(key,base[col],'캐릭터 기본 역할');}else warnings.push('선택한 캐릭터의 기본 스탯 없음');
    const addStats=(r,label)=>{const map={ATK:'atkFlat',DEF:'defFlat',HP:'hpFlat',CRITICAL_RATE:'crit',CRITICAL_DAMAGE:'critDmg',ATK_RATE:'atk',DEF_RATE:'def',FIRE_ATK:'fire',ICE_ATK:'ice',WIND_ATK:'wind',EARTH_ATK:'earth',LIGHTNING_ATK:'lightning'};for(const [f,key] of Object.entries(map))if(r?.[f])add(key,r[f]/(key.endsWith('Flat')?1:100),label);};
    for(const rk of ['ring1','ring2','ring3','legend']){const z=rk==='legend'?q.legend:q.ring[rk],id=rk==='legend'?s.legendMonster:s.ringMonsters[rk],r=card(id,rk==='legend'?'legends':'monsters',z.grade);if(!r){if(id)warnings.push('몬스터링 원본 미연결: '+id);continue;}
     const candidates=by('CARD_STATUS','STATUS_GROUP_ID',r['STATUS_TYPE_'+z.slot]).filter(x=>x.LEVEL===z.level);const st=candidates.find(x=>x.LEVEL_GRADE===z.levelGrade)||candidates[0];addStats(st,rk==='legend'?'전설 몬스터링':'몬스터링 '+rk.slice(-1));const opts=rk==='legend'?z.types:s.rings[rk];opts.forEach((id,j)=>{const option=primeOption(id,r);if(option)add(option.key,option.value,(rk==='legend'?'전설 프라임 옵션':'몬스터링 프라임 옵션')+' '+(j+1));else if(id)warnings.push('계산 미지원 몬스터링 옵션: '+id);});}
    let a=T.ITEM_CUBE[data.maps.artifacts[s.artifact]];if(a){let rs=by('CUBE_STATUS','STATUS_GROUP_ID',a.CUBE_STATUS_GROUP_ID).filter(r=>r.LEVEL===q.artifactLevel),st=rs.find(r=>r.LEVEL_GRADE===q.artifactGrade)||rs[0];addStats(st,'아티팩트 기본');}else if(s.artifact)warnings.push('아티팩트 원본 미연결');
    for(const ek of ['hat','top','gloves','shoes'])if(s.equipment[ek]){const z=q.equipment[ek]||{};const primary=equipmentPrimary(ek,s.equipment[ek]);if(primary&&fields[primary.type])add(primary.type===5?({1:'brawlerFlat',3:'destroyerFlat',2:'slayerFlat',4:'supporterFlat'}[c.STATUS_TYPE]||'roleFlat'):fields[primary.type],primary.value,'장비 '+primary.grade+'등급 '+primary.level+'강 '+ek);for(const f of ['atk','crit','critDmg'])add(f==='atk'?'atkFlat':f,Number(z[f])||0,'장비 입력 '+ek);}
    for(const f of [detail.foodMain,detail.foodSide])if(f){for(const b of by('BOOSTER','BOOSTER_GROUP',Number(f))){const text=description(b.BOOSTER_DESC,b.BOOSTER_DESC_PARAM);const m=text.match(/(공격력|방어력|최대 체력|치명타 확률|치명타 피해|보스 몬스터 피해|제압 피해|무력화 피해|약점 속성 피해|지원 피해)\s*([\d.]+)%?\s*증가/);const k={'공격력':'atk','방어력':'def','최대 체력':'hp','치명타 확률':'crit','치명타 피해':'critDmg','보스 몬스터 피해':'boss','제압 피해':'suppress','무력화 피해':'groggy','약점 속성 피해':'weakness','지원 피해':'support'}[m?.[1]];if(k)add(k,Number(m[2]),'요리 · '+loc(T.ITEM_LIST[f].ITEM_NAME_LOCAL));else if(!/스태미나|회복/.test(text))warnings.push('계산 미지원 음식 효과: '+text);}}
    if(q.sanctuary){const bs=rows('DUNGEON_ELEMENTAL_BONUS').filter(r=>r.ELEMENTAL===c.ELEMENTAL_TYPE&&r.LEVEL<=q.sanctuary&&r.BONUS_TYPE===0);for(const b of bs)if(fields[b.PARAM1])add(fields[b.PARAM1],b.PARAM2/(fields[b.PARAM1].endsWith('Flat')?1:100),'속성의 성소 '+b.LEVEL+'단계');}
    return {selected:true,values:v,element:c.ELEMENTAL_TYPE,warnings,logs:[]};
   });
   let conversions=[];
   for(const e of effects){let settings=detail.slots[e.owner].effects[e.key],active=detail.autoEffects?!e.unsupported:(settings?settings.on:!e.conditional&&!e.scopeUnverified);e.applied=false;e.appliedTo=[];if(e.ownerRole&&character(party.slots[e.owner].character)?.STATUS_TYPE!==e.ownerRole)active=false;e.appliedStacks=detail.autoEffects?e.maxStack:Math.min(e.maxStack,settings?.stacks||1);if(!permitted(e)){active=false;e.aoInactive=true}if(e.conditionCount&&party.slots.slice(0,4).filter(s=>battle?character(s.character):character(s.character)?.ELEMENTAL_TYPE===e.conditionCount.element).length<e.conditionCount.count)active=false;if(data.effectRules?.[e.gid]?.BUFF===2){e.enemy=true;continue;}if(!active)continue;if(detail.autoEffects&&e.exclusiveGroup&&effects.some(other=>other!==e&&permitted(other)&&(!battle||present(other.owner)&&present(e.owner))&&other.exclusiveGroup===e.exclusiveGroup&&((other.deltas.find(d=>d.key==='atk')?.value||0)>(e.deltas.find(d=>d.key==='atk')?.value||0)||((other.deltas.find(d=>d.key==='atk')?.value||0)===(e.deltas.find(d=>d.key==='atk')?.value||0)&&other.owner<e.owner))))continue;if(!detail.autoEffects&&e.scopeUnverified&&!settings?.scope){missing.push(e.label+' 적용 대상 미확인');continue;}const team=e.team||(!detail.autoEffects&&settings?.scope==='team');const targets=recipients(e,team).filter(i=>result[i].selected&&(!e.excludeOwner||i!==e.owner)&&(battle||!e.targetElement||e.targetElement===result[i].element)&&(!e.excludeElement||e.excludeElement!==result[i].element)&&(!e.targetRange||character(party.slots[i].character)?.RANGE_TYPE===e.targetRange));e.appliedTo=targets;e.applied=targets.length>0;
    for(const i of targets){if(!result[i].selected||(!battle&&e.targetElement&&e.targetElement!==result[i].element))continue;let stacks=e.appliedStacks;for(const d of e.deltas){if(d.minStacks&&stacks<d.minStacks)continue;const ds=detail.autoEffects?(d.stacks||stacks):Math.min(d.stacks||stacks,stacks);result[i].values[d.key]=(result[i].values[d.key]||0)+d.value*ds;logs.push({slot:i,key:d.key,value:d.value*ds,label:e.label});}for(const conv of e.conversions)conversions.push({slot:i,...conv,owner:conv.sourceTarget?i:e.owner,label:e.label});if(e.unsupported)result[i].warnings.push('계산 미지원: '+e.title);}
   }
   // User-provided level weights: only the character's own role converts to damage.
   party.slots.forEach((s,i)=>{const c=character(s.character),conversion=c&&roleConversions[c.STATUS_TYPE],weight=positionWeights[detail.slots[i].level];if(result[i].selected&&conversion&&Number.isFinite(weight))conversions.push({slot:i,owner:i,...conversion,ratio:weight/10000,truncatePercent:true,cap:0,label:'역할 능력치 · '+detail.slots[i].level+'레벨 환산'});});
   // Resolve dependencies once: role conversion precedes buffs derived from its result.
   const pending=[...conversions],ordered=[];while(pending.length){const idx=pending.findIndex(c=>!pending.some(other=>other!==c&&other.slot===c.owner&&other.to===c.from));if(idx<0){missing.push('순환 스탯 전환: '+pending.map(c=>c.label).join(', '));break;}ordered.push(pending.splice(idx,1)[0]);}
   for(const c of ordered){const source=result[c.owner].values;let amount=source[c.from]||0;if(c.sourceCap)amount=Math.min(c.sourceCap,amount);if(c.from.endsWith('Flat'))amount*=1+(source[c.from.slice(0,-4)]||0)/100;let bonus=Math.min(Math.max(0,Math.max(0,amount-(c.offset||0))*c.ratio),c.cap>0?c.cap:Infinity);if(c.truncatePercent&&!c.to.endsWith('Flat'))bonus=Math.floor((bonus+1e-9)*100)/100;result[c.slot].values[c.to]=(result[c.slot].values[c.to]||0)+bonus;logs.push({slot:c.slot,key:c.to,value:bonus,label:c.label+' · 전환'});}
   for(let i=0;i<result.length;i++){let r=result[i],v=r.values;r.atk=Math.floor(v.atkFlat*(1+v.atk/100));r.def=Math.floor(v.defFlat*(1+v.def/100));r.hp=Math.floor(v.hpFlat*(1+v.hp/100));r.roleSpecialization=Object.entries(party.slots[i].equipment||{}).reduce((sum,[part,id])=>{const primary=equipmentPrimary(part,id);return sum+(primary?.type===5?primary.value:0);},0);r.rawValues={...v};r.caps={};r.excess={};for(const [key,config] of Object.entries({crit:'MAX_CRITICAL_RATE',critDmg:'MAX_CRITICAL_DMG_RATE',suppress:'MAX_FORCE',groggy:'MAX_STAGGER',brawl:'MAX_TUSSLE',support:'MAX_SUPPORT_DMG',weakness:'MAX_WEAKNESS_ATK',damageReduction:'MAX_DMG_REDUCTION',cooldown:'MAX_SKILL_COOLDOWN'})){const cap=T.CHARACTER_CONFIG[config]?.VALUE/100;if(Number.isFinite(cap)){r.caps[key]=cap;r.excess[key]=Math.max(0,(v[key]||0)-cap);v[key]=Math.min(cap,v[key]||0);}}if(battle&&r.selected){
      v.aoElement=Object.values(elements).reduce((sum,k)=>sum+(v[k]||0),0);
      v.aoTotalSuppress=(v.suppress||0)+(v.aoSuppress||0);
      r.allOut=true;
    }
    r.logs=logs.filter(l=>l.slot===i);}
   const notes=enemyNotes(party,detail).filter(n=>!battle||n.owner<4||battle.mode==="max"||present(n.owner)&&n.origins?.some(t=>/교체/.test(t)));
   const reductions=new Map();
   if(battle)for(const n of notes){
     const m=/(?:불|얼음|번개|땅|바람|물리) 속성 저항력?이 ([0-9.]+)% 감소/.exec(n.text);
     if(!m)continue;
     const amount=Number(m[1])*Math.max(1,Number(n.maxStack)||1);
     if(Number.isFinite(amount))reductions.set(n.gid,Math.max(amount,reductions.get(n.gid)||0));
   }
   const resistance=[...reductions.values()].reduce((a,b)=>a+b,0);
   return {slots:result,effects,missing,detail,enemyNotes:notes,stackingWarnings:stackingWarnings(effects),...(battle?{resistance}: {})};

  }
  return {stackInfo,enemyNotes,T,L,loc,rows,by,compile,description,defaults,sanitize,shared,parameters,linkedEffects,sanctuaryEffect,character,card,optionKey,primeOption,effectList,calculate,equipmentPrimary,artifactEffects,positionWeights,roleConversions,fields,elements,names};
 }
 root.MongilStatsEngine={make};if(typeof module!=='undefined')module.exports=root.MongilStatsEngine;
})(typeof window!=='undefined'?window:globalThis);
