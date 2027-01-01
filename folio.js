'use strict';
(()=>{
const $=selector=>document.querySelector(selector), all=selector=>[...document.querySelectorAll(selector)];
const root=document.documentElement,home=$('#index'),stage=$('.exhibit'),strip=$('.volumes');
const directory=$('#directory'),toggle=$('.view-toggle'),reader=$('#reader'),leaf=$('.transition-leaf');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const motion=(node,frames,ms=470,opts={})=>!node || reduced.matches || !node.animate ? Promise.resolve() : node.animate(frames,{duration:ms,easing:'cubic-bezier(.23,.72,.18,1)',...opts}).finished.catch(()=>{});
const originals=all('.volume'),chapters=originals.map(a=>a.hash),count=originals.length;
const titles=originals.map(a=>a.querySelector('.label span').textContent);
const captions=originals.map(a=>a.dataset.category);
const mod=x=>((x%count)+count)%count;
let at=0,target=0,step=0,width=0,height=0,offset=0,animation=0,last=0;
let current='',listing=false,busy=false,input=null,dragEnd=-Infinity;
const special=e=>e.ctrlKey||e.metaKey||e.shiftKey||e.altKey;
originals.forEach((el,i)=>{
  const row=document.createElement('a');
  row.className='lineitem';
  row.href=chapters[i];
  row.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b><span class="thumb '+el.classList[1]+'" aria-hidden="true"></span><span class="rowname">'+titles[i]+'</span><small>'+captions[i]+'</small><svg aria-hidden="true"><use href="#diagonal"/></svg>';
  row.querySelector('.thumb').append(el.querySelector('.print').cloneNode(true));
  row.onclick=e=>{if(special(e))return;e.preventDefault();goProject(el.hash,row.querySelector('.thumb'))};
  directory.append(row);
  el.draggable=false;
  el.addEventListener('click',e=>{
    if(special(e))return;
    e.preventDefault();
    if(busy||performance.now()-dragEnd<160)return;
    if(intro.length){finishIntro();return}
    goProject(el.hash,el);
  });
  el.addEventListener('focus',()=>{
    if(!el.matches(':focus-visible')||busy)return;
    const r=el.getBoundingClientRect();
    if(r.x<0||r.right>innerWidth)slide(nearest(i));
  });
});
function measure(){
  if(home.hidden||listing)return;
  const bounds=strip.getBoundingClientRect();
  offset=bounds.left;height=bounds.height;
  width=originals[0].getBoundingClientRect().width;
  step=width+parseFloat(getComputedStyle(strip).columnGap);
  paint();
}
function paint(){
  const focus=mod(Math.round(at));
  originals.forEach((el,i)=>{
    const slot=mod(i-at+1)-1;
    el.style.transform='translate3d('+(step*slot).toFixed(3)+'px,0,0)';
    el.tabIndex=slot>=-.001 && slot*step+offset<innerWidth-15?0:-1;
    if(i===focus)el.setAttribute('aria-current','true');
    else el.removeAttribute('aria-current');
  });
}
function tick(t){
  const dt=last?Math.min(t-last,52):16;last=t;
  at+=(target-at)*(1-Math.exp(-dt/104));
  if(Math.abs(target-at)<.0007||reduced.matches){
    at=target=mod(target);paint();last=animation=0;return;
  }
  paint();animation=requestAnimationFrame(tick);
}
function stop(){cancelAnimationFrame(animation);animation=last=0}
function nearest(i){return Math.round(at)+mod(i-Math.round(at)+2)-2}
function slide(n){
  if(busy||home.hidden||listing)return;
  finishIntro();
  target=Math.round(n);
  if(!animation)animation=requestAnimationFrame(tick);
}
const nudge=d=>slide(target+d);

// The opening uses the final, clickable covers. Each transform starts on a
// common stack, so the final column positions require no element swap.
let intro=[],run=0;
function finishIntro(){
  if(!intro.length)return;
  ++run;
  for(const a of intro)a.cancel();
  intro=[];home.classList.remove('opening');
  originals.forEach(a=>{a.style.removeProperty('z-index');a.style.removeProperty('visibility')});
  paint();
}
function opening(){
  finishIntro();stop();
  at=target=0;paint();
  if(reduced.matches||!home.animate){home.removeAttribute('data-wait');return}
  const seq=++run;
  const factor=innerWidth<=680?.81:1;
  const box=strip.getBoundingClientRect();
  const cx=innerWidth/2-width/2-offset,cy=home.clientHeight/2-height/2-box.top;
  const startScale=Math.min(.405,innerWidth*.255/width);
  const restScale=Math.min(.697,innerWidth*.50/width);
  const cast='cubic-bezier(.48,0,.12,1)';
  const curtain='cubic-bezier(.54,.02,.14,.99)';
  const play=(el,k,begin,duration,easing=cast)=>{
    const anim=el.animate(k,{delay:begin*factor,duration:duration*factor,fill:'both',easing});
    intro.push(anim);
    return anim;
  };
  home.classList.add('opening');
  const typeIn=[{clipPath:'inset(0 0 100% 0)',opacity:0,translate:'0 4px'},{clipPath:'inset(0 0 0% 0)',opacity:1,translate:'0 0px'}];
  play($('.brand'),typeIn,0,430);
  const draw=[{strokeDashoffset:1},{strokeDashoffset:0}];
  all('.signature path').forEach((s,i)=>play(s,draw,226+i*695,i?135:770,'cubic-bezier(.35,.07,.46,.97)'));
  play(toggle,typeIn,888,428);
  play($('.profile-links'),typeIn,946,428);
  play($('.locality'),typeIn,1140,438);
  play($('.ring'),draw,1280,605);
  play($('.hand'),[{opacity:0,rotate:'-98deg'},{opacity:1,rotate:'0deg'}],1340,622);
  const showAt=[1240,1070,615,80,0];
  const revealTime=[697,567,680,622,1];
  const fanAt=[2160,2275,2390,2505,2630];
  const stagger=[1190,1140,1110,1040,1000];
  const xform=(x,y,s)=>'translate3d('+x+'px,'+y+'px,0) scale('+s+')';
  originals.forEach((a,i)=>{
    if(i>3){a.style.visibility='hidden';return}
    a.style.zIndex=count-i;
    const t=fanAt[i],end=t+stagger[i],startX=step*i;
    const stacked=(scale,dy=0)=>xform(cx,cy+dy,scale);
    const delta=restScale-startScale;
    const fall=Math.min(14,home.clientHeight*.015);
    const move=[
      {offset:0,transform:stacked(startScale)},
      {offset:535/end,transform:stacked(startScale),easing:'cubic-bezier(.59,0,.78,.36)'},
      {offset:1340/end,transform:stacked(startScale+delta*.31)},
      {offset:1610/end,transform:stacked(startScale+delta*.76),easing:'cubic-bezier(.2,.58,.25,1)'},
      {offset:2050/end,transform:stacked(restScale,fall)},
      {offset:t/end,transform:stacked(restScale,fall),easing:'cubic-bezier(.455,0,.1,1)'},
      {offset:1,transform:xform(startX,0,1)}
    ];
    play(a,move,0,end,'linear');
    play(a.querySelector('.print'),[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],showAt[i],revealTime[i],curtain);
    play(a.querySelector('.plate-inner'),[{translate:'0 -18%',scale:'1.09'},{translate:'0 0%',scale:'1'}],showAt[i],revealTime[i]+60,curtain);
    play(a.querySelector('.label span'),[{translate:'0 210%'},{translate:'0 0%'}],3260+i*80,590,'cubic-bezier(.48,0,.13,1)');
  });
  home.removeAttribute('data-wait');
  Promise.all(intro.map(a=>a.finished.catch(()=>{}))).then(()=>{if(seq===run)finishIntro()});
}
function replay(){
  if(busy)return;
  if(listing)setList(false);
  finishIntro();measure();opening();
}
$('.masthead .signature').onclick=replay;
$('.brand').onclick=e=>{if(special(e))return;e.preventDefault();if(listing)setList(false);slide(nearest(0))};
$('.about').onclick=e=>{if(!special(e)){e.preventDefault();goProject('#profile',$('.about'))}};
let lastWheel=-Infinity,previousWheel=0,accum=0;
home.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||input||busy||listing)return;
  e.preventDefault();
  finishIntro();
  const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  const now=performance.now();
  if(now-previousWheel>130 || Math.sign(accum)!==Math.sign(delta))accum=0;
  previousWheel=now;accum+=delta*(e.deltaMode===1?22:e.deltaMode?200:1);
  if(Math.abs(accum)>=30 && now-lastWheel>320 && (Math.abs(delta)>2 || now-lastWheel>680)){
    nudge(Math.sign(accum));accum=0;lastWheel=now;
  }
},{passive:false});
stage.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||busy||special(e))return;
  if(intro.length){finishIntro();dragEnd=performance.now()}
  stop();input={id:e.pointerId,x:e.clientX,prev:e.clientX,start:at,time:e.timeStamp,v:0,moved:false};
});
stage.addEventListener('dragstart',e=>e.preventDefault());
window.addEventListener('pointermove',e=>{
  if(!input||input.id!==e.pointerId)return;
  const dx=e.clientX-input.x;
  if(!input.moved&&Math.abs(dx)<=6)return;
  if(!input.moved){input.moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('is-dragging')}
  const dt=e.timeStamp-input.time;
  if(dt>0)input.v=(e.clientX-input.prev)/dt;
  input.time=e.timeStamp;input.prev=e.clientX;
  at=input.start-dx/step;paint();
});
function drop(e){
  if(!input||e.pointerId!==input.id)return;
  const s=input;input=null;stage.classList.remove('is-dragging');
  if(!s.moved){slide(target);return}
  dragEnd=performance.now();
  const d=s.start-at,v=e.timeStamp-s.time<95?s.v:0;
  let end=Math.round(at-Math.sign(v)*Math.min(Math.abs(v)*.265,.6));
  if(end===Math.round(s.start)&&Math.abs(d)>.18)end-=Math.sign(d);
  slide(end);
}
window.addEventListener('pointerup',drop);
window.addEventListener('pointercancel',drop);
function setList(on){
  if(busy)return;
  finishIntro();stop();at=target=Math.round(at);listing=on;
  toggle.setAttribute('aria-expanded',String(on));
  toggle.textContent=on?'返回封面':'作品目录';
  directory.hidden=!on;stage.hidden=on;
  if(on)[...directory.children].forEach((el,i)=>motion(el,[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],410,{delay:i*32,fill:'backwards'}));
  else {measure();motion(stage,[{opacity:.2,translate:'0 8px'},{opacity:1,translate:'0 0'}],430)}
}
toggle.onclick=()=>setList(!listing);
window.addEventListener('resize',()=>{finishIntro();measure()});
reduced.addEventListener('change',finishIntro);
home.addEventListener('keydown',e=>{if(e.key==='Tab')finishIntro()});


// A page and its cover travel together. Keep the original rail in place, even
// after following a "next project" link or coming from the alternate index.
const inCase=hash=>chapters.includes(hash)||hash==='#profile';
const titleBase=document.title;
const pad=n=>String(n).padStart(2,'0');
const topbar=reader.querySelector('.returnbar');
let origin=null,selected=0;
function scrollTitle(){
  reader.classList.toggle('past-heading',reader.scrollTop>reader.clientHeight*.28);
}
reader.addEventListener('scroll',scrollTitle,{passive:true});
function setChapter(hash){
  current=hash;
  const profile=hash==='#profile',i=chapters.indexOf(hash),next=mod(i+1);
  reader.classList.toggle('in-bio',profile);
  reader.querySelectorAll('section').forEach(s=>{s.hidden='#'+s.id!==hash});
  reader.querySelector('.case-name').innerHTML=profile?'ABOUT':pad(i+1)+' / '+pad(count)+'<span>'+titles[i].toUpperCase()+'</span>';
  document.title=(profile?'关于我':titles[i])+' · '+titleBase;
  reader.querySelectorAll('.onward').forEach(a=>{
    a.href=chapters[next];
    a.setAttribute('aria-label','下一组，'+titles[next]);
  });
  reader.querySelector('.next-title').textContent=titles[next];
  const preview=reader.querySelector('.next-print');
  preview.className='next-print '+originals[next].classList[1];
  preview.replaceChildren(originals[next].querySelector('.print').cloneNode(true));
  reader.scrollTop=0;scrollTitle();
  warmImages(hash);
}
function warmImages(hash){
  if(!inCase(hash))return;
  for(const img of $(hash).querySelectorAll('.studio img,.panorama img,.triptych img,.sheet img,#posters img')){
    img.loading='eager';
    if(img.decode)img.decode().catch(()=>{});
  }
}
originals.forEach(a=>a.addEventListener('pointerenter',()=>warmImages(a.hash)));
topbar.querySelector('.onward').addEventListener('pointerenter',e=>warmImages(e.currentTarget.hash));
function display(hash){
  const inside=inCase(hash);
  home.hidden=inside;reader.hidden=!inside;
  document.body.classList.toggle('homepage',!inside);
  if(inside)setChapter(hash);
  else {current='';document.title=titleBase;measure()}
}
const active=[];
const easeIn='cubic-bezier(.52,0,.19,1)';
const easeOut='cubic-bezier(.64,0,.17,1)';
const key=(offset,transform,clipPath,easing=easeIn)=>({offset,transform,clipPath,easing});
const place=(x,y,k=1)=>'translate3d('+x+'px,'+y+'px,0) scale('+k+')';
const inset=(l=0,r=0)=>'inset(0 '+r+'% 0 '+l+'%)';
function playTurn(el,frames,ms,reverse=false){
  if(!el)return;
  const a=el.animate(frames,{duration:ms,fill:'both',direction:reverse?'reverse':'normal',easing:'linear'});
  active.push(a);
}
function prepare(){
  busy=true;stop();finishIntro();
  document.body.classList.add('turning');
  leaf.hidden=false;
  home.inert=reader.inert=true;
}
function release(){
  for(const a of active)a.cancel();
  active.length=0;
  leaf.replaceChildren();leaf.hidden=true;
  home.inert=reader.inert=false;
  document.body.classList.remove('turning');
  busy=false;
}
const finishTurn=()=>active.forEach(a=>{if(a.playState!=='finished')a.finish()});
window.addEventListener('resize',finishTurn);
reduced.addEventListener('change',finishTurn);
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishTurn()});
const canTurn=()=>!reduced.matches&&home.animate&&!document.hidden;
const waitTurn=()=>Promise.all(active.map(a=>a.finished.catch(()=>{})));

// Frame the two live pages side by side before opening the new page to full width.
function turnPages(old,photo,reverse){
  if(!canTurn())return;
  const W=reader.offsetWidth,H=reader.offsetHeight;
  const narrow=W/H<.95;
  const ms=(narrow?970:1140)*(reverse?.91:1);
  const pane=narrow?.412:.283;
  const left=.5-pane-(narrow?.012:.006),right=1-left-pane;
  const full=place(0,0);
  const rect=photo?.getBoundingClientRect();
  const page=reader.querySelector('section:not([hidden])');
  const frame=page.querySelector('.studio,.panorama,.triptych .tile:nth-child(2),.archive .sheet,#posters .tile');
  const art=frame?.getBoundingClientRect();
  const fromTop=art && art.y>0 && art.y<.72*H && art.width>0;
  const cardW=pane*W;
  const cardH=Math.min(H*.72,cardW*(rect ? rect.height/rect.width : 1.25),fromTop?Math.min(art.height,H-art.y):H);
  const cardY=(H-cardH)/2;
  // Aim the moving window at the work, accounting for portrait and landscape layouts.
  const cut=(x,y,w,h)=>'inset('+[y,W-x-w,H-y-h,x].map(v=>Math.max(0,v)+'px').join(' ')+')';
  const panel=(x,y,scale)=>{
    const w=cardW/scale,h=cardH/scale;
    const l=Math.min(W-w,Math.max(0,x-w/2)),t=Math.min(H-h,Math.max(0,y-h/2));
    return {window:cut(l,t,w,h),at:pos=>place(W*pos-l*scale,cardY-t*scale,scale)};
  };
  const incoming=fromTop?panel(art.x+art.width/2,art.y+art.height/2,
    Math.max(.74,Math.min(1,cardW/art.width),cardH/Math.min(art.height,H-art.y))):panel(.5*W,.52*H,.76);
  playTurn(reader,[
    key(0,incoming.at(1.07),incoming.window),
    key(.17,incoming.at(1.07),incoming.window),
    key(.52,incoming.at(right),incoming.window,'cubic-bezier(.54,0,.16,1)'),
    key(1,full,inset())
  ],ms,reverse);
  if(photo){
    // Use the exact thumbnail crop, including the small index version.
    const carrier=document.createElement('div');
    carrier.className='carrier '+photo.parentElement.classList[1];
    carrier.style.width=rect.width+'px';carrier.style.height=rect.height+'px';
    carrier.append(photo.cloneNode(true));leaf.append(carrier);
    const zoom=Math.min(cardW/rect.width,cardH/rect.height);
    const centerX=(left+pane/2)*W-rect.width*zoom/2;
    const centerY=(H-rect.height*zoom)/2;
    const start=place(rect.x,rect.y),center=place(centerX,centerY,zoom);
    playTurn(photo,[{opacity:0},{opacity:0}],ms,reverse);
    playTurn(carrier,[
      key(0,start,inset(0,Math.max(0,(rect.right-W)*100/rect.width))),
      key(.43,center,inset()),
      key(.49,center,inset(),easeOut),
      key(.9,place(-W*pane*1.3,centerY,zoom),inset(0,70)),
      key(1,place(-W,centerY,zoom),inset(0,100))
    ],ms,reverse);
    playTurn(old,[
      {opacity:1,transform:full,offset:0,easing:easeIn},
      {opacity:0,transform:place(-.095*W,.072*H,.86),offset:.36},
      {opacity:0,transform:place(-.1*W,.072*H,.86),offset:1}
    ],ms,reverse);
  }else{
    const previous=panel(.5*W,.57*H,.76);
    playTurn(old,[
      key(0,full,inset()),
      key(.43,previous.at(left),previous.window),
      key(.48,previous.at(left),previous.window,easeOut),
      key(.89,previous.at(-pane-.07),previous.window),
      key(1,previous.at(-pane-.07),previous.window)
    ],ms,reverse);
  }
  if(!reverse||reader.scrollTop===0){
    const title=reader.querySelector('section:not([hidden]) :is(.heading,.profile-top)');
    [topbar,title].forEach((el,i)=>playTurn(el,[
      {opacity:0,translate:'0 17px',offset:0},
      {opacity:0,translate:'0 17px',offset:.64+i*.04,easing:'cubic-bezier(.24,.72,.17,1)'},
      {opacity:1,translate:'0 0',offset:1}
    ],ms,reverse));
  }
}
function homeTarget(){
  if(origin?.hash==='#profile')return $('.about');
  return listing?directory.children[selected]:originals[selected];
}
function focusPage(){
  reader.focus({preventScroll:true});
}
async function enter(hash){
  prepare();
  reader.hidden=false;
  setChapter(hash);
  turnPages(home,origin?.querySelector('.print'));
  await waitTurn();
  home.hidden=true;
  document.body.classList.remove('homepage');
  release();focusPage();reconcile();
}
function goProject(hash,source){
  if(busy||!inCase(hash))return;
  origin=source;
  if(chapters.includes(hash))selected=chapters.indexOf(hash);
  history.pushState({folio:true},'',hash);
  enter(hash);
}
function back(){
  if(busy)return;
  if(history.state?.folio){history.back();return}
  history.replaceState(null,'','#index');restore();
}
async function restore(){
  prepare();home.hidden=false;measure();
  const link=homeTarget();
  if(!listing&&link!==$('.about')){
    const r=link.getBoundingClientRect();
    if(r.right<16||r.left>innerWidth-16){target=at=selected;paint()}
  }
  turnPages(home,link.querySelector('.print'),true);
  await waitTurn();
  display('#index');release();
  // Keep a partly visible clicked cover in its original slot on return.
  busy=true;link.focus({preventScroll:true});busy=false;
  reconcile();
}
async function advance(hash){
  if(busy||hash===current)return;
  prepare();
  const old=reader.querySelector('section:not([hidden])');
  const {parentNode,nextSibling}=old;
  const prev=document.createElement('div');
  prev.className=reader.className;prev.inert=true;prev.setAttribute('aria-hidden','true');
  const y=reader.scrollTop;
  prev.append(topbar.cloneNode(true),old,reader.querySelector('.footnav').cloneNode(true));
  reader.before(prev);prev.scrollTop=y;
  setChapter(hash);
  turnPages(prev);
  await waitTurn();
  old.hidden=true;parentNode.insertBefore(old,nextSibling);prev.remove();
  release();focusPage();reconcile();
}
function reconcile(){
  if(busy){finishTurn();return}
  if($('#viewer').open)return;
  const hash=inCase(location.hash)?location.hash:'';
  if(current===hash)return;
  if(!hash){restore();return}
  if(current){advance(hash);return}
  const i=chapters.indexOf(hash);
  if(i<0)origin=$('.about');
  else if(!origin||origin.hash==='#profile'){
    selected=i;origin=listing?directory.children[i].querySelector('.thumb'):originals[i];
  }
  enter(hash);
}
reader.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||special(e))return;
  e.preventDefault();
  if(busy)return;
  if(a.hash==='#index'){back();return}
  if(a.matches('.jump')){
    const dest=$(a.hash);
    if(dest.tagName==='DETAILS')dest.open=true;
    dest.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    return;
  }
  if(!inCase(a.hash))return;
  history.replaceState(history.state,'',a.hash);
  advance(a.hash);
});
window.addEventListener('popstate',e=>{
  if(e.state?.['portfolio-photo']||$('#viewer').open)return;
  reconcile();
});


document.addEventListener('keydown',e=>{
  if(special(e)||busy||$('#viewer').open)return;
  if(current){if(e.key==='Escape')back();return}
  if(listing){if(e.key==='Escape'){setList(false);toggle.focus()}return}
  if(e.key==='Escape'||e.key==='Tab'){finishIntro();return}
  if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    e.preventDefault();
    if(document.activeElement.closest('.volume'))document.activeElement.blur();
    if(e.key==='ArrowLeft')nudge(-1);
    else if(e.key==='ArrowRight')nudge(1);
    else slide(nearest(e.key==='Home'?0:count-1));
  }
  if(e.key==='Enter' && e.target===document.body){
    if(intro.length){finishIntro();return}
    const i=mod(Math.round(at));goProject(chapters[i],originals[i]);
  }
});
const dial=$('.dial'),tones=['day','dusk','night'],ink=['日间','黄昏','夜间'];
let tone=0,turn=0;
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function time(){
  const now=clock.format(new Date()), [h,m]=now.split(':').map(Number);
  $('#localtime').textContent=now.replace(':',' ');
  $('#localtime').dateTime=now;
  $('.hand').style.setProperty('--angle',((h%12)*30+m/2+turn*360)+'deg');
}
time();setInterval(time,10000);
dial.onclick=()=>{
  finishIntro();tone=(tone+1)%3;turn++;root.dataset.light=tones[tone];
  dial.title='切换至'+ink[(tone+1)%3]+'色调';dial.setAttribute('aria-label',dial.title);
  $('meta[name=theme-color]').content=['#f6f3ef','#f0dbb8','#282920'][tone];
  time();
};
if(inCase(location.hash)){
  const i=chapters.indexOf(location.hash);
  if(i>=0){selected=i;at=target=i;origin=originals[i]}
  else origin=$('.about');
  home.removeAttribute('data-wait');display(location.hash);
}else{
  display('#index');opening();
}
})();
