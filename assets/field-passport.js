/* A worker's passport is a view of completed applications, including older demo records. */
const shiftPassport = (() => {
  const motifs = {
    coffee: { name: 'Coffee club', ink: '#69283b', paper: '#f6d5bd', path: 'M6 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z M18 10h1a2.5 2.5 0 0 1 0 5h-1 M5 21h15 M10 7c-2-2 2-2 0-5 M14 7c-2-2 2-2 0-5' },
    stage: { name: 'Stage crew', ink: '#40326f', paper: '#dfd4ff', path: 'M3 19V7h18v12 M3 11l5-4 4 4 4-4 5 4 M7 14l-2 5h5l-1-5 M17 14l-2 5h5l-1-5 M2 22h20' },
    retail: { name: 'Shop floor', ink: '#284a3b', paper: '#dcebc6', path: 'M4 10l2-6h12l2 6c-1 2-3 2-4 0-1 2-3 2-4 0-1 2-3 2-4 0-1 2-3 2-4 0z M5 12v8h14v-8 M8 20v-6h4v6' },
    field: { name: 'Field crew', ink: '#24465a', paper: '#d0e7eb', path: 'M3 8l9-5 9 5-9 5z M3 8v9l9 5 9-5V8 M12 13v9 M8 5l9 5' }
  };
  function motif(j) {
    if (/barista|coffee|café|caf[eé]/i.test(j.title+' '+j.company)) return motifs.coffee;
    if (j.category==='Events') return motifs.stage;
    if (/stock|packing|pack(er|ing)|warehouse|parcel|cleaning|folding/i.test(j.title)) return motifs.field;
    return j.category==='Retail'?motifs.retail:motifs.field;
  }
  function seal(j) {
    const {name,path} = motif(j);
    return `<span class="fp-seal" aria-hidden="true"><span>LARPd</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg><b>${name}</b></span>`;
  }
  function nextShift(completed) {
    const visited = new Set(completed.map(a=>job(a.jobId).category));
    const today = dayOffset(0);
    const candidates = state.jobs.filter(j=>j.date>=today && !application(j.id) && !state.skipped.includes(j.id) && unlocked(j) && !completed.some(a=>{
      const prior=job(a.jobId);
      return prior.date===j.date && prior.end>j.start && prior.start<j.end;
    })).map(j=>({j,match:fit(j)})).filter(({match})=>match.eligible && match.skills.length);
    candidates.sort((a,b)=>b.match.score-a.match.score || Number(visited.has(a.j.category))-Number(visited.has(b.j.category)) || a.j.date.localeCompare(b.j.date) || a.j.start.localeCompare(b.j.start) || a.j.id-b.j.id);
    return candidates[0];
  }
  function recommendation(completed) {
    const pick=nextShift(completed);
    if (!pick) return `<section class="fp-next fp-no-match"><h2>No matching shift right now</h2><p>Your next suggestion uses your availability, skills and commute.</p><button class="button light" onclick="go('profile')">Edit preferences</button></section>`;
    const {j,match}=pick;
    return `<article class="fp-next"><div><span class="fp-kicker">Suggested shift</span><h2>${esc(j.title)}</h2><p>${esc(j.company)} · ${esc(day(j.date))} · ${j.start}–${j.end}</p><small>${esc(match.skills[0])} matches your skills · ${j.commute} min away</small></div><div class="fp-next-action"><strong>${earnings(j)} zł <small>gross</small></strong><button class="button" onclick="details(${j.id})">View suggested shift ${icon('arrow')}</button></div></article>`;
  }
  function metrics(completed) {
    return `<dl class="fp-metrics"><div><dt>Stamps</dt><dd>${completed.length}</dd></div><div><dt>Hours worked</dt><dd>${completed.reduce((sum,a)=>sum+hours(job(a.jobId)),0).toLocaleString('en-US',{maximumFractionDigits:2})}</dd></div><div><dt>Demo gross pay</dt><dd>${completedGross().toLocaleString('en-US')} <small>zł</small></dd></div></dl>`;
  }
  function stampCard(a) {
    const j=job(a.jobId), style=motif(j);
    return `<button class="fp-stamp" style="--stamp-ink:${style.ink};--stamp-paper:${style.paper}" onclick="shiftPassport.open(${j.id})" aria-label="Open stamp: ${esc(j.title)}">${seal(j)}<span class="fp-stamp-type">${esc(day(j.date))}</span><strong>${esc(j.title)}</strong><small>${esc(j.company)}</small>${icon('arrow')}</button>`;
  }
  function page() {
    const completed=completedLore();
    const active=state.applications.filter(a=>a.status!=='completed'&&job(a.jobId));
    return `<div class="fp-page">
      <section class="fp-cover foil"><div class="fp-cover-person"><span class="fp-kicker">Issued to ${esc(state.profile.name)}</span><h1>Shift passport</h1></div>${metrics(completed)}</section>
      ${active.length?`<section class="fp-active"><h2>Shift activity</h2><div class="match-grid">${active.map(matchCard).join('')}</div></section>`:''}
      <section class="fp-collection"><h2>Stamp collection</h2>${completed.length?`<div class="fp-stamp-grid">${completed.map(stampCard).join('')}</div>`:`<div class="fp-unissued"><span aria-hidden="true" class="fp-empty-seal">${icon('briefcase')}</span><div><strong>Your first stamp goes here.</strong><p>Finish a signed demo shift to collect a stamp from the place you worked.</p></div></div>`}</section>
      ${recommendation(completed)}</div>`;
  }
  function dreamContribution(j) {
    const goal=larpGoals[state.larp.goal]||larpGoals[0];
    const target=goal.price*(goal.currency==='USD'?state.larp.usdRate:1);
    const percent=Number(earnings(j))/target*100;
    const rendered=percent>0&&percent<0.1?'&lt;0.1':percent.toLocaleString('en-US',{maximumFractionDigits:1});
    return `This shift’s gross pay covers <b>${rendered}%</b> of your ${esc(goal.name)} estimate.`;
  }
  function open(id,justFinished=false) {
    const a=application(id), j=job(id);
    if (a?.status!=='completed'||!j) return;
    const stamp=motif(j);
    openModal(`<div class="fp-receipt" style="--stamp-paper:${stamp.paper};--stamp-ink:${stamp.ink}"><span class="fp-kicker">${justFinished?'Shift complete':'Shift passport'}</span><h2>${justFinished?'Stamp collected.':esc(stamp.name)}</h2>
      <div class="fp-issued" data-new="${justFinished}">${seal(j)}<div><span class="fp-stamp-type">${esc(day(j.date))}</span><h3>${esc(j.title)}</h3><p>${esc(j.company)} · ${esc(j.area)}</p></div></div>
      <div class="fp-receipt-line"><span>${j.start}–${j.end}</span><strong>${earnings(j)} zł gross</strong></div><p class="fp-dream">${dreamContribution(j)}</p>
      ${a.fieldNote?`<figure class="fp-quote"><figcaption>Field note</figcaption><blockquote>${esc(a.fieldNote)}</blockquote></figure>`:''}
      <div class="fp-receipt-buttons"><button class="button" onclick="modal.close();go('shifts')">View my passport ${icon('arrow')}</button><button class="button light" onclick="shiftPassport.save(${id})">Save stamp image</button>
      <button class="text-button" onclick="ratingDialog(${id})">Rate the shift</button><button class="text-button" onclick="shareShift(${id})">Preview shift story</button><button class="text-button" onclick="composeSocial(${id})">${state.social.posts.some(p=>p.jobId===id)?'View in After Hours':'Post to After Hours'}</button></div>
      <button class="fp-conversation text-button" onclick="chat(${id})">Open conversation</button></div>`);
  }

  /* Export directly from the same signed shift. Draw at poster resolution so long labels
     and diacritics remain legible on a phone, without loading fonts or remote imagery. */
  function save(id) {
    const a=application(id), j=job(id);
    if (a?.status!=='completed'||!j) return;
    const canvas=document.createElement('canvas');
    canvas.width=960;canvas.height=1200;
    const ctx=canvas.getContext('2d');
    if (!ctx) return toast('Stamp export is unavailable in this browser.');
    const {ink,paper,path,name}=motif(j);
    ctx.fillStyle=paper;ctx.fillRect(0,0,960,1200);
    ctx.strokeStyle=ink;ctx.fillStyle=ink;ctx.lineWidth=2;
    ctx.strokeRect(36,36,888,1128);ctx.strokeRect(44,44,872,1112);
    function print(value,x,y,size,weight='normal',font='sans-serif',width=760){
      ctx.font=weight+' '+size+'px '+font;ctx.fillText(String(value),x,y,width);
    }
    function rule(y) {ctx.beginPath();ctx.moveTo(88,y);ctx.lineTo(872,y);ctx.stroke()}
    print('LARPd',86,134,48,'bold');ctx.textAlign='right';print('SHIFT  /  PASSPORT',872,128,24,'normal','monospace');ctx.textAlign='center';
    rule(167);
    ctx.lineWidth=2;
    for(let n=0;n<28;n++) {
      ctx.beginPath();
      for(let i=0;i<=720;i++) {
        const angle=i*Math.PI/360;
        const radius=158+16*Math.sin(12*angle+n*Math.PI/14)+n*0.9;
        const x=480+radius*Math.cos(angle),y=432+radius*Math.sin(angle);
        if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    ctx.save();ctx.translate(411,342);ctx.scale(5.8,5.8);ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=1.1;ctx.stroke(new Path2D(path));ctx.restore();
    print(name.toUpperCase(),480,534,25,'bold','monospace');
    print(j.title,480,766,68,'bold','serif');print(j.company,480,827,35);
    print(j.area,480,866,24,'normal','monospace');
    if(a.fieldNote) print('“'+a.fieldNote+'”',480,911,24,'italic','serif');
    rule(938);
    ctx.textAlign='left';print(day(j.date)+'  /  '+j.start+'–'+j.end,88,996,26,'normal','monospace',530);
    ctx.textAlign='right';print(earnings(j)+' zł gross',872,996,31,'bold','sans-serif',260);
    ctx.textAlign='left';print('ISSUED TO',88,1060,19,'normal','monospace');print(a.signedName||state.profile.name,88,1105,33,'bold','sans-serif',550);
    ctx.textAlign='right';print('DEMO EDITION',872,1105,20,'normal','monospace');
    canvas.toBlob(blob=>{
      if(!blob) return toast('Couldn’t create the stamp image.');
      const link=document.createElement('a'), url=URL.createObjectURL(blob);
      link.href=url;link.download='LARPd-stamp-'+j.id+'.png';document.body.appendChild(link);
      link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    },'image/png');
  }
  return {page,open,save};
})();
