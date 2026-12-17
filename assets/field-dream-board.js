/* The ticket uses completed gross pay; LARP points are a separate unlock balance. */
let fieldDreamGroup = 'All';
function fieldBudgetPLN(amount) {
  return amount.toLocaleString('en-GB',{maximumFractionDigits:2})+' zł';
}
function fieldGoalOptions(group, selected) {
  const groups = group==='All'?['Experiences','Objects']:[group];
  const selectedIsVisible = groups.includes(larpGoals[selected]?.group);
  const placeholder = selectedIsVisible?'':'<option value="" selected disabled>Choose a dream…</option>';
  return placeholder+groups.map(name=>`<optgroup label="${name}">${larpGoals.map((goal,index)=>goal.group===name?
    `<option value="${index}" ${index===selected?'selected':''}>${esc(goal.name)} · ${dreamCost(goal)}</option>`:'').join('')}</optgroup>`).join('');
}
function filterDreamCatalog(button) {
  const group = button.dataset.group;
  fieldDreamGroup = group;
  document.querySelectorAll('.dream-collections button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  document.getElementById('dreamChoice').innerHTML=fieldGoalOptions(group,state.larp.goal);
}
function fieldDreamBoard() {
  const goal = larpGoals[state.larp.goal] || larpGoals[0];
  const fx = goal.currency==='USD'?state.larp.usdRate:1;
  const low = goal.price*fx, high=(goal.high||goal.price)*fx;
  const gross = completedGross(), toLow=Math.max(0,low-gross), toHigh=Math.max(0,high-gross);
  const percent = gross/low*100;
  const percentText = percent>0&&percent<0.1?'&lt;0.1':(Math.floor(percent*10)/10).toLocaleString('en-GB',{maximumFractionDigits:1});
  const remaining = low!==high && toLow!==toHigh?
    `${fieldBudgetPLN(toLow)}–${fieldBudgetPLN(toHigh)}`:fieldBudgetPLN(toLow);
  const starting = goal.high||goal.plus;
  const points = state.larp.points;
  const gates = larpJobs.slice().sort((a,b)=>a.larpGate-b.larpGate);
  const next = gates.find(j=>j.larpGate>points);
  const groups = ['All','Experiences','Objects'];
  if (fieldDreamGroup !== goal.group) fieldDreamGroup='All';
  return `<section class="field-board" aria-labelledby="dream-board-title">
    <div class="dream-board-heading"><h1 id="dream-board-title">Dream <em>board.</em></h1>
      <button type="button" class="button light small" onclick="shareShift(null)">${icon('spark')} Preview story</button></div>
    <div class="dream-ticket">
      <div class="dream-face foil"><span class="dream-kicker">${icon('bookmark')} Your dream · ${goal.group==='Objects'?'Object':'Experience'}</span>
        <h2>${esc(goal.name)}</h2><p class="dream-persona">${esc(goal.persona)}</p>
        <div class="dream-track-label"><strong>${percentText}%</strong><span>of ${starting?'starting estimate':'demo budget'}</span></div>
        <div class="dream-track" aria-hidden="true"><i style="width:${Math.min(100,percent)}%"></i></div></div>
      <div class="dream-stub"><dl><div><dt>Completed gross pay</dt><dd>${fieldBudgetPLN(gross)}</dd></div>
        <div><dt>Estimated budget</dt><dd>${dreamCost(goal)}</dd></div>
        <div><dt>${goal.high?'To budget range':goal.plus?'To starting estimate':'Remaining gross pay'}</dt><dd>${remaining}${goal.plus&&goal.high?'+':''}</dd></div></dl>
        <button type="button" class="dream-browse" onclick="go('discover')">Find shifts ${icon('arrow')}</button>
        <button type="button" class="dream-plan" onclick="go('payday')">Plan my shifts</button></div>
    </div>
    <div class="dream-settings">
      <section id="dreamPicker" class="dream-catalog"><label for="dreamChoice">Choose your dream</label>
        <div class="dream-collections" role="group" aria-label="Dream categories">${groups.map(group=>`<button type="button" data-group="${group}" aria-pressed="${group===fieldDreamGroup}" onclick="filterDreamCatalog(this)">${group}</button>`).join('')}</div>
        <select id="dreamChoice" onchange="setLarpGoal(Number(this.value))">${fieldGoalOptions(fieldDreamGroup,state.larp.goal)}</select>
        <details><summary>Budget &amp; currency</summary><p>Budgets are illustrative. Progress compares completed gross pay with the selected budget, before taxes and expenses. A range uses its lower price for the percentage. A + means the final cost can be higher. The hourly jet charter covers one hour.</p>
        <form onsubmit="setDreamRate(event)"><label class="input-label" for="dreamRate">Demo zł per US dollar</label>
          <div class="dream-fx"><input id="dreamRate" name="rate" type="number" min="0.01" max="100" step="0.01" required value="${state.larp.usdRate}"><button class="button light small">Update rate</button></div></form></details>
      </section>
      <div class="dream-wallet"><span class="dream-kicker">${icon('spark')} LARP balance</span><strong>${points.toLocaleString('en-GB')} <small>points</small></strong>
        <p>${next?`<b>${(next.larpGate-points).toLocaleString('en-GB')} more</b> to unlock ${esc(next.title)}.`:'All three LARP job tiers unlocked.'}</p>
        <button type="button" class="text-button" onclick="document.querySelector('.larp-jobs')?.scrollIntoView({block:'start'})">See unlocks →</button></div>
    </div></section>`;
}
