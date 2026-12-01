// The agents' faces. Each one is plain SVG: CSS draws the expressions (see "agents" in
// styles.css) and this file only moves the eyes and the mouth.
//
//   const b = BOT.make('planner')    -> b.el is an <svg> you can put anywhere
//   b.set('talk')                    moods: idle listen think talk happy surprised
//   b.tone('skeptical')              tones: skeptical impressed ('' clears)
//   b.talk(0..1)                     how open the mouth is while talking
//   b.look(el)                       stare at an element instead of the pointer (null to stop)
window.BOT = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Each character: body art, where its eyes/mouth sit, and its colors. viewBox is 0 0 100 100, feet at y=93.
  const K = {
    // a legal pad with a maroon binding and a margin line
    planner: {
      c: '#ead28c', s: '#c9ad62', blush: '#e5907c', bl: '4.7s',
      eyes: [41, 61], ey: 49, rx: 6.6, ry: 7.6, mouth: [51, 64],
      art: `<rect class="shade" x="27" y="24" width="54" height="71" rx="7"/>
        <rect class="fill" x="23" y="20" width="55" height="72" rx="7"/>
        <path class="bind" d="M30 20h41a7 7 0 0 1 7 7v3H23v-3a7 7 0 0 1 7-7z"/>
        <path class="rule" d="M34 78h37M34 85h37"/><path class="margin" d="M31 30v62"/>`,
    },
    // a soft coral blob in a maroon beret
    designer: {
      c: '#ee9e8f', s: '#d27e6f', blush: '#dc6457', bl: '5.3s',
      eyes: [40, 60], ey: 58, rx: 7.6, ry: 8.6, mouth: [50, 75],
      art: `<path class="fill" d="M50 30c20 0 31 16 31 35 0 18-13 28-31 28S19 83 19 65c0-19 11-35 31-35z"/>
        <path class="shade" d="M24 79c6 9 15 14 26 14s20-5 26-14c-7 5-16 8-26 8s-19-3-26-8z"/>
        <path class="beret" d="M25 37c-3-12 17-21 37-19 13 1 19 8 15 14-3 4-12 2-23 3-12 1-25 7-29 2z"/>
        <circle class="beret" cx="55" cy="17" r="3.2"/>`,
    },
    // a steel box with a visor and an antenna that lights up while it works
    engineer: {
      c: '#a6b9c9', s: '#8399ad', blush: '#e59aa4', bl: '6.1s',
      eyes: [40, 60], ey: 52.5, rx: 6, ry: 8, pw: 6.4, ph: 11, by: 34, reach: 3.4,
      sclera: false, glint: false, mouth: [50, 78],
      art: `<path class="ant" d="M50 28V15"/><circle class="bulb" cx="50" cy="11" r="4.4"/>
        <rect class="shade" x="14.5" y="50" width="7" height="17" rx="3"/><rect class="shade" x="78.5" y="50" width="7" height="17" rx="3"/>
        <rect class="fill" x="20" y="27" width="60" height="66" rx="15"/>
        <rect class="visor" x="28" y="40" width="44" height="25" rx="11.5"/>`,
    },
    // a lilac egg with a monocle and a bow tie: the critic
    reviewer: {
      c: '#bba5da', s: '#9b84c0', blush: '#e48aa0', bl: '7.2s', bw: 3.9,
      eyes: [40, 60], ey: 51, rx: 6.4, ry: 7, mouth: [50, 67],
      art: `<path class="fill" d="M50 16c18 0 29 22 29 43 0 21-12 34-29 34S21 80 21 59c0-21 11-43 29-43z"/>
        <path class="tie" d="M50 84l-10-5.5v12L50 85l10 5.5v-12z"/><circle class="tie" cx="50" cy="84.5" r="2.8"/>`,
      over: '<circle class="mono-ring" cx="60" cy="51" r="10.2"/><path class="chain" d="M69.5 55.5c5 7 6 14 2 22"/>',
    },
    // rahul-1's own mark: a maroon tile that looks around while it "thinks"
    r1: {
      c: '#8f2437', bl: '5.8s', shadow: false, dots: false, brows: false, sclera: false, glint: false,
      eyes: [35, 65], ey: 45, rx: 8, ry: 11, pw: 13, ph: 20, reach: 7, mouth: [50, 69], ms: 1.7,
      art: '<rect class="fill" x="4" y="4" width="92" height="92" rx="28"/>',
    },
  };

  function eye(x, y, k, side) {
    const pw = k.pw || k.rx * 1.2, ph = k.ph || k.rx * 1.2;
    return `<g class="eye ${side}"><g class="blink">
        ${k.sclera === false ? '' : `<ellipse class="sclera" cx="${x}" cy="${y}" rx="${k.rx}" ry="${k.ry}"/>`}
        <g class="pupil"><rect class="iris" x="${x - pw / 2}" y="${y - ph / 2}" width="${pw}" height="${ph}" rx="${Math.min(pw, ph) / 2}"/>${k.glint === false ? '' : `<circle class="glint" cx="${x - pw * 0.18}" cy="${y - ph * 0.22}" r="${pw * 0.17}"/>`}</g>
      </g></g>
      <path class="hap" d="M${x - k.rx * 0.9} ${y + 1.5}Q${x} ${y - k.ry * 1.15} ${x + k.rx * 0.9} ${y + 1.5}"/>`;
  }
  const brow = (x, y, side) => `<path class="brow ${side}" d="M${x - 5.5} ${y + 1}Q${x} ${y - 1.8} ${x + 5.5} ${y + 1}"/>`;
  const mouth = ([x, y], s = 1) => `<g class="m" transform="translate(${x} ${y}) scale(${s})">
      <path class="m-smile" d="M-6 0Q0 5.5 6 0"/><path class="m-wavy" d="M-6 1Q-3-1.6 0 1T6 1"/><path class="m-flat" d="M-5 1.6L5-.4"/>
      <ellipse class="m-o fm" cx="0" cy="2" rx="3.2" ry="3.9"/>
      <g class="m-grin"><path class="fm" d="M-8-1Q0 12 8-1Z"/><path class="tongue" d="M-4 4.6Q0 2.4 4 4.6Q0 8-4 4.6Z"/></g>
      <g class="m-talk"><ellipse class="fm" cx="0" cy="2.8" rx="6.2" ry="4.6"/><ellipse class="tongue" cx="0" cy="5.4" rx="3.4" ry="1.6"/></g>
    </g>`;
  const DOTS = '<g class="dots"><rect x="64" y="-7" width="31" height="15" rx="7.5"/><circle cx="72" cy=".5" r="2.3"/><circle cx="79.5" cy=".5" r="2.3"/><circle cx="87" cy=".5" r="2.3"/></g>';

  function markup(kind) {
    const k = K[kind], [lx, rx] = k.eyes, by = k.by ?? k.ey - k.ry - 5;
    const vars = `--c:${k.c};--s:${k.s || k.c};--blush:${k.blush || 'transparent'};--bl:${k.bl};${k.bw ? `--bw:${k.bw};` : ''}`;
    return `<svg class="bot bot-${kind}" viewBox="0 0 100 100" data-mood="idle" aria-hidden="true" focusable="false" style="${vars}">
      ${k.shadow === false ? '' : '<ellipse class="shadow" cx="50" cy="94.5" rx="25" ry="2.8"/>'}
      <g class="body">${k.art}
        <g class="face">
          ${k.blush ? `<ellipse class="cheek" cx="${lx - 4}" cy="${k.ey + k.ry + 3}" rx="4.6" ry="2.6"/><ellipse class="cheek" cx="${rx + 4}" cy="${k.ey + k.ry + 3}" rx="4.6" ry="2.6"/>` : ''}
          ${eye(lx, k.ey, k, 'l')}${eye(rx, k.ey, k, 'r')}
          ${k.brows === false ? '' : brow(lx, by, 'l') + brow(rx, by, 'r')}
          ${mouth(k.mouth, k.ms)}${k.over || ''}
        </g>${k.dots === false ? '' : DOTS}
      </g></svg>`;
  }

  // ---- gaze: everyone looks at the pointer, at whoever is talking, or glances around --------
  const ALL = new Set();
  let px = null, py = null, moved = 0, raf = 0;
  const queue = () => { if (!raf && !still) raf = requestAnimationFrame(aimAll); };
  const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.45, r.width]; };
  function aimAll() {
    raf = 0;
    const live = px !== null && performance.now() - moved < 5000;
    for (const b of ALL) {
      if (!b.el.isConnected) { ALL.delete(b); continue; }
      if (b.mood === 'think') { b.aim(0.6, -0.85); continue; }
      if (!b.track) { b.aim(0, 0); continue; }
      const [cx, cy, w] = mid(b.el);
      if (!w) continue;
      const [tx, ty] = b.target?.isConnected ? mid(b.target) : live ? [px, py] : [null, null];
      if (tx === null) { b.aim(...b.glance); continue; }
      const dx = tx - cx, dy = ty - cy, d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 170) / d;
      b.aim(dx * f, dy * f);
    }
  }
  if (!still) {
    addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; moved = performance.now(); queue(); }, { passive: true });
    addEventListener('scroll', queue, { passive: true, capture: true });
    setInterval(() => {
      for (const b of ALL) if (Math.random() < 0.45) b.glance = Math.random() < 0.35 ? [0, 0] : [Math.random() * 2 - 1, Math.random() * 1.2 - 0.6];
      queue();
    }, 1900);
  }

  function make(kind, { track = true } = {}) {
    const t = document.createElement('template');
    t.innerHTML = markup(kind);
    const el = t.content.firstElementChild;
    const pupils = el.querySelectorAll('.pupil'), face = el.querySelector('.face'), reach = K[kind].reach || 2.4;
    const b = {
      el, kind, mood: 'idle', track: track && !still, target: null, glance: [0, 0],
      set(m) { if (b.mood !== m) { b.mood = m; el.dataset.mood = m; queue(); } return b; },
      tone(t) { if (t) el.dataset.tone = t; else delete el.dataset.tone; return b; },
      talk(v) { el.style.setProperty('--open', still ? 0.55 : v.toFixed(2)); return b; },
      look(target) { b.target = target; queue(); return b; },
      aim(dx, dy) {
        pupils.forEach((p) => (p.style.transform = `translate(${(dx * reach).toFixed(2)}px,${(dy * reach).toFixed(2)}px)`));
        face.style.transform = `translate(${(dx * 1.8).toFixed(2)}px,${(dy * 1.3).toFixed(2)}px)`;
      },
    };
    ALL.add(b);
    queue();
    return b;
  }

  return { make, kinds: Object.keys(K), still };
})();
