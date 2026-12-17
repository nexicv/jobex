/* Enhancements are local to the visible controls. No screen captures, animation
   loop, external library or extra image requests. */
const glass = (() => {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const solid = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  const key = 'larpd-glass-effects';
  let preference = true;
  try { preference = localStorage.getItem(key) !== 'off'; } catch {}
  const enabled = () => preference && !solid.matches;
  const update = () => {
    root.toggleAttribute('data-solid', !enabled());
    if (enabled()) for (const control of document.querySelectorAll('.lens')) makeLens(control);
  };
  function toggle() {
    preference = !preference;
    try { localStorage.setItem(key, preference ? 'on' : 'off'); } catch {}
    update();
  }

  // CSS.supports alone also passes on engines which ignore backdrop SVG.
  // Leave their blur intact. The RG texture holds offsets, never page pixels.
  const svgBackdrop = /Chrom(e|ium)\//.test(navigator.userAgent) &&
    CSS.supports('backdrop-filter','url(#rim)') && 'ResizeObserver' in window;
  const ns = 'http://www.w3.org/2000/svg';
  const surfaces = new Map();
  function makeLens(node) {
    if (!svgBackdrop || !enabled() || !node.isConnected) return;
    const w=node.offsetWidth,h=node.offsetHeight;
    if (!w || !h || w*h>180000) return;
    const radius = Math.min(parseFloat(getComputedStyle(node).borderTopLeftRadius),w/2,h/2);
    const id = 'rim-' + (node.closest('.cover-pagination') ? 'pager' : node.classList[0]);
    const size = [w,h,radius].join('-');
    if (surfaces.get(id) !== size) {
      const c = document.createElement('canvas');
      c.width=w; c.height=h;
      const ctx=c.getContext('2d');
      if(!ctx)return;
      const pixels=ctx.createImageData(w,h), data=pixels.data;
      const band=Math.min(radius, Math.max(6, Math.min(12,h*.16)));
      // At the rim sample inward along the rounded rectangle's normal.
      // Neutral channels throughout the center prevent a warped label area.
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const dx=x+.5-Math.max(radius,Math.min(w-radius,x+.5));
        const dy=y+.5-Math.max(radius,Math.min(h-radius,y+.5));
        const d=Math.sqrt(dx*dx+dy*dy), t=(radius-d)/band;
        const k=d>0 && t>=0 && t<1 ? Math.sin(Math.PI*Math.pow(t,.63))*124/d : 0;
        const i=(y*w+x)*4;
        data[i]=128-k*dx;data[i+1]=128-k*dy;data[i+3]=255;
      }
      ctx.putImageData(pixels,0,0);
      let svg=document.getElementById('lens-library');
      if(!svg) {
        svg=document.createElementNS(ns,'svg');svg.id='lens-library';
        svg.setAttribute('width','0');svg.setAttribute('height','0');svg.setAttribute('aria-hidden','true');
        svg.style.position='absolute';svg.style.top='0';document.body.append(svg);
      }
      let filter=document.getElementById(id);
      if(!filter) {
        filter=document.createElementNS(ns,'filter');filter.id=id;
        filter.setAttribute('color-interpolation-filters','sRGB');
        for (const attr of ['x','y'])filter.setAttribute(attr,'0');
        for (const attr of ['width','height'])filter.setAttribute(attr,'100%');
        svg.append(filter);
      }
      filter.innerHTML=`<feImage width="${w}" height="${h}" x="0" y="0" preserveAspectRatio="none" href="${c.toDataURL()}" result="offsets"/>
        <feDisplacementMap in="SourceGraphic" in2="offsets" xChannelSelector="R" yChannelSelector="G" scale="${band*1.35}"/>`;
      surfaces.set(id,size);
    }
    node.style.setProperty('--bend','url(#'+id+')');
  }
  const resize=svgBackdrop?new ResizeObserver(entries=>{
    for(const {target} of entries) {
      if(!target.isConnected) resize.unobserve(target);
      else makeLens(target);
    }
  }):null;
  function observe(container) {
    container.querySelectorAll('.lens').forEach(el=>resize?.observe(el));
    if(container.classList.contains('opening')) {
      let start;
      container.onpointerdown=e=>{
        start=e.isPrimary && e.pointerType==='touch' && !e.target.closest('button') ? {x:e.clientX,y:e.clientY}:null;
      };
      container.onpointerup=e=>{
        if(!start || !container.classList.contains('opening'))return;
        const x=e.clientX-start.x, y=e.clientY-start.y; start=null;
        if(Math.abs(x)>Math.max(45,Math.abs(y)*1.6)){
          const len=coverShifts().length;
          selectFieldCover((coverIndex+len-Math.sign(x))%len);
        }
      };
    }
  }
  root.toggleAttribute('data-solid',!enabled());
  solid.addEventListener('change',update);
  let frame=0;
  document.addEventListener('pointermove',e=>{
    if(!enabled() || motion.matches || e.pointerType==='touch')return;
    const el=e.target.closest('.optical,.foil');
    if(!el)return;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      if(!el.isConnected)return;
      const box=el.getBoundingClientRect();
      el.style.setProperty('--shine-x',((e.clientX-box.x)/box.width*100).toFixed(1)+'%');
      el.style.setProperty('--shine-y',((e.clientY-box.y)/box.height*100).toFixed(1)+'%');
    });
  },{passive:true});
  function moveSelection(panel,from,to) {
    panel.querySelector('.cover-glide')?.remove();
    if(motion.matches)return;
    const selector=document.createElement('i');
    selector.className='cover-glide';
    selector.style.cssText=`top:${to.offsetTop}px;left:${to.offsetLeft}px;width:${to.offsetWidth}px;height:${to.offsetHeight}px`;
    panel.prepend(selector);
    const delta=from.offsetLeft-to.offsetLeft;
    const anim=selector.animate([
      {transform:`translateX(${delta}px)`},
      {transform:`translateX(${delta*.36}px) scaleX(1.09) scaleY(.95)`,offset:.35},
      {transform:'none'}
    ],{duration:380,easing:'cubic-bezier(.22,.72,.24,1)'});
    anim.onfinish=anim.oncancel=()=>selector.remove();
  }
  function revealRole(card) {
    if(motion.matches)return;
    const copy=card.querySelector('.field-titles');
    copy.getAnimations({subtree:true}).forEach(a=>a.cancel());
    [...copy.children].forEach((el,i)=>{
      if(el.hidden)return;
      el.animate([{opacity:0,transform:'translateY(12px) rotateX(-15deg)',clipPath:'inset(0 0 90% 0)'},
        {opacity:1,transform:'none',clipPath:'inset(-12% -2% -20% -2%)'}],
        {duration:380,delay:i*42,fill:'backwards',easing:'cubic-bezier(.18,.78,.19,1)'});
    });
    card.querySelector('.role-preview svg').animate([{transform:'scale(.7) rotate(-65deg)'},{transform:'scale(1.14) rotate(8deg)'},{transform:'none'}],{duration:380});
  }
  function expandOffer(dialog,id) {
    const source=document.querySelector('#swipeCard[data-job="'+id+'"] .field-cover');
    const target=dialog.querySelector('.offer-scene img');
    if(!source || !target || motion.matches)return;
    const from=source.getBoundingClientRect();
    if(from.bottom<0 || from.top>innerHeight)return;
    // Keep the live dialog focusable during the shared photograph transition.
    dialog.getAnimations().filter(a=>a.effect?.target===dialog).forEach(a=>a.cancel());
    const to=target.getBoundingClientRect();
    const photo=target.cloneNode(false);
    photo.className='offer-flight';
    dialog.append(photo);
    const rect=(r,radius)=>({left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px',borderRadius:radius});
    const flight=photo.animate([{...rect(from,'30px'),opacity:.92},{...rect(to,'18px'),opacity:0}],
      {duration:425,easing:'cubic-bezier(.2,.82,.22,1)'});
    flight.onfinish=flight.oncancel=()=>photo.remove();
    dialog.querySelector('.offer-copy').animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:300,delay:70,fill:'backwards',easing:'ease-out'});
  }
  return {enabled,systemSolid:()=>solid.matches,toggle,observe,moveSelection,revealRole,expandOffer};
})();
