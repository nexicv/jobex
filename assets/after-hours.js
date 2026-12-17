/* After Hours: local demo posts and account navigation. No external publishing. */
const socialExamples = [
  {id:'demo-ola',name:'Ola Nowak',persona:'Associate Curator of Immaculate Vibes',title:'Gallery opening host',company:'AFTER HOURS Gallery',category:'Events',caption:'Three hours discussing art. Four hours carrying chairs. Culture is heavy.',pay:240,points:150,goal:'Leica M6',percent:18,tone:'gallery'},
  {id:'demo-lena',name:'Lena Lis',persona:'Temporary keeper of the stage keys',title:'Event crew wanted',company:'Studio Praga',category:'Events',caption:'The last thing you hear after a show is someone winding a cable. Somehow that was my favorite part.',pay:null,points:100,goal:'',percent:0,layout:'note'},
  {id:'demo-max',name:'Max Zieliński',persona:'Chief Officer of Moving Things Around',title:'Warehouse order picker',company:'BOXDAY Fulfillment',category:'Retail',caption:'Winter arc, episode 04. The boxes do not lift themselves.',pay:272,points:100,goal:'Weekend away',percent:104,tone:'warehouse'},
  {id:'demo-iza',name:'Iza Kowalska',persona:'Junior Vice President of Espresso',title:'Barista for a day',company:'MOKO Coffee',category:'Hospitality',caption:'First shift done. Accidentally became a morning person.',pay:null,points:100,goal:'Moleskine notebook',percent:62,tone:'coffee'},
  {id:'demo-ania',name:'Ania Wilk',persona:'Director of Looking Booked',title:'Fashion showroom assistant',company:'OFFLINE Showroom',category:'Events',caption:'Hung the burgundy jacket in the window. An hour later someone came in wearing almost the same one.',pay:null,points:150,goal:'',percent:0}
];
function initSocial(){
  if(!state.social||typeof state.social!=='object')state.social={};
  if(!Array.isArray(state.social.posts))state.social.posts=[];
  if(!state.social.likes||typeof state.social.likes!=='object'){
    state.social.likes={};
    for(const [id,reaction] of Object.entries(state.social.reactions||{}))if(reaction)state.social.likes[id]=true;
  }
  if(!state.social.comments||typeof state.social.comments!=='object')state.social.comments={};
  if(!state.social.awards||typeof state.social.awards!=='object')state.social.awards={};
  if(!Array.isArray(state.social.saved))state.social.saved=[];
  if(!state.social.drafts || typeof state.social.drafts!=='object')state.social.drafts={};
  if(!['everyone','mine','saved'].includes(state.social.filter))state.social.filter='everyone';
}
function renderAccountHeader(){
  const worker=document.getElementById('workerRole'),employer=document.getElementById('employerRole');
  worker.textContent='Worker';employer.textContent='Hiring';
  worker.title='Demo role: looking for work';employer.title='Demo role: hiring';
  worker.setAttribute('aria-label','Demo role: looking for work');employer.setAttribute('aria-label','Demo role: hiring');
  let host=document.getElementById('accountActions');
  if(!host){host=document.createElement('div');host.id='accountActions';document.querySelector('header').appendChild(host)}
  const updates=state.inboxDot!==false && Array.isArray(state.inbox)?state.inbox.filter(n=>!n.seen).length:0;
  if(!host.firstElementChild){
    host.innerHTML=`<button class="account-inbox optical" onclick="go('matches')">${icon('chat')}<span class="account-dot" hidden></span></button><button class="account-avatar" aria-label="Open profile and settings" aria-haspopup="dialog" onclick="accountMenu()"></button>`;
  }
  const inbox=host.querySelector('.account-inbox');
  inbox.hidden=state.role!=='worker';
  inbox.setAttribute('aria-label',updates?'Inbox, '+updates+(updates===1?' new update':' new updates'):'Inbox');
  inbox.querySelector('.account-dot').hidden=!updates;
  host.querySelector('.account-avatar').textContent=initials(state.profile.name);
}
function accountGo(page,view){modal.close();if(view)state.larp.profileView=view;go(page)}
function accountMenu(){openModal(`<span class="eyebrow">YOUR CORNER</span><h2>${esc(state.profile.name)}</h2><p class="panel-note">${esc(activeTitle())}</p><div class="account-menu">${state.role==='worker'?`<button onclick="accountGo('profile','preferences')">${icon('user')} Profile, skills & availability</button><button onclick="accountGo('profile','achievements')">${icon('spark')} Achievements</button><button onclick="accountGo('backstage')">${icon('heart')} Backstage membership <small>${state.backstage.active?'Demo active':'Explore'}</small></button><button onclick="accountGo('payday')">${icon('chart')} Payday Lab</button>`:''}<button onclick="toggleTheme();accountMenu()">${icon(currentTheme()==='light'?'sun':'moon')} Appearance <small>${currentTheme()==='light'?'Light':'Dark'}</small></button><button onclick="glass.toggle();accountMenu()" aria-pressed="${glass.enabled()}" ${glass.systemSolid()?'disabled':''}>${icon('cards')} Glass effects <small>${glass.systemSolid()?'Off in system settings':glass.enabled()?'On':'Off'}</small></button><button onclick="notificationSettings()">${icon('chat')} Notification preferences</button><button onclick="demoSettings()">${icon('sliders')} Demo controls</button></div>`)}
function togglePreviews(button) {
  state.replyPreviews=!noticeStack.enabled();
  if (!state.replyPreviews) {noticeStack.clear();noticeStack.sync()}
  button.setAttribute('aria-checked',String(state.replyPreviews));
  button.textContent='Reply previews '+(state.replyPreviews?'on':'off');
  persist();
}
function toggleInboxDot(button){
  state.replyPreviews=noticeStack.enabled();
  state.inboxDot=state.inboxDot===false;
  button.setAttribute('aria-checked',String(state.inboxDot));
  button.textContent='Inbox dot '+(state.inboxDot?'on':'off');
  persist();
  renderAccountHeader();
}
function notificationSettings(){openModal(`<h2>Notification preferences</h2>
  <p>New replies stack together. Tap the stack to read them. Your inbox keeps every decision, even with previews off.</p>
  <button class="button light full" style="margin-bottom:10px" role="switch" aria-label="Show reply previews" aria-checked="${noticeStack.enabled()}" onclick="togglePreviews(this)">Reply previews ${noticeStack.enabled()?'on':'off'}</button>
  <button class="button light full" style="margin-bottom:10px" role="switch" aria-label="Show inbox dot" aria-checked="${state.inboxDot!==false}" onclick="toggleInboxDot(this)">Inbox dot ${state.inboxDot===false?'off':'on'}</button>
  <button class="button full" role="switch" aria-checked="${state.backstage.alerts}" onclick="state.backstage.alerts=!state.backstage.alerts;persist();notificationSettings()">Backstage demo alerts: ${state.backstage.alerts?'on':'off'}</button><p class="panel-note">In-app demo only. No push messages or emails are sent.</p><button class="text-button" onclick="accountMenu()">← Back to your profile menu</button>`)}
function demoSettings(){openModal(`<h2>Demo controls</h2><p>Try both sides of a shift, or start fresh.</p><div class="account-menu"><button onclick="modal.close();setRole('${state.role==='worker'?'employer':'worker'}')">Switch to ${state.role==='worker'?'employer':'worker'}</button><button onclick="modal.close();setRole('worker');go('larp');document.querySelector('.larp-admin').open=true;document.querySelector('.larp-admin').scrollIntoView()">Adjust LARP points</button><button onclick="modal.close();openOnboarding()">Replay intro</button><button onclick="demoNotice()">Privacy &amp; feedback</button><button onclick="resetDialog()">Reset all demo data</button></div>`)}
function socialFilter(value){
  if(state.social.filter===value)return;
  state.social.filter=value;
  render();
  main.querySelector('.journal-post,.journal-empty')?.classList.add('filter-arrive');
  main.querySelector('.journal-tabs [aria-pressed="true"]')?.focus({preventScroll:true});
}
function socialPostExists(id){return [...state.social.posts,...socialExamples].some(p=>p.id===id)}
function socialAwardTotal(id){return Number(state.social.awards[id]?.points)||0}
function awardSocialDialog(id){const p=socialExamples.find(x=>x.id===id);if(!p)return;const previous=socialAwardTotal(id);if(previous){openModal(`<span class="eyebrow">LORE RECOGNIZES LORE</span><h2>You awarded ${previous} LARP points.</h2><p>To ${esc(p.name)} for “${esc(p.title)}”.</p><p class="panel-note">One award per post. Saved in this browser only.</p><button class="button full" onclick="modal.close()">Done</button>`);return}const balance=state.larp.points;openModal(`<span class="eyebrow">LORE RECOGNIZES LORE</span><h2>Give ${esc(p.name.split(' ')[0])} their flowers.</h2><p>Your available balance: <b>${balance.toLocaleString()} LP</b></p><form onsubmit="awardSocialPoints(event,'${esc(id)}')"><fieldset class="award-options"><legend>Choose points to send</legend>${[10,25,50,100].map((n,i)=>`<label><input type="radio" name="points" value="${n}" ${i===0&&balance>=n?'checked':''} ${balance<n?'disabled':''} required onchange="updateAwardPreview(this.value)"><span>${n} LP</span></label>`).join('')}</fieldset><p id="awardBalancePreview" role="status">${balance>=10?`Send 10 LP · ${balance-10} LP remaining`:'You need at least 10 LP to send an award.'}</p><p class="panel-note">Awards come out of your LARP points balance and may reduce your unlocked job tiers. One award per post; no self-awards. Local demo only.</p><button class="button full" style="margin-top:20px" type="submit" ${balance<10?'disabled':''}>Confirm & send points</button>${balance<10?'<button type="button" class="text-button" onclick="modal.close();go(\'larp\')">Go to LARP points →</button>':''}</form>`)}
function updateAwardPreview(value){const n=Number(value),el=document.getElementById('awardBalancePreview');if(el)el.textContent=`Send ${n} LP · ${state.larp.points-n} LP remaining`}
function awardSocialPoints(e,id){e.preventDefault();const p=socialExamples.find(x=>x.id===id),points=Number(new FormData(e.target).get('points'));if(!p||![10,25,50,100].includes(points)||socialAwardTotal(id))return;if(!Number.isFinite(state.larp.points)||state.larp.points<points){awardSocialDialog(id);return}state.larp.points-=points;state.social.awards[id]={points,from:state.profile.name,to:p.name,createdAt:Date.now(),debited:true};persist();render();openModal(`<div class="rating-celebration"><span class="eyebrow">APPRECIATION DELIVERED</span><div class="rating-success" aria-hidden="true">✦</div><h2>+${points} LARP points</h2><p>For ${esc(p.name)}. A strong contribution to the lore.</p><p><b>${points} LP sent · ${state.larp.points.toLocaleString()} LP remaining</b></p><p class="panel-note">Your award and updated balance are saved in this browser.</p><button class="button full" onclick="modal.close()">Back to After Hours</button></div>`)}
function toggleSocialLike(id){if(!socialPostExists(id))return;state.social.likes[id]=!state.social.likes[id];persist();const button=document.getElementById('like-'+id);if(button){button.setAttribute('aria-pressed',String(state.social.likes[id]));button.classList.toggle('active',state.social.likes[id]);button.innerHTML=socialLikeLabel(id)}}
function socialLikeLabel(id){const liked=!!state.social.likes[id];return `${icon('heart')} ${liked?'Liked':'Like'} <span class="social-like-count" aria-live="polite">${liked?1:0}</span>`}
function socialComments(id){const comments=state.social.comments[id];return Array.isArray(comments)?comments:[]}
function socialCommentList(id){const comments=socialComments(id);return comments.length?comments.map(c=>`<div class="social-comment"><span class="avatar">${esc(initials(c.name))}</span><div><b>${esc(c.name)}</b><p>${esc(c.text)}</p></div></div>`).join(''):'<p class="panel-note">No comments yet. Start the conversation.</p>'}
function socialEngagement(p) {
  const id = esc(p.id);
  const own = state.social.posts.some(post => post.id === p.id);
  const liked = !!state.social.likes[p.id];
  const awarded = socialAwardTotal(p.id);
  return `<div class="journal-actions social-engagement">
    <button id="like-${id}" class="social-like" data-post-id="${id}" aria-pressed="${liked}" onclick="toggleSocialLike(this.dataset.postId)">${socialLikeLabel(p.id)}</button>
    <button id="comment-toggle-${id}" aria-expanded="false" aria-controls="comments-${id}" data-post-id="${id}" onclick="toggleSocialComments(this.dataset.postId)">${icon('chat')} Comments <span id="comment-count-${id}">${socialComments(p.id).length}</span></button>
    ${own?'':`<button id="award-${id}" class="social-award" data-post-id="${id}" onclick="awardSocialDialog(this.dataset.postId)">${icon('spark')} ${awarded?awarded+' LP awarded':'Award LP'}</button>`}
    <button class="journal-save" type="button" aria-pressed="${journalIsSaved(p.id)}" data-post-id="${id}" aria-label="${journalIsSaved(p.id)?'Remove saved post':'Save post'}" title="${journalIsSaved(p.id)?'Remove saved post':'Save post'}" onclick="journalToggleSave(this.dataset.postId,this)">${icon('bookmark')}</button>
  </div><section id="comments-${id}" class="social-comments" aria-label="Comments on ${esc(p.title)}" hidden>
    <div id="comment-list-${id}">${socialCommentList(p.id)}</div>
    <form class="social-comment-form" data-post-id="${id}" onsubmit="addSocialComment(event,this.dataset.postId)">
      <label class="input-label" for="comment-input-${id}">Add a comment</label><textarea id="comment-input-${id}" name="comment" required maxlength="500" rows="2"></textarea>
      <div class="social-comment-footer"><small>500 characters max</small><button class="button small" type="submit">Post comment</button></div><p class="social-comment-status" role="status"></p>
    </form></section>`;
}
function toggleSocialComments(id){const section=document.getElementById('comments-'+id),button=document.getElementById('comment-toggle-'+id);if(!section||!button)return;section.hidden=!section.hidden;button.setAttribute('aria-expanded',String(!section.hidden));if(!section.hidden){
    const input=document.getElementById('comment-input-'+id);
    input?.focus({preventScroll:true});
    input?.scrollIntoView({block:'nearest',behavior:reduceMotion.matches?'instant':'smooth'});
  }}
function addSocialComment(e,id){e.preventDefault();if(!socialPostExists(id))return;const form=e.target,text=String(new FormData(form).get('comment')||'').trim();if(!text||text.length>500){form.querySelector('[role=status]').textContent='Write a comment between 1 and 500 characters.';return}if(!Array.isArray(state.social.comments[id]))state.social.comments[id]=[];state.social.comments[id].push({name:state.profile.name,text,createdAt:Date.now()});persist();document.getElementById('comment-list-'+id).innerHTML=socialCommentList(id);document.getElementById('comment-count-'+id).textContent=String(socialComments(id).length);form.reset();form.querySelector('[role=status]').textContent='Comment saved.';form.querySelector('textarea').focus({preventScroll:true})}
function similarSocialJobs(category){state.filter=category;state.search='';go('discover')}
function socialPost(p,preview=false,lead=false) {
  const completed = application(p.jobId);
  const points = completed?.employerRating ? completed.larpEarned : p.points;
  const percent = Number(p.percent) || 0;
  const photo = fieldPhoto({title:p.title,category:p.category});
  const note = p.layout==='note';
  const own = completed && state.social.posts.some(post=>post.id===p.id);
  const caption = String(p.caption || '');
  const titleId = 'post-title-'+esc(p.id);
  return `<article class="journal-post social-post${lead?' journal-lead':''}${note?' journal-note':''}${preview?' journal-preview':''}" ${preview?'':`aria-labelledby="${titleId}"`}>
    <div class="journal-spread">
      ${note?'':`<div class="journal-photo"><img src="${esc(photo)}" alt="" loading="${lead||preview?'eager':'lazy'}" width="1320" height="880"></div>`}
      <div class="journal-story">
        <p class="journal-shift">${esc(p.title)}${p.company?` <span> / </span> ${esc(p.company)}`:''}</p>
        <h2 class="social-caption journal-caption${caption.length>125?' journal-long-caption':''}" ${preview?'':`id="${titleId}"`}>${esc(caption)}</h2>
        <div class="journal-byline"><div class="journal-initial" aria-hidden="true">${esc(initials(p.name))}</div><div><b>${esc(p.name)}</b>${p.persona?`<small>${esc(p.persona)}</small>`:''}</div></div>
        <div class="journal-facts social-stats">
          ${p.pay!=null?`<span><b>${esc(p.pay)} zł</b> gross</span>`:''}
          <span>${points==null?'Shift reward pending':`<b>${esc(points)} LP</b> earned`}</span>
          ${p.goal?`<span class="journal-goal"><i style="--progress:${Math.max(0,Math.min(100,percent))}%" aria-hidden="true"></i><b>${esc(percent)}%</b> of ${esc(p.goal)}</span>`:''}
        </div>
      </div>
    </div>
    ${preview?'':`<div class="journal-response">${socialEngagement(p)}
      <div class="journal-links">
      ${own?`<button class="journal-similar" data-job-id="${esc(p.jobId)}" onclick="journalEdit(Number(this.dataset.jobId))">Edit post</button>
      <button class="journal-similar" data-job-id="${esc(p.jobId)}" onclick="journalExportPost(Number(this.dataset.jobId))">Save image</button>`:''}
      <button class="journal-similar" type="button" data-category="${esc(p.category)}" onclick="similarSocialJobs(this.dataset.category)">Find similar shifts ${icon('arrow')}</button>
      </div></div>`}
  </article>`;
}
function afterhours() {
  const all=[...state.social.posts,...socialExamples];
  const filter=state.social.filter;
  const posts=filter==='mine'?state.social.posts:filter==='saved'?all.filter(p=>journalIsSaved(p.id)):all;
  const filters=[['everyone','Community'],['mine','My posts'],['saved','Saved']];
  return `<section class="journal" aria-label="After Hours">
    <div class="journal-head"><div><h1>After <em>Hours.</em></h1><p>Field notes from the end of a shift.</p></div>
      <button class="journal-write" onclick="composeSocial()">${icon('plus')} Write a post</button></div>
    <div class="journal-nav"><div class="journal-tabs" role="group" aria-label="Feed filter">${filters.map(([id,label])=>`<button aria-pressed="${filter===id}" onclick="socialFilter('${id}')">${label}</button>`).join('')}</div>
      <span class="journal-count">${posts.length} ${posts.length===1?'post':'posts'}</span></div>
    ${posts.length?posts.map((post,i)=>socialPost(post,false,i===0)).join(''):`<div class="journal-empty"><h2>${filter==='saved'?'No saved posts yet.':'Your first field note.'}</h2><p>${filter==='saved'?'Use the bookmark on a post to keep it here.':'Write about a completed shift to add it to your journal.'}</p>
      <button class="button light" onclick="${filter==='saved'?"socialFilter('everyone')":"go('shifts')"}">${filter==='saved'?'Browse the community':'View my shifts'}</button></div>`}
    <p class="journal-local">Local demo · Community examples are fictional. Your posts and activity stay in this browser.</p>
  </section>`;
}
const shareBeforeSocial=shareShift;
shareShift=function(id){shareBeforeSocial(id);if(state.role==='worker'&&id&&application(id)?.status==='completed'){const button=document.createElement('button');button.className='button full';button.style.marginTop='10px';button.textContent='Post to After Hours →';button.onclick=()=>composeSocial(id);modal.appendChild(button)}};
