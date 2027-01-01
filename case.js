'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const two = n => String(n).padStart(2, '0');

  // Compare the same content type at different positions in each original.
  const notes = [
    $('#focus-note').textContent,
    '独立站用四列色块区分款式，小程序通过露出下一张卡片提示横向浏览。',
    '独立站并排展示多种穿搭，微信商城把博主照片与同款购买入口放在一起。'
  ];
  const stops = $$('.stops button');
  stops.forEach((button,i) => button.addEventListener('click', () => {
    $('#studio').dataset.frame = i;
    $('.stops').dataset.frame = i;
    stops.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    $('#focus-note').textContent = notes[i];
  }));

  // Numbers refer to local originals. Paired examples are also in the full gallery.
  const titles = {
    ai: ['青柠绿','爱是答案','爱意涟漪','花朵支架','天使来电','无忧海岸','沿途有花',
      '明黄花朵','青柠绿','浅紫系','樱花粉','蓝色系列','红色系列','绿色系列','爱是答案',
      '爱要大写','爱意涟漪','海风手记 01','海风手记 02','极光绿','凯蒂弹钢琴','凯蒂猫喝牛奶',
      '天使来电','星暮紫','沿途有花','洋甘菊','樱花粉'],
    campaign: ['菱格系列 · 三色','3 月新品特辑','雾紫液态硅胶','菱格系列 · 粉色','蛇年大吉',
      '乐宠联名系列','蛇年晒新壳','樱花粉与电光绿','新品体验官招募','甜心派系列','豹纹系列',
      '春醒系列','番茄系列','童话系列 · 组合','童话系列 · 单款','鹦鹉绿','萌宠系列','蜡笔小新',
      '薄荷绿','踏春上新','音速黄与薰衣紫']
  };
  function tile(group,n,copy=false) {
    const item = document.createElement('a');
    const img = new Image();
    const label = group==='ai' ? (n<=7 ? '产品场景' : '模特合成') : '运营视觉';
    const id = group + '-' + two(n);
    item.className = 'tile';
    item.href = 'assets/' + group + '/' + two(n) + '.jpg';
    item.dataset.title = titles[group][n-1] + ' · ' + label;
    if (copy) item.dataset.gallery = group+'-selection';
    else { item.id = id; item.dataset.gallery = group; }
    img.alt = item.dataset.title;
    img.loading = copy && group==='campaign' ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.src = item.href;
    item.append(img);
    return item;
  }
  const pairs = [[3,17],[2,15],[7,25],[5,23]];
  const order = [...pairs.flat(),1,9,4,11,6,18,19,8,10,12,13,14,16,20,21,22,24,26,27];
  $('#ai-all').append(...order.map(n=>tile('ai',n)));
  const campaigns = [[19,3],[1,2],[17,12]];
  const posters = [...campaigns.flat(),8,21,4,11,16,20,10,6,18,13,14,15,7,5,9];
  $('#more-posters').append(...posters.map(n=>tile('campaign',n)));
  // The shop entry belongs to this case study, outside the 27-image AI gallery.
  function heartStory(tiles) {
    const entry = document.createElement('a');
    entry.className = 'tile';
    entry.href = 'assets/youngkit/heart-mini.jpg';
    entry.dataset.title = '心动回响系列 · 小程序入口';
    const img = new Image(1125,1137);
    img.alt = '心动回响系列小程序入口，爱意涟漪手机壳下方是系列名和即刻探索按钮';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = entry.href;
    entry.append(img);
    return [...tiles,entry].map((link,i) => {
      const figure = document.createElement('figure');
      const caption = document.createElement('figcaption');
      caption.textContent = ['静物场景','模特合成','小程序入口'][i];
      link.dataset.gallery = 'heart';
      if (i < 2) {
        const photo = link.querySelector('img');
        photo.width = 1200;
        photo.height = 1600;
      }
      figure.append(link,caption);
      return figure;
    });
  }
  function pairedGallery(id,group,items,captions){
    const gallery = $(id);
    const bar = gallery.parentElement.querySelector('.pair-bar');
    let current = 0;
    function show(n){
      current = (n+items.length)%items.length;
      const tiles = items[current].map(k=>tile(group,k,true));
      const heart = group === 'ai' && items[current][0] === 3;
      gallery.classList.toggle('heart',heart);
      if (group === 'ai') $('#heart-note').hidden = !heart;
      gallery.replaceChildren(...(heart ? heartStory(tiles) : tiles));
      gallery.scrollLeft=0;
      bar.querySelector('span').textContent = two(current+1)+' / '+two(items.length);
      bar.querySelector('strong').textContent = captions[current];
    }
    bar.querySelector('.prev').onclick = () => show(current-1);
    bar.querySelector('.next').onclick = () => show(current+1);
    show(0);
  }
  pairedGallery('#pair','ai',pairs,pairs.map(([n])=>n===3 ? '心动回响 · 爱意涟漪' : titles.ai[n-1]));
  pairedGallery('#posters','campaign',campaigns,['薄荷绿与雾紫','系列与上新','萌宠与春醒']);


  // Native dialog locks focus. Long images open at reading width with vertical scroll.
  const viewer = $('#viewer'), stage = $('#stage'), pic = $('#image');
  // One temporary history entry lets the browser's Back command dismiss a photo.
  const modalKey = 'portfolio-photo';
  function openViewer(start, record=true){
    viewer.showModal();
    if(record) {
      try { history.pushState({...history.state,[modalKey]:true},''); }
      catch { /* Some local file viewers disable navigation state. */ }
    }
    view(start);
  }
  window.addEventListener('popstate',e=>{
    if (viewer.open && !e.state?.[modalKey]) viewer.close();
    else if (!viewer.open && e.state?.[modalKey] && group.length) openViewer(index,false);
  });
  const narrow = matchMedia('(max-width:650px)');
  let group = [], index = 0, scale = 1, long = false, read = false, source;
  let drag, moved = false;
  function layout() {
    if (!pic.naturalWidth || pic.hidden) return;
    const width = stage.clientWidth - (narrow.matches ? 16 : 60);
    const height = stage.clientHeight;
    const full = Math.min(pic.naturalWidth, width, 1180);
    const inset = Number(group[index].dataset.inset || 0);
    const fit = Math.min(width, pic.naturalWidth, height/(pic.naturalHeight/pic.naturalWidth+inset));
    const rendered = Math.floor((read ? full : fit)*scale);
    pic.style.width = rendered + 'px';
    pic.style.borderTop = inset ? Math.floor(rendered*inset)+'px solid white' : '';
    stage.classList.toggle('drag', read || scale>1);
    $('#fit').hidden = !long;
    $('#fit').textContent = read ? '适屏' : '适宽';
    $('#reset').textContent = Math.round(scale*100)+'%';
    $('#more').disabled = scale>=4;
    $('#less').disabled = scale<=1;
    $('#tips').textContent = narrow.matches
      ? (read ? '上下滚动阅读 · 左右滑动切换' : scale>1 ? '拖动查看细节' : '轻触放大 · 左右滑动切换')
      : (read ? '上下滚动阅读 · 方向键切换 · Esc 关闭' : scale>1 ? '拖动查看细节 · 点击还原 · Esc 关闭' : '点击或滚轮放大 · 方向键切换 · Esc 关闭');
  }
  function zoom(next,x,y) {
    if (pic.hidden) return;
    const before = pic.getBoundingClientRect(), box = stage.getBoundingClientRect();
    x ??= box.left + box.width/2;
    y ??= box.top + box.height/2;
    const rx = (x-before.left)/before.width, ry = (y-before.top)/before.height;
    scale = Math.min(4, Math.max(1,next));
    layout();
    const after = pic.getBoundingClientRect();
    stage.scrollBy(after.left + rx*after.width - x, after.top + ry*after.height - y);
  }
  function view(n) {
    index = (n+group.length) % group.length;
    const entry = group[index];
    scale = 1;
    moved = false;
    stage.scrollTo(0,0);
    pic.hidden = true;
    $('#number').textContent = two(index+1)+' / '+two(group.length);
    $('#title').textContent = entry.dataset.title;
    $('#status').textContent = '加载中…';
    $('#tips').textContent = '';
    $('#fit').hidden = true;
    pic.alt = entry.dataset.title;
    pic.onload = () => {
      long = pic.naturalHeight/pic.naturalWidth > 2.2;
      read = long;
      $('#status').textContent = '';
      pic.hidden = false;
      layout();
      stage.scrollTo(0,0);
    };
    pic.onerror = () => { $('#status').textContent = '图片加载失败，请检查作品集文件是否完整。'; };
    pic.src = entry.href;
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[data-gallery],a[data-open]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || !viewer.showModal) return;
    e.preventDefault();
    source = link;
    const entry = link.dataset.open ? document.getElementById(link.dataset.open) : link;
    group = $$('[data-gallery="'+entry.dataset.gallery+'"]');
    openViewer(group.indexOf(entry));
  });
  viewer.addEventListener('close', () => {
    pic.onload = pic.onerror = null;
    pic.removeAttribute('src');
    drag = null;
    if (history.state?.[modalKey]) history.back();
    if (source?.isConnected) source.focus({preventScroll:true});

  });
  $('#close').onclick = () => viewer.close();
  $('#viewer .prev').onclick = () => view(index-1);
  $('#viewer .next').onclick = () => view(index+1);
  $('#more').onclick = () => zoom(scale+.5);
  $('#less').onclick = () => zoom(scale-.5);
  $('#reset').onclick = () => zoom(1);
  $('#fit').onclick = () => {
    read = !read;
    scale = 1;
    layout();
    stage.scrollTo(0,0);
  };
  window.addEventListener('resize',()=>{ if(viewer.open) layout(); });
  stage.addEventListener('click', e => {
    if (moved) { moved=false; return; }
    if (e.target===stage) viewer.close();
    else if (!read || scale>1) zoom(scale>1 ? 1 : 2,e.clientX,e.clientY);
  });
  stage.addEventListener('wheel', e => {
    if (read && !e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    zoom(scale+(e.deltaY<0 ? .25 : -.25),e.clientX,e.clientY);
  }, {passive:false});
  stage.addEventListener('pointerdown', e=>{
    moved = false;
    if (e.pointerType!=='mouse' || e.button!==0 || (!read && scale===1)) return;
    drag = {x:e.clientX,y:e.clientY,l:stage.scrollLeft,t:stage.scrollTop};
    stage.classList.add('dragging');
  });
  window.addEventListener('pointermove', e=>{
    if (!drag) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (Math.abs(dx)+Math.abs(dy)>4) moved=true;
    if (moved) stage.scrollTo(drag.l-dx,drag.t-dy);
  });
  function endDrag(){ drag=null; stage.classList.remove('dragging'); }
  window.addEventListener('pointerup',endDrag);
  window.addEventListener('pointercancel',endDrag);
  let start;
  stage.addEventListener('touchstart',e=>{start=e.touches.length===1 ? e.touches[0] : null;},{passive:true});
  stage.addEventListener('touchend',e=>{
    if (!start || scale!==1 || e.touches.length) {start=null;return;}
    const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
    if (Math.abs(dx)>52 && Math.abs(dx)>Math.abs(dy)*1.5) {
      if(e.cancelable)e.preventDefault();
      view(index+(dx<0 ? 1 : -1));
    }
    start=null;
  },{passive:false});
  stage.addEventListener('touchcancel',()=>{start=null;});
  document.addEventListener('keydown',e=>{
    if (!viewer.open) {

      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const keys = {ArrowLeft:()=>view(index-1),ArrowRight:()=>view(index+1),
      '+':()=>zoom(scale+.5),'=':()=>zoom(scale+.5),'-':()=>zoom(scale-.5),'0':()=>zoom(1),
      ArrowUp:()=>stage.scrollBy(0,-80),ArrowDown:()=>stage.scrollBy(0,80),
      PageUp:()=>stage.scrollBy(0,-stage.clientHeight*.9),PageDown:()=>stage.scrollBy(0,stage.clientHeight*.9),
      Home:()=>stage.scrollTo(0,0),End:()=>stage.scrollTo(0,stage.scrollHeight)};
    if (Object.hasOwn(keys,e.key)) { e.preventDefault();keys[e.key](); }
  });

})();
