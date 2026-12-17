/* Image choices are illustrative. Titles and rates always come from the shift itself. */
function fieldPhoto(j) {
  const title = String(j?.title || '').toLowerCase();
  let scene = 'work';
  if (/fashion|stylist|showroom/.test(title)) scene = 'retail';
  else if (/gallery|art handler|museum|exhibition/.test(title)) scene = 'gallery';
  else if (/warehouse|packer|picker|shelf|clean|parcel|inventory|stock|dishwash|delivery/.test(title)) scene = 'work';
  else if (/barista|café|coffee|breakfast|bakery|espresso/.test(title) || j?.scene === 'cafe') scene = 'coffee';
  else if (j?.category === 'Events' || j?.scene === 'event') scene = 'event';
  else if (j?.category === 'Retail' || j?.scene === 'retail') scene = 'retail';
  return 'assets/field/' + scene + '.webp';
}

let coverIndex = 0;
function coverShifts() {
  return [2,1,3].map(job).filter(Boolean);
}
function selectFieldCover(index) {
  const panel = document.querySelector('.field-intro-cover');
  if (!panel) return;
  const items = panel.querySelectorAll('button');
  if (!items[index]) return;
  const old=items[coverIndex];
  coverIndex = index;
  const step=document.querySelector('.cover-step');
  step.textContent=String(index+1).padStart(2,'0');
  if(old && old!==items[index])glass.moveSelection(panel,old,items[index]);
  items.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  document.querySelectorAll('.opening-visual img').forEach((img,i)=>img.classList.toggle('is-current',i===index));
}
function fieldIntro() {
  const shifts = coverShifts();
  return `<div class="opening-visual" aria-hidden="true">
    ${shifts.map((j,i)=>`<img src="${fieldPhoto(j)}" alt="" class="${i===coverIndex?'is-current':''}" fetchpriority="${i===coverIndex?'high':'low'}">`).join('')}
  </div>
  <div class="ob-copy field-intro-copy">
    <div class="opening-location">${icon('pin')} Warsaw, Poland</div>
    <h1 tabindex="-1"><span><b>Pick up a shift.</b></span><span><em>Try on a life.</em></span></h1>
    <p class="ob-lead">Find a shift that fits your schedule.<br>The backstory is up to you.</p>
    <div class="ob-actions">
      <button class="button ob-cta optical lens" onclick="obNext()">Get started ${icon('arrow')}</button>
      <button class="field-hiring optical lens" onclick="closeOnboarding('employer')">I'm hiring instead</button>
    </div>
    <div class="demo-caption"><span>University demo · Fictional shifts</span><span>Use sample data only</span>
      <button type="button" onclick="demoNotice()">Privacy &amp; feedback</button>
    </div>
  </div>
  <div class="cover-controls">
  <section class="field-intro-cover optical lens" aria-label="Preview a workplace">
    ${shifts.map((j,i)=>`<button aria-label="${esc(j.category)}" aria-description="${esc(j.company)}, ${j.rate} zł per hour" aria-pressed="${i===coverIndex}" onclick="selectFieldCover(${i})">
      <img src="${fieldPhoto(j)}" alt="">
      <span><strong>${esc(j.company)}</strong><small><span>${esc(j.category)} · </span>${j.rate} zł/h</small></span>
    </button>`).join('')}
  </section>
  <div class="cover-pagination">
    <span class="cover-count" aria-live="polite"><b class="cover-step">${String(coverIndex+1).padStart(2,'0')}</b><i></i>${String(shifts.length).padStart(2,'0')}</span>
    <button class="optical lens" aria-label="Previous workplace" onclick="selectFieldCover((coverIndex+${shifts.length}-1)%${shifts.length})">${icon('back')}</button>
    <button class="optical lens" aria-label="Next workplace" onclick="selectFieldCover((coverIndex+1)%${shifts.length})">${icon('arrow')}</button>
  </div></div>`;
}

/* Let returning demo players renew the offer dates without rewriting their history. */
function fieldRefreshPrompt() {
  const today = dayOffset(0);
  const oldDays = state.profile.days.length && state.profile.days.every(day => day < today);
  const oldOffers = state.jobs.some(j => j.date < today && !application(j.id));
  if (!state.profile.available || state.search || state.filter !== 'All shifts' || !(oldDays || oldOffers)) return '';
  return `<section class="panel field-renew"><h2>Pick up this week’s edition.</h2><p>Bring open sample listings up to date and add today and tomorrow to your available days.</p><button class="button" onclick="fieldRefreshWeek()">Refresh my demo week</button></section>`;
}
function fieldRefreshWeek() {
  const today = dayOffset(0);
  const fixtures = new Map([...initialJobs,...larpJobs,...everydayJobs,...backstageOffers].map(j=>[j.id,j]));
  for (const offer of state.jobs) {
    const sample = fixtures.get(offer.id);
    if (sample && !application(offer.id) && offer.date < today) offer.date = sample.date;
  }
  state.profile.days = [...new Set([...state.profile.days,today,dayOffset(1)])].sort();
  render();
  toast('Your demo week is ready.');
}

// These are the narrator's lines. Keep them out of agreements, pay and matching.
// Matching by original title also leaves renamed historical listings alone.
const shiftLines = new Map([
  ['Barista for a day','I know the CEO’s oat milk order.','I manage a highly liquid portfolio. Mostly flat whites.'],
  ['Event crew wanted','I’m on the list. I’m also holding it.','I decide who gets a wristband. The power is extraordinary.'],
  ['A fresh retail shift','They trust me with the good linen.','I advise private clients on their summer residences. Mostly towels.'],
  ['Warehouse order picker','My step count is now a business expense.','I moved more product before lunch than most startups do in a year.'],
  ['Supermarket shelf restocker','I gave the good tomatoes eye level.','I decide which brands get seen in Warsaw. Aisle six is fully booked.'],
  ['Office cleaning assistant','I’ve seen what happens after a strategy meeting.','One sweep and the entire board had a clean slate.'],
  ['Dishwashing shift','Every plate in this place goes through me.','I’m the last person in the kitchen to sign off on the tasting menu.'],
  ['Parcel sorting assistant','I know what’s going where.','I oversee regional expansion. Today we broke into Łódź.'],
  ['Laundry folding assistant','I can fold a fitted sheet. References available.','I run a family office. We specialize in generational linen.'],
  ['Grocery order packer','I know who’s hosting tonight.','My clients trust me to choose their avocados. Some things you can’t delegate twice.'],
  ['Cafeteria counter assistant','I see the whole company at lunch.','I’ve had the entire senior management team queue for my opinion on the soup.'],
  ['Stockroom inventory helper','The missing two were behind the other six.','I found discrepancies in the books. We have eleven more mugs than we thought.'],
  ['Film-set runner','I made the final credits. Almost.','The director asked for me by name. We were out of sparkling water.'],
  ['Fashion showroom assistant','I know what everyone’s wearing next spring.','I moved the entire autumn collection to Paris. That’s what we call the back rail.'],
  ['Listening-bar host','I can get you a table near the left speaker.','I curate the room. Someone else, technically, chooses the records.'],
  ['Design fair welcome crew','I was the first installation people saw.','I granted 412 people access to contemporary design. Two came back for the bathroom.'],
  ['Hotel breakfast assistant','The croissants are still warm on my watch.','International guests depend on my judgment. We went with scrambled.'],
  ['Parcel sorting shift','Somewhere, a birthday depends on this box.','I personally redirected a shipment bound for the capital. The label was upside down.'],
  ['Supermarket shelf restock','The yogurt is in chronological order.','I manage a rolling portfolio of short-term dairy assets.'],
  ['Office reception cover','Everyone says good morning to me first.','I put two directors in a room together. They’d booked it on Tuesday.'],
  ['Café counter cover','I know which pastry sells out by ten.','I arranged a private sale of the last almond croissant.'],
  ['Stockroom assistant','I know what’s coming before it hits the floor.','The buyer and I count on each other. I do the counting.'],
  ['Conference badge desk','I gave three people their first job titles.','I made someone a managing partner this morning. It took one reprint.'],
  ['Community venue setup','I’m responsible for the seating plan.','I brought sixty people to the table. Then I folded it.'],
  ['Gallery opening host','I spent the evening discussing a blank wall.','A collector asked what I thought of the piece. I said it was blocking the exit.'],
  ['Supercar launch concierge','I handed the keys to someone who handed over the keys.','I work with a very select group of drivers. They all have to spell their surname for me.'],
  ['Rooftop listening-party host','My office has a view of the skyline.','I have a permanent position on the top floor. Until midnight.']
].map(([title,aside,role])=>[title,{aside,role}]));
