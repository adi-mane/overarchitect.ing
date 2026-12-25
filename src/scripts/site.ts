type Req = { n: number; who: string; ask: string; part: string };
const root = document.documentElement, $ = (i: string) => document.getElementById(i), MAX = 15;
const reqs: Req[] = JSON.parse($('requests')!.textContent!);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, home = document.body.classList.contains('home');
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
let stage = +root.dataset.stage!, busy = false;

function set(n: number) {
  stage = n; root.dataset.stage = String(n);
  for (let i = 1; i <= MAX; i++) root.classList.toggle('s' + i, i <= n);
  try { localStorage.setItem('stage', String(n)); } catch {}
  if (new URLSearchParams(location.search).has('stage')) history.replaceState(null, '', location.pathname + location.hash);
  tell();
}
function tell() {
  const next = reqs[stage];
  if ($('ask-say') && next) $('ask-say')!.textContent = next.ask;
  const bar = $('bar-ask');
  if (bar) {
    if (next) bar.innerHTML = `<b>Request ${next.n} of ${MAX}.</b> `; else bar.innerHTML = '<b>Request 16.</b> ';
    bar.append(next ? `${next.who} ${next.n === 14 ? 'ask' : 'asks'}: “${next.ask}”` : 'Nobody in particular asks: “Could it just be a page with five links?”');
    document.querySelector<HTMLElement>('#bar .grant')!.hidden = !next;
    document.querySelector<HTMLElement>('#bar .back')!.className = next ? 'quiet back' : 'grant back';
    document.querySelector<HTMLElement>('#bar [data-act=all]')!.hidden = stage < 2;
  }
  document.querySelectorAll('.permit-say').forEach((e) => (e.textContent = next ? `${stage} of ${MAX} requests granted. Next: “${next.ask}”` : 'All 15 requests granted. This paragraph has not been altered.'));
  document.querySelectorAll<HTMLElement>('.records [data-r]').forEach((e) => e.classList.toggle('done', +e.dataset.r! <= stage));
  const rs = $('record-state'); if (rs) rs.textContent = stage ? `On your copy of the site, ${stage} of the 15 ${stage === 1 ? 'has' : 'have'} been granted.` : 'On your copy of the site, none has been granted yet.';
}
const centre = (e: Element) => e.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: e.getBoundingClientRect().height > innerHeight * .6 ? 'start' : 'center' });

async function grant() {
  if (busy || stage >= MAX) return;
  stopTour(); if (root.classList.contains('zoomed')) await near();
  const wasZero = stage === 0, y0 = $('page')!.getBoundingClientRect().top;
  const held = document.activeElement?.closest('[data-act]') || document.activeElement === document.body;
  if ($('after')) { $('after')!.hidden = true; root.classList.remove('finished'); }
  set(stage + 1);
  // Keep the page where the reader left it, then go and look at the new part.
  scrollBy(0, $('page')!.getBoundingClientRect().top - y0);
  const e = document.querySelector<HTMLElement>(`.part[data-n="${stage}"],.roof [data-n="${stage}"]`);
  const made = $('bar-made'); if (made) made.textContent = `Granted: ${reqs[stage - 1].part.toLowerCase()}.`;
  if (held) keep(); // the button that was pressed may no longer be there
  if (!home) { if (wasZero) scrollTo(0, 0); document.querySelectorAll<HTMLElement>(`[data-n="${stage}"]`).forEach(arrive); return; }
  if (!e) return;
  if (stage === 3) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); else if (stage === 11) $('page')!.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); else centre(e);
  arrive(e); // after the scroll target is taken, as the arrival moves the part
}
// Focus goes to the next thing that can be granted, or to the way back, or to the first request again.
function keep() {
  const s = stage === 0 ? '.ask0,#ask button' : home ? (stage < MAX ? '#bar [data-act=grant]' : '#bar [data-act=back]') : stage < MAX ? '.permit-grant' : '.permit [data-act=back]';
  document.querySelector<HTMLElement>(s)?.focus({ preventScroll: true });
}
function arrive(e: HTMLElement) { if (calm) return; e.classList.add('arrive'); e.addEventListener('animationend', (v) => v.target === e && e.classList.remove('arrive')); setTimeout(() => e.classList.remove('arrive'), 1200); }

// Zoom: the whole building on one screen. The world is scaled; the bar and the measurements are not.
const world = $('world')!; let y = 0;
async function far(pad = 0, least = 0) {
  $('world')!.inert = true; document.querySelector<HTMLElement>('.foot')!.inert = true;
  y = scrollY; const H = world.offsetHeight, room = innerHeight - pad - 90, s = Math.max(least, Math.min(1, room / H));
  world.style.transform = `translateY(${-y}px)`; root.classList.add('zoomed'); scrollTo(0, 0);
  void world.offsetHeight; world.style.transform = `translateY(76px) scale(${s})`;
  await wait(calm ? 0 : 920); return s;
}
// Out of the zoom at once, from any state. Every way back goes through here.
function unzoom(to = 0) {
  $('measure')!.hidden = true; root.classList.remove('zoomed'); world.style.transform = ''; world.inert = false; document.querySelector<HTMLElement>('.foot')!.inert = false; label(false); scrollTo(0, to);
}
async function near(to = y) {
  $('measure')!.hidden = true; world.style.transform = `translateY(${-to}px)`; await wait(calm ? 0 : 920);
  unzoom(to);
}
const label = (z: boolean) => { document.querySelector('#bar [data-act=all]')!.textContent = z ? 'Go back in' : 'See all of it'; };
async function all() {
  if (busy) return; busy = true;
  if (root.classList.contains('zoomed')) { await near(); busy = false; return; }
  const total = world.offsetHeight, page = $('page')!.offsetHeight; label(true);
  await far($('bar')!.offsetHeight); const m = $('measure')!; m.hidden = false;
  m.textContent = `The building: ${total.toLocaleString('en-GB')} pixels tall. The page in it: ${page.toLocaleString('en-GB')}.`; busy = false;
}

async function back() {
  if (busy || !stage) return; busy = true; stopTour();
  const was = stage, page = $('page')!;
  if (!home) {
    if (!calm) { const ps = [...document.querySelectorAll<HTMLElement>('.roof>[data-n],.side section,.side nav,.s-lift,.base>[data-n]')].filter((e) => e.offsetParent); await Promise.all(ps.map((e, i) => e.animate([{}, { transform: `translateY(${innerHeight * 1.3}px) rotate(${(i % 2 ? 1 : -1) * (12 + i * 5)}deg)` }], { duration: 850, delay: i * 45, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).finished)).then((as) => { set(0); as.forEach((a) => a.cancel()); }); } else set(0);
    scrollTo(0, 0); keep(); busy = false; return;
  }
  reset();
  if (calm) { unzoom(); set(0); scrollTo(0, 0); }
  else {
    if (!root.classList.contains('zoomed')) await far(0, .26); $('measure')!.hidden = true; label(false);
    root.classList.add('falling'); await wait(350);
    // The lowest parts go first, and take away what was holding up the rest. The page was never resting on any of it.
    const parts = [...document.querySelectorAll<HTMLElement>('#world .part,.notice')].filter((e) => e.offsetParent || e.classList.contains('lift')), H = world.offsetHeight;
    const pr = page.getBoundingClientRect(), s = pr.width / page.offsetWidth;
    const runs = parts.map((e, i) => { const r = e.getBoundingClientRect(), up = 1 - Math.min(1, r.bottom / innerHeight), side = i % 2 ? 1 : -1;
      return e.animate([{ transform: 'none' }, { transform: `translate(${side * 14 / s}px,0) rotate(${side * 3}deg)`, offset: .18 }, { transform: `translate(${side * (30 + (i * 37) % 90) / s}px,${(innerHeight * 1.25 - r.top) / s}px) rotate(${side * (35 + (i * 53) % 110)}deg)` }], { duration: 1250, delay: 60 + up * 1100 + (i % 3) * 60, easing: 'cubic-bezier(.45,0,.85,.55)', fill: 'forwards' }); });
    void H; await Promise.all(runs.map((a) => a.finished)); await wait(420);
    const a = page.getBoundingClientRect();
    set(0); runs.forEach((x) => x.cancel()); world.style.transition = 'none'; unzoom();
    const stop = $('stop')!; stop.style.visibility = 'hidden'; $('after')!.hidden = false; root.classList.add('finished'); $('after')!.style.opacity = '0';
    const b = page.getBoundingClientRect(), k = a.width / b.width;
    await page.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${k})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 1000, easing: 'cubic-bezier(.6,0,.15,1)' }).finished;
    root.classList.remove('falling'); world.style.transition = '';
    await ball(stop); $('after')!.animate([{ opacity: 0 }, { opacity: 1 }], 700); $('after')!.style.opacity = '';
  }
  root.classList.add('finished'); $('after')!.hidden = false; $('after')!.firstChild!.textContent = `${was === 1 ? 'The one addition has' : `All ${was} additions have`} been taken away. The page did not notice. `;
  $('after')!.focus({ preventScroll: true }); busy = false;
}
// The ball drops in, bounces along the line, and becomes the full stop.
async function ball(stop: HTMLElement) {
  const r = stop.getBoundingClientRect(), top = -r.top - 40; stop.style.visibility = ''; stop.style.zIndex = '9';
  const from = -Math.min(170, r.left - 30), at = (x: number, yy: number, o: number, easing = 'linear') => ({ transform: `translate(${x}px,${yy}px)`, offset: o, easing });
  const up = 'cubic-bezier(.2,.6,.5,1)', down = 'cubic-bezier(.5,0,.8,.4)';
  await stop.animate([at(from, top, 0, down), at(from, 0, .3, up), at(from * .72, -70, .44, down), at(from * .5, 0, .57, up), at(from * .36, -20, .65, down), at(from * .24, 0, .72, 'cubic-bezier(.2,.6,.3,1)'), at(5, 0, .92, 'ease-in-out'), at(0, 0, 1)], { duration: 2300 }).finished;
  stop.style.zIndex = '';
}

document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-act]'); if (!b) return;
  const a = b.dataset.act; if (a === 'grant') grant(); else if (a === 'back') back(); else if (a === 'all') all();
  else if (a === 'share') { const u = `${location.origin}/?stage=15`; navigator.clipboard?.writeText(u).then(() => (b.textContent = 'Copied'), () => (b.textContent = u)); setTimeout(() => (b.textContent = 'Copy a link to it'), 2500); }
});

// Tours. The second one is about the first one.
const T1: [string, string][] = [['#page', 'Stop 1. This is the page. It has five links.'], ['#p2', 'Stop 2. These are the same five links, as doors.'], ['#p4', 'Stop 3. This confirms that there are five.'], ['#p5', 'Stop 4. This tells you how to get to the places you have just been. That concludes the tour.']];
const T2: [string, string][] = [['#p7', 'Stop 1. This is where the tour begins.'], ['#tour-1', 'Stop 2. This is the button that begins it. That concludes the tour of the tour. A tour of this tour has been requested.']];
let tour: [string, string][] | null = null, at = 0;
function step() {
  document.querySelectorAll('.lit').forEach((e) => e.classList.remove('lit'));
  if (!tour || at >= tour.length) return stopTour();
  const e = document.querySelector(tour[at][0])!; e.classList.add('lit'); centre(e); $('guide-say')!.textContent = tour[at][1]; $('guide-next')!.textContent = at === tour.length - 1 ? 'Finish' : 'Next stop';
}
function start(t: [string, string][]) { tour = t; at = 0; root.classList.add('touring'); $('guide')!.hidden = false; step(); $('guide-next')!.focus({ preventScroll: true }); }
function stopTour() { if (!$('guide')) return; tour = null; root.classList.remove('touring'); $('guide')!.hidden = true; document.querySelectorAll('.lit').forEach((e) => e.classList.remove('lit')); }

const first = new Map(home ? ['consent-say', 'motion', 'archie-says', 'restore-say', 'set-say'].map((i) => [i, $(i)!.textContent!] as [string, string]) : []);
let m = 0, k = 0;
function reset() {
  ['--logo', '--lean'].forEach((v) => root.style.removeProperty(v)); root.classList.remove('rainy', 'night', 'serif');
  document.querySelectorAll<HTMLInputElement>('.settings input').forEach((i) => { i.checked = i.defaultChecked; if (i.type === 'range') i.value = i.defaultValue; });
  ($('set-all') as HTMLFieldSetElement).disabled = false; document.querySelector('.consent')!.classList.remove('up');
  first.forEach((t, i) => { $(i)!.textContent = t; }); m = 0; k = 0;
  const p = document.querySelector<HTMLElement>('.pause')!; p.closest('.ticker')!.classList.remove('held'); p.setAttribute('aria-pressed', 'false'); p.setAttribute('aria-label', 'Pause the news'); p.textContent = 'Pause';
  document.querySelector<HTMLDetailsElement>('.settings details')!.open = false;
}
// Shared by the home page and the slim building
document.querySelectorAll<HTMLButtonElement>('.consent .yes').forEach((b) => (b.onclick = () => { b.closest('.consent')!.classList.add('up'); $('consent-say')!.textContent = b.dataset.say!; }));
const motions = ['that the table be longer', 'that there be fewer motions', 'that Apologies be thanked for attending', 'that the previous vote be noted', 'that five is the right number of links', 'that the page be left alone, once it is finished', 'to adjourn, at the next meeting'];
if ($('vote')) $('vote')!.onclick = () => { const c = document.querySelector('.committee')!, say = $('motion')!, b = $('vote') as HTMLButtonElement; b.disabled = true; const t = motions[m++ % motions.length]; say.textContent = `Motion: ${t}.`; c.classList.add('voting'); setTimeout(() => { say.textContent = `Motion: ${t}. Carried, 6 to 0.`; c.classList.remove('voting'); b.disabled = false; }, 1500); };
const eyes = document.querySelectorAll<SVGGElement>('.pupil');
if (!calm) addEventListener('pointermove', (e) => eyes.forEach((p) => { const r = p.getBoundingClientRect(); if (!r.width) return; const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(9, d / 12); p.setAttribute('transform', `translate(${(dx / d) * k} ${(dy / d) * k})`); }), { passive: true });

if (home) {
  $('tour-1')!.onclick = () => start(T1); $('tour-2')!.onclick = () => start(T2);
  $('guide-next')!.onclick = () => { at++; step(); }; $('guide-stop')!.onclick = stopTour;
  const says = ['An arch stands up because every stone in it is trying to fall down. It has worked for some time.', 'The Paige Compositor had 18,000 parts. I have 24, and I am told that is plenty.', 'In Berlin, 750 screens wore out while showing nothing. I have been careful to blink.', 'The doors at the Sonnenberg took a day to close. I have no doors. I am all door.', 'The clock in Texas knows the time and will not say so unless it is wound. I respect that.', 'The safest thing on this site is a ball. It has never asked for a mascot.', 'I am Archie. I am load-bearing. I have not been told what the load is.'];
  $('archie-ask')!.onclick = () => { $('archie-says')!.textContent = says[k++ % says.length]; };
  const p = document.querySelector<HTMLElement>('.pause')!; p.onclick = () => { const h = p.closest('.ticker')!.classList.toggle('held'); p.setAttribute('aria-pressed', String(h)); p.textContent = h ? 'Resume' : 'Pause'; p.setAttribute('aria-label', h ? 'Resume the news' : 'Pause the news'); };
  const inp = (i: string) => $(i) as HTMLInputElement;
  inp('set-logo').oninput = () => root.style.setProperty('--logo', String(+inp('set-logo').value / 100)); inp('set-lean').oninput = () => root.style.setProperty('--lean', inp('set-lean').value + 'deg');
  for (const [i, c] of [['set-rain', 'rainy'], ['set-night', 'night'], ['set-serif', 'serif']]) inp(i).onchange = () => root.classList.toggle(c, inp(i).checked);
  inp('set-allow').onchange = () => { const on = inp('set-allow').checked; ($('set-all') as HTMLFieldSetElement).disabled = !on; $('set-say')!.textContent = on ? 'Settings are allowed.' : 'Settings are not allowed. This one is.'; };
  $('restore')!.onclick = () => { const c = document.querySelector('.copy')!; c.classList.remove('try'); void (c as any).getBoundingClientRect(); c.classList.add('try'); $('restore-say')!.textContent = 'Restored. No difference was found.'; };
  const go = (t: number) => scrollTo({ top: t, behavior: calm ? 'auto' : 'smooth' }); $('lift-up')!.onclick = () => go(0); $('lift-down')!.onclick = () => go(document.body.scrollHeight);
  const floor = () => { if (stage < 11 || root.classList.contains('zoomed')) return; const g = $('page')!.getBoundingClientRect(), d = innerHeight / 2; $('floor')!.textContent = g.top > d ? String(Math.ceil((g.top - d) / 260)) : g.bottom < d ? 'B' + Math.ceil((d - g.bottom) / 260) : 'G'; };
  addEventListener('scroll', floor, { passive: true }); floor();
} else {
  document.querySelectorAll<HTMLElement>('[data-size]').forEach((b) => (b.onclick = () => { root.style.setProperty('--read', { '-1': '1.12rem', '0': '1.3rem', '1': '1.55rem' }[b.dataset.size!]!); }));
  addEventListener('scroll', () => root.style.setProperty('--read-p', String(scrollY / Math.max(1, document.body.scrollHeight - innerHeight))), { passive: true });
}
tell();
