'use strict';
(()=>{
 const html=document.documentElement,stage=$('.stage'),section=$('.opening'),hero=$('.intro'),flag=$('.flag'),arrows=$('.scrolldown'),next=$('.next'),ribbon=$('#ribbon'),wash=$('.wash'),gallery=$('.gallery'),nav=$('header');
 const order=[1,7,9,6,12,14,10,5,4,19,13,21,15,11,8,20,3,2];
 const ease=x=>x*x*(3-2*x),clamp=x=>Math.max(0,Math.min(1,x)),map=(x,a,b)=>ease(clamp((x-a)/(b-a)));
 const lerp=(a,b,t)=>a+(b-a)*t, blend=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
 const motion=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:551px)');
 const links=$$('nav a'),parts=links.map(l=>$(l.hash));
 let W,H,S,T,end,wide,active,tid=0,mx=0,cursor=0,animated=true,prev=-1;
 ribbon.innerHTML=toVideos(order).map(v=>`<button class="tile" data-play="${v.id}" aria-label="Xem video ${v.title}" aria-haspopup="dialog" tabindex="-1"><img src="${poster(v)}" alt="">${stats(v)}</button>`).join('');
 const tiles=$$('.tile');
 function measure(){
  animated=motion.matches;html.classList.toggle('motion',animated);
  W=stage.offsetWidth;H=stage.offsetHeight;wide=W>740;end=Math.max(1,section.offsetHeight-H);
  // Fit the visible upper body between the buttons and the bottom edge.
  const buttons=hero.querySelector('.heroLinks');
  const free=Math.max(130,H-hero.offsetTop-buttons.offsetTop+(wide?6:H<615?-12:1));
  const portrait=Math.min(free*(wide?1.18:1.12),H*.81,W*1.56);
  flag.style.height=portrait+'px';
  flag.style.bottom=Math.min(0,free-portrait*.933)+'px';
  S=Math.min(wide?W*.15:W*.325,H*(wide?.264:.215));T=S*1.33;
  tiles.forEach((t,i)=>{t.hidden=!wide&&i>=8;t.style.width=S+'px';t.style.height=T+'px'});
  prev=-1;queue()
 }
 let smooth=null,stamp=0;
 function update(time=performance.now()){
  // Land before the filters reach the centre of a phone or tablet screen.
  tid=0;const y=Math.max(scrollY,0),target=animated?clamp(y/Math.max(1,end-.27*H)):0;
  const dt=Math.min(65,Math.max(1,time-stamp));stamp=time;
  if(wide||smooth===null||!animated||y>=end||Math.abs(smooth-target)<.001) smooth=target;
  else {smooth+=(target-smooth)*(1-Math.exp(-dt/46));queue()}
  const p=smooth;
  // Adapt the name to the surface behind the floating header.
  const mid=nav.offsetHeight/2;
  const isDark=[$('#video'),$('#lien-he')].some(el=>{
   const r=el.getBoundingClientRect();return r.top<=mid&&r.bottom>=mid
  });
  nav.classList.toggle('onBlue',isDark||(animated&&p>.60&&y<end));
  const current=parts.filter(part=>part.getBoundingClientRect().top<=H*.31).at(-1);
  if(current!==active){
   active=current;
   links.forEach((l,i)=>{if(parts[i]===active)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')})
  }
  if(p===1&&prev===1)return;
  prev=p;
  const fly=map(p,0,.25),stack=map(p,.24,.49),swirl=map(p,.50,.75),settle=map(p,.788,.99),rise=map(p,.015,.22);
  mx=lerp(mx,cursor,.15);
  if(Math.abs(mx-cursor)>.003&&p<.2)queue();
  const shift=animated?mx*(1-fly)*.067:0;
  const opacity=1-map(p,.06,wide?.23:.18);
  hero.style.opacity=opacity;hero.style.transform=`translate3d(0,${-rise*.13*H}px,0) scale(${1-rise*.1})`;
  flag.style.opacity=1-map(p,.02,.16);flag.style.transform=`translateX(${wide?-46:-49}%) translateY(${rise*82}%) scale(${1-rise*.3})`;
  arrows.style.opacity=1-map(p,0,.085);arrows.style.pointerEvents=p>.08?'none':'auto';
  hero.inert=p>.22;ribbon.inert=p>.05;
  next.style.opacity=map(p,wide?.32:.20,wide?.43:.35)*(1-map(p,wide?.50:.56,wide?.625:.72));
  next.style.transform=`translate(-50%,-50%) scale(${.78+.22*stack+.24*swirl})`;
  wash.style.opacity=map(p,.51,.68);
  wash.style.setProperty('--depth',map(p,.74,.985));
  gallery.style.opacity=animated&&p<.99?(wide?map(p,.81,.99):map(p,.79,.96)):1;
  gallery.style.pointerEvents=animated&&p<.89?'none':'';
  const targets=wide&&p>.78?$$('#grid .poster').slice(0,5).map(el=>el.getBoundingClientRect()):[];
  const count=tiles.length,pi=Math.PI;
  if(!wide){
   // Adjacent points stay in the same order throughout the orbit.
   const enter=map(p,.01,.33),turn=map(p,.25,.86),out=map(p,.66,.88);
   const rx=Math.min(W*.376,H*.345),ry=H*.344;
   for(let i=0;i<8;i++){
    const node=tiles[i],side=i<4?1:-1,k=i<4?i:7-i;
    const a=pi/2-(i+.5)*pi/4-turn*pi*1.22;
    const x=lerp(W*.5+side*S*(1.05+k*1.07),W*.5+Math.cos(a)*rx,enter);
    const y0=H*(.767-.037*k);
    const y=lerp(y0,H*.5+Math.sin(a)*ry,enter);
    const scale=lerp(1,.64+.065*Math.sin(a),enter)*(1-.27*out);
    const rot=lerp(side*(5+5*k),Math.cos(a)*19,enter);
    node.style.zIndex=String(10-k);
    node.style.opacity=String(1-out);
    node.style.visibility=out===1?'hidden':'visible';
    node.style.transform='translate3d('+(x-S/2)+'px,'+(y-T/2)+'px,0) rotate('+rot+'deg) scale('+scale+')'
   }
   return
  }
  tiles.forEach((node,i)=>{
   const d=i-(count-1)/2,sgn=Math.sign(d),idx=Math.abs(d)-.5;
   const spread=S*(.995*idx+.52+Math.max(.42,(W*.5/S-3.42)*.83));
   const x=sgn*spread+S*shift;
   const bias=Math.abs(x)/W*2;
   const arc=[W/2+x,H*(wide?.821:.767)-Math.min(bias*bias,1.5)*H*.08+Math.sin(i*2.7)*T*.052,1-.055*Math.min(1,bias),sgn*(3+6*bias)+Math.sin(i*2.4)*4,sgn*(-8-10*bias),0];
   // Each card travels on a horizontal ring before the two stacks pull apart.
   const ang=d*2*pi/count+1.82*fly;
   const ring=[W*.5+Math.sin(ang)*Math.max(W*.63,S*2.8),H*(.49+.174*Math.cos(ang)-.073*Math.sin(ang)),.94+Math.cos(ang)*.39,Math.sin(ang)*-9-7,Math.sin(ang)*48,-7];
   const tilt=sgn*((wide?.232:.29)+idx*.035);
   const pile=[W*(.5+tilt),H*(.5-sgn*(.15+idx*.039)),(wide?.95:.70)-idx*.021,sgn*10,sgn*-54,sgn*-11];
   const a=i*(pi*2/count)+swirl*2.38;
   const radius=1-.085*Math.sin(3*a);
   const whirl=[W*.5+Math.cos(a)*W*.51*radius,H*.5+Math.sin(a)*H*.5*radius,.95+.14*Math.sin(a),a*180/pi+90,0,16*Math.sin(a)];
   const dest=targets[i%Math.max(1,targets.length)];
   const landing=dest?[dest.left+dest.width*.5,dest.top+dest.height*.5,dest.width/S,0,0,0]:[W/2,H,1,0,0,0];
   const first=blend(arc,ring,fly);
   const second=blend(first,pile,stack);
   const third=blend(second,whirl,swirl);
   const [tx,ty,s,rz,ry,rx]=blend(third,landing,settle);
   node.style.visibility=tx<-S*1.1||tx>W+S*1.1||p>.985?'hidden':'visible';
   node.style.zIndex=String(Math.round(50+14*Math.cos(ang)*(1-stack)-idx*stack));
   node.style.opacity=(1-map(p,i<5?.85:.74,i<5?.98:.9))*(1-.32*fly*(1-stack)*Math.max(0,-Math.cos(ang)));
   node.style.transform=`translate3d(${tx-S/2}px,${ty-T/2}px,0) perspective(760px) rotateZ(${rz}deg) rotateY(${ry}deg) rotateX(${rx}deg) scale(${s})`;
  });
 }
 function queue(){if(!tid)tid=requestAnimationFrame(update)}
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',()=>{if(wide||W!==stage.offsetWidth||H!==stage.offsetHeight)measure()});motion.addEventListener('change',measure);
 window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&scrollY<H/2&&animated){cursor=(e.clientX/W-.5)*2;queue()}},{passive:true});
 // Navigation and keyboard users can bypass the scroll sequence.
 $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  if(!$(a.hash)||e.metaKey||e.ctrlKey||e.shiftKey)return;
  if(a.hash==='#video'&&a.closest('.heroLinks')){group=1;$('#sort').value='default';renderGrid()}
  if(scrollY<end||a.hash==='#top'||a.hash==='#video'){
   e.preventDefault();
   try{history.pushState(null,'',a.hash)}catch{}
   const dest=$(a.hash);dest.scrollIntoView({behavior:'instant'});dest.setAttribute('tabindex','-1');dest.focus({preventScroll:true});queue()
  }
 }));
 measure();update();
 new ResizeObserver(measure).observe(hero);
 if('IntersectionObserver' in window && animated){
  const reveal=new IntersectionObserver(list=>list.forEach(item=>{if(item.isIntersecting){item.target.classList.remove('wait');reveal.unobserve(item.target)}}),{rootMargin:'0px 0px 5% 0px'});
  $$('[data-reveal]').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight)el.classList.add('wait');reveal.observe(el)});
 }
})();
