const AllOut = (() => {
  const names = ['난투','파괴','암살','지원'];
  const role = [1,3,2,4];
  const key = 'mongil-allout-v1';
  let active=false, current=0, teams=[], repeat=new Set(Object.keys(ALL_SEASON).filter(id=>ALL_SEASON[id].includes(3))), normal, switching=false;
  const tabs=document.createElement('nav'), box=document.createElement('section');
  tabs.className='ao-tabs';
  tabs.setAttribute('aria-label','편성 모드');
  document.querySelector('.toolbar').after(tabs);
  box.className='ao-panel';
  document.getElementById('captureArea').prepend(box);
  const label=i=>i<4?names[i]:'스트라이커 '+(i-3);
  const allowed=(id,i)=>ALL_ROLES[id] && (i>=4||ALL_ROLES[id]===role[i]);
  function uses(id){
    return teams.filter((t,j)=>j!==current&&t.slots.some(s=>s?.character===id)).length;
  }
  function choices(i){
    if(!active)return CHARACTERS;
    return CHARACTERS.filter(c=>allowed(c.id,i)&&!state.slots.some((s,j)=>i!==j&&s.character===c.id)&&uses(c.id)<(repeat.has(c.id)?2:1));
  }
  function pack(){
    if(!active)return {};
    return {allOutBattle:state.allOutBattle,allOut:{current,teams:teams.map((t,j)=>j===current?null:t)}};
  }
  function save(){
    if(!active||switching)return;
    try{localStorage.setItem(key,buildPartyExportPayload())}
    catch{box.querySelector('.ao-note').textContent='저장 공간 부족 · PNG로 백업하세요.'}
  }
  function restore(data){
    const a=data.allOut;
    if(!switching&&active&&window.aoReady)save();
    if(!switching&&!active&&a&&window.aoReady)normal=buildPartyExportPayload();
    active=!!a;
    mobileSlotIndex=0;
    if(!active){delete state.allOutBattle;return 3}
    current=Number.isInteger(a.current)?a.current:0;
    teams=Array.isArray(a.teams)?a.teams.map(t=>Array.isArray(t?.slots)?{...t,allOut:undefined}: {slots:[]}):[{slots:[]}];
    if(!teams.length)teams.push({slots:[]});
    if(!teams[current])current=0;
    const raw=data.allOutBattle||{};
    state.allOutBattle={mode:Object.hasOwn(phaseNames,raw.mode)?raw.mode:'base',passive:raw.passive===true,
      calls:Array.isArray(raw.calls)?[...new Set(raw.calls)].slice(0,2):[]};
    return 9;
  }
  function change(data){
    switching=true;
    try{applyImportedPartyPayload(JSON.stringify(data))}finally{switching=false}
    save();
  }
  function mode(next){
    if(active===next)return;
    if(!next){save();change(JSON.parse(normal||'{"slots":[]}'));return}
    normal=buildPartyExportPayload();
    let data;
    try{data=JSON.parse(localStorage.getItem(key))}catch{}
    change(data?.allOut?data:{slots:[],allOut:{}});
  }
  function jump(j){
    let t=JSON.parse(buildPartyExportPayload());
    delete t.allOut;
    teams[current]=t;
    if(!teams[j])teams.push({slots:[]});
    current=j;
    change({...teams[j],...pack(),allOutBattle:teams[j].allOutBattle});
  }
  function button(parent,text,fn,pressed){
    const b=document.createElement('button');
    b.type='button';b.textContent=text;b.onclick=fn;
    if(pressed!==undefined)b.setAttribute('aria-pressed',pressed);
    parent.append(b);return b;
  }
  function historyPicker(){
    const data=JSON.parse(buildPartyExportPayload());
    const dlg=document.createElement('dialog');
    dlg.className='ao-history';
    dlg.innerHTML='<h2>캐릭터 세팅 불러오기</h2><p>현재 팀과 같은 캐릭터의 저장 기록입니다. 각 줄에서 원하는 기록을 고르세요.</p><div class="ao-rows"></div><p class="ao-help"></p><footer></footer>';
    const rows=dlg.querySelector('.ao-rows'), foot=dlg.querySelector('footer');
    const records=new Map(), fields=[];
    const hasDetail=q=>q?.canto>0||q?.overlap>1||Object.values(q?.equipment||{}).some(e=>e?.atk||e?.crit||e?.critDmg||e?.mainValue)||Object.values(q?.ring||{}).some(r=>r?.values?.some(Boolean))||q?.legend?.values?.some(Boolean);
    const hasGear=s=>s.artifact||s.legendMonster||Object.values(s.equipment||{}).some(Boolean)||Object.values(s.ringMonsters||{}).some(Boolean)||Object.values(s.rings||{}).some(a=>Array.isArray(a)&&a.some(v=>v!=null));
    for(const entry of loadHistory().slice().sort((a,b)=>(b?.savedAt||0)-(a?.savedAt||0))){
      try{
        const party=JSON.parse(entry.payload);
        for(const team of [party,...(Array.isArray(party.allOut?.teams)?party.allOut.teams:[])]){
          if(!Array.isArray(team?.slots))continue;
          team.slots.forEach((slot,index)=>{
            if(!slot?.character||!data.slots.some(s=>s.character===slot.character))return;
            const detail=team.detailedStats?.slots?.[index];
            if(!hasGear(slot)&&!hasDetail(detail))return;
            if(!records.has(slot.character))records.set(slot.character,[]);
            records.get(slot.character).push({slot,detail,index,entry,team});
          });
        }
      }catch{}
    }
    const confirm=button(foot,'적용',apply);
    function update(){
      const count=fields.filter(f=>f.select.value!=='').length;
      confirm.disabled=!count;
      confirm.textContent=count+'명 적용';
    }
    data.slots.forEach((s,i)=>{
      if(!s.character)return;
      const c=CHARACTERS.find(x=>x.id===s.character);
      if(!c)return;
      const line=document.createElement('div'),img=new Image(),name=document.createElement('strong'),select=document.createElement('select'),note=document.createElement('small');
      img.src=c.image;img.alt='';name.textContent=c.name;
      const options=records.get(c.id)||[];
      select.setAttribute('aria-label',c.name+' 저장 기록');
      select.add(new Option(options.length?'현재 세팅 유지':'저장 기록 없음',''));
      options.forEach(({entry,team,slot,detail},j)=>{
        const artifact=ARTIFACTS.find(a=>a.id===slot.artifact)?.name||'아티팩트 없음';
        select.add(new Option([team.partyTitle||entry.title||'이름 없는 파티',formatHistoryTime(entry.savedAt),artifact,'장비 '+Object.values(slot.equipment||{}).filter(Boolean).length+'개',detail?detail.canto+'돌 · '+detail.overlap+'결합':'일반'].join(' / '),String(j)));
      });
      const q=data.detailedStats?.slots?.[i];
      const filled=hasGear(s)||hasDetail(q);
      select.disabled=!options.length;
      if(options.length&&!filled)select.value='0';
      function preview(){
        const r=options[select.value];
        note.textContent=r?(filled?'기존 세팅 교체 · ':'')+(r.detail?'상세 스탯 포함':'장비 및 몬링만 적용 · 기존 상세 수치 유지'):'';
        update();
      }
      fields.push({select,options,i});select.onchange=preview;preview();
      line.append(img,name,select,note);rows.append(line);
    });
    dlg.querySelector('.ao-help').textContent=fields.some(f=>f.options.length)?
      '빈 슬롯은 최신 기록을 선택했습니다. 음식, 성소와 이미 설정한 공용 전설 몬링 옵션은 유지합니다.':
      fields.length?'같은 캐릭터의 세팅이 없습니다. 기존 파티 PNG를 업로드해 기록을 만든 뒤 다시 열어 주세요.':'먼저 결속의 전장에 캐릭터를 편성해 주세요.';
    button(foot,'최신 기록 전체 선택',()=>fields.forEach(f=>{if(f.options.length){f.select.value='0';f.select.onchange()}}));
    button(foot,'취소',()=>dlg.close());foot.append(confirm);update();
    function apply(){
      for(const {select,options,i} of fields){
        const r=options[select.value];if(!r)continue;
        data.slots[i]=r.slot;
        if(!r.detail)continue;
        const d=data.detailedStats??={version:3,slots:[],legendOptions:{}};
        d.slots=Array.from({length:9},(_,j)=>d.slots?.[j]||null);
        const q=structuredClone(r.detail);
        q.effects=Object.fromEntries(Object.entries(q.effects||{}).map(([k,v])=>[k.replace(/^\d+:/,i+':'),v]));
        d.slots[i]=q;
        d.legendOptions??={};
        const id=r.slot.legendMonster;
        if(id&&id!=='__proto__'&&Object.hasOwn(r.team.detailedStats.legendOptions||{},id)&&!d.legendOptions[id]?.some(Boolean))d.legendOptions[id]=r.team.detailedStats.legendOptions[id];
      }
      dlg.close();change(data);
    }
    dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();
  }


  const phaseNames={base:'기본 상태',call:'스트라이커 발동',burst:'버스트',max:'최대 버프'};
  function seasonPanel(extra,slots){
    const battle=state.allOutBattle;
    const occupied=slots.slice(4).map(s=>s.character).filter(Boolean);
    battle.calls=battle.calls.filter(id=>occupied.includes(id)).slice(0,2);
    const phase=document.createElement('div');
    phase.className='ao-phases';extra.append(phase);
    for(const [k,v] of Object.entries(phaseNames)){
      button(phase,v,()=>{battle.mode=k;render()},battle.mode===k);
    }
    const toggle=(text,checked,fn,disabled=false)=>{
      const l=document.createElement('label'),input=document.createElement('input');
      input.type='checkbox';input.checked=checked;input.disabled=disabled;
      input.onchange=()=>{fn(input.checked);render()};
      l.append(input,text);extra.append(l);
    };
    if(battle.mode==='call'){
      const msg=document.createElement('strong');msg.textContent='등장 '+battle.calls.length+'/2';extra.append(msg);
      for(const id of occupied){
        const on=battle.calls.includes(id);
        toggle(CHARACTERS.find(c=>c.id===id)?.name||'',on,v=>{
          battle.calls=v?[...battle.calls,id]:battle.calls.filter(x=>x!==id);
        },!on&&battle.calls.length>=2);
      }
    }
    toggle('대기 중 스트라이커의 상시 팀 버프 포함 (가정)',battle.passive,v=>battle.passive=v);
    const info=document.createElement('div');info.className='ao-info';
    info.textContent='1시즌　순수함 · 팀원 무력화 +20%, 제압 +30%　 기상천외 · 스트라이커 피해 +50%, 대기시간 −30%　 사교적 · 최대 2회 출전';
    extra.append(info);
    if(window.DetailedEditor){
      const hint=document.createElement('small');hint.className='ao-info';
      hint.textContent='팀원이 조건을 충족하면 스트라이커가 교체 스킬을 사용합니다. 전 속성 약점 적용 · 속성 피해 합산 가정 · 적 저항 감소는 확인된 효과별 최대 중첩을 한 번씩 합산합니다. 일반 상한과 결속의 전장 보너스는 분리합니다. 기본은 메인 기존 버프 기준, 발동과 버스트는 등장자의 상시 및 교체 효과만 추정합니다. 최대 버프는 모든 조건 충족 가정입니다.';
      extra.append(hint);
    }
  }


  function draw(){
    document.body.classList.toggle('ao-mode',active);
    tabs.replaceChildren();
    button(tabs,'일반 파티',()=>mode(false),!active);
    button(tabs,'결속의 전장',()=>mode(true),active);
    box.hidden=!active;
    if(!active)return;
    const slots=state.slots, count=slots.slice(4).filter(s=>s.character).length;
    box.innerHTML='<div class="ao-top"><strong>결속의 전장</strong><div></div></div><div class="ao-line"></div><div class="ao-note"></div><div class="ao-extra"></div>';
    const bar=box.querySelector('.ao-top div');
    button(bar,"캐릭터 세팅 불러오기",historyPicker).className="ao-load";
    teams.forEach((t,j)=>button(bar,(j+1)+'팀',()=>jump(j),j===current));
    const ids=slots.map(s=>s.character).filter(Boolean);
    const left=role.map((r,i)=>CHARACTERS.some(c=>ALL_ROLES[c.id]===r&&uses(c.id)+Number(ids.includes(c.id))<(repeat.has(c.id)?2:1))?'':names[i]).filter(Boolean);
    const add=button(bar,'＋ 팀 추가',()=>jump(teams.length));
    add.disabled=!!left.length||slots.slice(0,4).some(s=>!s.character);
    if(teams.length>1)button(bar,'팀 삭제',()=>{
      if(!confirm((current+1)+'팀을 삭제할까요?'))return;
      teams.splice(current,1);current=Math.min(current,teams.length-1);
      change({...pack(),...teams[current],allOut:pack().allOut,allOutBattle:teams[current].allOutBattle});
    });
    slots.forEach((s,i)=>{
      const c=CHARACTERS.find(x=>x.id===s.character);
      const b=button(box.querySelector('.ao-line'),'',()=>openModal({
        title:label(i)+' 선택',items:choices(i),onSelect:id=>{
          s.character=id;closeModal();render();
        }}));
      b.innerHTML='<small></small><span>＋</span><b>선택</b>';
      b.firstChild.textContent=label(i);
      if(c){
        const img=new Image();img.src=c.image;img.alt='';
        b.children[1].replaceChildren(img);
        b.lastChild.textContent=c.name.replace(': ',':\n');b.title=c.name;
        const tags=(ALL_SEASON[c.id]||[]).filter(n=>n===3||n===(i<4?1:16));
        if(tags.length){
          const badge=document.createElement('small');badge.className='ao-trait';
          badge.textContent=tags.map(n=>({1:'순수함',16:'기상천외',3:'사교적'})[n]).join(' · ');
          b.append(badge);
        }
        if(i>=4&&ALL_STRIKERS[c.id]){
          const {trigger,skill,seconds,base}=ALL_STRIKERS[c.id];
          const action=document.createElement('small');
          action.className='ao-skill';
          action.textContent=trigger+'\n'+skill+' · '+seconds+'초';
          b.title=c.name+' · 팀원 '+trigger+' → 교체 스킬 '+skill+' (기본 '+base+'초, 시즌 '+seconds+'초)';
          b.append(action);
        }
        if(repeat.has(c.id))b.firstChild.textContent+=' · '+(uses(c.id)+1)+'/2';
      }
    });
    const invalid=slots.some((s,i)=>s.character&&(!allowed(s.character,i)||uses(s.character)>=1+Number(repeat.has(s.character))))||new Set(ids).size!==ids.length;
    box.querySelector('.ao-note').textContent='팀원 '+slots.slice(0,4).filter(s=>s.character).length+'/4　 스트라이커 '+count+'/5　 주는 피해 +'+count*10+'%　 제압 피해 +'+count*40+'%　'+(invalid?'편성 오류 · 역할과 중복 확인':left.length?'다음 팀 부족 · '+left.join(', '):phaseNames[state.allOutBattle.mode]);
    const extra=box.querySelector('.ao-extra');
    seasonPanel(extra,slots);
    if(window.aoReady)save();
  }
  window.addEventListener('pagehide',save);
  for(const event of ['input','change','click'])document.addEventListener(event,()=>{if(active)queueMicrotask(save)});
  window.addEventListener('DOMContentLoaded',()=>{window.aoReady=true;draw()});
  return {draw,restore,pack,choices,label,get active(){return active}};
})();

// Render from the same immutable snapshot as the detailed PNG.
async function saveBattlePair(payload, detailBlob, filename, mobile) {
  const data=JSON.parse(payload);
  if(!data.allOut) return false;
  const team=data.allOut.current+1;
  const canvas=document.createElement('canvas');
  canvas.width=2160; canvas.height=2304;
  const ctx=canvas.getContext('2d');
  ctx.scale(2,2);
  const ink='#f4f6ff', muted='#afb9d1', violet='#b6a6ff', mint='#60e3cf';
  function rect(x,y,w,h,color,r=0){
    ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  }
  function text(value,x,y,size,color=ink,align='left',width=1000,weight=700){
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;
    ctx.font=weight+' '+size+'px "Malgun Gothic",sans-serif';
    let str=String(value);
    if(ctx.measureText(str).width>width){
      while(str.length && ctx.measureText(str+'…').width>width)str=str.slice(0,-1);
      str+='…';
    }
    ctx.fillText(str,x,y);
  }
  const jobs=[],cache=new Map();
  function icon(item,x,y,size,bg){
    rect(x-size/2,y-size/2,size,size,bg,10);
    if(!item?.image){text('–',x,y,18,'#59647e','center');return}
    if(!cache.has(item.image)){
      const img=new Image();img.src=item.image;
      cache.set(item.image,img.decode().then(()=>img).catch(()=>null));
    }
    jobs.push(cache.get(item.image).then(img=>{
      if(!img){text('?',x,y,18,muted,'center');return}
      ctx.save();ctx.beginPath();ctx.roundRect(x-size/2,y-size/2,size,size,10);ctx.clip();
      const scale=size/Math.max(img.naturalWidth,img.naturalHeight);
      const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
      ctx.drawImage(img,x-w/2,y-h/2,w,h);ctx.restore();
    }));
  }
  const item=(list,id)=>id?findById(list,id):null;
  const count=slots=>slots.filter(s=>item(CHARACTERS,s.character)).length;
  const n=count(data.slots.slice(4));
  rect(0,0,1080,1152,'#0d111e');
  text('MONGIL  /  STAR DIVE',34,32,15,violet);
  text('결속의 전장  ·  '+team+'팀',32,81,36);
  text(data.partyTitle||'전체 편성',395,82,20,muted,'left',235);
  for(const [x,title,v] of [[656,'주는 피해',10*n],[854,'제압 피해',40*n]]){
    rect(x,52,192,52,'#20283b',12);
    text(title,x+14,78,16,muted);text('+'+v+'%',x+178,78,22,'#ffd38b','right');
  }
  const ringKeys=[LINK_CHAIN_RING,...RING_KEYS.filter(k=>k!==LINK_CHAIN_RING)];
  for(const [start,end,top,color,title] of [[0,4,128,violet,'메인 파티'],[4,9,576,mint,'스트라이커']]){
    rect(30,top,1020,54+92*(end-start),'#191f30',16);
    rect(45,top+17,4,20,color,2);
    text(title+'   '+count(data.slots.slice(start,end))+'/'+(end-start),62,top+27,20,color);
    ['아티팩트','전설','링크','서브 1','서브 2','모자','상의','장갑','신발'].forEach((label,k)=>
      text(label,[374,470,543,616,689,784,857,930,1003][k],top+27,16,muted,'center'));
    for(let i=start;i<end;i++){
      const s=data.slots[i],q=data.detailedStats?.slots?.[i],y=top+100+(i-start)*92;
      rect(44,y-46,992,1,'#31394c');
      const c=item(CHARACTERS,s.character);
      icon(c,83,y,68,'#262f46');
      text(AllOut.label(i),131,y-(q&&c?24:14),15,color);
      text(c?.name||'미편성',131,y+(q&&c?0:13),19,c?ink:muted,'left',201);
      if(q&&c)text(q.canto+'돌'+(s.artifact?'   ·   '+q.overlap+'결합':''),131,y+25,15,muted);
      icon(item(ARTIFACTS,s.artifact),374,y,60,'#232c40');
      for(const x of [421,737])rect(x,y-26,1,52,'#35405a');
      icon(item(LEGEND_MONSTERS,s.legendMonster),470,y,60,'#302b26');
      ringKeys.forEach((k,j)=>icon(item(MONSTERS,s.ringMonsters[k]),543+j*73,y,60,'#121827'));
      EQUIP_KEYS.forEach((k,j)=>icon(item(EQUIPMENT[k],s.equipment[k]),784+j*73,y,60,'#242d42'));
    }
  }
  text('편성 요약   /   PNG 업로드로 전체 세팅 복원',34,1120,16,muted);
  text(team+'팀  /  전체 '+data.allOut.teams.length+'팀',1046,1120,16,muted,'right');
  await Promise.all(jobs);
  const raw=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  const summary=new Blob([embedPartyDataInPng(await raw.arrayBuffer(),payload)],{type:'image/png'});
  const base=filename.slice(0,-4)+'_결속의전장_'+team+'팀_';
  if(mobile){
    const files=[new File([detailBlob],base+'상세.png',{type:'image/png'}),
                 new File([summary],base+'요약.png',{type:'image/png'})];
    showPngPreview(URL.createObjectURL(detailBlob),files[0].name,detailBlob);
    const dl=document.getElementById('pngPreviewDownload');
    const share=document.getElementById('pngPreviewShare');
    const extra=dl.cloneNode(false);
    extra.id='pngSummaryDownload';
    extra.href=URL.createObjectURL(summary);
    extra.download=files[1].name;
    dl.textContent='상세 PNG 저장';
    extra.textContent='요약 PNG 저장';
    dl.after(extra);
    if(navigator.share && navigator.canShare?.({files})){
      share.hidden=false;
      share.textContent='두 장 함께 공유 / 저장';
      share.onclick=()=>navigator.share({files,title:'결속의 전장'}).catch(e=>{
        if(e.name!=='AbortError')alert('상세 PNG와 요약 PNG를 각각 저장해 주세요.');
      });
    }else if(!share.hidden)share.textContent='상세 PNG 공유';
    const close=document.getElementById('pngPreviewClose');
    close.addEventListener('click',()=>{
      URL.revokeObjectURL(extra.href);extra.remove();
      share.textContent='공유 / 이미지 저장';share.onclick=null;
    },{once:true});
    return true;
  }

  for(const [blob,kind] of [[detailBlob,'상세'],[summary,'요약']]){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=base+kind+'.png';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  return true;
}
