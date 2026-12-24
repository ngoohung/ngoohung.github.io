'use strict';
const $=(q,root=document)=>root.querySelector(q), $$=(q,root=document)=>[...root.querySelectorAll(q)];
const paths={
  tick:'M4.5 12.4 9.6 17.6 19.8 6.8',
  diagonal:'M5 19 19 5M5 5h14v14',down:'M12 3v17m-7-7 7 7 7-7',up:'M12 21V4m-7 7 7-7 7 7',
  left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',chev:'m6 9 6 6 6-6',
  play:'M6 3.8v16.4L20 12Z',eye:'M1.5 12S5 4.8 12 4.8 22.5 12 22.5 12 19 19.2 12 19.2 1.5 12 1.5 12ZM15.2 12a3.2 3.2 0 1 0-6.4 0 3.2 3.2 0 1 0 6.4 0',
  heart:'M20.6 5.7c-2.5-2.8-6.4-2.2-8.6.6-2.2-2.8-6.1-3.4-8.6-.6C-.5 10 4.2 15 12 21c7.8-6 12.5-11 8.6-15.3Z',
  copy:'M9 9h12v12H9zM5 16H3V3h13v2',zoom:'M4 10V4h6M14 4h6v6m0 4v6h-6m-4 0H4v-6',
  sort:'M3 6h18M3 12h12M3 18h6',close:'M5 5l14 14M19 5 5 19',menu:'M3 7h18M3 17h18',
  mic:'M4 9v2a8 8 0 0 0 16 0V9M12 19v3M8.5 5.5a3.5 3.5 0 0 1 7 0v5a3.5 3.5 0 0 1-7 0Z'
};
function icon(id){return `<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="${id==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`}
$$('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const asset=path=>window.EMBEDDED?.[path]||path;
const findVideo=id=>videos.find(v=>v.id===Number(id));
const poster=v=>asset('posters/'+(v.posterId||v.id)+'.webp');
const number=n=>n==null?'—':n.toLocaleString('vi-VN');
// #24 stays available for YouTube playback and existing links to the summer school film.
const allIds=videos.filter(v=>v.id!==24).map(v=>v.id);
const hasOwnVoice=v=>v.voice==='Giọng thật của Hưng'||v.voice==='Hưng lồng tiếng';
const voiceIds=allIds.filter(id=>hasOwnVoice(findVideo(id)));
const params=new URLSearchParams(location.search), role=params.get('role');
const settings={
 creator:{first:[6,2,23,21,11]},
 koc:{first:[14,7,20,12,2],lede:'Mình làm video trải nghiệm từ bữa cơm gần trường, lần thử kính VR đến cách dùng điểm ở siêu thị. Trên Bắp PPT, mình còn trực tiếp giới thiệu các mẫu slide do mình thiết kế.',hint:'Mời bạn xem mình thử món ăn, hướng dẫn đổi điểm tích lũy, giới thiệu sản phẩm số và chia sẻ trải nghiệm tại sự kiện.'},
 vj:{first:[2,30,6,22,20],lede:'Mình tự thu giọng cho các video hướng dẫn đi sự kiện, lồng tiếng cho phim sinh viên và xuất hiện trong các video hướng dẫn PowerPoint trên Bắp PPT.',hint:'Mình dẫn người xem đi triển lãm, hướng dẫn check-in concert, lồng tiếng cho phim sinh viên và giới thiệu hai trò chơi trên PowerPoint.'}
};
const cfg=settings[role==='kol'?'koc':['vj','koc'].includes(role)?role:'creator'];
if(cfg.lede){$('#lede').textContent=cfg.lede;$('#hint').textContent=cfg.hint}
const toVideos=ids=>ids.map(findVideo).filter(Boolean);
// YouTube counters captured separately on 23 Dec 2026.
const shorts={
 8:['ONxMnT6jG0A',474,2,false],
 6:['CTqKtK0AWa8',2700,15,true],
 10:['G_XsY3HSTwA',1200,6,true]
};
function editions(v){
 if(v.id===23||v.id===24)return [v,findVideo(47-v.id)];
 if(!shorts[v.id])return [v];
 const [key,views,likes,approx]=shorts[v.id];
 return [{...v,key,views,likes,approx,platform:'YouTube',account:'@hung_ngoo',
  measuredAt:'2026-12-23',url:'https://youtube.com/shorts/'+key,duration:null},v]
}
const groups=[
 ['Nổi bật',cfg.first],['Tất cả',[...new Set([...cfg.first,7,22,12,30,20,11,27,1,15,28,...allIds])]],
 ['Công nghệ',[21,19,10,33,35,32,22,12,34]],['Trải nghiệm',[2,7,12,14,15,13,11,8,5,6,10,4,9,28,31]],
 ['Bắp PPT',[19,20,21,22]],['Sinh viên',[1,3,9,14,15,16,17,18,23,25,26,27,29,30]],
 ['Giọng thật',voiceIds],['Quay và dựng phim',[29,27,30,25,26]],['YouTube',[27,29,30,31,24,25,26,28,8,6,10]]
];
const youtubeGroup=groups.findIndex(([title])=>title==='YouTube');
const techGroup=groups.findIndex(([title])=>title==='Công nghệ');
const voiceGroup=groups.findIndex(([title])=>title==='Giọng thật');
const channel=params.get('channel');
let group=channel==='youtube'?youtubeGroup:channel==='tech'?techGroup:channel==='voice'?voiceGroup:0;
function stats(v){
 const type=v.platform==='Facebook'?'cảm xúc':'lượt thích';
 return `<span class="metrics"><span title="Lượt xem">${icon('eye')}${v.approx?'≈':''}${number(v.views)}<span class="sr"> lượt xem</span></span><span title="${type}">${icon('heart')}${number(v.likes)}<span class="sr"> ${type}</span></span></span>`;
}
function card(v){
 const isvoice=hasOwnVoice(v);
 const platforms=editions(findVideo(v.id===24?23:v.id)).map(item=>item.platform);
 if(shorts[v.id])platforms.reverse();
 return `<button class="card" data-play="${v.id}" aria-haspopup="dialog">
  <span class="poster ${v.portrait?'':'wide'}">
   ${!v.portrait?`<img class="blur" alt="" loading="lazy" src="${poster(v)}">`:''}
   <img class="cover ${v.id===24?'shorts':''}" loading="lazy" alt="" src="${poster(v)}">
   <span class="channel${platforms.length>1?' multiChannel':''}">${platforms.join(' | ')}</span>
   <span class="play">${icon('play')}</span>
   ${v.duration?`<span class="duration">${v.duration}</span>`:''}
  </span>
  <span class="cardBody">
    ${stats(v)}
    <strong><span class="sr">Xem video </span>${v.title}</strong>
    <span class="genre">${isvoice?icon('mic'):''}${v.voice||v.format}</span>
  </span></button>`;
}
function fillRow(el,ids){el.innerHTML=toVideos(ids).map(card).join('')}
$$('[data-videos]').forEach(el=>fillRow(el,el.dataset.videos.split(',')));
const spotlight=$('#hint').textContent;
const tabs=$('.tabs'), grid=$('#grid'), more=$('#more');
const choices = [
 {value:'default',name:'Thứ tự gợi ý',glyph:'sort'},
 {value:'views',name:'Nhiều lượt xem',glyph:'eye'},
 {value:'likes',name:'Nhiều lượt thích',glyph:'heart'}
];
let openPicker = null;

function makePicker(root,id,title,items,onChoose){
 const trigger=document.createElement('button');
 const list=document.createElement('div');
 trigger.type='button';trigger.id=id;trigger.className='pickerButton';
 trigger.setAttribute('aria-haspopup','menu');
 trigger.setAttribute('aria-expanded','false');
 trigger.setAttribute('aria-controls',id+'-list');
 list.id=id+'-list';list.className='pickerList';
 list.hidden=true;list.setAttribute('role','menu');list.setAttribute('aria-label',title);
 list.innerHTML=`<div class="pickerHeading" aria-hidden="true">${title}</div>`;
 const options=items.map(item=>{
  const el=document.createElement('button');
  el.type='button';el.tabIndex=-1;el.setAttribute('role','menuitemradio');
  el.className='pickerOption';
  el.innerHTML=`${item.glyph?icon(item.glyph):''}<span>${item.name}</span>${item.count?`<small>${item.count}</small>`:''}${icon('tick')}`;
  el.addEventListener('click',()=>{
   close(true);trigger.value=item.value;onChoose(item.value)
  });
  list.append(el);return el
 });
 root.append(trigger,list);
 function sync(value){
  const selected=items.find(it=>it.value===value)||items[0];
  trigger.value=selected.value;
  const label=selected.count?selected.name+' ('+selected.count+')':selected.name;
  trigger.innerHTML=`${selected.glyph?icon(selected.glyph):''}<span>${label}</span>${icon('chev')}`;
  trigger.setAttribute('aria-label',title+', '+label);
  options.forEach((el,i)=>el.setAttribute('aria-checked',String(items[i]===selected)));
 }
 function place(){
  const r=trigger.getBoundingClientRect(),below=innerHeight-r.bottom-22,above=r.top-97;
  const up=below<Math.min(list.scrollHeight+12,345)&&above>below;
  root.classList.toggle('above',up);
  list.style.maxHeight=Math.max(98,up?above:below)+'px';
 }
 function focusAt(i){
  const option=options[(i+items.length)%items.length];
  option.focus({preventScroll:true});
  if(option.offsetTop<list.scrollTop)list.scrollTop=Math.max(0,option.offsetTop-7);
  else if(option.offsetTop+option.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=option.offsetTop+option.offsetHeight-list.clientHeight+7
 }
 function close(restoreFocus=false){
  if(list.hidden)return;
  list.hidden=true;root.classList.remove('above');trigger.setAttribute('aria-expanded','false');
  openPicker=null;
  if(restoreFocus)trigger.focus({preventScroll:true})
 }
 function show(index){
  if(openPicker?.root!==root)openPicker?.close();
  openPicker={root,close,place};
  trigger.setAttribute('aria-expanded','true');list.hidden=false;
  list.style.maxHeight='';list.scrollTop=0;place();
  focusAt(index??items.findIndex(it=>it.value===trigger.value))
 }
 trigger.onclick=()=>list.hidden?show():close(true);
 trigger.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();e.stopPropagation();show(e.key==='ArrowUp'?items.length-1:0)
  }
 });
 root.addEventListener('keydown',e=>{
  if(list.hidden)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);return}
  if(e.key==='Tab'){close(true);return}
  const i=options.indexOf(document.activeElement);
  const to={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:items.length-1};
  if(Object.hasOwn(to,e.key)){e.preventDefault();focusAt(to[e.key])}
 });
 root.addEventListener('focusout',e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))close()});
 sync(items[0].value);
 return {trigger,sync}
}

const groupMenu=makePicker($('.compact'),'category','Chủ đề video',
 groups.map(([name,ids],i)=>({value:String(i),name,count:ids.length})),
 value=>{group=Number(value);renderGrid()});
const sortMenu=makePicker($('.sort'),'sort','Sắp xếp theo',choices,value=>{
 if(group===0&&value!=='default')group=1;
 renderGrid()
});
const order=sortMenu.trigger;
document.addEventListener('pointerdown',e=>{
 if(openPicker&&!openPicker.root.contains(e.target))openPicker.close()
},true);
window.addEventListener('resize',()=>openPicker?.close());
window.addEventListener('scroll',()=>{
 if(!openPicker)return;
 const r=openPicker.root.getBoundingClientRect();
 if(r.bottom<76||r.top>=innerHeight)openPicker.close();
 else openPicker.place()
},{passive:true});


tabs.innerHTML=groups.map(([name,ids],n)=>`<button data-index="${n}" aria-pressed="false">${name} <small>${ids.length}</small></button>`).join('');
function renderGrid(){
 groupMenu.sync(String(group));sortMenu.sync(order.value);
 const [name,ids]=groups[group],key=order.value,list=toVideos(ids).map(v=>group===youtubeGroup&&shorts[v.id]?editions(v)[0]:v);
 if(key!=='default') list.sort((a,b)=>(b[key]??-1)-(a[key]??-1));
 $$('.tabs button').forEach((b,n)=>b.setAttribute('aria-pressed',group===n));
 grid.classList.toggle('ytGrid',group===youtubeGroup);grid.innerHTML=list.map(card).join('');
 $('#hint').textContent=group===0?spotlight:
  group===techGroup?'Mình hướng dẫn cách tạo slide bằng Claude, làm trò chơi trên PowerPoint và quay concert bằng điện thoại. Mình cũng thử các tính năng mới trên Galaxy S25, từ chỉnh ảnh đến chia sẻ tệp với iPhone.':
  group===youtubeGroup?'Ở đây có những video mình quay cùng khoa, vlog đi Pù Luông và ba video ngắn chia sẻ kinh nghiệm đi concert Lời thề non sông.':group===voiceGroup?'Đây là những video có giọng thật của mình. Bạn có thể nghe mình hướng dẫn làm slide, kể chuyện đi concert, trò chuyện cùng các bạn sinh viên và lồng tiếng cho phim tổng kết của khoa.':'Chọn ảnh bìa để xem video và đọc thêm về cách mình thực hiện. Bạn cũng có thể sắp xếp theo lượt xem hoặc lượt thích.';
 $('#notice').textContent=name+', '+list.length+' video.';
 more.innerHTML=group===1?'Thu gọn '+icon('up'):'Xem tất cả '+allIds.length+' video '+icon('down');
 const times=list.map(v=>v.measuredAt).filter(Boolean).sort(),date=times.at(-1)?.split('-').reverse().join('/');
 $('#metricNote').innerHTML=icon('eye')+' Lượt xem '+icon('heart')+' Lượt thích hoặc cảm xúc trên Facebook · '+(videos.some(v=>v.views==null||v.likes==null)?'Dấu “—” là số liệu chưa có. ':'')+(times[0]===times.at(-1)?'Ghi nhận '+date:'Xem ngày ghi nhận ở từng video');
}
tabs.addEventListener('click',e=>{
 const target=e.target.closest('[data-index]');if(!target)return;
 group=Number(target.dataset.index);renderGrid()
});
more.onclick=()=>{
 group=group===1?0:1;order.value='default';renderGrid();
 $('.tools').scrollIntoView({block:'start'});(groupMenu.trigger.offsetWidth?groupMenu.trigger:$('.tabs [aria-pressed=true]')).focus({preventScroll:true})
};
renderGrid();
$$('.rail').forEach(row=>{
 const box=$('.railControls',row.previousElementSibling);
 box.innerHTML=`<button aria-label="Cuộn sang trái">${icon('left')}</button><button aria-label="Cuộn sang phải">${icon('right')}</button>`;
 const [l,r]=$$('button',box);
 const sync=()=>{l.disabled=row.scrollLeft<3;r.disabled=row.scrollLeft>=row.scrollWidth-row.clientWidth-3};
 const move=d=>row.scrollBy({left:d*($('.card',row).offsetWidth+parseFloat(getComputedStyle(row).columnGap))});
 l.onclick=()=>move(-1);r.onclick=()=>move(1);
 row.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(row);sync()
});
const photoSizes={"36": ["945", "1853"], "74": ["370", "634"], "17": ["648", "1330"], "76": ["382", "688"], "75": ["373", "645"], "63": ["864", "648"], "33": ["435", "894"], "71": ["385", "692"], "47": ["540", "720"], "40": ["945", "1842"], "73": ["370", "636"], "72": ["380", "646"], "42": ["820", "461"], "62": ["771", "578"], "56": ["820", "586"], "28": ["945", "1838"], "66": ["970", "1293"]};
$$('[data-photo]').forEach(el=>{
 const n=Number(el.dataset.photo)-70;
 const [width,height]=el.closest('.milestones')?[[1420,1896],[2048,1365],[1152,2048],[1080,1620],[1080,718],[1000,1714]][n-1]:photoSizes[el.dataset.photo];
 const file=el.closest('.milestones')?'award-'+n:el.dataset.photo;
 el.innerHTML=`<button class="photo" aria-label="Phóng to ảnh. ${el.dataset.caption}" aria-haspopup="dialog"><img width="${width}" height="${height}" alt="${el.dataset.caption}" loading="lazy" src="${asset('photos/'+file+'.webp')}"><span>${icon('zoom')}</span></button>`
});
$$('a[href^="https:"]').forEach(a=>{a.target='_blank';a.rel='noopener';a.insertAdjacentHTML('beforeend',icon('diagonal'))});
function menu(open){
 $('#menu').classList.toggle('open',open);let b=$('#toggle');b.setAttribute('aria-expanded',open);b.setAttribute('aria-label',open?'Đóng danh mục':'Mở danh mục');b.innerHTML=icon(open?'close':'menu')
}
$('#toggle').onclick=e=>{e.stopPropagation();openPicker?.close();menu(!$('#menu').classList.contains('open'))};
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
document.addEventListener('click',e=>{if($('#menu').classList.contains('open'))menu(false)});
$('#copy').onclick=async()=>{
 const text=$('.mail a').textContent;
 try{await navigator.clipboard.writeText(text);$('#copied').textContent='Đã sao chép email.'}
 catch{const range=document.createRange();range.selectNodeContents($('.mail a'));const s=window.getSelection();s.removeAllRanges();s.addRange(range);$('#copied').textContent='Đã chọn địa chỉ email. Bạn có thể sao chép.'}
 setTimeout(()=>$('#copied').textContent='',3000)
};
const dlg=$('#viewer'),content=$('#content'),label=$('#modalLabel');
let timer, originButton, activeId=null, sequence=[], pressedOnBackdrop=false;
let ytInstance=null,ytLoading=null;
function youtubeReady(){
 if(window.YT?.Player)return Promise.resolve(window.YT);
 if(!ytLoading)ytLoading=new Promise((resolve,reject)=>{
  const js=document.createElement('script');
  js.src='https://www.youtube.com/iframe_api';
  window.onYouTubeIframeAPIReady=()=>resolve(window.YT);
  js.onerror=()=>{ytLoading=null;js.remove();reject()};
  document.head.append(js);
 });
 return ytLoading
}
function releaseYT(){
 clearTimeout(timer);
 if(ytInstance){ytInstance.destroy();ytInstance=null}
}
function directYT(v,reason,canRetry){
 releaseYT();const a=document.createElement('a');
 a.className='ytDirect';a.href=v.url;a.target='_blank';a.rel='noopener';
 a.innerHTML=`<img alt="" src="${poster(v)}"><span>${icon('play')} Xem trên YouTube</span>`;
 $('#screen').replaceChildren(a);
 $('#status').textContent=reason;$('#retry').hidden=!canRetry
}
function monitorYT(frame,v){
 const active=()=>frame.isConnected&&activeId===v.id;
 youtubeReady().then(YT=>{
  if(!active())return;
  ytInstance=new YT.Player(frame,{events:{
   onAutoplayBlocked:()=>{if(active())$('#status').textContent='Bấm nút phát trong khung video để bắt đầu xem.'},
   onStateChange:e=>{
    if(!active())return;
    clearTimeout(timer);
    if(e.data===3)timer=setTimeout(()=>{
     if(active())$('#status').textContent='Video đang tải lâu. Bạn có thể thử phát lại hoặc mở trên YouTube.'
    },9500);
    if(e.data===1)$('#status').textContent='';
   },
   onError:e=>{
    if(!active())return;
    const msg=e.data===153?'YouTube chưa nhận được địa chỉ trang. Bạn có thể xem video trên YouTube.':
     [101,150].includes(e.data)?'YouTube không cho phép nhúng video này tại đây.':'Video chưa phát được tại đây. Bạn có thể mở bài gốc.';
    directYT(v,msg,![101,150,100].includes(e.data))
   }
  }})
 }).catch(()=>{if(active())$('#status').textContent='Bấm phát trong khung hoặc mở video trên YouTube.'})
}

function playerURL(v,retry=false){
 if(v.platform==='TikTok')return 'https://www.tiktok.com/player/v1/'+v.key+'?autoplay=1&controls=1&rel=0&description=0&music_info=0';
 if(v.platform==='YouTube')return (retry?'https://www.youtube-nocookie.com/embed/':'https://www.youtube.com/embed/')+v.key+'?playsinline=1&controls=1&fs=1&rel=0&enablejsapi=1&origin='+encodeURIComponent(location.origin);
 return 'https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(v.url)+'&show_text=false&autoplay=true&width=360';
}
function showPanel(type){
 dlg.className=type;
 if(!dlg.open){originButton=document.activeElement;dlg.showModal();document.documentElement.classList.add('locked')}
 dlg.scrollTop=0;$('#close').focus({preventScroll:true})
}
function displayPhoto(el){
 label.textContent='Ảnh tư liệu';
 content.innerHTML=`<figure><img src="${$('img',el).src}" alt=""><figcaption id="modalTitle">${el.dataset.caption}</figcaption></figure>`;
 showPanel('zoom')
}
function startPlayer(v,retry=false){
 clearTimeout(timer);
 const screen=$('#screen'),status=$('#status');
 releaseYT();screen.replaceChildren();$('#retry').hidden=false;
 if(v.platform==='Facebook')status.textContent='Nếu Facebook yêu cầu đăng nhập, bạn có thể chọn bản YouTube.';
 else status.textContent='Nếu video đang tắt tiếng, hãy bấm biểu tượng loa trên trình phát.';
 const videoFile=window.LOCAL_VIDEOS?.[v.id];
 if(videoFile){
  const media=document.createElement('video');
  media.playsInline=true;media.controls=true;media.autoplay=true;media.poster=poster(v);media.src=videoFile;
  media.onerror=()=>{if(screen.contains(media)){delete window.LOCAL_VIDEOS[v.id];startPlayer(v)}};screen.append(media);return
 }
 if(v.platform==='YouTube'&&(!/^https?:$/.test(location.protocol)||window.origin==='null')){
  directYT(v,'Để phát ngay trong portfolio, hãy mở MO-PORTFOLIO.cmd trong thư mục đã giải nén. Bạn cũng có thể xem ngay trên YouTube.',false);return
 }
 const frame=document.createElement('iframe');
 frame.title=v.title;frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen; web-share';
 frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
 frame.src=playerURL(v,retry);
 const fail=()=>{status.textContent='Trình phát chưa phản hồi. Bạn có thể thử lại hoặc mở bài gốc.'};
 frame.onerror=()=>{if(!frame.isConnected)return;if(v.platform==='YouTube')directYT(v,'Chưa kết nối được với YouTube.',true);else fail()};screen.append(frame);
 if(v.platform==='TikTok'){timer=setTimeout(fail,10000);if(shorts[v.id])status.textContent='Bản TikTok đã tắt tiếng. Chọn YouTube để nghe âm thanh.'}
 if(v.platform==='YouTube'){
  status.textContent='Bấm nút phát trong khung để xem video tại đây.';
  monitorYT(frame,v)
 }
}
window.addEventListener('message',e=>{
 if(e.origin!=='https://www.tiktok.com'||e.source!==$('#screen iframe')?.contentWindow||!e.data)return;
 const data=e.data;
 if(data.type==='onPlayerReady'||data.type==='onStateChange'){clearTimeout(timer);if(shorts[activeId])return;$('#status').textContent='Bấm biểu tượng loa trên trình phát nếu bạn muốn nghe âm thanh.'}
 if(data.type==='onPlayerError'||data.type==='onError'){clearTimeout(timer);$('#status').textContent='TikTok không phát được video này trong trang. Bạn có thể mở bài gốc.'}
});
function choicesFor(list,selected){
 return '<div class="editions" role="group" aria-label="Chọn nền tảng để xem">'+list.map((item,i)=>
  `<button data-source="${i}" aria-pressed="${i===selected}"><b>${item.platform}</b>${stats(item)}<span class="stamp">${item.measuredAt.split('-').reverse().join('/')}</span></button>`
 ).join('')+'</div>'
}
function view(original,historyMode,selected=0){
 if(!original)return;
 const list=editions(original),source=list[selected],v={...source,id:original.id,posterId:source.id};
 const multi=list.length>1;
 if(historyMode){
  const url=new URL(location.href);url.searchParams.set('watch',v.id);
  try{history[historyMode+'State']({watch:v.id,fromCard:historyMode==='push'||!!history.state?.fromCard},'',url)}catch{}
 }
 if(!sequence.includes(v.id))sequence=original.platform==='YouTube'?[...groups[youtubeGroup][1]]:[...allIds];
 releaseYT();activeId=v.id;
 label.textContent=[v.platform,v.account].filter(Boolean).join(' · ');
 const notes=v.roles.length?v.roles.join(' · '):v.voice;
 const date=v.measuredAt?.split('-').reverse().join('/');
 content.innerHTML=`<div class="playerbody">
  <div id="screen"></div>
  <div class="details">
    <p class="over">${v.format}${v.duration?' / '+v.duration:''}</p>
    <h3 id="modalTitle">${v.title}</h3>
    ${multi?choicesFor(list,selected):stats(v)}
    ${multi?'':`<small>${v.approx?'Lượt xem làm tròn · Cảm xúc trên Facebook · ':''}${date?'Ghi nhận '+date:''}</small>`}
    <p>${v.summary}</p>
    ${notes?`<strong class="credit">${notes}</strong>`:''}
    <div class="sources"><a href="${v.url}" target="_blank" rel="noopener">Mở trên ${v.platform} ${icon('diagonal')}</a><button id="retry">Thử phát lại</button></div>
    <small id="status" role="status"></small>
    <div class="step"><button data-step="-1">${icon('left')} Video trước</button><button data-step="1">Video tiếp ${icon('right')}</button></div>
  </div></div>`;
 $$('.editions button',content).forEach((btn,i)=>btn.onclick=()=>{
  if(i===selected)return;
  view(original,null,i);
  $('.editions [aria-pressed=true]').focus({preventScroll:true})
 });
 showPanel(v.portrait?'vertical':'horizontal');startPlayer(v);
 $('#retry').onclick=()=>{$('#status').textContent='';startPlayer(v,true)};
}
function clear(){
 releaseYT();clearTimeout(timer);activeId=null;sequence=[];content.replaceChildren();document.documentElement.classList.remove('locked');dlg.close();originButton?.focus?.({preventScroll:true})
}
function closePanel(){
 const isFilm=activeId!==null;clear();
 if(isFilm){
  if(history.state?.fromCard){history.back();return}
  const url=new URL(location.href);url.searchParams.delete('watch');
  try{history.replaceState(null,'',url)}catch{}
 }
}
function step(dir){
 const n=sequence.length;
 if(n)view(findVideo(sequence[(sequence.indexOf(activeId)+dir+n)%n]),'replace')
}
$('#close').onclick=closePanel;
dlg.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
const outside=e=>{const r=dlg.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
dlg.onpointerdown=e=>{pressedOnBackdrop=outside(e)};
dlg.onclick=e=>{if(pressedOnBackdrop&&outside(e))closePanel()};
dlg.addEventListener('keydown',e=>{if(!activeId)return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-play]'),pic=e.target.closest('[data-photo]'),s=e.target.closest('[data-step]');
 if(b){
  sequence=$$('[data-play]',b.parentElement).map(x=>+x.dataset.play);
  if(sequence.length<2)sequence=[...allIds];
  view(findVideo(b.dataset.play),'push')
 }else if(pic)displayPhoto(pic);else if(s)step(+s.dataset.step);
});
function syncLocation(){
 const v=findVideo(new URLSearchParams(location.search).get('watch'));
 if(v)view(v);else if(dlg.open)clear()
}
window.addEventListener('popstate',syncLocation);
syncLocation();

