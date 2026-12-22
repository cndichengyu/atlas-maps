(() => {
  const canvas = document.getElementById('map-canvas');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let mode = 'explore';

  const palettes = {
    explore: {
      bg: '#f3f1ea',
      park: 'rgba(176, 232, 165, 0.55)',
      water: 'rgba(155, 212, 252, 0.52)',
      grid: 'rgba(150, 145, 130, 0.14)',
      arterial: 'rgba(255, 255, 255, 0.85)',
      highway: 'rgba(255, 200, 96, 0.65)',
      route: '#007aff',
      routeGlow: 'rgba(0, 122, 255, 0.25)',
      label: 'iOS 26 液态玻璃 · 浅暖探索视图 · GPU 硬件纹理引擎',
    },
    driving: {
      bg: '#eef0f4',
      park: 'rgba(170, 224, 170, 0.42)',
      water: 'rgba(150, 206, 248, 0.46)',
      grid: 'rgba(120, 130, 148, 0.14)',
      arterial: 'rgba(255, 255, 255, 0.88)',
      highway: 'rgba(255, 180, 68, 0.72)',
      route: '#34c759',
      routeGlow: 'rgba(52, 199, 89, 0.28)',
      label: '驾车模式 · 实时路况彩段 · Android 16 导航实时活动',
    },
    transit: {
      bg: '#f2f3f6',
      park: 'rgba(195, 226, 196, 0.42)',
      water: 'rgba(172, 216, 248, 0.44)',
      grid: 'rgba(140, 146, 162, 0.13)',
      arterial: 'rgba(255, 255, 255, 0.82)',
      highway: 'rgba(205, 212, 224, 0.65)',
      route: '#38bdf8',
      routeGlow: 'rgba(56, 189, 248, 0.30)',
      label: '公共交通模式 · 轨交彩线、换乘站点与发车间隔一目了然',
    },
    satellite: {
      bg: '#0c1118',
      park: 'rgba(28, 72, 48, 0.48)',
      water: 'rgba(14, 48, 86, 0.60)',
      grid: 'rgba(148, 178, 214, 0.08)',
      arterial: 'rgba(255, 255, 255, 0.14)',
      highway: 'rgba(255, 184, 68, 0.40)',
      route: '#38bdf8',
      routeGlow: 'rgba(56, 189, 248, 0.35)',
      label: '高清卫星模式 · 深色熏黑液态玻璃与实时路网标签',
    },
  };

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // 流动车流/轨交粒子
  const particles = Array.from({ length: 24 }, (_, i) => ({
    t: Math.random(),
    speed: 0.0007 + (i % 5) * 0.00022,
    lane: i % 3,
    size: 2.6 + (i % 3) * 0.9,
  }));

  function bezierPt(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const tt = t * t, uu = u * u;
    const uuu = uu * u, ttt = tt * t;
    return [
      uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
      uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
    ];
  }

  function render(now) {
    const pal = palettes[mode] || palettes.explore;
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    // 1. 柔和城市绿地与水系色块
    ctx.fillStyle = pal.water;
    ctx.beginPath();
    ctx.moveTo(W * 0.62, -20);
    ctx.bezierCurveTo(W * 0.56, H * 0.30, W * 0.78, H * 0.62, W * 0.72, H + 40);
    ctx.lineTo(W + 40, H + 40);
    ctx.lineTo(W + 40, -20);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.park;
    ctx.beginPath();
    ctx.roundRect(W * 0.04, H * 0.14, W * 0.24, H * 0.26, 48);
    ctx.roundRect(W * 0.16, H * 0.66, W * 0.28, H * 0.22, 54);
    ctx.fill();

    // 2. 细腻城市经纬街区路网
    const step = 76;
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = (now * 0.004) % step; x < W; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = (now * 0.003) % step; y < H; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    // 3. 主干道与高架弧线
    const curves = [
      [[0, H * 0.24], [W * 0.34, H * 0.18], [W * 0.58, H * 0.44], [W, H * 0.32]],
      [[W * 0.12, 0], [W * 0.28, H * 0.38], [W * 0.44, H * 0.66], [W * 0.36, H]],
      [[0, H * 0.78], [W * 0.32, H * 0.62], [W * 0.68, H * 0.74], [W, H * 0.54]],
    ];

    curves.forEach((c, idx) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(c[0][0], c[0][1]);
      ctx.bezierCurveTo(c[1][0], c[1][1], c[2][0], c[2][1], c[3][0], c[3][1]);
      ctx.lineCap = 'round';
      if (mode === 'transit') {
        const lineColors = ['rgba(228,0,43,0.45)', 'rgba(56,189,248,0.55)', 'rgba(52,199,89,0.52)'];
        ctx.strokeStyle = lineColors[idx];
        ctx.lineWidth = 5;
      } else if (mode === 'driving') {
        const trfColors = ['rgba(52,199,89,0.55)', 'rgba(255,176,32,0.58)', 'rgba(255,59,48,0.46)'];
        ctx.strokeStyle = trfColors[idx];
        ctx.lineWidth = 6;
      } else {
        ctx.strokeStyle = idx === 0 ? pal.highway : pal.arterial;
        ctx.lineWidth = idx === 0 ? 7 : 4.5;
      }
      ctx.stroke();
      ctx.restore();
    });

    // 4. 流动光点（车流 / 地铁列车脉冲）
    for (const p of particles) {
      p.t = (p.t + p.speed) % 1;
      const c = curves[p.lane];
      const [px, py] = bezierPt(c[0], c[1], c[2], c[3], p.t);
      ctx.fillStyle = pal.routeGlow;
      ctx.beginPath();
      ctx.arc(px, py, p.size * 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.route;
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);

  // 模式联动（顶部切换 + 手机舞台同步）
  const modeBtns = document.querySelectorAll('.mode-btn');
  const stageTabs = document.querySelectorAll('.stage-tab');
  const previewImg = document.getElementById('phone-preview-img');
  const livePill = document.getElementById('phone-live-pill');
  const modeLabel = document.getElementById('hero-mode-label');

  const modeDefaultShot = {
    explore: { img: 'images/home.png', pill: false },
    driving: { img: 'images/routes.png', pill: true },
    transit: { img: 'images/transit.png', pill: false },
    satellite: { img: 'images/modes_satellite.png', pill: false },
  };

  function setMode(next, syncShot = true) {
    mode = next;
    document.body.setAttribute('data-mode', next);
    modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === next));
    if (modeLabel && palettes[next]) modeLabel.textContent = palettes[next].label;
    if (syncShot && modeDefaultShot[next]) {
      swapPreview(modeDefaultShot[next].img, modeDefaultShot[next].pill);
      stageTabs.forEach((t) => t.classList.toggle('active', t.dataset.img === modeDefaultShot[next].img));
    }
  }

  function swapPreview(src, showPill) {
    if (!previewImg) return;
    if (previewImg.getAttribute('src') !== src) {
      previewImg.style.opacity = '0.35';
      setTimeout(() => {
        previewImg.setAttribute('src', src);
        previewImg.style.opacity = '1';
      }, 130);
    }
    if (livePill) livePill.classList.toggle('show', !!showPill);
  }

  modeBtns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode, true)));

  stageTabs.forEach((t) => {
    t.addEventListener('click', () => {
      stageTabs.forEach((x) => x.classList.remove('active'));
      t.classList.add('active');
      if (t.dataset.mode) setMode(t.dataset.mode, false);
      swapPreview(t.dataset.img, t.dataset.pill === '1');
    });
  });

  // 实时更新手机时钟
  function tickClock() {
    const el = document.getElementById('phone-clock');
    if (!el) return;
    const d = new Date();
    el.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  tickClock();
  setInterval(tickClock, 30000);

  // 赞赏收款码切换（默认微信首选）
  const payTabs = document.querySelectorAll('.pay-tab');
  const qrBox = document.getElementById('support-qr-box');
  const qrImg = document.getElementById('qr-img');
  const qrTitle = document.getElementById('qr-card-title');
  const qrHint = document.getElementById('qr-card-hint');
  const payNote = document.getElementById('pay-note');

  payTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.pay;
      payTabs.forEach((b) => b.classList.toggle('active', b === btn));
      qrBox.setAttribute('data-pay', p);
      if (p === 'wechat') {
        qrImg.src = 'images/qr_wechat.png';
        qrImg.alt = '微信收款码';
        qrTitle.textContent = '微信赞赏 · 推荐首选';
        qrHint.textContent = '打开微信「扫一扫」';
        payNote.textContent = '打开微信「扫一扫」，感谢你的每一份鼓励！';
      } else {
        qrImg.src = 'images/qr_alipay.png';
        qrImg.alt = '支付宝收款码';
        qrTitle.textContent = '支付宝赞赏';
        qrHint.textContent = '打开支付宝「扫一扫」';
        payNote.textContent = '打开支付宝「扫一扫」，感谢你的每一份鼓励！';
      }
    });
  });

  // 真机截图灯箱
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-cap');
  const lbClose = document.getElementById('lb-close');

  document.querySelectorAll('[data-lightbox]').forEach((el) => {
    el.addEventListener('click', () => {
      lbImg.src = el.dataset.lightbox;
      lbCap.textContent = el.dataset.cap || '';
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
    });
  });

  function closeLb() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
  }
  lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });

  // 自动多节点并发测速：自动把响应最快的国内加速节点绑定到主下载按钮
  const mirrorChips = Array.from(document.querySelectorAll('.mirror-chip'));
  const primaryLinks = document.querySelectorAll('.js-dl-primary');
  const mirrorStatus = document.getElementById('mirror-status');
  const mirrorProbes = [
    { idx: 0, name: '高速线路 1', ping: 'https://gh-proxy.org/' },
    { idx: 1, name: '高速线路 2', ping: 'https://gh-proxy.com/' },
    { idx: 2, name: '高速线路 3', ping: 'https://gh.ddlc.top/' },
    { idx: 3, name: '高速线路 4', ping: 'https://git.yylx.win/' },
  ];

  function selectMirror(idx, noteText) {
    const chip = mirrorChips[idx];
    if (!chip) return;
    mirrorChips.forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    const url = chip.getAttribute('href');
    if (url) primaryLinks.forEach((a) => a.setAttribute('href', url));
    if (mirrorStatus && noteText) mirrorStatus.textContent = noteText;
  }

  let bestPicked = false;
  mirrorProbes.forEach((m) => {
    const t0 = performance.now();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3200);
    fetch(m.ping, { mode: 'no-cors', cache: 'no-store', signal: ctrl.signal })
      .then(() => {
        clearTimeout(timer);
        const ms = Math.max(12, Math.round(performance.now() - t0));
        const chip = mirrorChips[m.idx];
        if (chip) chip.textContent = `${m.name} · ${ms}ms`;
        if (!bestPicked) {
          bestPicked = true;
          selectMirror(m.idx, `⚡ 已自动优选最快节点：${m.name}（${ms}ms · 12.8 MB）`);
        }
      })
      .catch(() => {
        clearTimeout(timer);
      });
  });
})();
