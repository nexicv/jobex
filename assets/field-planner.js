/* Weighted interval scheduling with a work-minute budget. Inputs have already
   passed the same availability, access and confirmed-shift checks as manual picks. */
function fieldShiftPlan(offers, target, minuteBudget) {
  const sorted = offers.slice().sort((a,b) =>
    a.date.localeCompare(b.date) || a.end.localeCompare(b.end) || a.id-b.id);
  const empty = {pay:0, commute:0, job:null, prior:null};
  // Each prefix holds the best gross pay for every reachable duration.
  const prefixes = [new Map([[0,empty]])];
  for (const [i,j] of sorted.entries()) {
    const next = new Map(prefixes[i]);
    let compatible = i;
    while (compatible > 0 && planClash(sorted[compatible-1],j)) compatible--;
    const duration = minutes(j.end)-minutes(j.start);
    const gross = Number(earnings(j));
    for (const [used,plan] of prefixes[compatible]) {
      const total = used+duration;
      if (total > minuteBudget) continue;
      const pay = plan.pay+gross;
      const commute = plan.commute+j.commute;
      const other = next.get(total);
      if (!other || pay > other.pay || (pay === other.pay && commute < other.commute)) {
        next.set(total,{pay,commute,job:j,prior:plan});
      }
    }
    prefixes.push(next);
  }
  let best = empty;
  let bestTime = 0;
  for (const [used,plan] of prefixes[sorted.length]) {
    const reaches = plan.pay >= target;
    const bestReaches = best.pay >= target;
    if (reaches && (!bestReaches || used < bestTime) ||
        !bestReaches && !reaches && (plan.pay > best.pay || plan.pay === best.pay && used < bestTime)) {
      best=plan;
      bestTime=used;
    }
  }
  const itinerary = [];
  for (let plan=best;plan.job;plan=plan.prior) itinerary.push(plan.job);
  return itinerary.reverse();
}
