(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The invitation remains accessible if JavaScript is unavailable.
  const opening = $('opening'), openButton = $('open-invitation');
  document.documentElement.classList.add('is-locked');
  opening.hidden = false;
  openButton.addEventListener('click', () => {
    if (openButton.disabled) return;
    openButton.disabled = true;
    const glitterLayer = $('opening-glitter');
    function finish() {
      opening.hidden = true;
      glitterLayer.replaceChildren();
      document.documentElement.classList.remove('is-locked');
      try { $('names').focus({preventScroll:true}); } catch (_) { $('names').focus(); }
    }
    if (reduced) { finish(); return; }
    if (!window.gsap) {
      opening.classList.add('fallback-opening');
      setTimeout(() => opening.classList.add('leaving'), 2000);
      setTimeout(finish, 2800);
      return;
    }
    const g = window.gsap;
    const paper = document.querySelector('.book-paper');
    const paperWidth = paper.getBoundingClientRect().width || 280;
    const zoom = Math.min(2.2, Math.max(1.45, window.innerWidth * .88 / paperWidth));
    const sparks = [];
    for (let i=0; i<24; i++) {
      const spark=document.createElement('span');
      spark.className = i % 3 === 0 ? 'glitter-star' : 'glitter-dot';
      if (i % 3 === 0) spark.textContent='✦';
      spark.style.setProperty('--spark-size', (i % 3 === 0 ? 8 + Math.random()*7 : 2 + Math.random()*3).toFixed(1)+'px');
      glitterLayer.appendChild(spark); sparks.push(spark);
    }
    const rangeX = Math.min(window.innerWidth*.40, 350);
    const rangeY = Math.min(window.innerHeight*.31, 250);
    const timeline = g.timeline({onComplete:finish});
    timeline
      .to('.book-seal', {scale:.72, autoAlpha:0, duration:.55, ease:'power2.in'}, 0)
      .to(['.opening-overline','.opening-caption'], {autoAlpha:0, y:-8, duration:.5}, 0)
      .to('.book-door-left', {rotationY:-105, duration:1.65, ease:'power3.inOut'}, .32)
      .to('.book-door-right', {rotationY:105, duration:1.65, ease:'power3.inOut'}, .32)
      .to(['.book-door-left','.book-door-right'], {autoAlpha:0, duration:.7, ease:'sine.inOut'}, 1.65)
      .fromTo(paper, {scale:.96}, {scale:zoom, duration:2.65, ease:'sine.inOut'}, .95)
      .fromTo('.paper-star,.paper-overline,.paper-names', {autoAlpha:.35, y:10}, {autoAlpha:1, y:0, duration:.8, stagger:.12, ease:'power2.out'}, .95)
      .fromTo(sparks, {x:0, y:0, scale:.2, autoAlpha:0}, {x:()=>(Math.random()*2-1)*rangeX, y:()=>(Math.random()*2-1)*rangeY, scale:()=>.7+Math.random()*.8, autoAlpha:1, rotation:()=>Math.random()*140-70, duration:1.35, stagger:.025, ease:'power2.out'}, 1.45)
      .to(sparks, {autoAlpha:0, scale:.3, duration:.85, stagger:.015, ease:'sine.inOut'}, 2.8)
      .to(opening, {autoAlpha:0, duration:1.4, ease:'sine.inOut'}, 2.55)
      .fromTo('.hero-content', {autoAlpha:0, y:12, scale:.96}, {autoAlpha:1, y:0, scale:1, duration:1.5, ease:'sine.out', clearProps:'transform,opacity,visibility'}, 2.65);
  }, {once:true});

  // Snow is decorative, never blocks interaction, and respects reduced motion.
  if (!reduced) {
    const snow = $('snow');
    for (let i = 0; i < 26; i++) {
      const flake = document.createElement('span');
      const duration = 12 + Math.random() * 12;
      flake.style.setProperty('--x', ((i + Math.random()) / 26 * 100).toFixed(1) + '%');
      flake.style.setProperty('--size', (3 + Math.random() * 3).toFixed(1) + 'px');
      flake.style.setProperty('--duration', duration.toFixed(1) + 's');
      flake.style.setProperty('--delay', (-Math.random() * duration).toFixed(1) + 's');
      flake.style.setProperty('--drift', (Math.random() * 70 - 35).toFixed(0) + 'px');
      flake.style.setProperty('--alpha', (.5 + Math.random() * .4).toFixed(2));
      snow.appendChild(flake);
    }
  }
  // Reveal content only when supported; otherwise it stays visible.
  if ('IntersectionObserver' in window && !reduced) {
    const observer = new IntersectionObserver((entries, obs) => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.remove('pending'); if (window.gsap) window.gsap.fromTo(entry.target, {opacity:0, y:25}, {opacity:1, y:0, duration:.85, ease:'power2.out', clearProps:'transform,opacity'}); obs.unobserve(entry.target); }
    }), {threshold:.08, rootMargin:'0px 0px -20px 0px'});
    document.querySelectorAll('.reveal').forEach(el => { el.classList.add('pending'); observer.observe(el); });
  }
  const countdown = $('countdown'), scratchHelp = $('scratch-help'), revealAll = $('reveal-countdown');
  const target = new Date('2027-01-08T11:00:00+05:30').getTime();
  function updateCountdown() {
    const diff = target - Date.now();
    if (diff <= 0) {
      countdown.hidden = true; scratchHelp.hidden = true; revealAll.hidden = true;
      $('count-note').textContent = 'Thank you for celebrating this special day with us.';
      return;
    }
    const total = Math.floor(diff / 1000);
    $('days').textContent = Math.floor(total / 86400);
    $('hours').textContent = String(Math.floor(total % 86400 / 3600)).padStart(2, '0');
    $('minutes').textContent = String(Math.floor(total % 3600 / 60)).padStart(2, '0');
    $('seconds').textContent = String(total % 60).padStart(2, '0');
  }
  updateCountdown(); setInterval(updateCountdown, 1000);
  if (!countdown.hidden) {
    let remaining = 0;
    document.querySelectorAll('.count-item').forEach(box => {
      const canvas = document.createElement('canvas'); canvas.className = 'scratch-cover'; canvas.setAttribute('aria-hidden', 'true'); box.querySelector('.count-value').appendChild(canvas);
      const ctx = canvas.getContext && canvas.getContext('2d', {willReadFrequently:true});
      if (!ctx) { canvas.remove(); return; }
      remaining++;
      let active = false, removed = false, ready = false, pointerId = null, width = 0, height = 0, lastCheck = 0, observer = null;
      function drawCover() {
        const r = canvas.getBoundingClientRect(); if (!r.width || !r.height || removed) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(1, Math.round(r.width*dpr)), h = Math.max(1, Math.round(r.height*dpr));
        if (ready && canvas.width === w && canvas.height === h) return;
        let backup = null; if (ready) { backup = document.createElement('canvas'); backup.width=canvas.width; backup.height=canvas.height; backup.getContext('2d').drawImage(canvas,0,0); }
        canvas.width=w; canvas.height=h; width=r.width; height=r.height; ctx.setTransform(w/width,0,0,h/height,0,0); ctx.globalCompositeOperation='source-over';
        if (backup) ctx.drawImage(backup,0,0,width,height); else {
          const g=ctx.createLinearGradient(0,0,width,height); g.addColorStop(0,'#d7b7a0'); g.addColorStop(.5,'#efddc9'); g.addColorStop(1,'#c89f89');
          ctx.fillStyle=g; ctx.fillRect(0,0,width,height); ctx.fillStyle='#795c54'; ctx.font='18px Georgia'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('✦',width/2,height/2);
        }
        ctx.globalCompositeOperation='destination-out'; ctx.lineWidth=26; ctx.lineCap='round'; ctx.lineJoin='round'; ready=true;
      }
      function remove() { if (removed) return; removed=true; active=false; if (observer) observer.disconnect(); window.removeEventListener('resize',drawCover); canvas.remove(); remaining--; if (!remaining) { scratchHelp.hidden=true; revealAll.hidden=true; } }
      function point(e) { const r=canvas.getBoundingClientRect(); return {x:(e.clientX-r.left)*width/r.width,y:(e.clientY-r.top)*height/r.height}; }
      function check() { if (!ready || removed) return; try { const p=ctx.getImageData(0,0,canvas.width,canvas.height).data; let clear=0,n=0; for(let i=3;i<p.length;i+=32){n++;if(p[i]<128)clear++;} if(n && clear/n>=.30)remove(); } catch (_) {} }
      function begin(e) { if(removed)return; if(!ready)drawCover(); if(!ready)return; active=true; const p=point(e); ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+.01,p.y+.01);ctx.stroke(); }
      function move(e) { if(!active||removed)return;const p=point(e);ctx.lineTo(p.x,p.y);ctx.stroke();const t=Date.now();if(t-lastCheck>100){lastCheck=t;check();} }
      function finish() {if(!active)return;active=false;pointerId=null;check();}
      if (window.PointerEvent) {
        canvas.addEventListener('pointerdown',e=>{if((e.pointerType==='mouse'&&e.button!==0)||active)return;e.preventDefault();pointerId=e.pointerId;try{canvas.setPointerCapture(e.pointerId);}catch(_){}begin(e);});
        canvas.addEventListener('pointermove',e=>{if(active&&e.pointerId===pointerId){e.preventDefault();move(e);}});
        canvas.addEventListener('pointerup',e=>{if(e.pointerId===pointerId)finish();});
        canvas.addEventListener('pointercancel',e=>{if(e.pointerId===pointerId)finish();});
        canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===pointerId)finish();});
      } else {
        canvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();if(e.touches.length)begin(e.touches[0]);},{passive:false});
        canvas.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault();if(e.touches.length)move(e.touches[0]);},{passive:false});
        canvas.addEventListener('touchend',finish);canvas.addEventListener('touchcancel',finish);
        canvas.addEventListener('mousedown',e=>{if(e.button===0){e.preventDefault();begin(e);}});window.addEventListener('mousemove',move);window.addEventListener('mouseup',finish);
      }
      revealAll.addEventListener('click',remove); drawCover();
      if ('ResizeObserver' in window) {observer=new ResizeObserver(drawCover);observer.observe(canvas);} window.addEventListener('resize',drawCover);
    });
    if (remaining) {scratchHelp.hidden=false;revealAll.hidden=false;}
  }
  const photo = document.querySelector('.photo-frame img');
  photo.addEventListener('error', () => { $('photo-missing').hidden = false; $('photo-open').disabled = true; });
  if (photo.complete && !photo.naturalWidth) { $('photo-missing').hidden = false; $('photo-open').disabled = true; }
  const dialog = $('photo-dialog');
  $('photo-open').addEventListener('click', () => { if (typeof dialog.showModal === 'function') dialog.showModal(); else window.open(photo.src, '_blank', 'noopener'); });
  $('photo-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

})();
