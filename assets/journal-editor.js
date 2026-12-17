/* After Hours is a single-browser journal. A post has one stable id per completed shift. */
function journalIsSaved(id) {
  return state.social.saved.includes(id);
}
function journalToggleSave(id,button) {
  if (!socialPostExists(id)) return;
  const save = !journalIsSaved(id);
  state.social.saved = save ? [id,...state.social.saved] : state.social.saved.filter(item=>item!==id);
  persist();
  if (state.social.filter === 'saved') {
    render();
    document.querySelector('.journal-save, [onclick*="socialFilter"][aria-pressed="true"]')?.focus({preventScroll:true});
  } else {
    button.setAttribute('aria-pressed',String(save));
    button.setAttribute('aria-label',save?'Remove saved post':'Save post');
    button.title=save?'Remove saved post':'Save post';
  }
  toast(save?'Post saved.':'Removed from Saved.');
}

function journalPublished(id) { return state.social.posts.find(p=>p.jobId===id) }
function journalEdit(id) { composeSocial(id,true) }
function draftFor(a,post) {
  return state.social.drafts[a.jobId] || {
    caption:post?.caption ?? a.fieldNote ?? '',
    layout:post?.layout || 'photo',
    pay:post?.pay != null, company:!!post?.company, goal:!!post?.goal
  };
}
function composeSocial(id,editing=false) {
  if(state.role!=='worker') return;
  const existing = journalPublished(id);
  if(existing && !editing) {
    state.social.filter='mine';modal.close();go('afterhours');return;
  }
  const eligible = completedLore().filter(a=>editing?a.jobId===id && existing:!journalPublished(a.jobId));
  if(!eligible.length) {
    const hasStamps = completedLore().length>0;
    openModal(`<h2>${hasStamps?'Every shift has a note.':'Your first field note'}</h2><p>${hasStamps?'You’ve posted all your completed shifts. You can edit them in My posts.':'Finish a demo shift to write about it in After Hours.'}</p><button class="button full" onclick="modal.close();${hasStamps?"go('afterhours');socialFilter('mine')":"go('shifts')"}">${hasStamps?'My posts':'Open shift passport'}</button>`);
    return;
  }
  const a=eligible.find(item=>item.jobId===id)||eligible.slice().sort((x,y)=>(state.social.drafts[y.jobId]?.updatedAt||0)-(state.social.drafts[x.jobId]?.updatedAt||0))[0];
  const d=draftFor(a,editing?existing:null);
  const check=(name,label)=>`<label class="jc-checkbox"><input type="checkbox" name="${name}" ${d[name]?'checked':''}>${label}</label>`;
  openModal(`<div class="jc-editor"><small class="jc-imprint">After Hours</small><h2 tabindex="-1">${editing?'Edit your post':'Write a field note'}</h2>
  <form data-job="${a.jobId}" data-edit="${editing}" oninput="journalSaveDraft(this)" onchange="journalSaveDraft(this)" onsubmit="journalPreview(event)">
    <label class="input-label" for="socialShift">Completed shift</label>
    <select id="socialShift" name="shift" onchange="composeSocial(Number(this.value))" ${editing?'disabled':''}>${eligible.map(item=>`<option value="${item.jobId}" ${item.jobId===a.jobId?'selected':''}>${esc(job(item.jobId).title)} · ${day(job(item.jobId).date)}${state.social.drafts[item.jobId]?' · Draft':''}</option>`).join('')}</select>
    <label class="input-label" for="socialCaption">Your caption</label>
    <textarea id="socialCaption" name="caption" rows="3" maxlength="280" required placeholder="What stayed with you after the shift?">${esc(d.caption)}</textarea>
    <div class="jc-count"><small>${state.social.drafts[a.jobId]?'Draft saved on this device':''}</small><output>${d.caption.length}/280</output></div>
    <fieldset class="jc-format"><legend>Format</legend>${[['photo','Photo'],['note','Text only']].map(([value,label])=>`<label><input type="radio" name="layout" value="${value}" ${d.layout===value?'checked':''}>${label}</label>`).join('')}</fieldset>
    <fieldset class="jc-include"><legend>Include in post</legend>${check('company','Employer name')}${check('pay','Gross earnings')}${check('goal','Dream progress')}</fieldset>
    <button class="button full" type="submit">Preview post ${icon('arrow')}</button>
  </form></div>`);
  modal.scrollTop=0;
}
function journalSaveDraft(form) {
  const d = {
    updatedAt:Date.now(), caption:form.elements.caption.value, layout:form.elements.layout.value,
    company:form.elements.company.checked, pay:form.elements.pay.checked, goal:form.elements.goal.checked
  };
  state.social.drafts[form.dataset.job]=d;
  form.querySelector('output').textContent=d.caption.length+'/280';
  form.querySelector('.jc-count small').textContent='Draft saved on this device';
  persist();
  return d;
}
function journalMakePost(id,d,original) {
  const j=job(id),a=application(id);
  const goal=larpGoals[state.larp.goal]||larpGoals[0];
  const target=goal.price*(goal.currency==='USD'?state.larp.usdRate:1);
  return {...original,id:'shift-'+id,jobId:id,name:original?.name||state.profile.name,persona:original?.persona||activeTitle(),
    title:j.title,category:j.category,company:d.company?j.company:'',caption:d.caption.trim(),layout:d.layout,
    pay:d.pay?Number(earnings(j)):null,points:a.employerRating?a.larpEarned||0:null,
    goal:d.goal?(original?.goal||goal.name):'',percent:d.goal?(original?.goal?original.percent:Math.round(completedGross()/target*1000)/10):0,
    createdAt:original?.createdAt||Date.now()};
}
function journalPreview(e) {
  e.preventDefault();
  const form=e.target,id=Number(form.dataset.job),editing=form.dataset.edit==='true';
  const d=journalSaveDraft(form);
  if(!d.caption.trim()){form.elements.caption.focus();return toast('Add a caption to preview your post.')}
  const p=journalMakePost(id,d,journalPublished(id));
  openModal(`<section class="jc-preview"><small class="jc-imprint">After Hours</small><h2 tabindex="-1">Post preview</h2>
    ${socialPost(p,true)}
    <p class="jc-private">This demo feed stays on this device.</p>
    <div class="jc-actions"><button class="button light" onclick="composeSocial(${id},${editing})">Back to edit</button>
    <button class="button" onclick="journalPublish(${id},${editing})">${editing?'Save changes':'Post to After Hours'}</button></div></section>`);
  modal.scrollTop=0;modal.querySelector('h2').focus({preventScroll:true});
}
function journalPublish(id,editing) {
  const d=state.social.drafts[id],a=application(id),existing=journalPublished(id);
  if(state.role!=='worker'||!a||a.status!=='completed'||!job(id)||!d?.caption.trim()||d.caption.length>280||editing!==!!existing)return;
  const p=journalMakePost(id,d,existing);
  if(existing)Object.assign(existing,p);
  else state.social.posts.unshift(p);
  delete state.social.drafts[id];
  state.social.filter='mine';persist();modal.close();go('afterhours');toast(editing?'Post updated.':'Posted to your local journal.');
}
