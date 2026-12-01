(() => {
  const C = window.CONTENT;
  const DEMOS = window.DEMOS || {};
  const BOT = window.BOT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const make = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
  const hash = (s) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7); };
  const hostOf = (u) => { try { return new URL(u).host.replace(/^www\./, ''); } catch { return u; } };
  const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '');
  console.assert(seg(5, 0, 10) === 0.5 && seg(-1, 0, 10) === 0 && seg(11, 0, 10) === 1 && seg(1, 1, 1) === 1, 'seg() self-check');

  const svg = (d, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    folder: '<path d="M4 19V6.5A1.5 1.5 0 0 1 5.5 5h3.8l2 2h6.2A1.5 1.5 0 0 1 19 8.5V10"/><path d="M4 19l2.3-7.1A1.5 1.5 0 0 1 7.7 11H20a.9.9 0 0 1 .85 1.2L18.7 18a1.5 1.5 0 0 1-1.4 1z"/>',
    bubble: '<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    term: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7 10l3 2.5L7 15M12.5 15H17"/>',
    trophy: '<path d="M8 4.5h8v5a4 4 0 0 1-8 0zM8 6.5H5.5a2.5 2.5 0 0 0 2.6 3.5M16 6.5h2.5a2.5 2.5 0 0 1-2.6 3.5M12 13.5V17M8.5 20h7M10 17h4"/>',
    chev: '<path d="M7 10l5 5 5-5"/>',
    out: '<path d="M8 16L16 8M9.5 8H16v6.5"/>',
    check: '<path d="M5.5 12.5l4 4 9-9"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M21 15.5l-5-5L6 20"/>',
    send: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    wave: '<path d="M5 10.5v3M8.5 8v8M12 5.5v13M15.5 8v8M19 10.5v3"/>',
    github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    linkedin: '<path d="M16 8.5a5.5 5.5 0 0 1 5.5 5.5v6.5h-3.7V14a1.8 1.8 0 0 0-3.6 0v6.5h-3.7V14A5.5 5.5 0 0 1 16 8.5z"/><path d="M2.5 9.5h3.7v11H2.5z"/><circle cx="4.35" cy="4.6" r="1.9"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5a13 13 0 0 1 0 17M12 3.5a13 13 0 0 0 0 17"/>',
  };

  const still = BOT.still;
  const shell = $('#shell'), main = $('#main'), home = $('#home'), view = $('#view');
  const stage = $('#stage'), feed = $('#feed'), col = $('#col');
  const cue = $('#cue'), cwrap = $('#cwrap'), hero = $('#hero'), form = $('#composer'), hint = $('#hint'), sugg = $('#sugg'), down = $('#down');
  const scripted = $('#scripted'), typed = $('#typed'), ph = $('#ph'), ccaret = $('#ccaret'), ask = $('#ask'), go = $('#go');
  const DISCLAIMER = 'rahul-1 is a script, not a model. Rahul wrote every answer.';
  const VOICE = "Voice is off. rahul-1 can only read what Rahul wrote.";

  const toastEl = $('#toast');
  let toastT = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 2600);
  }

  // ---- shared pieces ------------------------------------------------------------------
  // A tool call: spinner -> check, output rows appear as t goes 0..1.
  function tool(verbing, verbed, arg, rows = [], meta = '') {
    const el = make('tool', `<div class="tool-h"><span class="ic"></span><span class="vb"></span><code>${esc(arg)}</code><span class="meta">${esc(meta)}</span></div><div class="tool-o"></div>`);
    const ic = $('.ic', el), vb = $('.vb', el), out = $('.tool-o', el);
    const rs = rows.map((r) => out.appendChild(make('row', r)));
    return {
      el,
      update(t) {
        const done = t >= 1;
        ic.className = done ? 'ic ok' : 'ic spin';
        ic.innerHTML = done ? svg(I.check, 15) : '';
        vb.textContent = done ? verbed : verbing;
        const k = Math.ceil(seg(t, 0.15, 0.95) * rs.length);
        rs.forEach((r, i) => (r.hidden = i >= k));
        out.hidden = k === 0;
      },
    };
  }

  // Fake image generation: shimmer, then a blurred copy that resolves top-down under a scan line.
  function gen(inner, ratio) {
    const el = make('gen', `<div class="g-blur" aria-hidden="true">${inner}</div><div class="g-sharp">${inner}</div><div class="g-noise"></div><div class="g-edge"></div><div class="g-label"><span class="spin"></span><span>Creating image</span></div>`);
    if (ratio) el.style.aspectRatio = ratio;
    const [blur, sharp, noise, edge, label] = el.children;
    return {
      el,
      update(t) {
        const b = seg(t, 0.16, 1), r = b * 118;
        blur.style.opacity = seg(t, 0.1, 0.3);
        blur.style.filter = `blur(${24 - 12 * b}px) saturate(1.2)`;
        sharp.style.webkitMaskImage = sharp.style.maskImage = `linear-gradient(180deg, #000 ${r - 18}%, transparent ${r}%)`;
        edge.style.top = `${r - 13}%`;
        edge.style.opacity = b > 0 && b < 1 ? 1 : 0;
        noise.style.opacity = 0.5 * (1 - b);
        label.style.opacity = t < 1 ? 1 : 0;
        label.lastChild.textContent = b < 0.01 ? 'Creating image' : b < 0.6 ? 'Adding detail' : 'Almost there';
      },
    };
  }
  // "Generative UI": a skeleton card that builds itself, items sliding in one by one as t goes 0..1.
  function genUI(file, inner) {
    const el = make('ui', `<div class="ui-h"><span class="spin"></span><span class="ui-l"></span><code>${esc(file)}</code></div><div class="ui-c"><div class="ui-skel"><i></i><i></i><i></i></div><div class="ui-b">${inner}</div></div>`);
    const spin = $('.ui-h .spin', el), lbl = $('.ui-l', el), skel = $('.ui-skel', el), items = $$('[data-i]', el);
    return {
      el,
      update(t) {
        const done = t >= 1;
        spin.hidden = done;
        lbl.textContent = done ? 'Built a view' : 'Building a view';
        skel.style.opacity = 1 - seg(t, 0.2, 0.4);
        const n = items.length, w = 0.55 / n;
        items.forEach((it, i) => {
          const k = seg(t, 0.35 + i * w, 0.35 + (i + 1) * w + 0.08);
          it.style.opacity = k;
          it.style.transform = `translateY(${(1 - k) * 12}px) scale(${0.97 + 0.03 * k})`;
        });
        el.classList.toggle('built', done);
      },
    };
  }
  const imgHTML = (src, alt = '', focus = '') => `<img src="${esc(src)}" alt="${esc(alt)}"${focus ? ` style="object-position:${esc(focus)}"` : ''} loading="lazy">`;

  const userMsg = (q) => { const m = make('msg user', '<div class="bubble"></div>'); m.firstChild.textContent = q; return m; };
  // An assistant turn: a small animated face (or Rahul's photo) in the gutter, the reply beside it.
  function aiMsg(kind, name = '', role = '') {
    const el = make('msg ai', `<div class="av"></div><div class="mb">${name ? `<p class="who">${esc(name)}${role ? ` <span>${esc(role)}</span>` : ''}</p>` : ''}</div>`);
    let bot = null;
    if (kind === 'me') $('.av', el).innerHTML = `<img src="${esc(C.photo.src)}" alt="">`;
    else { bot = BOT.make(kind, { track: false }); $('.av', el).appendChild(bot.el); }
    return { el, body: $('.mb', el), bot };
  }
  const linkIcon = (l) => I[l.icon] || (/github\.com/.test(l.href) ? I.github : /^mailto:/.test(l.href) ? I.mail : I.globe);
  const linkList = (ls) => make('links', ls.map((l) => `<a class="lk" href="${esc(l.href)}"${ext(l.href)}><span class="lk-i">${svg(linkIcon(l), 16)}</span><span class="lk-t"><b>${esc(l.label)}</b><small>${esc(l.sub || l.href.replace(/^(https?:\/\/(www\.)?|mailto:)/, ''))}</small></span>${svg(I.out, 15)}</a>`).join(''));
  const projLinks = (p) => [...(p.link ? [{ href: p.link }] : []), ...(p.links || [])]
    .map((l) => ({ href: l.href, label: l.label || (/github\.com/.test(l.href) ? 'GitHub' : hostOf(l.href)) }));

  // Time-based playback (chats). ctl.skip finishes everything at once.
  const tween = (ms, fn, ctl) => new Promise((res) => {
    const t0 = performance.now();
    const step = (now) => { const t = ctl.skip ? 1 : clamp((now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
  const wait = (ms, ctl) => (ctl.skip ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
  const NOSKIP = { skip: false };

  // ---- sidebar status dots ----------------------------------------------------------------
  const dotEls = {}, runs = {};
  const dots = (key) => (dotEls[key] ||= $$(`[data-run="${CSS.escape(key)}"]`));
  const mark = (key, on) => dots(key).forEach((e) => e.classList.toggle('run', on));
  const run = (key, d) => { runs[key] = Math.max(0, (runs[key] || 0) + d); mark(key, runs[key] > 0); };

  // ======================================================================================
  // HOME: scroll is the clock. Each step owns a slice of the scroll track and renders from
  // its local progress t (0..1). Nothing runs on timers, so scrolling back un-generates it.
  // ======================================================================================
  const steps = [];
  const add = (id, weight, el, update, host = col) => { if (el) host.appendChild(el); steps.push({ id, weight, update, last: -1 }); };

  function streamer(host, parts) {
    const ps = parts.map(() => host.appendChild(make('txt', '', 'p')));
    const caret = make('caret', '', 'span');
    const total = parts.reduce((n, p) => n + p.length, 0);
    return (t) => {
      let left = Math.round(t * total), lastShown = null;
      parts.forEach((p, i) => {
        const n = clamp(left, 0, p.length);
        ps[i].textContent = p.slice(0, n);
        ps[i].hidden = n === 0;
        if (n > 0) lastShown = ps[i];
        left -= p.length;
      });
      if (lastShown && t < 1) lastShown.appendChild(caret);
    };
  }
  const say = (parts) => { const el = make('stream'); return [el, streamer(el, parts)]; };

  add('type', 3, null, () => {}); // drawn by chrome(): the question types into the composer
  const um = userMsg(C.question);
  add('send', 1.2, um, (t) => (um.hidden = t === 0));

  // one assistant turn holds everything rahul-1 "does": thinking, tool calls, text, an image
  const reply = aiMsg('r1'), r1 = reply.bot, rb = reply.body;
  const th = rb.appendChild(make('thinking', '<span></span>'));
  add('think', 1.6, reply.el, (t) => {
    reply.el.hidden = t === 0;
    th.firstChild.textContent = t >= 1 ? 'Thought for 3 seconds' : 'Thinking';
    th.classList.toggle('live', t < 1);
  });

  const ta = tool('Reading', 'Read', 'about.md', [`# ${esc(C.name)}`, ...C.facts.map((f) => `- ${esc(f)}`)], `${C.facts.length + 1} lines`);
  add('about', 2, ta.el, (t) => { ta.el.hidden = t === 0; ta.update(t); }, rb);

  const [ab, abUp] = say(C.about);
  add('aboutText', Math.max(3, C.about.join('').length / 38), ab, (t) => { ab.hidden = t === 0; abUp(t); }, rb);

  const pg = gen(imgHTML(C.photo.src, C.photo.alt), '1 / 1');
  const pf = make('photo', `<figcaption>${esc(C.photo.file)}</figcaption>`, 'figure');
  pf.prepend(pg.el);
  add('photo', 6, pf, (t) => { pf.hidden = t === 0; pg.update(t); }, rb);

  const [tg, tgUp] = say([`What he reaches for: ${C.tags.join(', ')}.`]);
  add('tags', 1.6, tg, (t) => { tg.hidden = t === 0; tgUp(t); }, rb);

  const tn = tool('Running', 'Ran', 'git log --author=rahul --since="1 month ago"', C.now.map((s) => `<span class="h">${hash(s)}</span>${esc(s)}`), `${C.now.length} commits`);
  add('nowTool', 1.2 + C.now.length * 0.5, tn.el, (t) => { tn.el.hidden = t === 0; tn.update(t); }, rb);
  const un = genUI('now.tsx', `<p class="ui-t" data-i>Right now</p>${C.now.map((x) => `<div class="ui-now" data-i><span class="live"><i></i>in progress</span><b>${esc(x)}</b><span class="bar"><i></i></span></div>`).join('')}`);
  add('now', 2.5 + C.now.length * 0.5, un.el, (t) => { un.el.hidden = t === 0; un.update(t); }, rb);

  const tw = tool('Searching', 'Searched', 'wins.txt', C.wins.map((w) => `<span class="y">${esc(w.year || '----')}</span><b>${esc(w.what)}</b>${esc(w.where)}${w.note ? ` <span class="n">· ${esc(w.note)}</span>` : ''}`), `${C.wins.length} matches`);
  add('winsTool', 1.2 + C.wins.length * 0.4, tw.el, (t) => { tw.el.hidden = t === 0; tw.update(t); }, rb);
  const uw = genUI('wins.tsx', `<p class="ui-t" data-i>Trophy shelf</p><div class="ui-wins">${C.wins.map((w, i) => `<div class="ui-win${i === 0 ? ' lead' : ''}" data-i>${i === 0 ? svg(I.trophy, 26) : ''}<span class="y">${esc(w.year || '')}</span><b>${esc(w.what)}</b><span>${esc(w.where)}</span>${w.note ? `<small>${esc(w.note)}</small>` : ''}</div>`).join('')}</div>`);
  add('wins', 2.5 + C.wins.length * 0.5, uw.el, (t) => { uw.el.hidden = t === 0; uw.update(t); }, rb);

  const [eb, ebUp] = say(C.ending);
  add('ending', Math.max(3, C.ending.join('').length / 30), eb, (t) => { eb.hidden = t === 0; ebUp(t); }, rb);

  // the twist, still inside the chat: the human joins the thread
  const sys = make('sys', `<span>${esc(C.name)} joined the chat</span><small>${esc(C.outro.kicker)}</small>`);
  add('joined', 1.4, sys, (t) => (sys.hidden = t === 0));
  const me = aiMsg('me', C.name, 'not a model');
  const hello = make('', C.outro.hello).textContent; // outro.hello may hold <em>; the chat shows it as plain text
  const [ob, obUp] = say([hello, C.outro.line]);
  const ol = linkList(C.links.slice(0, 3).map((l) => ({ ...l, sub: l.handle })));
  me.body.append(ob, ol);
  add('outro', Math.max(3, (hello + C.outro.line).length / 30), me.el, (t) => { me.el.hidden = t === 0; obUp(t); ol.hidden = t < 1; });

  let total = 0;
  for (const s of steps) { s.start = total; total += s.weight; s.end = total; }
  const byId = Object.fromEntries(steps.map((s) => [s.id, s]));
  const T = (id) => Math.max(0, byId[id].last);
  const homeDone = () => T('outro') >= 1;

  const HOME_HERO = 'What do you want to know about Rahul?';
  const HOME_SUGG = [
    [I.user, `Who is ${C.name}?`, 'aboutText'],
    [I.term, 'What is he building right now?', 'now'],
    [I.trophy, 'What has he won?', 'wins'],
  ].map(([ic, text, jump]) => `<a class="sg" href="#/" data-jump="${jump}">${svg(ic, 20)}<span>${esc(text)}</span></a>`).join('')
    + `<a class="sg" href="#/work">${svg(I.folder, 20)}<span>Show me his projects</span></a>`;

  let U = 100, lift = 0, spotted = false;
  function setGo(s) {
    if (go.dataset.s === s) return;
    go.dataset.s = s;
    go.innerHTML = s === 'stop' ? '<i class="sq"></i>' : svg(s === 'send' ? I.send : I.wave, 20);
    go.setAttribute('aria-label', s === 'stop' ? 'Skip to the end of the answer' : s === 'send' ? 'Send' : 'Voice mode');
  }

  function chrome(pos, moving) {
    const tType = T('type'), tSend = T('send'), done = homeDone();
    typed.textContent = tSend > 0 ? '' : C.question.slice(0, Math.round(tType * C.question.length));
    ph.textContent = tSend > 0 ? 'Answering…' : 'Ask about Rahul';
    ph.hidden = tSend === 0 && tType > 0;
    ccaret.hidden = tSend > 0;
    scripted.hidden = done;
    ask.hidden = !done;
    setGo(tSend === 0 ? 'send' : !done ? 'stop' : ask.value.trim() ? 'send' : 'wave');
    const k = ease(tSend);
    cwrap.style.transform = `translate3d(0, ${-lift * (1 - k)}px, 0)`;
    hero.style.opacity = 1 - seg(tSend, 0, 0.5);
    hero.hidden = tSend >= 1;
    sugg.style.opacity = 1 - seg(tSend, 0, 0.4);
    sugg.hidden = tSend >= 1;
    hint.textContent = tSend === 0 ? '' : done ? DISCLAIMER : 'Scroll to keep going. Scroll up to rewind.';
    // the face follows the reply: thinking through tool calls, talking while text streams
    const mid = (id) => { const x = T(id); return x > 0 && x < 1; };
    const talking = ['aboutText', 'tags', 'ending'].some(mid);
    r1.set(T('ending') >= 1 ? 'happy' : talking ? 'talk' : ['think', 'about', 'photo', 'nowTool', 'now', 'winsTool', 'wins'].some(mid) ? 'think' : 'idle');
    if (talking) r1.talk(moving ? 0.25 + 0.6 * Math.abs(Math.sin(pos * 9)) : 0.12);
    mark('pin:aboutText', tSend > 0 && T('tags') < 1);
    mark('pin:now', mid('nowTool') || mid('now'));
    mark('pin:wins', mid('winsTool') || mid('wins'));
    cue.classList.toggle('off', pos > 0.15 || tSend > 0);
    if (done !== spotted) { spotted = done; if (done) spotlight(); else { shell.classList.remove('spot'); stopDemo(); } } // reaching the end points at the projects
  }

  function render(pos, moving) {
    for (const s of steps) {
      const t = seg(pos, s.start, s.end);
      if (t !== s.last) { s.last = t; s.update(t); }
    }
    chrome(pos, moving);
    const over = feed.offsetHeight - stage.clientHeight;
    feed.style.transform = `translate3d(0, ${-Math.max(0, over)}px, 0)`;
  }

  // Where the composer sits in an empty chat: the heading, composer and suggestions centered together.
  function measureLift() {
    const tr = cwrap.style.transform, hh = hero.hidden, sh = sugg.hidden;
    cwrap.style.transform = 'none';
    hero.hidden = sugg.hidden = false;
    const m = main.getBoundingClientRect(), c = form.getBoundingClientRect(), top = 48;
    cue.style.setProperty('--sh', `${sugg.offsetHeight}px`);
    const gTop = c.top - 26 - hero.offsetHeight, gBot = c.bottom + 12 + sugg.offsetHeight + (onHome ? 56 : 0);
    const want = m.top + top + (m.height - top - (gBot - gTop)) * 0.42;
    lift = Math.max(0, gTop - want, gBot - m.bottom + 16);
    hero.hidden = hh; sugg.hidden = sh; cwrap.style.transform = tr;
  }

  const track = $('#track');
  let target = 0, cur = 0, raf = 0, onHome = true, homeY = 0;
  function layout() {
    U = Math.max(70, innerHeight * 0.12);
    track.style.height = `${Math.ceil(total * U) + innerHeight + 1}px`; // rounded up so the last step can reach t = 1
    measureLift();
    target = scrollY / U;
  }
  function tick() {
    raf = 0;
    if (!onHome) return;
    cur = still ? target : cur + (target - cur) * 0.14;
    if (Math.abs(target - cur) < 0.002) cur = target;
    render(cur, cur !== target);
    if (cur !== target) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', () => { if (onHome) { target = scrollY / U; kick(); } }, { passive: true });
  addEventListener('resize', () => {
    if (onHome) { layout(); cur = target; kick(); }
    else if (page === 'work') { measureLift(); cwrap.style.transform = `translate3d(0, ${-lift}px, 0)`; }
  });
  const jumpTo = (id) => scrollTo({ top: id === 'top' ? 0 : byId[id].end * U + 1, behavior: still ? 'auto' : 'smooth' });

  // ======================================================================================
  // PROJECTS: every project is a chat. Its agents answer in the thread with their own faces,
  // and each one also has its own sub-session in the sidebar.
  // ======================================================================================
  const AGENTS = [
    {
      id: 'planner', name: 'Planner', role: 'what it is',
      has: (p) => p.planner?.length,
      ask: (p) => `What is ${p.name}?`,
      blocks: (p) => [{ tool: ['Reading', 'Read', 'README.md'] }, ...p.planner.map((x) => ({ p: x }))],
    },
    {
      id: 'designer', name: 'Designer', role: 'live demo',
      has: () => true,
      ask: (p) => (DEMOS[p.demo] ? `Can I try ${p.name}?` : `What does ${p.name} look like?`),
      blocks: (p, solo) => {
        const links = projLinks(p), more = links.length ? [{ links }] : [];
        if (DEMOS[p.demo]) return [{ tool: ['Starting', 'Started', `demo: ${p.id}`] }, { p: `Here's a working slice of ${p.name}, running right in this chat. Go ahead and try it. The note under it says what's simplified.` }, { art: true }, ...(solo ? more : [])];
        if (p.images?.length) return [{ p: `${p.name} doesn't have a live demo here yet, so these are real screenshots.` }, { art: true }, ...(solo ? more : [])];
        return [{ p: `No demo or screenshots of ${p.name} yet.${links.length ? ' The real thing is one click away, though.' : ' Rahul still owes me some.'}` }, ...more];
      },
    },
    {
      id: 'engineer', name: 'Engineer', role: "how it's built",
      has: (p) => p.engineer,
      ask: (p) => `How is ${p.name} built?`,
      blocks: (p) => [{ tool: ['Scanning', 'Scanned', 'the repo', p.engineer.stack.map((s) => esc(s)), `${p.engineer.stack.length} parts`] }, ...(p.engineer.notes || []).map((x) => ({ p: x }))],
    },
    {
      id: 'reviewer', name: 'Reviewer', role: 'how it went',
      has: (p) => p.reviewer,
      ask: (p) => `How did ${p.name} turn out?`,
      blocks: (p) => [
        ...(p.reviewer.wins?.length ? [{ h: 'What worked', tone: 'impressed' }, { list: p.reviewer.wins }] : []),
        ...(p.reviewer.limits?.length ? [{ h: 'Known limits', tone: 'skeptical' }, { list: p.reviewer.limits }] : []),
      ],
    },
  ];
  const ORDER = ['designer', 'planner', 'engineer', 'reviewer']; // in a project chat the demo comes first
  const teamOf = (p) => AGENTS.filter((a) => a.has(p));
  // Typed questions are routed by keyword. shortcut: regexes, not understanding; it's a joke that's honest about itself.
  const ROUTES = [
    ['reviewer', /turn(ed)? out|limit|weak|wrong|problem|good|bad|review|honest|won\b|win|award|result|fail/],
    ['designer', /demo|show|try|play|see it|look|screen|picture|image|design/],
    ['engineer', /built|build|stack|tech|code|made|api|model|language|architect|backend|frontend|how does|how do/],
    ['planner', /what is|what does|what's (it|this|that)|why|explain|idea|purpose|point|overview|tell me|about it/],
  ];
  const FALLBACK = "I can only answer what Rahul wrote down, and that wasn't one of them. Nothing here is generated. Try asking about the demo, how it's built, or how it went.";
  const lower1 = (s) => s.charAt(0).toLowerCase() + s.slice(1);

  // A live demo, or screenshots that develop like generated images, in a canvas-style block.
  function artifact(p) {
    const demo = DEMOS[p.demo], imgs = p.images || [];
    const el = make('art', `<div class="art-h"><span class="art-t">${svg(demo ? I.play : I.image, 15)}<b>${esc(p.name)}</b><span>${demo ? 'Live demo' : 'Screenshots'}</span></span>${demo && imgs.length ? '<span class="tabs" role="group" aria-label="Show"><button type="button" aria-pressed="true">Demo</button><button type="button" aria-pressed="false">Screenshots</button></span>' : ''}</div><div class="art-b"><div class="pane"></div><div class="pane shots" hidden></div></div>`);
    const [a, b] = $$('.pane', el);
    const shots = imgs.map((im) => gen(imgHTML(im.src, `${p.name} screenshot`, im.focus), '16 / 10'));
    shots.forEach((g) => { b.appendChild(g.el); g.update(0); });
    let develop = () => { develop = () => {}; shots.forEach((g, i) => wait(i * 160, NOSKIP).then(() => tween(still ? 1 : 1500, g.update, NOSKIP))); };
    if (demo) demo(a);
    else { a.hidden = true; b.hidden = false; develop(); }
    $$('.tabs button', el).forEach((btn, i, all) => btn.addEventListener('click', () => {
      all.forEach((x) => x.setAttribute('aria-pressed', String(x === btn)));
      a.hidden = i === 1;
      b.hidden = i === 0;
      if (i === 1) develop();
    }));
    return el;
  }

  // Keep the newest message in view as it streams, but never scroll past its first line.
  function follow(msg, ctl) {
    updDown();
    if (!ctl.follow || !msg.isConnected) return;
    const top = Math.min(view.scrollHeight - view.clientHeight, msg.offsetTop - 12);
    if (top > view.scrollTop) view.scrollTop = top;
  }

  // Stream one paragraph or list item. The mouth follows the text: vowels open it, punctuation closes it.
  async function speak(el, text, ctl, who, msg) {
    who.set('talk');
    const caret = make('caret', '', 'span');
    let at = 0, last = 0;
    await tween(Math.min(2600, text.length * 13), (t) => {
      const n = Math.round(t * text.length);
      el.textContent = text.slice(0, n);
      if (t < 1) el.appendChild(caret);
      const now = performance.now();
      if (now - at > 80) {
        at = now;
        const bit = text.slice(last, n);
        last = n;
        who.talk(!bit.trim() || /[.,!?;:]\s*$/.test(bit) ? 0.12 : /[aeiou]/i.test(bit) ? 0.55 + Math.random() * 0.45 : 0.3);
      }
      follow(msg, ctl);
    }, ctl);
    who.talk(0.1);
    await wait(180, ctl);
  }

  async function play(m, blocks, ctl, p) {
    const { body, bot: who, el: msg } = m;
    for (const b of blocks) {
      if (b.p) {
        await speak(body.appendChild(make('txt', '', 'p')), b.p, ctl, who, msg);
      } else if (b.list) {
        const ul = body.appendChild(make('', '', 'ul'));
        for (const item of b.list) await speak(ul.appendChild(make('', '', 'li')), item, ctl, who, msg);
      } else if (b.tool) {
        who.set('think');
        const [ing, ed, arg, rows = [], meta = ''] = b.tool;
        const t = tool(ing, ed, arg, rows, meta);
        body.appendChild(t.el);
        await tween(900, (x) => { t.update(x); follow(msg, ctl); }, ctl);
      } else if (b.h) {
        who.talk(0);
        body.appendChild(make('', esc(b.h), 'h4'));
        who.tone(b.tone || '').set(b.tone === 'impressed' ? 'surprised' : 'idle');
        follow(msg, ctl);
        await wait(700, ctl);
      } else if (b.art) {
        body.appendChild(artifact(p));
        follow(msg, ctl);
        ctl.follow = false; // the demo stays put; later replies stream in below it
        who.set('happy');
        await wait(900, ctl);
      } else if (b.links) {
        body.appendChild(linkList(b.links));
        follow(msg, ctl);
        await wait(200, ctl);
      }
    }
  }

  // One reply in a thread, from an agent (or rahul-1 when a is null).
  async function answer(thread, a, blocks, ctl, p) {
    const m = aiMsg(a ? a.id : 'r1', a?.name, a?.role);
    thread.appendChild(m.el);
    const keys = a ? [p.id, `${p.id}/${a.id}`] : [p.id];
    keys.forEach((k) => run(k, 1));
    m.body.addEventListener('click', (e) => { if (!e.target.closest('.art, a, button, input')) ctl.skip = true; });
    follow(m.el, ctl);
    m.bot.set('think');
    await wait(450, ctl);
    await play(m, blocks, ctl, p);
    m.bot.tone('').talk(0).set('happy');
    setTimeout(() => m.bot.mood === 'happy' && m.bot.set('idle'), 2200);
    keys.forEach((k) => run(k, -1));
  }

  // Replies in a view play one after another. A new question hurries the current one to its end.
  let chain = Promise.resolve(), live = null, viewId = 0;
  const hurry = () => { if (live) live.skip = true; };
  function enqueue(fn) {
    hurry();
    const ctl = { skip: still, follow: true }, vid = viewId;
    chain = chain.then(async () => {
      if (vid !== viewId) return;
      live = ctl;
      refreshGo();
      try { await fn(ctl); } catch (e) { console.error(e); }
      if (live === ctl) { live = null; refreshGo(); }
    });
  }
  const stopFollow = () => { if (live) live.follow = false; };
  view.addEventListener('wheel', stopFollow, { passive: true });
  view.addEventListener('touchmove', stopFollow, { passive: true });
  const updDown = () => { down.hidden = page !== 'chat' || view.scrollHeight - view.scrollTop - view.clientHeight < 80; };
  view.addEventListener('scroll', updDown, { passive: true });
  down.onclick = () => view.scrollTo({ top: view.scrollHeight, behavior: still ? 'auto' : 'smooth' });

  const seen = new Set(); // chats you've already watched render instantly when you come back
  function viewChat(p, a) {
    const key = a ? `${p.id}/${a.id}` : p.id, fast = seen.has(key), team = teamOf(p);
    seen.add(key);
    view.innerHTML = '<div class="col thread"></div>';
    const thread = view.firstChild;
    ask.placeholder = a ? `Ask the ${a.name}` : `Ask the ${p.name} team`;
    enqueue(async (ctl) => {
      if (fast) ctl.skip = true;
      if (a) {
        thread.appendChild(userMsg(a.ask(p)));
        await answer(thread, a, a.blocks(p, true), ctl, p);
        return;
      }
      thread.appendChild(userMsg(`Walk me through ${p.name}.`));
      const links = projLinks(p);
      await answer(thread, null, [
        { p: `${p.name}: ${lower1(p.line)}. Rahul built it${p.year ? ` in ${p.year}` : ''}.` },
        ...(links.length ? [{ links }] : []),
        { tool: ['Starting', 'Started', `${team.length} agents`, team.map((x) => `<a href="#/p/${esc(p.id)}/${x.id}">${x.name}</a> <span class="n">${esc(x.role)}</span>`)] },
        { p: 'I asked the team. Each one also has its own thread in the sidebar.' },
      ], ctl, p);
      for (const id of ORDER) {
        const x = team.find((t) => t.id === id);
        if (x) await answer(thread, x, x.blocks(p, false), ctl, p);
      }
    });
  }

  function viewWork() {
    view.innerHTML = '';
    hero.textContent = 'What should we look at?';
    sugg.innerHTML = C.projects.map((p) => `<a class="sg" href="#/p/${esc(p.id)}">${svg(I.folder, 20)}<span><b>${esc(p.name)}</b>${esc(p.line)}</span></a>`).join('');
    hero.hidden = sugg.hidden = false;
    hero.style.opacity = sugg.style.opacity = '';
    ask.placeholder = 'Ask about a project';
    measureLift();
    cwrap.style.transform = `translate3d(0, ${-lift}px, 0)`;
  }

  function viewLibrary() {
    view.innerHTML = '<div class="page"><h1 class="page-t">Library</h1><p class="page-d">Photos and screenshots. All real, even the ones that look generated.</p><div class="lib"></div></div>';
    const grid = $('.lib', view);
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      tween(still ? 1 : 1400, e.target._gen.update, NOSKIP);
    }), { root: view, threshold: 0.2 });
    C.library.forEach((item) => {
      const fig = grid.appendChild(make('tile', `<figcaption>${esc(item.caption || '')}</figcaption>`, 'figure'));
      const g = gen(imgHTML(item.src, item.caption || ''));
      fig.prepend(g.el);
      g.update(0);
      g.el._gen = g;
      io.observe(g.el);
    });
  }

  function viewLinks() {
    view.innerHTML = `<div class="page"><h1 class="page-t">Links</h1><p class="page-d">Where to find Rahul, and things he's shipped.</p>
      <div class="apps">${C.links.map((l) => `<a class="app" href="${esc(l.href)}"${ext(l.href)}><span class="app-i">${svg(linkIcon(l), 22)}</span><span class="app-t"><b>${esc(l.label)}</b><i>${esc(l.handle || hostOf(l.href))}</i><small>${esc(l.desc || '')}</small></span></a>`).join('')}</div></div>`;
  }

  // Anything typed outside a project chat is routed by keyword, never answered by a model.
  function routeFor(q) {
    const s = q.toLowerCase();
    const p = C.projects.find((x) => s.includes(x.name.toLowerCase()) || s.includes(x.id));
    if (p) return `#/p/${p.id}`;
    if (/photo|picture|image|screenshot|library/.test(s)) return '#/library';
    if (/contact|email|mail|github|linkedin|link|reach|hire/.test(s)) return '#/links';
    if (/project|work|built|build|made|demo|app/.test(s)) return '#/work';
    return null;
  }
  function onAsk(q) {
    const s = q.toLowerCase();
    if (page === 'chat') {
      const other = C.projects.find((x) => x !== curP && (s.includes(x.name.toLowerCase()) || s.includes(x.id)));
      if (other) { location.hash = `#/p/${other.id}`; return; }
      const p = curP, team = teamOf(p), thread = $('.thread', view);
      const hit = ROUTES.find(([id, re]) => team.some((a) => a.id === id) && re.test(s));
      const a = hit ? team.find((x) => x.id === hit[0]) : (s.includes(p.name.toLowerCase()) || s.includes(p.id)) && team.find((x) => x.id === 'planner');
      enqueue(async (ctl) => {
        const u = thread.appendChild(userMsg(q));
        follow(u, ctl);
        await answer(thread, a, a ? a.blocks(p, true) : [{ p: FALLBACK }], ctl, p);
      });
      return;
    }
    const to = routeFor(q);
    if (to) location.hash = to;
    else toast('rahul-1 only knows what Rahul wrote. Try a project name, or ask for photos or links.');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (onHome && !homeDone()) { scrollTo({ top: (T('send') === 0 ? byId.send.end : total) * U + 1, behavior: still ? 'auto' : 'smooth' }); return; }
    const q = ask.value.trim();
    if (q) { ask.value = ''; refreshGo(); onAsk(q); return; } // a new question hurries the current answer along
    if (go.dataset.s === 'stop') hurry();
    else toast(VOICE);
  });
  const refreshGo = () => (onHome ? kick() : setGo(ask.value.trim() ? 'send' : live ? 'stop' : 'wave'));
  ask.addEventListener('input', refreshGo);
  $('#mic').onclick = () => toast(VOICE);
  $('#share').onclick = async () => {
    try { await navigator.clipboard.writeText(location.href); toast('Link to this chat copied'); } catch { toast("Couldn't copy the link"); }
  };

  // ======================================================================================
  // SIDEBAR + ROUTER
  // ======================================================================================
  $('#railMe').src = C.photo.src;
  const PINS = [[`Who is ${C.name.split(' ')[0]}?`, 'aboutText'], ["What he's building now", 'now'], ['Wins and awards', 'wins']];
  $('#pins').innerHTML = PINS.map(([text, jump]) => `<a class="s-row" href="#/" data-jump="${jump}" data-run="pin:${jump}">${svg(I.bubble, 18)}<span>${esc(text)}</span><i class="dot"></i></a>`).join('');
  const tree = $('#tree');
  tree.innerHTML = C.projects.map((p) => `<div class="fold" data-p="${esc(p.id)}">
    <button class="s-row f-h" type="button" aria-expanded="false">${svg(I.folder, 18)}<span>${esc(p.name)}</span>${svg(I.chev, 16)}</button>
    <div class="f-kids"><div class="f-in">
      <a class="s-row chat" href="#/p/${esc(p.id)}" data-nav="${esc(p.id)}" data-run="${esc(p.id)}"><span>${esc(p.line)}</span><i class="dot"></i></a>
      ${teamOf(p).map((a) => `<a class="s-row sub" href="#/p/${esc(p.id)}/${a.id}" data-nav="${esc(p.id)}/${a.id}" data-run="${esc(p.id)}/${a.id}"><span>${a.name}<small>${esc(a.role)}</small></span><i class="dot"></i></a>`).join('')}
    </div></div></div>`).join('');
  const setOpen = (f, on) => f.querySelector('.f-h').setAttribute('aria-expanded', String(on));
  $$('.fold', tree).forEach((f) => {
    setOpen(f, false);
    f.querySelector('.f-h').onclick = () => setOpen(f, f.querySelector('.f-h').getAttribute('aria-expanded') !== 'true');
  });

  const sideSearch = $('#sideSearch'), searchIn = $('#searchIn'), searchBtn = $('#searchBtn');
  function filter(v) {
    $$('#pins .s-row').forEach((r) => (r.hidden = !!v && !r.textContent.toLowerCase().includes(v)));
    $$('.fold', tree).forEach((f) => { const hit = !v || f.textContent.toLowerCase().includes(v); f.hidden = !hit; if (v && hit) setOpen(f, true); });
  }
  searchBtn.onclick = () => {
    sideSearch.hidden = !sideSearch.hidden;
    searchBtn.setAttribute('aria-expanded', String(!sideSearch.hidden));
    if (sideSearch.hidden) { searchIn.value = ''; filter(''); } else searchIn.focus();
  };
  searchIn.addEventListener('input', () => filter(searchIn.value.trim().toLowerCase()));

  const mobile = matchMedia('(max-width: 767px)');
  const closeNav = () => shell.classList.remove('nav-open');
  $('#menu').onclick = () => shell.classList.add('nav-open');
  $('#scrim').onclick = closeNav;
  $('#collapse').onclick = () => (mobile.matches ? closeNav() : shell.classList.add('collapsed'));
  $('#reopen').onclick = () => shell.classList.remove('collapsed');
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeNav();
    $$('details.pop[open]').forEach((d) => (d.open = false));
  });

  let pendingJump = null;
  document.addEventListener('click', (e) => {
    $$('details.pop[open]').forEach((d) => !d.contains(e.target) && (d.open = false));
    const j = e.target.closest('[data-jump]');
    if (!j) return;
    e.preventDefault();
    closeNav();
    if (onHome) jumpTo(j.dataset.jump);
    else { pendingJump = j.dataset.jump; location.hash = '#/'; }
  });

  let page = '', curP = null;
  function route() {
    const [r = '', id, sub] = location.hash.replace(/^#\/?/, '').split('/');
    const p = r === 'p' ? C.projects.find((x) => x.id === id) : null;
    const a = p && sub ? teamOf(p).find((x) => x.id === sub) : null;
    const pg = r === '' ? 'home' : r === 'work' ? 'work' : p && (!sub || a) ? 'chat' : r === 'library' || r === 'links' ? r : null;
    if (!pg) { location.replace('#/'); return; }

    closeNav();
    shell.classList.remove('spot');
    clearTimeout(spotT);
    stopDemo();
    hurry();
    live = null;
    viewId++;
    chain = Promise.resolve();
    page = pg;
    curP = p;
    document.body.dataset.route = pg;
    const mode = pg === 'work' || pg === 'chat' ? 'work' : 'me';
    $$('.toggle a').forEach((x) => { const on = x.dataset.mode === mode; x.classList.toggle('on', on); if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    $$('.rail a[data-rail]').forEach((x) => x.classList.toggle('on', x.dataset.rail === (pg === 'chat' ? 'work' : pg)));
    const nav = p ? (a ? `${p.id}/${a.id}` : p.id) : '';
    $$('[data-nav]').forEach((x) => { const on = x.dataset.nav === nav; x.classList.toggle('on', on); if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    if (p) setOpen($(`.fold[data-p="${CSS.escape(p.id)}"]`), true);
    ask.value = '';
    document.title = p ? `${a ? a.name : p.name} · rahul-1` : 'rahul-1';

    if (pg === 'home') {
      const back = !onHome;
      onHome = true;
      home.hidden = false;
      view.hidden = true;
      down.hidden = true;
      hero.textContent = HOME_HERO;
      sugg.innerHTML = HOME_SUGG;
      ask.placeholder = 'Ask about his work';
      layout();
      if (back) scrollTo(0, homeY);
      target = cur = scrollY / U;
      render(cur, false);
      if (pendingJump) { const j = pendingJump; pendingJump = null; requestAnimationFrame(() => jumpTo(j)); }
      return;
    }
    if (onHome) homeY = scrollY;
    onHome = false;
    PINS.forEach(([, j]) => mark(`pin:${j}`, false)); // the home chat isn't running while you're elsewhere
    home.hidden = true;
    view.hidden = false;
    scripted.hidden = true;
    ask.hidden = false;
    hint.textContent = pg === 'chat' ? DISCLAIMER : '';
    hero.hidden = sugg.hidden = true;
    cwrap.style.transform = '';
    ask.placeholder = 'Ask rahul-1';
    if (pg === 'work') { viewWork(); spotlight(); }
    else if (pg === 'chat') viewChat(p, a);
    else if (pg === 'library') viewLibrary();
    else viewLinks();
    view.scrollTop = 0;
    updDown();
    refreshGo();
  }

  // "Show me his projects": spotlight the folders in the sidebar so it's obvious they're the way in.
  function spotlight() {
    if (mobile.matches) return;
    const intro = document.getElementById('intro');
    if (intro) { clearTimeout(spotT); spotT = setTimeout(spotlight, 250); return; } // wait for the opening intro to clear
    shell.classList.remove('collapsed');
    shell.classList.add('spot');
    clearTimeout(spotT);
    spotT = setTimeout(() => shell.classList.remove('spot'), 4200); // fades out via CSS transitions
    demo();
  }
  let spotT = 0;

  // A ghost cursor opens the first folder and closes it again, to show the folders expand.
  const cursor = document.body.appendChild(make('demo-cur', '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 3l14 8-6.2 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>'));
  let demoT = [];
  function stopDemo() { demoT.forEach(clearTimeout); demoT = []; cursor.classList.remove('on', 'press'); }
  function demo() {
    stopDemo();
    if (still) return;
    const f = $('.fold', tree), h = f.querySelector('.f-h');
    const at = (ms, fn) => demoT.push(setTimeout(fn, ms));
    const moveTo = (dx, dy) => { const b = h.getBoundingClientRect(); cursor.style.transform = `translate(${b.left + dx}px, ${b.top + dy}px)`; };
    const click = () => {
      cursor.classList.add('press');
      setOpen(f, h.getAttribute('aria-expanded') !== 'true');
      at(200, () => cursor.classList.remove('press'));
    };
    at(600, () => { cursor.style.transition = 'none'; moveTo(170, 110); void cursor.offsetWidth; cursor.style.transition = ''; cursor.classList.add('on'); });
    at(700, () => moveTo(70, 18));
    at(1500, click);
    at(2700, click);
    at(3200, () => { moveTo(150, 90); cursor.classList.remove('on'); });
  }

  addEventListener('hashchange', route);
  route();
})();
