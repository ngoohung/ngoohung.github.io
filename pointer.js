'use strict';
(()=>{
  // The point follows the physical mouse. Only the character moves around it.
  const root=document.documentElement;
  const still=matchMedia('(prefers-reduced-motion:reduce)');
  const highContrast=matchMedia('(forced-colors:active)');
  const viewer=document.getElementById('viewer');
  const pointer=document.createElement('div');
  pointer.id='hung-pointer';
  pointer.setAttribute('aria-hidden','true');
  pointer.innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="pointerTone" x1="0" y1="0" x2="0.27" y2="1">
        <stop stop-color="#77c1ff"/><stop offset=".49" stop-color="#336dff"/><stop offset="1" stop-color="#1537c4"/>
      </linearGradient>
    </defs>
    <path d="M4 6.7C3.2 3.8 4.6 3 7.2 4.3L31 16.7C33.9 18.3 33.5 21.2 30.4 22.1L21.5 24.2Q20.9 24.3 20.4 25L15.4 32.5C13.9 34.7 11.1 34.2 10.4 31.5Z"
          stroke="white" stroke-width="2.3" fill="url(#pointerTone)" stroke-linejoin="round"/>
    <path d="M7.7 8.2L15 12" stroke="#bcddff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>
    <g transform="rotate(-12 17 19)">
      <g class="pEyes" fill="#fff">
        <rect x="12.7" y="15.45" width="2.5" height="4.55" rx="1.25"/>
        <rect x="19.25" y="15.45" width="2.5" height="4.55" rx="1.25"/>
      </g>
      <g class="pHappy" stroke="#fff" fill="none" stroke-width="1.85" stroke-linecap="round">
        <path d="M11.9 18.6q1.78-4.6 3.55 0M18.9 18.6q1.78-4.6 3.55 0"/>
      </g>
      <path d="M15.95 20.8Q17.3 22.55 18.7 20.8" fill="none" stroke="white" stroke-width="1.3" stroke-linecap="round"/>
      <g fill="#ffb1c7"><ellipse cx="12.6" cy="20.7" rx="1.55" ry=".9"/><ellipse cx="21.9" cy="20.7" rx="1.55" ry=".9"/></g>
    </g>
    <path class="pStar" d="M30.6 2.5Q31.3 7.1 35.8 7.9Q31.4 8.7 30.6 13.2Q29.85 8.7 25.4 7.9Q29.9 7.2 30.6 2.5Z" fill="#ffca48" stroke="white" stroke-width="1.25"/>
  </svg>`;
  document.body.append(pointer);
  let x=-80,y=-80,showing=false;
  const interactive='button:enabled,a[href],summary,[role="button"],[role="menuitemradio"]';
  const native='iframe,video,input,textarea,[contenteditable="true"]';
  function reset(){
    if(!showing)return;
    showing=false;root.classList.remove('use-pointer');
    pointer.classList.remove('pressed','hot')
  }
  function updateTarget(target){
    if(!target||target.closest(native)||highContrast.matches){reset();return}
    const parent=viewer.open?viewer:document.body;
    if(pointer.parentNode!==parent)parent.append(pointer);
    pointer.classList.toggle('hot',!!target.closest(interactive));
    if(!showing){showing=true;root.classList.add('use-pointer')}
  }
  function follow(e){
    if(e.pointerType!=='mouse'||highContrast.matches||e.clientX>=root.clientWidth){reset();return}
    const dx=e.clientX-x;
    x=e.clientX;y=e.clientY;
    pointer.style.transform=`translate3d(${x-4}px,${y-4}px,0)`;
    if(!showing||e.type!=='pointermove')updateTarget(e.target);
    if(e.target.closest(native)){reset();return}
    if(showing&&!still.matches&&Math.abs(dx)>1){
      pointer.style.setProperty('--swing',Math.min(8,Math.max(-8,.42*dx))+'deg');
      clearTimeout(pointer.stopSwing);
      pointer.stopSwing=setTimeout(()=>pointer.style.setProperty('--swing','0deg'),75);
    }
  }
  document.addEventListener('pointerover',follow,{passive:true,capture:true});
  document.addEventListener('pointermove',follow,{passive:true,capture:true});
  document.addEventListener('pointerdown',e=>{
    follow(e);
    if(showing)pointer.classList.add('pressed')
  },true);
  window.addEventListener('pointerup',()=>pointer.classList.remove('pressed'),true);
  window.addEventListener('pointerout',e=>{if(!e.relatedTarget)reset()});
  window.addEventListener('pointercancel',reset);
  window.addEventListener('blur',reset);
  document.addEventListener('visibilitychange',reset);
  document.addEventListener('keydown',e=>{if(e.key==='Tab')reset()},true);
  highContrast.addEventListener('change',reset);
  new MutationObserver(()=>{
    (viewer.open?viewer:document.body).append(pointer);
    if(showing)updateTarget(document.elementFromPoint(x,y))
  }).observe(viewer,{attributes:true,attributeFilter:['open']});
})();
