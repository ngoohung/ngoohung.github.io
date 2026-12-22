'use strict';
(()=>{
 const all=pageDaily.map(([visits,follows],i)=>({date:new Date(Date.UTC(2024,8,i+1)).toISOString().slice(0,10),values:[visits,follows]}));
 const label=['Lượt truy cập','Lượt theo dõi'],years=$('#years'),series=$('#series'),plot=$('#plot'),back=$('#monthly'),tbl=$('#dataTable');
 const day=s=>s.split('-').reverse().join('/'),fmt=s=>s.length===7?'Tháng '+day(s):day(s);
 let year='',mon='',metric=0,rows=[],selected=0;
 function sum(data){return data.reduce(([x,y],r)=>[x+r.values[0],y+r.values[1]],[0,0])}
 function byMonth(data){
  const m=new Map();
  data.forEach(row=>{const key=row.date.slice(0,7);if(!m.has(key))m.set(key,[]);m.get(key).push(row)});
  return [...m].map(([date,items])=>({date,values:sum(items)}))
 }
 function choose(i){
  selected=i;
  const r=rows[i],bars=$$('.barCol',plot);
  bars.forEach((b,j)=>{b.classList.toggle('chosen',i===j);b.tabIndex=i===j?0:-1});
  $('#period').textContent=fmt(r.date);
  $('#reading').textContent=number(r.values[0])+' lượt truy cập · '+number(r.values[1])+' lượt theo dõi';
 }
 function axes(){
  const n=rows.length,room=plot.clientWidth-50;
  const step=Math.max(1,Math.ceil(n/(room/(mon?32:68))));
  $$('.dateTick',plot).forEach((el,i)=>{el.hidden=i%step!==0||i>0&&i<n-1&&n-1-i<step*.7&&((n-1)%step===0)});
 }
 function render(focusDate){
  const data=all.filter(r=>r.date.startsWith(mon||year)),tot=sum(data);
  rows=mon?data:byMonth(data);
  $('#scope').textContent=day(data[0].date)+' – '+day(data.at(-1).date);
  back.hidden=!mon;
  $$('button',years).forEach(b=>b.setAttribute('aria-pressed',String(b.value===year)));
  $$('button',series).forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===metric));$('strong',b).textContent=number(tot[i])});
  const values=rows.map(r=>r.values[metric]),peak=Math.max(...values),unit=10**Math.floor(Math.log10(Math.max(1,peak/4))),inc=Math.ceil(peak/4/unit)*unit||1,top=inc*4;
  plot.innerHTML=Array.from({length:5},(_,i)=>`<div aria-hidden="true" class="gridline" style="bottom:${i*25}%"><span>${number(inc*i)}</span></div>`).join('');
  rows.forEach((r,i)=>{
   const b=document.createElement('button');b.className='barCol';
   b.setAttribute('aria-label',fmt(r.date)+', '+number(values[i])+' '+label[metric].toLowerCase()+(mon?'':'. Xem từng ngày'));
   b.style.setProperty('--v',values[i]*100/top+'%');
   b.innerHTML=`<i></i><span class="dateTick" aria-hidden="true">${mon?r.date.slice(-2):day(r.date)}</span>`;
   b.onpointermove=e=>{if(e.pointerType==='mouse'&&selected!==i)choose(i)};
   b.onfocus=()=>choose(i);
   b.onclick=()=>{if(mon){choose(i);return}mon=r.date;render();back.focus({preventScroll:true})};
   b.onkeydown=e=>{
    const k={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:rows.length-1}[e.key];
    if(k!=null){e.preventDefault();$$('.barCol',plot)[Math.min(rows.length-1,Math.max(0,k))].focus({preventScroll:true})}
    if(mon&&e.key==='Escape')back.click()
   };
   plot.append(b)
  });
  $('#guide').textContent=mon?'Chọn một cột để xem số liệu trong ngày.':'Chọn một tháng để xem từng ngày.';
  plot.setAttribute('aria-label',label[metric]+(mon?' theo ngày trong tháng '+day(mon):' theo tháng'));
  tbl.innerHTML=`<table><thead><tr><th>${mon?'Ngày':'Tháng'}</th><th>Truy cập</th><th>Theo dõi</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${day(r.date)}</th><td>${number(r.values[0])}</td><td>${number(r.values[1])}</td></tr>`).join('')}</tbody></table>`;
  tbl.scrollTop=0;axes();choose(focusDate?rows.findIndex(r=>r.date===focusDate):values.indexOf(peak))
 }
 for(const key of ['','2024','2025','2026']){
  const b=document.createElement('button');b.value=key;b.textContent=key||'Tất cả';b.onclick=()=>{year=key;mon='';render()};years.append(b)
 }
 label.forEach((l,i)=>{const b=document.createElement('button');b.innerHTML=`<span>${l}</span><strong></strong>`;b.onclick=()=>{metric=i;render()};series.append(b)});
 back.onclick=()=>{const key=mon;mon='';render(key);$$('.barCol',plot)[selected].focus({preventScroll:true})};
 $('#tableBtn').onclick=e=>{tbl.hidden=!tbl.hidden;e.currentTarget.setAttribute('aria-expanded',String(!tbl.hidden));e.currentTarget.textContent=tbl.hidden?'Xem bảng số liệu':'Ẩn bảng số liệu'};
 render();new ResizeObserver(axes).observe(plot)
})();
