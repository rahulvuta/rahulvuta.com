// Live demos. The Designer agent shows one inside its reply in a project chat. Each demo is a function that gets an empty element and
// builds itself inside it. To add one: write a function here and set `demo: '<its name>'` on a project.
window.DEMOS = (() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const segButtons = (root, onPick) => root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    onPick(b.dataset.v);
  }));

  // ---- Voxli: captions with speaker labels, "?" when unsure, overlap split in two ---------
  function voxli(root) {
    const SPEAK = [{ name: 'Maya', color: '#f0a7b3' }, { name: 'Jordan', color: '#9fd0b5' }, { name: 'You', color: '#ecd09a' }];
    root.innerHTML = `<div class="vx">
      <div class="vx-phone"><div class="vx-bar"><span>Voxli</span><span class="vx-live"><i></i>Live</span></div>
        <div class="vx-lines" aria-live="polite"><p class="vx-empty">Captions show up here.</p></div></div>
      <div>
        <p class="demo-label">Speaking as</p>
        <div class="seg">${SPEAK.map((s, i) => `<button type="button" data-v="${i}" aria-pressed="${i === 2}">${s.name}</button>`).join('')}</div>
        <form class="vx-form"><input class="d-input" maxlength="140" placeholder="Say something" aria-label="Something to caption"><button class="d-btn" type="submit">Caption</button></form>
        <p class="d-err" role="alert"></p>
        <button class="d-btn ghost vx-play" type="button">Play a sample conversation</button>
        <p class="demo-note">The real app listens through the phone's mic and tells voices apart on its own. Here you pick who is talking.</p>
      </div></div>`;
    const lines = root.querySelector('.vx-lines'), input = root.querySelector('input'), err = root.querySelector('.d-err');
    let who = 2, run = 0;

    const words = (el, text, delay = 0) => text.split(/\s+/).forEach((w, i) => setTimeout(() => {
      const s = document.createElement('span'); s.textContent = `${w} `; el.appendChild(s);
    }, delay + i * 110));
    const push = (el) => {
      lines.querySelector('.vx-empty')?.remove();
      lines.appendChild(el);
      while (lines.children.length > 5) lines.firstChild.remove();
      return el;
    };
    function say(s, text) {
      const unsure = s === '?';
      const line = push(document.createElement('div'));
      line.className = 'vx-line';
      line.innerHTML = unsure
        ? '<div class="vx-who unsure">? <em>not sure who said this</em></div><div class="vx-text"></div>'
        : `<div class="vx-who" style="color:${SPEAK[s].color}">${SPEAK[s].name}</div><div class="vx-text"></div>`;
      words(line.lastChild, text);
      return text.split(/\s+/).length * 110;
    }
    function overlap(a, b) {
      const box = push(document.createElement('div'));
      box.className = 'vx-line vx-overlap';
      box.innerHTML = `<span class="vx-otag">2 people at once, split into 2 streams</span>${[a, b].map((x) => `<div><div class="vx-who" style="color:${SPEAK[x.s].color}">${SPEAK[x.s].name}</div><div class="vx-text"></div></div>`).join('')}`;
      const texts = box.querySelectorAll('.vx-text');
      words(texts[0], a.t); words(texts[1], b.t);
      return Math.max(a.t.split(/\s+/).length, b.t.split(/\s+/).length) * 110;
    }

    segButtons(root.querySelector('.seg'), (v) => (who = +v));
    root.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) { err.textContent = 'Type something first.'; input.focus(); return; }
      err.textContent = '';
      run++;
      say(who, text);
      input.value = '';
    });
    input.addEventListener('input', () => (err.textContent = ''));
    root.querySelector('.vx-play').addEventListener('click', async () => {
      const id = ++run;
      lines.innerHTML = '';
      const script = [[0, "ok so who's presenting first"], [1, 'I can go, my slides are ready'], ['?', 'wait is the projector even on'], [{ s: 0, t: "yeah it's on" }, { s: 2, t: 'I think so' }], [1, 'cool, starting now']];
      for (const [s, t] of script) {
        if (id !== run || !root.isConnected) return;
        const ms = typeof s === 'object' ? overlap(s, t) : say(s, t);
        await new Promise((r) => setTimeout(r, ms + 650));
      }
    });
  }

  // ---- ShadeCast: one verdict from heat + air quality + workload --------------------------
  // shortcut: toy scoring for the page only; the real engine also uses UV, wind, smoke models and NWS alerts.
  function shadecastLoad(hi, aqi, work) {
    const heat = clamp((hi - 80) / 35) * 70;
    const smoke = clamp(aqi / 250) * 40;
    const mult = { light: 0.8, moderate: 1, heavy: 1.25 }[work] ?? 1;
    const load = Math.round(clamp((heat + smoke) * mult, 0, 100));
    const [verdict, workMin, restMin] = load < 25 ? ['GO', 60, 0] : load < 50 ? ['CAUTION', 45, 15] : load < 75 ? ['RESTRICT', 20, 40] : ['STOP', 0, 60];
    return { load, verdict, workMin, restMin };
  }
  console.assert(shadecastLoad(75, 20, 'moderate').verdict === 'GO' && shadecastLoad(98, 60, 'moderate').verdict === 'CAUTION' && shadecastLoad(120, 300, 'heavy').verdict === 'STOP', 'shadecastLoad self-check');

  function shadecast(root) {
    root.innerHTML = `<div class="sc">
      <div class="sc-ctrl">
        <label><span class="sc-row"><span>Heat index</span><output data-o="hi"></output></span><input type="range" min="70" max="120" value="98" data-k="hi"></label>
        <label><span class="sc-row"><span>Air quality (US AQI)</span><output data-o="aqi"></output></span><input type="range" min="0" max="300" value="60" data-k="aqi"></label>
        <div><p class="demo-label">Workload</p><div class="seg">${['light', 'moderate', 'heavy'].map((w) => `<button type="button" data-v="${w}" aria-pressed="${w === 'moderate'}">${w[0].toUpperCase() + w.slice(1)}</button>`).join('')}</div></div>
      </div>
      <div class="sc-card" aria-live="polite">
        <p class="demo-label">Verdict</p><p class="sc-v"></p>
        <div class="sc-meter"><i></i></div><p class="sc-load"></p>
        <div class="sc-split"><div><b data-o="work"></b><span>min work</span></div><div><b data-o="rest"></b><span>min in shade</span></div></div>
      </div></div>
      <p class="demo-note">A simplified version of the scoring, made for this page. The real ShadeCast blends heat, modeled wildfire smoke, UV, wind, and storm alerts, and refuses to give a verdict when its inputs are bad.</p>`;
    const st = { hi: 98, aqi: 60, work: 'moderate' };
    const o = (k) => root.querySelector(`[data-o="${k}"]`);
    const card = root.querySelector('.sc-card'), v = root.querySelector('.sc-v');
    function draw() {
      const r = shadecastLoad(st.hi, st.aqi, st.work);
      o('hi').textContent = `${st.hi}°F`;
      o('aqi').textContent = st.aqi;
      if (card.dataset.v !== r.verdict) { v.classList.remove('bump'); void v.offsetWidth; v.classList.add('bump'); }
      card.dataset.v = r.verdict;
      v.textContent = r.verdict;
      root.querySelector('.sc-meter i').style.width = `${r.load}%`;
      root.querySelector('.sc-load').textContent = `Load ${r.load} / 100`;
      o('work').textContent = r.workMin;
      o('rest').textContent = r.restMin;
    }
    root.querySelectorAll('input[type=range]').forEach((inp) => inp.addEventListener('input', () => { st[inp.dataset.k] = +inp.value; draw(); }));
    segButtons(root.querySelector('.seg'), (w) => { st.work = w; draw(); });
    draw();
  }

  // ---- CCLEAR: goal bar, line-focus ruler, dim the rest, simplify --------------------------
  function cclear(root) {
    const P = [
      ['Historians usually point to a mix of reasons why industrialization took off in Britain first. The country had large deposits of coal and iron close to the surface, a long coastline and rivers that made moving heavy goods cheap, and banks willing to lend money to people with new ideas.',
        'Britain had coal, iron, cheap shipping by water, and banks willing to lend. That mix let factories get started.'],
      ['Wages in Britain were also high compared with the price of energy. That made it worth inventing machines that swapped human labor for coal power, even when those machines were expensive and unreliable at first.',
        'Workers cost a lot and coal was cheap, so machines that ran on coal paid off.'],
      ["Finally, a growing community of tinkerers and engineers shared designs through journals and societies. Improvements to the steam engine, like James Watt's separate condenser, spread quickly and were built on by others.",
        "Engineers shared ideas fast, so inventions like Watt's steam engine kept improving."],
    ];
    root.innerHTML = `<div class="cc">
      <div class="cc-bar"><span class="cc-goal"><i></i>Goal: figure out why the Industrial Revolution started in Britain</span><span class="cc-state">on task</span></div>
      <div class="cc-tools">
        <button type="button" data-t="ruler" aria-pressed="true">Line ruler</button>
        <button type="button" data-t="dim" aria-pressed="true">Dim the rest</button>
        <button type="button" data-t="simple" aria-pressed="false">Simplify</button>
      </div>
      <article class="cc-page"><div class="cc-ruler"></div>${P.map(() => '<p></p>').join('')}</article></div>
      <p class="demo-note">Move your mouse over the text, or tap a paragraph. In the real browser, the simplified text is checked so numbers are never made up, and the original is always one click away.</p>`;
    const page = root.querySelector('.cc-page'), ruler = root.querySelector('.cc-ruler'), ps = [...page.querySelectorAll('p')];
    const on = { ruler: true, dim: true, simple: false };
    const fill = () => ps.forEach((p, i) => (p.innerHTML = on.simple ? `${esc(P[i][1])}<span class="tag">simplified</span>` : esc(P[i][0])));
    function focusAt(p, y) {
      page.classList.toggle('dimming', on.dim);
      ps.forEach((x) => x.classList.toggle('dim', x !== p));
      if (!on.ruler) { ruler.style.opacity = 0; return; }
      const lh = parseFloat(getComputedStyle(p).lineHeight) || 30;
      const top = p.offsetTop + Math.min(Math.floor(Math.max(0, y - p.offsetTop) / lh), Math.round(p.offsetHeight / lh) - 1) * lh;
      ruler.style.top = `${top}px`;
      ruler.style.height = `${lh}px`;
      ruler.style.opacity = 1;
    }
    const clear = () => { page.classList.remove('dimming'); ruler.style.opacity = 0; };
    page.addEventListener('mousemove', (e) => {
      const y = e.clientY - page.getBoundingClientRect().top;
      const p = ps.find((x) => y >= x.offsetTop - 7 && y < x.offsetTop + x.offsetHeight + 7);
      p ? focusAt(p, y) : clear();
    });
    page.addEventListener('mouseleave', clear);
    page.addEventListener('click', (e) => { const p = e.target.closest('p'); if (p) focusAt(p, p.offsetTop); });
    root.querySelectorAll('.cc-tools button').forEach((b) => b.addEventListener('click', () => {
      on[b.dataset.t] = !on[b.dataset.t];
      b.setAttribute('aria-pressed', String(on[b.dataset.t]));
      if (b.dataset.t === 'simple') fill();
      clear();
    }));
    fill();
  }

  return { voxli, shadecast, cclear };
})();
