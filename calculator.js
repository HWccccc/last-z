/* 原 Excel 各日計算公式；FLOOR(...,1) 依正數積分計算 */
const LastZCalculator = (() => {
  const integer = x => Math.max(0,Math.floor(Number(x)||0));
  const num = x => Math.max(0,Number(x)||0);
  function calculate(day, bonuses, values, special) {
    const b = key => Number(bonuses[key] ?? 0) / 100;
    const global = b('B3');
    const price = (base, extra=0, noBonus=false) => Math.floor(base*(noBonus?1:(1+global+extra)));
    const get = (row,key) => num(values[`r${row}`]?.[key]);
    let total=0;
    const result=dayData(day).rows.map(item=>{
      const r=item.row, base=item.base;
      let extra=0, noBonus=item.name==='1鑽石禮包';
      if(day===1) extra = r===7?b('D3'):r===8?b('F3'):r>=21&&r<=32?b('B4'):r===33||r===34?b('D4'):0;
      if(day===2 && r===7)extra=b('D3');
      if(day===3 && r===7)extra=b('D3');
      if(day===4)extra=r===10?b('D3'):r===11?b('F3'):0;
      if(day===5)extra=r===8?b('D3'):r===9?b('F3'):r>=11&&r<=20?b('G4'):0;
      // 週六遊戲截圖提供的是全域+335% 時的實際整數積分。
      // 以截圖數值為基準縮放；對決聯盟額外積分另受殺敵+100% 影響。
      // 截圖不含未加成原始基分，因此其他加成下的值屬依比例推算。
      const unitPrice = day===6
        ? Math.floor((item.referenceScore ?? base) * (1 + global) / 4.35 *
            (item.saturdayType === 'alliance' ? (1 + b('D3')) / 2 : 1) + 1e-9)
        : price(base,extra,noBonus);
      let subtotal=0;
      if(item.mode==='duration') subtotal=(get(r,'D')*1440+get(r,'E')*60+get(r,'F'))*unitPrice;
      else if(item.mode==='power')subtotal=Math.max(0,get(r,'E')-get(r,'D'))/10*unitPrice;
      else if(item.mode==='per1000')subtotal=Math.floor(get(r,'D')/1000)*unitPrice;
      else if(item.mode==='per10')subtotal=Math.floor(get(r,'D')/10)*unitPrice;
      else subtotal=get(r,day===1||day===4?'D':'E')*unitPrice;
      total+=subtotal;
      return {...item,unitPrice,subtotal};
    });
    let specialPoints=0;
    if(day===5){
      const tier=Math.min(10,Math.max(1,Math.floor(num(special.tier)||1)));
      const soldierBase=[46,70,92,116,140,160,184,210,230,255][tier-1];
      const mins=Math.ceil((num(special.hours)*3600+num(special.minutes)*60+num(special.seconds))/60);
      const batches=num(special.batches);
      specialPoints=num(special.soldiers)*batches*price(soldierBase,b('G4'))+mins*batches*price(40);
      total+=specialPoints;
    }
    return {rows:result,total,specialPoints};
  }
  const dayData=day=>LASTZ_DATA.find(d=>d.day===day);
  return {calculate,dayData};
})();
