(() => {
  'use strict';
  const STORAGE='lastz_calculator_v1';
  const defaults=()=>Object.fromEntries(LASTZ_DATA.map(d=>[d.day,{bonuses:Object.fromEntries(d.bonus.map(b=>[b.key,b.value])),values:{},special:{tier:9,soldiers:0,batches:0,hours:0,minutes:0,seconds:0}}]));
  let state=defaults();try{const saved=JSON.parse(localStorage.getItem(STORAGE)||'null');if(saved&&typeof saved==='object')for(const k of Object.keys(state))if(saved[k]){state[k].bonuses={...state[k].bonuses,...saved[k].bonuses};state[k].values=saved[k].values||{};state[k].special={...state[k].special,...saved[k].special};}}catch(e){console.warn('儲存資料讀取失敗',e)}
  // 相容舊版週六儲存資料（舊 B3/D3/F3 是各項固定基分）。
  if (state[6].bonuses.B3 === 41 && state[6].bonuses.D3 === 49300) {
    state[6].bonuses = {B3:335,D3:100};
    state[6].values = {};
  }
  let active=1;const $=id=>document.getElementById(id),fmt=x=>new Intl.NumberFormat('zh-TW',{maximumFractionDigits:2}).format(x);
  const save=()=>{try{localStorage.setItem(STORAGE,JSON.stringify(state))}catch(e){console.warn('儲存失敗',e)}};
  function makeInput(value,change,suffix='',label=''){
    const wrap=document.createElement('div');wrap.className='field';if(label){const l=document.createElement('label');l.textContent=label;wrap.appendChild(l)}
    const box=document.createElement('div');box.className='input-wrap';const inp=document.createElement('input');inp.type='number';inp.min='0';inp.step='any';inp.inputMode='decimal';inp.value=value;inp.setAttribute('aria-label',label||suffix||'數量');inp.addEventListener('input',()=>change(inp.value));box.append(inp);
    if(suffix){const badge=document.createElement('span');badge.className='suffix';badge.textContent=suffix;box.append(badge)}wrap.append(box);return wrap;
  }
  function paint(){
    const d=LastZCalculator.dayData(active),s=state[active];
    $('tabs').replaceChildren(...LASTZ_DATA.map(day=>{const b=document.createElement('button');b.className='tab'+(day.day===active?' active':'');b.innerHTML=`<b>週${['一','二','三','四','五','六'][day.day-1]}</b>`;b.append(document.createTextNode(day.title.split('：')[1]));b.type='button';b.addEventListener('click',()=>{active=day.day;paint()});return b}));
    $('activity-title').textContent=d.title;
    $('bonus-grid').replaceChildren(...d.bonus.map(b=>makeInput(s.bonuses[b.key],v=>{s.bonuses[b.key]=Number(v)||0;save();update()},'%',b.name)));
    $('items').replaceChildren(...d.rows.map(item=>{
      const r=document.createElement('div');r.className='item';r.dataset.row=item.row;
      const info=document.createElement('div');const title=document.createElement('div');title.className='item-title';title.textContent=item.name;
      const sub=document.createElement('div');sub.className='item-sub';sub.textContent=`基礎分 ${fmt(item.base)} · ${item.unit}${item.rule?' · '+item.rule:''}`;if(active===6)sub.textContent=`截圖參考分 ${fmt(item.referenceScore)}（所有積分 +335%${item.saturdayType==='alliance'?'、殺敵 +100%':''}）`;info.append(title,sub);
      const inputs=document.createElement('div');inputs.className='row-inputs';const rowVal=s.values[item.id]??{};
      let entries;if(item.mode==='duration')entries=[['D','天'],['E','時'],['F','分']];else if(item.mode==='power')entries=[['D','原戰力'],['E','新戰力']];else entries=[[active===1||active===4?'D':'E',item.unit==='每1000'?'資源量':'數量']];
      entries.forEach(([k,label])=>inputs.append(makeInput(rowVal[k]??0,v=>{s.values[item.id]??={};s.values[item.id][k]=Number(v)||0;save();update()},'',label)));
      const score=document.createElement('div');score.className='item-score';score.innerHTML='<strong>0</strong><span>每單位 0 分</span>';
      r.append(info,inputs,score);return r;
    }));
    $('special-panel').hidden=active!==5;
    if(active===5){const fields=[['tier','士兵階級 Tier'],['soldiers','每批士兵'],['batches','批次數'],['hours','每批小時'],['minutes','每批分鐘'],['seconds','每批秒數']];$('special-grid').replaceChildren(...fields.map(([key,label])=>makeInput(s.special[key],v=>{s.special[key]=Number(v)||0;save();update()},'',label)))}
    update();
  }
  function update(){const s=state[active],res=LastZCalculator.calculate(active,s.bonuses,s.values,s.special);$('grand-total').textContent=fmt(res.total);
    res.rows.forEach(x=>{const node=$('items').querySelector(`[data-row="${x.row}"]`);node.querySelector('strong').textContent=fmt(x.subtotal);node.querySelector('.item-score span').textContent=`每單位 ${fmt(x.unitPrice)} 分`});
    if(active===5)$('special-points').textContent=fmt(res.specialPoints);
  }
  $('clear-day').addEventListener('click',()=>{if(!confirm('確定清除此日所有項目的輸入數量？加成設定會保留。'))return;state[active].values={};state[active].special={tier:9,soldiers:0,batches:0,hours:0,minutes:0,seconds:0};save();paint()});
  $('reset-all').addEventListener('click',()=>{if(!confirm('確定重設六天所有輸入與加成設定？'))return;state=defaults();save();paint()});
  $('export-csv').addEventListener('click',()=>{const d=LastZCalculator.dayData(active),s=state[active],res=LastZCalculator.calculate(active,s.bonuses,s.values,s.special),lines=[['活動','項目','基礎分','有效單價','輸入數值','小計'],...res.rows.map(r=>[d.title,r.name,r.base,r.unitPrice,JSON.stringify(s.values[r.id]??{}),r.subtotal])];if(active===5)lines.push([d.title,'秒產訓練','','',JSON.stringify(s.special),res.specialPoints]);lines.push([d.title,'總積分','','','',res.total]);const csv='\ufeff'+lines.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`LastZ_週${'一二三四五六'[active-1]}_積分.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
  paint();
})();
