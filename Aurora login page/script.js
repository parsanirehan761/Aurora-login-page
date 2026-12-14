/* =====================================================
   LIVE BACKGROUND — night sky, aurora, moon, stars,
   shooting stars, parallax mountains, drifting fog
   ===================================================== */
(() => {
  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');
  let W, H, DPR, mountains = [], stars = [], fogs = [], shooters = [];
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const rand = (a, b) => a + Math.random() * (b - a);

  /* --- value-noise helpers for natural terrain --- */
  function makeRidge(seed, roughness, base, amp) {
    const pts = [];
    const n = 220;
    let s = seed;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const octave = (x, f) => {
      const i = Math.floor(x * f), t = x * f - i;
      const a = Math.sin((i + seed) * 127.1) * 43758.5453 % 1;
      const b = Math.sin((i + 1 + seed) * 127.1) * 43758.5453 % 1;
      const u = t * t * (3 - 2 * t);
      return Math.abs(a) * (1 - u) + Math.abs(b) * u;
    };
    for (let i = 0; i <= n; i++) {
      const x = i / n;
      let y = 0, f = 3, a = 1;
      for (let o = 0; o < 5; o++) { y += octave(x, f) * a; f *= 2; a *= roughness; }
      pts.push(base - y * amp + rnd() * 1.5);
    }
    return pts;
  }

  function buildMountains() {
    mountains = [];
    const layers = [
      { seed: 11, r: .55, base: .74, amp: .26, color: ['#0d1430', '#070b1d'], depth: 8,  fog: .0 },
      { seed: 29, r: .52, base: .82, amp: .22, color: ['#0a1027', '#060919'], depth: 16, fog: .22 },
      { seed: 47, r: .5,  base: .90, amp: .20, color: ['#070b1c', '#04060f'], depth: 28, fog: .3 },
      { seed: 83, r: .48, base: 1.0,  amp: .18, color: ['#04060f', '#02030a'], depth: 44, fog: 0 },
    ];
    layers.forEach(l => {
      const pts = makeRidge(l.seed, l.r, l.base * H, l.amp * H * 1.2);
      const off = document.createElement('canvas');
      off.width = W * 1.2; off.height = H;
      const c = off.getContext('2d');
      const g = c.createLinearGradient(0, H * .5, 0, H);
      g.addColorStop(0, l.color[0]); g.addColorStop(1, l.color[1]);
      c.fillStyle = g;
      c.beginPath(); c.moveTo(0, H);
      pts.forEach((y, i) => c.lineTo((i / (pts.length - 1)) * off.width, y));
      c.lineTo(off.width, H); c.closePath(); c.fill();
      // rim light on the ridge
      c.strokeStyle = 'rgba(140,170,255,.10)'; c.lineWidth = 1.2;
      c.beginPath();
      pts.forEach((y, i) => { const x = (i / (pts.length - 1)) * off.width; i ? c.lineTo(x, y) : c.moveTo(x, y); });
      c.stroke();
      mountains.push({ off, depth: l.depth, fog: l.fog });
    });
  }

  function buildStars() {
    const count = Math.min(520, Math.floor((W * H) / 3500));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H * .78,
      r: Math.random() ** 3 * 1.6 + .25,
      tw: rand(.4, 2.2), ph: Math.random() * 6.28,
      hue: Math.random() < .2 ? 215 : Math.random() < .15 ? 35 : 200,
      depth: rand(.5, 3)
    }));
  }

  function buildFog() {
    fogs = Array.from({ length: 9 }, (_, i) => ({
      x: Math.random() * W, y: H * rand(.62, .96),
      r: rand(220, 480), speed: rand(4, 12) * (Math.random() < .5 ? -1 : 1),
      a: rand(.05, .11), tint: i % 3 === 0 ? '120,150,255' : '150,175,220'
    }));
  }

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildMountains(); buildStars(); buildFog();
  }

  function drawSky() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#02030b');
    g.addColorStop(.35, '#070d26');
    g.addColorStop(.65, '#10193f');
    g.addColorStop(.85, '#1b2552');
    g.addColorStop(1, '#2a2f66');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function drawMilkyWay(t) {
    ctx.save();
    ctx.translate(W * .5 + mouse.x * -6, H * .3 + mouse.y * -4);
    ctx.rotate(-.42);
    const g = ctx.createLinearGradient(0, -H * .16, 0, H * .16);
    g.addColorStop(0, 'rgba(120,130,255,0)');
    g.addColorStop(.5, 'rgba(170,180,255,.10)');
    g.addColorStop(1, 'rgba(120,130,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-W, -H * .16, W * 2, H * .32);
    ctx.restore();
  }

  function drawStars(t) {
    stars.forEach(s => {
      const a = .45 + .55 * Math.sin(t * s.tw + s.ph);
      const x = s.x + mouse.x * -s.depth * 3, y = s.y + mouse.y * -s.depth * 2;
      ctx.globalAlpha = Math.max(.08, a);
      ctx.fillStyle = `hsl(${s.hue},80%,88%)`;
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.283); ctx.fill();
      if (s.r > 1.2) { // soft glow on brighter stars
        ctx.globalAlpha *= .25;
        ctx.beginPath(); ctx.arc(x, y, s.r * 3.4, 0, 6.283); ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
  }

  function drawAurora(t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bands = [
      { c: [60, 255, 190],  y: .30, h: .30, sp: .22, amp: 70, a: .36 },
      { c: [110, 120, 255], y: .26, h: .26, sp: .16, amp: 90, a: .30 },
      { c: [190, 90, 255],  y: .34, h: .20, sp: .28, amp: 60, a: .20 },
    ];
    bands.forEach((b, bi) => {
      const step = 5;
      for (let x = -20; x <= W + 20; x += step) {
        const w1 = Math.sin(x * .0036 + t * b.sp + bi * 2);
        const w2 = Math.sin(x * .0082 - t * b.sp * 1.4 + bi);
        const w3 = Math.sin(x * .0016 + t * .1);
        const top = H * b.y + w1 * b.amp + w2 * b.amp * .45 + mouse.y * -10;
        const hh = H * b.h * (.55 + .45 * (w3 * .5 + .5)) * (.8 + .2 * Math.sin(x * .02 + t * .8));
        const g = ctx.createLinearGradient(0, top, 0, top + hh);
        const [r, gg, bb] = b.c;
        g.addColorStop(0, `rgba(${r},${gg},${bb},0)`);
        g.addColorStop(.12, `rgba(${r},${gg},${bb},${b.a})`);
        g.addColorStop(.5, `rgba(${r},${gg},${bb},${b.a * .35})`);
        g.addColorStop(1, `rgba(${r},${gg},${bb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x + mouse.x * -14, top, step + 1, hh);
      }
    });
    ctx.restore();
  }

  function drawMoon(t) {
    const x = W * .82 + mouse.x * -10, y = H * .2 + mouse.y * -8, r = Math.min(W, H) * .045;
    const halo = ctx.createRadialGradient(x, y, r * .8, x, y, r * 9);
    halo.addColorStop(0, 'rgba(200,215,255,.28)');
    halo.addColorStop(.3, 'rgba(140,165,255,.09)');
    halo.addColorStop(1, 'rgba(140,165,255,0)');
    ctx.fillStyle = halo; ctx.fillRect(x - r * 10, y - r * 10, r * 20, r * 20);

    const body = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
    body.addColorStop(0, '#fbfcff'); body.addColorStop(.7, '#dfe6fb'); body.addColorStop(1, '#b7c2e6');
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    // craters
    ctx.fillStyle = 'rgba(120,135,180,.22)';
    [[-.3, -.1, .22], [.28, .22, .17], [.05, -.4, .12], [-.1, .38, .14], [.4, -.25, .09]].forEach(([dx, dy, k]) => {
      ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, k * r, 0, 6.283); ctx.fill();
    });
  }

  function spawnShooter() {
    const fromLeft = Math.random() < .5;
    shooters.push({
      x: rand(W * .1, W * .9), y: rand(0, H * .35),
      vx: rand(520, 780) * (fromLeft ? 1 : -1), vy: rand(180, 320),
      life: 0, max: rand(.7, 1.2)
    });
  }
  let nextShooter = 2;
  function drawShooters(dt) {
    nextShooter -= dt;
    if (nextShooter <= 0 && !reduce) { spawnShooter(); nextShooter = rand(3, 8); }
    shooters = shooters.filter(s => s.life < s.max);
    shooters.forEach(s => {
      s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const k = 1 - s.life / s.max, len = .09;
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * len, s.y - s.vy * len);
      g.addColorStop(0, `rgba(255,255,255,${k})`);
      g.addColorStop(1, 'rgba(160,190,255,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * len, s.y - s.vy * len); ctx.stroke();
    });
  }

  function drawFogBlob(f, dt, mul) {
    f.x += f.speed * dt;
    if (f.x > W + f.r) f.x = -f.r; if (f.x < -f.r) f.x = W + f.r;
    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
    g.addColorStop(0, `rgba(${f.tint},${f.a * mul})`);
    g.addColorStop(1, `rgba(${f.tint},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
  }

  function drawMountains(dt) {
    mountains.forEach((m, i) => {
      const ox = -(m.off.width - W) / 2 + mouse.x * -m.depth;
      const oy = mouse.y * -m.depth * .4;
      ctx.drawImage(m.off, ox, oy, m.off.width, H);
      if (m.fog) {
        const part = fogs.filter((_, k) => k % 3 === i % 3);
        part.forEach(f => drawFogBlob(f, dt, 1.4));
      }
    });
  }

  let last = performance.now(), t = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (!reduce) t += dt;
    mouse.x += (mouse.tx - mouse.x) * .05;
    mouse.y += (mouse.ty - mouse.y) * .05;

    drawSky();
    drawMilkyWay(t);
    drawStars(t);
    drawMoon(t);
    drawAurora(t);
    drawShooters(dt);
    drawMountains(dt);

    // bottom mist for depth
    const mist = ctx.createLinearGradient(0, H * .7, 0, H);
    mist.addColorStop(0, 'rgba(80,100,200,0)');
    mist.addColorStop(1, 'rgba(40,55,130,.28)');
    ctx.fillStyle = mist; ctx.fillRect(0, H * .7, W, H * .3);

    requestAnimationFrame(frame);
  }

  addEventListener('resize', resize);
  addEventListener('pointermove', e => {
    mouse.tx = (e.clientX / innerWidth - .5) * 2;
    mouse.ty = (e.clientY / innerHeight - .5) * 2;
  });
  resize();
  requestAnimationFrame(frame);
})();


/* =====================================================
   UI / UX
   ===================================================== */
(() => {
  const $ = s => document.querySelector(s);
  const card = $('#card'), glow = $('#cardShine'), cursorGlow = $('#cursorGlow');
  const form = $('#loginForm'), btn = $('#submitBtn');
  const email = $('#email'), pw = $('#password');

  /* cursor glow follows pointer */
  addEventListener('pointermove', e => {
    cursorGlow.style.transform = `translate(${e.clientX - 260}px, ${e.clientY - 260}px)`;
  });

  /* 3D tilt + light that follows the mouse (desktop only) */
  if (matchMedia('(hover:hover) and (min-width:700px)').matches) {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transform = `rotateY(${(x - .5) * 8}deg) rotateX(${(.5 - y) * 8}deg) translateZ(0)`;
      glow.style.setProperty('--mx', x * 100 + '%');
      glow.style.setProperty('--my', y * 100 + '%');
    });
    card.addEventListener('pointerleave', () => (card.style.transform = ''));
  }

  /* show / hide password */
  const eye = $('#togglePw');
  eye.addEventListener('click', () => {
    const show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    eye.classList.toggle('on', show);
    eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    pw.focus();
  });

  /* validation */
  const setState = (input, msgEl, ok, text) => {
    const f = input.closest('.field');
    f.classList.toggle('invalid', !ok);
    f.classList.toggle('valid', ok && input.value.length > 0);
    msgEl.textContent = ok ? '' : text;
    return ok;
  };
  const checkEmail = () => setState(email, $('#emailMsg'),
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()), 'Enter a valid email address');
  const checkPw = () => setState(pw, $('#passwordMsg'),
    pw.value.length >= 6, 'Password must be at least 6 characters');

  email.addEventListener('blur', checkEmail);
  pw.addEventListener('blur', checkPw);
  email.addEventListener('input', () => email.closest('.field').classList.contains('invalid') && checkEmail());
  pw.addEventListener('input', () => pw.closest('.field').classList.contains('invalid') && checkPw());

  /* remember me */
  try {
    const saved = localStorage.getItem('aurora_email');
    if (saved) { email.value = saved; $('#remember').checked = true; }
  } catch (_) {}

  /* button ripple */
  btn.addEventListener('pointerdown', e => {
    const r = btn.getBoundingClientRect(), d = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    btn.appendChild(s); setTimeout(() => s.remove(), 700);
  });

  /* submit */
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const ok = checkEmail() & checkPw();
    if (!ok) {
      card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
      (email.closest('.field').classList.contains('invalid') ? email : pw).focus();
      return;
    }
    btn.classList.add('loading'); btn.disabled = true;

    try {
      if ($('#remember').checked) localStorage.setItem('aurora_email', email.value.trim());
      else localStorage.removeItem('aurora_email');
    } catch (_) {}

    /* ---- replace this block with your real API call ----
       const res = await fetch('/api/login', {
         method: 'POST', headers: {'Content-Type':'application/json'},
         body: JSON.stringify({ email: email.value, password: pw.value })
       });
    ------------------------------------------------------ */
    await new Promise(r => setTimeout(r, 1600));

    btn.classList.remove('loading'); btn.classList.add('done');
    setTimeout(() => {
      btn.classList.remove('done'); btn.disabled = false;
      // window.location.href = '/dashboard';
    }, 1800);
  });
})();
