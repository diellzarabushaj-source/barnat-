/* DRx — lëvizja e faqes hyrëse (vetëm landing.html).

   Ngarkohet pa `defer` që klasa `js` të vihet para vizatimit të parë: gjendjet
   e fshehura ekzistojnë vetëm nën `html.js`, pra pa këtë skedë faqja del e
   plotë. Asnjë varësi, asnjë kërkesë rrjeti përveç figurës së kapsulave. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!('IntersectionObserver' in window)) return;
  root.classList.add('js');

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  /* --- Titujt ----------------------------------------------------------- */

  /* Teksti ndahet në fjalë e shkronja vetëm gjatë animacionit. Lexuesit e
     ekranit marrin fjalinë e plotë, dhe në fund kthehet teksti origjinal. */
  function playTitle(title) {
    const text = title.textContent.trim();
    if (still.matches) { title.classList.add('fx-done'); return; }
    let char = 0;
    const line = document.createElement('span');
    line.setAttribute('aria-hidden', 'true');
    text.split(/\s+/).forEach((word, index) => {
      if (index) line.append(' ');
      const box = document.createElement('span');
      box.className = 'w';
      box.style.setProperty('--w', index);
      [...word].forEach(letter => {
        const glyph = document.createElement('span');
        glyph.className = 'c';
        glyph.textContent = letter;
        glyph.style.setProperty('--c', char);
        glyph.style.setProperty('--r', ((char * 7919) % 97 / 97).toFixed(2));
        char += 1;
        box.append(glyph);
      });
      line.append(box);
    });
    const spoken = document.createElement('span');
    spoken.className = 'lp-sr';
    spoken.textContent = text;
    title.replaceChildren(spoken, line);
    title.classList.add('fx-on');
    setTimeout(() => {
      title.textContent = text;
      title.classList.replace('fx-on', 'fx-done');
    }, 3200);
  }

  /* --- Mesh-i i heroit --------------------------------------------------- */

  const VERTEX = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FRAGMENT = `precision mediump float;varying vec2 v;uniform float t;uniform float a;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
    float f(vec2 p){return n(p)*.62+n(p*2.03+7.1)*.38;}
    void main(){
      /* Shirita të pjerrët që rrjedhin, jo njolla: koordinatat shtrihen në diagonale. */
      vec2 p=vec2(v.x*a,v.y);
      vec2 d=vec2(p.x*.86+p.y*.5,p.y*.86-p.x*.5);
      float bend=f(d*vec2(.75,.9)+vec2(t*.045,-t*.02));
      vec2 q=vec2(d.x*.42,d.y*1.55+bend*1.15);
      float s=f(q*1.5+vec2(-t*.05,t*.015)),r=f(q*1.7+vec2(t*.04,4.)),m=f(q*1.2+vec2(9.,-t*.03));
      float edge=smoothstep(.12,1.05,v.x*.82+v.y*.42+(bend-.5)*.5);
      vec3 c=mix(vec3(.972,.965,1.),vec3(.82,.79,1.),edge);
      c=mix(c,vec3(.52,.44,1.),smoothstep(.46,.86,s)*edge*.9);
      c=mix(c,vec3(1.,.72,.68),smoothstep(.5,.84,r)*smoothstep(.45,1.,edge)*.85);
      c=mix(c,vec3(.70,.91,1.),smoothstep(.5,.85,m)*(.35+.4*edge));
      c=mix(c,vec3(1.,.90,.74),smoothstep(.58,.9,f(q*1.9+vec2(20.,t*.05)))*smoothstep(.55,1.,edge)*.7);
      gl_FragColor=vec4(c,1.);}`;

  function mesh(canvas, onScreen) {
    const gl = canvas.getContext('webgl', { antialias:false, alpha:false, failIfMajorPerformanceCaveat:true, powerPreference:'low-power' });
    if (!gl) return;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    const time = gl.getUniformLocation(program, 't');
    const aspect = gl.getUniformLocation(program, 'a');
    /* Gradient i butë: 320 pikë mjaftojnë, shfletuesi e zmadhon vetë. */
    const size = () => {
      const ratio = canvas.clientWidth / Math.max(1, canvas.clientHeight);
      canvas.width = 320;
      canvas.height = Math.round(320 / Math.max(.4, ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(aspect, ratio);
    };
    canvas.addEventListener('webglcontextlost', () => canvas.classList.remove('is-live'));
    let last = 0;
    const paint = now => {
      last = now;
      gl.uniform1f(time, 14 + now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const draw = now => { if (now - last >= 32) paint(now); };
    size();
    paint(100);
    /* Ndryshimi i madhësisë e fshin kanavacën, prandaj vizatohet menjëherë, edhe pa animacion. */
    addEventListener('resize', () => { size(); paint(last); }, { passive:true });
    canvas.classList.add('is-live');
    if (!still.matches) onScreen.push(draw);
  }

  /* --- Vala e kapsulave: regjistri që rrjedh pas laptopit ------------------ */

  function wave(canvas, hero, onScreen) {
    const sheet = new Image();
    const context = canvas.getContext('2d');
    const pointer = { x:-9999, y:-9999 };
    const TILE = 128;
    let width = 0, height = 0, scale = 1, path = [], pills = [];

    /* Pikat janë pjesë e gjerësisë/lartësisë së heroit. */
    const WIDE = [[1.06, -.08], [.93, .05], [.80, .13], [.70, .15], [.605, .19], [.53, .31], [.475, .48], [.43, .66], [.375, .80], [.29, .885], [.17, .925], [.04, .915], [-.08, .87]];
    const TALL = [[1.12, .62], [.95, .645], [.76, .65], [.55, .65], [.36, .65], [.19, .665], [.08, .70], [.03, .76], [-.03, .83], [-.16, .90]];

    function along(t) {
      const f = clamp(t, 0, .9999) * (path.length - 3);
      const i = Math.floor(f), u = f - i;
      const [a, b, c, d] = path.slice(i, i + 4);
      const spline = k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
      return [spline(0), spline(1)];
    }

    function layout() {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      width = canvas.clientWidth; height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const points = innerWidth < 1000 ? TALL : WIDE;
      path = [points[0], ...points, points[points.length - 1]].map(([x, y]) => [x * width, y * height]);
      scale = clamp(width / 1440, .52, 1.25);
      const count = innerWidth < 1000 ? 46 : 92;
      if (pills.length !== count) {
        pills = Array.from({ length:count }, (_, index) => {
          const seed = k => { const s = Math.sin(index * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
          return { t:(index + seed(1) * .8) / count, off:(seed(2) + seed(3) - 1), lift:(seed(4) + seed(5) - 1), tile:Math.floor(seed(6) * 32), turn:seed(7) * 6.28, spin:(seed(8) - .5) * .5, depth:seed(9), x:0, y:0, vx:0, vy:0, vr:0 };
        }).sort((a, b) => a.depth - b.depth);
      }
    }

    let start = 0, before = 0;
    function draw(now) {
      if (!sheet.complete || !sheet.naturalWidth) return;
      if (!start) start = now;
      const step = Math.min(50, now - (before || now)) / 16.7;
      before = now;
      const age = still.matches ? 9 : (now - start) / 1000;
      context.clearRect(0, 0, width, height);
      for (const pill of pills) {
        if (!still.matches) pill.t += .00021 * step * (.7 + pill.depth * .6);
        if (pill.t > 1) { pill.t -= 1; pill.x = pill.y = pill.vx = pill.vy = 0; }
        const t = pill.t;
        /* Hyrja: vala mbushet nga lart-djathtas brenda dy sekondave. */
        const shown = clamp((age * .62 - t) * 5, 0, 1);
        if (!shown) continue;
        const [px, py] = along(t);
        const [qx, qy] = along(Math.min(1, t + .01));
        const length = Math.hypot(qx - px, qy - py) || 1;
        const spread = (26 + 62 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * scale;
        const sway = Math.sin(age * .8 + pill.turn * 3) * 5 * scale;
        const homeX = px - (qy - py) / length * pill.off * spread;
        const homeY = py + (qx - px) / length * pill.off * spread + pill.lift * 22 * scale + sway;
        /* Kapsulat i hapin rrugë miut ose gishtit. */
        const dx = homeX + pill.x - pointer.x, dy = homeY + pill.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1, reach = 150 * scale;
        if (distance < reach) {
          const push = (1 - distance / reach) * 2.6 * step;
          pill.vx += dx / distance * push; pill.vy += dy / distance * push; pill.vr += push * .012 * (dx > 0 ? 1 : -1);
        }
        pill.vx = (pill.vx - pill.x * .012 * step) * Math.pow(.92, step);
        pill.vy = (pill.vy - pill.y * .012 * step) * Math.pow(.92, step);
        pill.vr *= Math.pow(.94, step);
        pill.x += pill.vx * step; pill.y += pill.vy * step; pill.turn += pill.vr * step;
        const size = (44 + 44 * pill.depth) * scale * (.62 + .5 * t) * (.4 + .6 * shown);
        const angle = Math.sin(age * .5 * (1 + pill.spin) + pill.turn) * .38 + pill.turn * .0 + pill.vr * 6;
        context.save();
        context.globalAlpha = shown;
        context.translate(homeX + pill.x, homeY + pill.y);
        context.rotate(angle);
        context.drawImage(sheet, pill.tile % 8 * TILE, Math.floor(pill.tile / 8) * TILE, TILE, TILE, -size / 2, -size / 2, size, size);
        context.restore();
      }
    }

    layout();
    let resizing = 0;
    new ResizeObserver(() => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(() => { layout(); if (still.matches) draw(performance.now()); }); }).observe(canvas);
    hero.addEventListener('pointermove', event => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left; pointer.y = event.clientY - box.top;
    }, { passive:true });
    const away = () => { pointer.x = pointer.y = -9999; };
    hero.addEventListener('pointerleave', away);
    hero.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') away(); });
    hero.addEventListener('pointercancel', away);
    sheet.onload = () => { if (still.matches) draw(performance.now()); };
    sheet.src = 'images/landing/kapsula.6fc64559.webp';
    if (!still.matches) onScreen.push(draw);
  }

  /* --- Pajisjet dhe elementet reagojnë ndaj prekjes -------------------------- */

  let near = null;
  function step(device, open) {
    if (open && near && near !== device) step(near, false);
    device.classList.toggle('is-near', open);
    $('.dev__hit', device).setAttribute('aria-pressed', String(open));
    near = open ? device : (near === device ? null : near);
    device.closest('.stage').classList.toggle('has-near', open);
    if (!open) return;
    /* Nga afër duhet versioni i mprehtë i ekranit. */
    $$('.dev__scr', device).forEach(image => { image.sizes = '100vw'; });
    /* Zmadhohet aq sa hyn në ekran dhe vjen drejt mesit të pamjes. */
    const box = $('.dev__hit', device).getBoundingClientRect();
    const view = { width:root.clientWidth, height:innerHeight };
    const own = box.width / $('.dev__hit', device).offsetWidth || 1;
    const phone = device.classList.contains('dev--phone');
    const zoom = clamp(Math.min((view.width - 24) / box.width, (view.height - 110) / box.height), 1.06, phone ? 2.6 : 1.7);
    const limit = device.closest('.st-card,.st-rx__pin,.st-lex,.st-night');
    const frame = limit ? limit.getBoundingClientRect() : { left:0, right:view.width, top:0, bottom:view.height };
    const fit = Math.min(zoom, (frame.right - frame.left - 16) / box.width, (Math.min(frame.bottom, view.height) - Math.max(frame.top, 80) - 16) / box.height);
    const scale = Math.max(1.06, fit);
    const w = box.width * scale / 2 + 8, h = box.height * scale / 2 + 8;
    const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    const left = Math.max(frame.left, 0) + w, right = Math.min(frame.right, view.width) - w;
    const top = Math.max(frame.top, 80) + h, bottom = Math.min(frame.bottom, view.height) - h;
    const x = left <= right ? clamp(cx, left, right) : (left + right) / 2;
    const y = top <= bottom ? clamp(cy, top, bottom) : (top + bottom) / 2;
    device.style.setProperty('--ns', scale.toFixed(3));
    device.style.setProperty('--nx', ((x - cx) / own).toFixed(1) + 'px');
    device.style.setProperty('--ny', ((y - cy) / own).toFixed(1) + 'px');
  }

  function devices() {
    $$('.dev').forEach(device => {
      const hit = $('.dev__hit', device);
      const flat = () => { device.style.setProperty('--rx', '0deg'); device.style.setProperty('--ry', '0deg'); };
      hit.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { device.classList.add('is-hot'); views(device.closest('.stage')); } });
      hit.addEventListener('pointerleave', () => { device.classList.remove('is-hot'); flat(); });
      hit.addEventListener('pointercancel', () => { device.classList.remove('is-hot'); flat(); });
      hit.addEventListener('pointerdown', () => device.classList.add('is-hot'));
      hit.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') setTimeout(() => { device.classList.remove('is-hot'); flat(); }, 260); });
      hit.addEventListener('focus', () => { if (hit.matches(':focus-visible')) device.classList.add('is-hot'); });
      hit.addEventListener('blur', () => device.classList.remove('is-hot'));
      hit.addEventListener('pointermove', event => {
        if (still.matches) return;
        const box = device.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - .5, y = (event.clientY - box.top) / box.height - .5;
        const calm = device.classList.contains('is-near') ? .35 : 1;
        device.style.setProperty('--ry', (clamp(x, -.6, .6) * 15 * calm).toFixed(2) + 'deg');
        device.style.setProperty('--rx', (clamp(y, -.6, .6) * -11 * calm).toFixed(2) + 'deg');
      }, { passive:true });
      hit.addEventListener('click', event => { event.stopPropagation(); step(device, !device.classList.contains('is-near')); });
    });
    document.addEventListener('click', () => { if (near) step(near, false); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && near) step(near, false); });
    let from = 0;
    addEventListener('scroll', () => {
      if (!near) { from = scrollY; return; }
      if (Math.abs(scrollY - from) > 160) step(near, false);
    }, { passive:true });
  }

  function elements() {
    $$('.el').forEach(element => {
      const poke = () => { if (!still.matches) element.classList.add('poke'); };
      element.addEventListener('pointerenter', event => { if (event.pointerType !== 'mouse') return; element.classList.add('is-hot'); poke(); });
      element.addEventListener('pointerleave', () => element.classList.remove('is-hot'));
      element.addEventListener('pointerdown', event => {
        poke();
        if (event.pointerType === 'mouse') return;
        element.classList.add('is-hot');
        setTimeout(() => element.classList.remove('is-hot'), 700);
      });
      element.addEventListener('animationend', event => { if (event.target.classList.contains('ob')) element.classList.remove('poke'); });
    });
  }

  /* Pamjet e tjera të ekranit në hero ngarkohen vetëm kur dikush i afrohet. */
  function views(stage) {
    if (!stage) return;
    $$('img[data-src]', stage).forEach(image => { image.srcset = image.dataset.srcset; image.src = image.dataset.src; image.removeAttribute('data-src'); image.removeAttribute('data-srcset'); });
  }

  function heroViews() {
    const stage = $('.stage--hero');
    const buttons = $$('.st-views button');
    if (!stage || !buttons.length) return;
    const group = $('.st-views');
    group.addEventListener('pointerenter', () => views(stage));
    group.addEventListener('focusin', () => views(stage));
    buttons.forEach((button, index) => button.addEventListener('click', event => {
      event.stopPropagation();
      views(stage);
      buttons.forEach((other, at) => other.setAttribute('aria-pressed', String(at === index)));
      $$('.dev', stage).forEach(device => $$('.dev__scr', device).forEach((screen, at) => screen.classList.toggle('is-on', at === index)));
    }));
  }

  /* --- ATC: shkronja dhe rreshti i saj janë e njëjta gjë ---------------------- */

  function letters() {
    const buttons = $$('.st-letters button');
    const columns = $$('.stage--atc .el--col');
    const line = $('.st-group');
    if (!buttons.length || !line) return;
    let chosen = 0;
    const show = (index, pin) => {
      if (pin) { chosen = index; buttons.forEach((button, at) => button.setAttribute('aria-pressed', String(at === index))); }
      columns.forEach(column => column.classList.toggle('is-hot', column.dataset.el === 'col' + index));
      const [code, ...name] = buttons[index].getAttribute('aria-label').split(', ');
      $('[data-atc-code]', line).textContent = code;
      $('[data-atc-name]', line).textContent = name.join(', ');
      line.style.setProperty('--c', buttons[index].style.getPropertyValue('--c'));
    };
    buttons.forEach((button, index) => {
      button.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') show(index); });
      button.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') show(chosen); });
      button.addEventListener('click', () => { show(index, true); columns.find(column => column.dataset.el === 'col' + index)?.classList.add('poke'); });
    });
    columns.forEach(column => {
      const index = Number(column.dataset.el.slice(3));
      column.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') show(index); });
      column.addEventListener('pointerleave', () => show(chosen));
      column.addEventListener('click', () => show(index, true));
    });
  }

  /* --- Nga kodi te receta: tre hapa --------------------------------------------- */

  function steps() {
    const section = $('[data-steps]');
    if (!section || !$('.stage', section)) return;
    const stage = $('.stage', section), items = $$('.st-steps li', section);
    const pinned = matchMedia('(min-width:1000px) and (min-height:620px)');
    let current = 0, timers = [];
    const go = next => {
      if (next === current) return;
      current = next;
      stage.dataset.step = next;
      items.forEach((item, index) => { item.classList.toggle('is-on', index + 1 === next); item.classList.toggle('is-past', index + 1 < next); });
    };
    const read = () => {
      if (still.matches) { go(3); return; }
      if (!pinned.matches) return;
      const box = section.getBoundingClientRect();
      const progress = -box.top / Math.max(1, box.height - innerHeight);
      go(progress < .3 ? 1 : progress < .64 ? 2 : 3);
    };
    go(1);
    /* Në telefon skena nuk fiksohet: hapat luhen vetë kur shfaqet. */
    new IntersectionObserver((entries, observer) => {
      if (!entries[0].isIntersecting || pinned.matches || still.matches) return;
      observer.disconnect();
      timers = [setTimeout(() => go(2), 1100), setTimeout(() => go(3), 2500)];
    }, { threshold:.35 }).observe(stage);
    pinned.addEventListener('change', () => { timers.forEach(clearTimeout); if (pinned.matches) read(); else go(3); });
    addEventListener('scroll', read, { passive:true });
    read();
  }

  /* --- Filmi: luhet pa zë kur shfaqet, me zë vetëm kur e kërkon vizitori --------- */

  function film() {
    const show = $('[data-film]');
    if (!show) return;
    const video = $('video', show), frame = $('.st-film__frame', show), image = $('.st-film__still', show);
    const badge = $('.st-film__badge', show), play = $('.st-film__play', show), mute = $('.st-film__mute', show), full = $('.st-film__full', show);
    const row = $('.st-film__parts', show), parts = $$('button', row);
    const glow = $('.st-film__glow', show), light = glow.getContext('2d');
    const LENGTH = 66;
    const starts = parts.map(part => Number(part.dataset.at));
    const ends = starts.map((at, index) => starts[index + 1] || LENGTH);
    /* Me lëvizje të reduktuar ose kursim të të dhënave filmi pret klikimin. */
    let chosen = false, held = still.matches || Boolean(navigator.connection?.saveData);
    let seen = false, current = -1, painted = 0, pending = 0;

    video.controls = false;
    video.muted = true;
    video.loop = true;
    parts.forEach((part, index) => part.parentElement.style.setProperty('--len', (ends[index] - starts[index]).toFixed(1)));
    show.classList.add('is-ready');

    /* Drita rreth kornizës: kuadri i tanishëm, i përzier butë me të kaluarin. */
    const shine = (source, mix) => { light.globalAlpha = mix; light.drawImage(source, 0, 0, glow.width, glow.height); };
    const first = () => { if (!painted) shine(image, 1); };
    if (image.complete && image.naturalWidth) first();
    else image.addEventListener('load', first, { once:true });

    function draw(now) {
      const time = video.currentTime;
      parts.forEach((part, index) => part.style.setProperty('--p', clamp((time - starts[index]) / (ends[index] - starts[index]), 0, 1).toFixed(4)));
      const at = starts.filter(start => time >= start).length - 1;
      if (at !== current) {
        current = at;
        parts.forEach((part, index) => part.setAttribute('aria-current', String(index === at)));
        /* Vetëm shiriti rrëshqet, kurrë faqja. */
        if (row.scrollWidth > row.clientWidth) row.scrollTo({ left:parts[at].parentElement.offsetLeft - row.offsetLeft - 24, behavior:still.matches ? 'auto' : 'smooth' });
      }
      if (now - painted > 80 && video.readyState > 1) { painted = now; shine(video, .2); }
    }
    const tick = now => { pending = 0; draw(now); if (!video.paused) pending = requestAnimationFrame(tick); };
    const wake = () => { if (!pending) pending = requestAnimationFrame(tick); };

    const label = () => {
      play.classList.toggle('is-off', video.paused);
      play.setAttribute('aria-label', video.paused ? 'Luaj filmin' : 'Ndal filmin');
      mute.classList.toggle('is-off', video.muted);
      mute.setAttribute('aria-pressed', String(!video.muted));
    };
    /* Shfletuesi mund ta refuzojë nisjen vetvetiu; atëherë mbetet pamja dhe butoni. */
    const run = () => { held = false; video.play().catch(label); };
    const open = () => { chosen = true; video.loop = false; video.muted = false; show.classList.add('is-open'); };
    const start = () => { open(); video.currentTime = 0; run(); };
    const toggle = () => { if (video.paused) run(); else { held = true; video.pause(); } };

    video.addEventListener('playing', () => { show.classList.add('is-live'); label(); wake(); });
    video.addEventListener('pause', label);
    video.addEventListener('volumechange', label);
    video.addEventListener('seeked', wake);
    video.addEventListener('ended', () => {
      chosen = false;
      held = true;
      $('span', badge).textContent = 'Shiko përsëri';
      show.classList.toggle('is-open', false);
    });
    video.addEventListener('click', () => { if (chosen) toggle(); else start(); });
    badge.addEventListener('click', () => { start(); play.focus({ preventScroll:true }); });
    play.addEventListener('click', toggle);
    mute.addEventListener('click', () => { if (video.muted) { open(); if (video.paused) run(); } else video.muted = true; });
    parts.forEach((part, index) => part.addEventListener('click', () => { video.currentTime = starts[index]; run(); }));
    full.addEventListener('click', () => {
      if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
      else if (video.webkitEnterFullscreen && video.readyState) video.webkitEnterFullscreen();
      else if (video.webkitEnterFullscreen) video.addEventListener('loadedmetadata', () => video.webkitEnterFullscreen(), { once:true });
      if (video.paused) run();
    });
    document.addEventListener('fullscreenchange', () => { video.controls = document.fullscreenElement === video; });

    /* Butoni i zërit shkon te miu, brenda kornizës, dhe kthehet në qoshe. */
    const place = (x, y) => { badge.style.setProperty('--bx', x.toFixed(1) + 'px'); badge.style.setProperty('--by', y.toFixed(1) + 'px'); };
    const wide = matchMedia('(min-width:1000px)');
    show.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || still.matches || chosen || !wide.matches) return;
      const box = frame.getBoundingClientRect(), w = badge.offsetWidth / 2, h = badge.offsetHeight / 2;
      if (event.clientY > box.bottom) { place(0, 0); return; }
      place(clamp(event.clientX - box.left, w + 12, box.width - w - 12) - badge.offsetLeft - w, clamp(event.clientY - box.top, h + 12, box.height - h - 12) - badge.offsetTop - h);
    }, { passive:true });
    show.addEventListener('pointerleave', () => place(0, 0));
    wide.addEventListener('change', () => place(0, 0));
    badge.addEventListener('focus', () => { if (badge.matches(':focus-visible')) place(0, 0); });

    /* Dera hapet një herë; filmi luan vetëm sa është në ekran. */
    if (still.matches) show.classList.add('in');
    else new IntersectionObserver((entries, observer) => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      show.classList.add('in');
    }, { threshold:.22 }).observe(show);
    new IntersectionObserver(entries => {
      const ratio = entries[entries.length - 1].intersectionRatio;
      if (!seen && ratio >= .4) { seen = true; if (!held && video.paused) run(); return; }
      if (!seen || ratio >= .15) return;
      seen = false;
      if (video.paused || document.fullscreenElement === video) return;
      video.pause();
      held = chosen;
    }, { threshold:[0, .15, .4, .6] }).observe(frame);
    label();
    draw(0);
  }

  /* --- Nisja ----------------------------------------------------------------------- */

  function begin() {
    const nav = $('.st-nav');
    const stuck = () => nav?.classList.toggle('is-stuck', scrollY > 12);
    addEventListener('scroll', stuck, { passive:true });
    stuck();
    /* Menyja mobile hapet me :target; pas zgjedhjes hash-i i seksionit e mbyll. */

    const loops = [];
    const hero = $('.st-hero');
    const meshCanvas = $('[data-mesh]'), waveCanvas = $('[data-wave]');
    if (meshCanvas) mesh(meshCanvas, loops);
    if (waveCanvas && hero) wave(waveCanvas, hero, loops);
    let visible = false, frame = 0;
    const tick = now => { frame = 0; if (!visible || document.hidden) return; loops.forEach(draw => draw(now)); frame = requestAnimationFrame(tick); };
    const wake = () => { if (loops.length && visible && !document.hidden && !frame) frame = requestAnimationFrame(tick); };
    if (hero) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; wake(); }).observe(hero);
    document.addEventListener('visibilitychange', wake);

    const close = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('near');
      close.unobserve(entry.target);
    }), { rootMargin:'900px 0px' });
    const enter = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('near');
      enter.unobserve(entry.target);
      requestAnimationFrame(() => requestAnimationFrame(() => entry.target.classList.add('in')));
    }), { rootMargin:'0px 0px -24% 0px', threshold:.12 });
    $$('.stage').forEach(stage => {
      close.observe(stage);
      if (still.matches) stage.classList.add('near', 'in');
      /* Heroi hyn menjëherë: në telefona të vegjël vetëm maja e laptopit është në ekran dhe vendi dukej bosh. */
      else if (stage.dataset.stage === 'hero') { stage.classList.add('near'); requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('in'))); }
      else enter.observe(stage);
    });

    const read = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      read.unobserve(entry.target);
      if (entry.target.hasAttribute('data-fx')) playTitle(entry.target);
      else entry.target.classList.add('is-read');
    }), { rootMargin:'0px 0px -12% 0px', threshold:.3 });
    /* Titulli pret shkronjat e vërteta që animacioni të mos ndërrojë font në mes. */
    const fonts = document.fonts?.ready || Promise.resolve();
    Promise.race([fonts, new Promise(resolve => setTimeout(resolve, 900))]).then(() => $$('[data-fx],[data-sweep]').forEach(node => read.observe(node)));

    devices();
    elements();
    heroViews();
    letters();
    steps();
    film();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin);
  else begin();
})();
