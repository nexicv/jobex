// The tray is ephemeral. Only the worker inbox owns persistent decision state.
const noticeStack = (() => {
  const host = document.getElementById('notices');
  const body = host.querySelector('.stack-open');
  const title = body.querySelector('strong');
  const subtitle = body.querySelector('small');
  const count = body.querySelector('.stack-count');
  const close = host.querySelector('.stack-close');
  const live = document.getElementById('noticeStatus');
  const pending = [];
  let items = [], timer, lastPage, lastRole, hovered = false;

  function enabled() {
    return state.replyPreviews ?? (state.inboxDot !== false);
  }
  function clear() {
    clearTimeout(timer);
    items = [];
    hovered = false;
    host.hidden = true;
    live.textContent = '';
  }
  function expire() {
    clearTimeout(timer);
    if (!host.hidden && !host.contains(document.activeElement) && !hovered) {
      timer = setTimeout(clear, items.length > 1 ? 4400 : 3400);
    }
  }
  function position() {
    // Place the stack on the photo below its controls, clear of the category filters.
    host.removeAttribute('data-on-photo');
    host.removeAttribute('data-compact');
    if (!matchMedia('(max-width:900px)').matches || state.page !== 'discover') return;
    const tools = document.querySelector('#swipeCard .field-photo-tools');
    if (!tools) return;
    const top = document.querySelector('.app-bar').getBoundingClientRect().bottom + 3;
    const row = tools.getBoundingClientRect();
    const photoTop = row.bottom + 8;
    const caption = document.querySelector('#swipeCard .field-caption');
    // On short cards the photo gap may be smaller than the three layers.
    // Dock an icon and count between the two controls instead of covering the job.
    if (host.dataset.kind !== 'message' && row.top >= top - 8 && caption &&
        caption.getBoundingClientRect().top - row.bottom < 70) {
      const start = tools.querySelector('.role-preview').getBoundingClientRect().right;
      const end = tools.querySelector('.field-bookmark').getBoundingClientRect().left;
      host.setAttribute('data-compact','');
      host.style.setProperty('--stack-middle', ((start + end) / 2) + 'px');
      host.style.setProperty('--stack-top', (row.top + window.scrollY) + 'px');
    } else if (photoTop > top && photoTop < innerHeight - 155) {
      host.setAttribute('data-on-photo','');
      host.style.setProperty('--stack-top', (photoTop + window.scrollY) + 'px');
    }
  }
  function add(item) {
    items = [item, ...items.filter(other => other.key !== item.key)].slice(0, 30);
    const total = items.length;
    title.textContent = item.title;
    subtitle.textContent = item.company || '';
    subtitle.hidden = !item.company;
    body.querySelector('.stack-symbol').innerHTML = icon(item.symbol);
    count.textContent = total > 1 ? '+' + (total - 1) : '';
    count.hidden = total < 2;
    host.dataset.depth = Math.min(3, total);
    host.dataset.kind = item.kind;
    position();
    host.hidden = false;
    const label = [item.title, item.company].filter(Boolean).join(' · ');
    live.textContent = total > 1 ? total + ' updates. Latest: ' + label : label;
    body.setAttribute('aria-label', total > 1 ? 'View all ' + total + ' updates' : label);
    if (!reduceMotion.matches) {
      body.getAnimations().forEach(a => a.cancel());
      body.animate([{opacity:.25, transform:'translateY(5px)'}, {opacity:1,transform:'none'}],
        {duration:220, easing:'cubic-bezier(.15,.83,.17,1)'});
    }
    expire();
  }
  function decision(jobId, kind) {
    if (!enabled()) return;
    pending.push({jobId, kind});
    sync();
  }
  function sync() {
    if (state.page !== lastPage || state.role !== lastRole) clear();
    lastRole = state.role;
    lastPage = state.page;
    if (!enabled() || (state.role === 'worker' && state.page === 'matches')) pending.length = 0;
    if (state.role !== 'worker' || state.page === 'assistant' || modal.open ||
        document.body.classList.contains('ob-open') || document.hidden) return;
    if (!host.hidden && !pending.length) position();
    for (const {jobId,kind} of pending.splice(0)) {
      const offer = job(jobId);
      if (!offer) continue;
      const matched = kind === 'accepted';
      add({key:'job-'+jobId, jobId, kind, symbol:matched?'check':'clock',
        title:matched?'It’s a match':'Shift filled', company:offer.company});
    }
  }
  function openDecision(id) {
    go('matches');
    const a = application(id);
    if (a && a.status !== 'declined' && a.status !== 'applied') chat(id);
  }
  body.addEventListener('click', () => {
    const list = items;
    clear();
    if (list.length === 1 && list[0].jobId) return openDecision(list[0].jobId);
    openModal(`<h2>Updates</h2><div class="stack-list">${list.map(item => {
      if (!item.jobId) return `<p>${esc(item.title)}</p>`;
      return `<button data-shift="${Number(item.jobId)}"><span>${esc(item.title)}
        <small>${esc(item.company)} · ${esc(job(item.jobId).title)}</small></span>${icon('arrow')}</button>`;
    }).join('')}</div>`);
    for (const button of modal.querySelectorAll('[data-shift]')) {
      button.onclick = () => { modal.close(); openDecision(Number(button.dataset.shift)); };
    }
  });
  close.addEventListener('click', clear);
  host.addEventListener('keydown', e => { if (e.key === 'Escape') clear(); });
  host.addEventListener('pointerenter', e => { if(e.pointerType==='mouse'){hovered=true;clearTimeout(timer)} });
  host.addEventListener('pointerleave', () => {hovered=false;expire()});
  host.addEventListener('focusin', () => clearTimeout(timer));
  host.addEventListener('focusout', () => queueMicrotask(expire));
  window.addEventListener('resize', () => { if (!host.hidden) position(); });
  document.getElementById('modal').addEventListener('close', sync);
  document.addEventListener('visibilitychange', sync);
  return {decision, sync, enabled, clear,
    message(text) { add({key:'text-'+text, title:text, kind:'message', symbol:'spark'}); }
  };
})();
