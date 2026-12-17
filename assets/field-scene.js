/* Short fictional scenes. They mint a field note only when the worker finishes the shift. */
const shiftScene = (() => {
  const scenes = {
    coffee: {
      place:'At the counter', title:'The queue turns a corner.',
      prompt:'Cups line the counter. The barista has the drinks covered, but the next customer can’t tell where to order. Your teammate looks up. Where do you go?',
      choices:[
        ['Work the front of the line','You greet the arrivals in pairs. By the time the milk pitcher empties, everybody knows where to stand.','I turned a queue into a welcome.'],
        ['Run the pickup counter','You call the drink names and make eye contact. Cups leave the counter, and the queue starts moving again.','I kept the right cups moving.']
      ]
    },
    event: {
      place:'At the venue',title:'Doors in five.',
      prompt:'The room is ready. At the entrance, two guests are looking for check-in. Across the lobby, a handwritten sign has slipped sideways. Your teammate can take one side.',
      choices:[
        ['Meet the first guests','You wave them over, check their names and point out the room. When the doors open, they know exactly where to go.','I was the first hello at the door.'],
        ['Fix the wayfinding','You straighten the sign and turn it toward the entrance. The next group finds check-in before anyone has to ask.','My sign did the talking.']
      ]
    },
    stock: {
      place:'On the stock floor',title:'One last delivery.',
      prompt:'The delivery is checked in. Two things would make the next hour easier for the crew: clear labels on the new stock, or a head start on the next picking list.',
      choices:[
        ['Label the new arrivals','Your teammate can see the sizes from the aisle. The first request comes in and the right box is already in sight.','I made the right box easy to find.'],
        ['Sort the picking list','You group the next requests by shelf. Your teammate does one lap of the room and comes back with a full basket.','I saved the crew a second lap.']
      ]
    },
    shop: {
      place:'On the shop floor',title:'The window is working.',
      prompt:'The window display has brought a few people inside. One visitor is looking around for help while another is trying to see the pieces at the back of the display.',
      choices:[
        ['Welcome the visitor','You ask what caught their eye. They point to a piece in the window, and you help them find it inside.','I connected the window to the shop floor.'],
        ['Give the display some space','You move one stand and turn a piece toward the aisle. A visitor spots the detail they came in to see.','I gave the details room to show.']
      ]
    },
    service: {
      place:'With the service team',title:'A table opens up.',
      prompt:'The lunchtime rush is easing. The next guests are arriving just as the team needs a fresh stack of glasses. Your teammate offers to handle whichever task you leave.',
      choices:[
        ['Welcome the next guests','You guide the group to the newly cleared table. They settle in while the team finishes resetting the counter.','I found a place for the next arrival.'],
        ['Restock the service station','You bring clean glasses to the counter. When the next orders come in, the team has what it needs.','I kept the next round within reach.']
      ]
    },
    general: {
      place:'With the crew',title:'Time for the handoff.',
      prompt:'The next teammate is about to start. They need a quick sense of what is finished and where the remaining supplies are kept. You have a minute before the changeover.',
      choices:[
        ['Walk them through the space','You take a quick lap together. On the way back they point out the supplies themselves, ready for the next task.','I showed the next person around.'],
        ['Write a handover note','You leave a short checklist and the location of the supplies. Your teammate picks it up and gets straight to work.','I left a good handover.']
      ]
    }
  };
  function sceneFor(j) {
    if (/barista|coffee|café|cafe/i.test(j.title+' '+j.company)) return scenes.coffee;
    if (/clean|laundry|folding/i.test(j.title)) return scenes.general;
    if (/warehouse|parcel|stock|inventory|pack(ing|er)|sorting/i.test(j.title)) return scenes.stock;
    return ({Events:scenes.event,Retail:scenes.shop,Hospitality:scenes.service})[j.category] || scenes.general;
  }
  function canPlay(id) { return state.role==='worker' && application(id)?.status==='signed' && Boolean(job(id)); }
  function intro(id) {
    if(!canPlay(id)) return '';
    return `<button class="button full fs-try" onclick="shiftScene.play(${id})">Play an on-shift scene ${icon('arrow')}</button><p class="fs-optional">Optional · About one minute · Includes a collectible field note</p>`;
  }
  function play(id,choiceIndex) {
    if(!canPlay(id)) return;
    const j=job(id), scene=sceneFor(j), choice=scene.choices[choiceIndex];
    const body=choice ? `<p class="fs-prompt">${esc(choice[1])}</p>
      <figure class="fs-note"><figcaption>Your field note</figcaption><blockquote>${esc(choice[2])}</blockquote></figure>
      <button class="button full" onclick="shiftScene.finish(${id},${choiceIndex})">Finish &amp; keep field note ${icon('check')}</button>
      <button class="text-button fs-exit" onclick="shiftScene.play(${id})">Try the other choice</button>` :
      `<p class="fs-prompt">${esc(scene.prompt)}</p><div class="fs-choices">${scene.choices.map(([action],i)=>`<button onclick="shiftScene.play(${id},${i})">${esc(action)} ${icon('arrow')}</button>`).join('')}</div>
      <button class="text-button fs-exit" onclick="completeShift(${id})">Skip scene &amp; finish shift</button>`;
    openModal(`<article class="fs-panel"><div class="fs-top"><span class="fs-label">On shift · Demo scene</span><span>${esc(j.company)}</span></div>
      <h2 tabindex="-1">${esc(choice?choice[0]:scene.title)}</h2><p class="fs-place">${esc(scene.place)}</p>${body}</article>`);
    modal.querySelector('h2').focus({preventScroll:true});
  }
  function finish(id,choiceIndex) {
    if(!canPlay(id)) return;
    const choice=sceneFor(job(id)).choices[choiceIndex];
    if(!choice) return;
    application(id).fieldNote=choice[2];
    completeShift(id);
  }
  return {intro,play,finish};
})();
