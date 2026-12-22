(() => {
  /* ================================================================
   * 0. MOBILE NAV DRAWER & DOWNLOAD MIRROR POPOVER
   * ================================================================ */
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const mirrorDropdown = document.getElementById('mirror-dropdown');
  const mirrorToggle = document.getElementById('mirror-toggle');
  if (mirrorDropdown && mirrorToggle) {
    mirrorToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = mirrorDropdown.classList.toggle('open');
      mirrorToggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (!mirrorDropdown.contains(e.target)) {
        mirrorDropdown.classList.remove('open');
        mirrorToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ================================================================
   * 1. FAST ZERO-CORS INTERACTIVE MAP ENGINE (AMap GCJ-02 Retina Tiles)
   *    - 无 crossOrigin 阻塞，探索 / 路况 / 地铁 / 卫星 100% 正常极速加载
   *    - 瞬时切城落点（零跨省沿途无效瓦片请求风暴）
   *    - 中心向外优先排序 + 只读父瓦片缓存兜底 + 闲时静默预热其余 4 城
   * ================================================================ */
  const stage = document.getElementById('map-preview');
  const canvas = document.getElementById('live-map-canvas');
  const ctx = canvas.getContext('2d');
  const loadingBar = document.getElementById('map-loading-bar');
  const coordReadout = document.getElementById('coord-readout');
  const scaleLabel = document.getElementById('scale-label');
  const miniDur = document.getElementById('mini-dur');
  const miniLive = document.getElementById('mini-live');
  const miniBadges = document.getElementById('mini-badges');
  const miniSub = document.getElementById('mini-sub');

  const SUBWAY_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 15h.01M16 15h.01M8 18l-2 3m10-3l2 3"/></svg>';

  const CITIES = {
    shanghai: {
      name: '上海',
      lat: 31.255, lon: 121.491, zoom: 13.7,
      dur: '27 分钟', live: '2号线 约 2 分钟进站',
      sub: '陆家嘴上车 · 南京东路换乘 · 共 6 站 · ¥4',
      badges: [{ label: '2号线', color: '#86b81c' }, { label: '10号线', color: '#9b7ede' }],
      legs: [
        { color: '#86b81c', pts: [[31.2383, 121.5021], [31.2380, 121.4846]] },
        { color: '#9b7ede', pts: [[31.2380, 121.4846], [31.2439, 121.4819], [31.2519, 121.4836], [31.2591, 121.4892], [31.2683, 121.4946], [31.2747, 121.5015]] },
      ],
      labels: [
        { lat: 31.2383, lon: 121.5021, text: '陆家嘴', color: '#86b81c' },
        { lat: 31.2380, lon: 121.4846, text: '南京东路 · 换乘', color: '#9b7ede' },
        { lat: 31.2747, lon: 121.5015, text: '四平路', color: '#9b7ede' },
      ],
    },
    beijing: {
      name: '北京',
      lat: 39.918, lon: 116.456, zoom: 14.0,
      dur: '18 分钟', live: '10号线 即将进站',
      sub: '国贸上车 · 团结湖下车 · 10号线直达 · ¥3',
      badges: [{ label: '10号线', color: '#009bc0' }, { label: '1号线', color: '#c23a30' }],
      legs: [
        { color: '#c23a30', pts: [[39.9087, 116.4342], [39.9087, 116.4472], [39.9087, 116.4618]] },
        { color: '#009bc0', pts: [[39.9087, 116.4618], [39.9168, 116.4618], [39.9242, 116.4618], [39.9337, 116.4618]] },
      ],
      labels: [
        { lat: 39.9087, lon: 116.4618, text: '国贸 · 换乘', color: '#009bc0' },
        { lat: 39.9337, lon: 116.4618, text: '团结湖 / 三里屯', color: '#009bc0' },
      ],
    },
    shenzhen: {
      name: '深圳',
      lat: 22.541, lon: 114.054, zoom: 14.0,
      dur: '16 分钟', live: '4号线 约 3 分钟进站',
      sub: '市民中心 → 会展中心 → 深圳湾方向 · ¥3',
      badges: [{ label: '4号线', color: '#da291c' }, { label: '1号线', color: '#00a651' }],
      legs: [
        { color: '#da291c', pts: [[22.5486, 114.0597], [22.5410, 114.0598], [22.5349, 114.0598]] },
        { color: '#00a651', pts: [[22.5349, 114.0598], [22.5348, 114.0468], [22.5356, 114.0298]] },
      ],
      labels: [
        { lat: 22.5486, lon: 114.0597, text: '市民中心', color: '#da291c' },
        { lat: 22.5349, lon: 114.0598, text: '会展中心 · 换乘', color: '#00a651' },
      ],
    },
    chengdu: {
      name: '成都',
      lat: 30.654, lon: 104.072, zoom: 14.1,
      dur: '14 分钟', live: '2号线 约 2 分钟进站',
      sub: '春熙路上车 · 天府广场换乘 1号线 · ¥2',
      badges: [{ label: '2号线', color: '#ef6c00' }, { label: '1号线', color: '#1b3b8c' }],
      legs: [
        { color: '#ef6c00', pts: [[30.6548, 104.0815], [30.6573, 104.0658]] },
        { color: '#1b3b8c', pts: [[30.6573, 104.0658], [30.6486, 104.0658], [30.6382, 104.0658]] },
      ],
      labels: [
        { lat: 30.6548, lon: 104.0815, text: '春熙路', color: '#ef6c00' },
        { lat: 30.6573, lon: 104.0658, text: '天府广场 · 换乘', color: '#1b3b8c' },
      ],
    },
    hangzhou: {
      name: '杭州',
      lat: 30.260, lon: 120.168, zoom: 14.0,
      dur: '12 分钟', live: '1号线 约 3 分钟进站',
      sub: '龙翔桥上车 · 凤起路换乘 2号线 · ¥2',
      badges: [{ label: '1号线', color: '#e62e2d' }, { label: '2号线', color: '#f39800' }],
      legs: [
        { color: '#e62e2d', pts: [[30.2546, 120.1636], [30.2621, 120.1635], [30.2705, 120.1634]] },
        { color: '#f39800', pts: [[30.2621, 120.1635], [30.2620, 120.1745], [30.2618, 120.1865]] },
      ],
      labels: [
        { lat: 30.2546, lon: 120.1636, text: '龙翔桥 · 西湖', color: '#e62e2d' },
        { lat: 30.2621, lon: 120.1635, text: '凤起路 · 换乘', color: '#f39800' },
      ],
    },
  };

  function lonToX(lon) { return (lon + 180) / 360; }
  function latToY(lat) {
    const r = (lat * Math.PI) / 180;
    return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2;
  }
  function xToLon(x) { return x * 360 - 180; }
  function yToLat(y) {
    const n = Math.PI - 2 * Math.PI * y;
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  }

  const params = new URLSearchParams(window.location.search);
  const initCity = CITIES[params.get('city')] ? params.get('city') : 'shanghai';
  const initMode = ['explore', 'driving', 'transit', 'satellite'].includes(params.get('mode')) ? params.get('mode') : 'explore';

  let activeCityKey = initCity;
  let mapMode = initMode;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0;
  let H = 0;
  let inFlightCount = 0;
  let needsRedraw = true;

  const cam = {
    cx: lonToX(CITIES[initCity].lon),
    cy: latToY(CITIES[initCity].lat),
    zoom: CITIES[initCity].zoom,
    tz: CITIES[initCity].zoom,
  };

  function worldPx(z = cam.zoom) { return 256 * Math.pow(2, z); }
  function latLonToScreen(lat, lon) {
    const wp = worldPx();
    return [(lonToX(lon) - cam.cx) * wp + W / 2, (latToY(lat) - cam.cy) * wp + H / 2];
  }

  const tileCache = new Map();
  const MAX_TILES = 480;

  function tileUrl(layer, z, x, y) {
    const srv = 1 + ((x + y) & 3);
    if (layer === 'sat') return `https://webst0${srv}.is.autonavi.com/appmaptile?style=6&x=${x}&y=${y}&z=${z}`;
    if (layer === 'lbl') return `https://webst0${srv}.is.autonavi.com/appmaptile?style=8&scl=1&x=${x}&y=${y}&z=${z}`;
    if (layer === 'trf') return `https://tm.amap.com/trafficengine/mapabc/traffictile?v=1.0&;t=1&x=${x}&y=${y}&z=${z}`;
    return `https://wprd0${srv}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scl=1&style=7&x=${x}&y=${y}&z=${z}`;
  }

  function updateLoadingUi() {
    if (loadingBar) loadingBar.classList.toggle('active', inFlightCount > 0);
  }

  function peekTile(layer, z, x, y) {
    const entry = tileCache.get(`${layer}/${z}/${x}/${y}`);
    return entry && entry.status === 'ready' ? entry.img : null;
  }

  function requestTile(layer, z, x, y, silent = false) {
    const key = `${layer}/${z}/${x}/${y}`;
    const existing = tileCache.get(key);
    if (existing) {
      if (existing.status === 'ready') {
        tileCache.delete(key);
        tileCache.set(key, existing);
        return existing.img;
      }
      if (existing.status === 'loading') return null;
      if (Date.now() - existing.failedAt < 3500) return null;
      tileCache.delete(key);
    }

    if (tileCache.size >= MAX_TILES) {
      const oldest = tileCache.keys().next().value;
      tileCache.delete(oldest);
    }

    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    const entry = { img, status: 'loading', failedAt: 0 };
    tileCache.set(key, entry);

    if (!silent) {
      inFlightCount++;
      updateLoadingUi();
    }

    const settle = (ok) => {
      if (!silent) {
        inFlightCount = Math.max(0, inFlightCount - 1);
        updateLoadingUi();
      }
      if (ok) entry.status = 'ready';
      else { entry.status = 'error'; entry.failedAt = Date.now(); }
      needsRedraw = true;
    };

    img.onload = () => settle(true);
    img.onerror = () => settle(false);
    img.src = tileUrl(layer, z, x, y);
    return null;
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    needsRedraw = true;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    const wp = worldPx();
    cam.cx -= dx / wp;
    cam.cy = Math.max(0.05, Math.min(0.95, cam.cy - dy / wp));
    needsRedraw = true;
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function renderLineBadges(badges) {
    return badges
      .map((b) => `<span class="line-tag" style="background:${b.color}">${SUBWAY_SVG}${b.label}</span>`)
      .join('<span class="line-arrow">›</span>');
  }

  function selectCity(key) {
    const c = CITIES[key];
    if (!c) return;
    activeCityKey = key;
    cam.cx = lonToX(c.lon);
    cam.cy = latToY(c.lat);
    cam.zoom = c.zoom;
    cam.tz = c.zoom;
    document.querySelectorAll('.city-tab').forEach((b) => {
      const isAct = b.dataset.city === key;
      b.classList.toggle('active', isAct);
      if (isAct && b.parentElement) {
        const p = b.parentElement;
        const left = b.offsetLeft - p.offsetLeft - 8;
        if (left < p.scrollLeft || left + b.offsetWidth > p.scrollLeft + p.clientWidth) {
          p.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
        }
      }
    });
    if (miniDur) miniDur.textContent = c.dur;
    if (miniLive) miniLive.textContent = c.live;
    if (miniSub) miniSub.textContent = c.sub;
    if (miniBadges) miniBadges.innerHTML = renderLineBadges(c.badges);
    needsRedraw = true;
  }

  function setMapMode(mode) {
    mapMode = mode;
    if (stage) stage.setAttribute('data-map-mode', mode);
    document.querySelectorAll('.layer-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    needsRedraw = true;
  }

  selectCity(initCity);
  setMapMode(initMode);

  document.querySelectorAll('.city-tab').forEach((b) => b.addEventListener('click', () => selectCity(b.dataset.city)));
  document.querySelectorAll('.layer-btn').forEach((b) => b.addEventListener('click', () => setMapMode(b.dataset.mode)));
  document.getElementById('btn-zoom-in')?.addEventListener('click', () => { cam.tz = Math.min(18, cam.tz + 1); needsRedraw = true; });
  document.getElementById('btn-zoom-out')?.addEventListener('click', () => { cam.tz = Math.max(11, cam.tz - 1); needsRedraw = true; });
  document.getElementById('btn-recenter')?.addEventListener('click', () => selectCity(activeCityKey));

  function idlePrefetchCities() {
    const queue = [];
    Object.keys(CITIES).forEach((k) => {
      if (k === activeCityKey) return;
      const c = CITIES[k];
      const zi = Math.round(c.zoom);
      const n = 1 << zi;
      const cx = Math.floor(lonToX(c.lon) * n);
      const cy = Math.floor(latToY(c.lat) * n);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          queue.push({ z: zi, x: ((cx + dx) % n + n) % n, y: cy + dy });
        }
      }
    });
    let idx = 0;
    const pump = () => {
      if (idx >= queue.length) return;
      if (inFlightCount === 0) {
        for (let k = 0; k < 3 && idx < queue.length; k++, idx++) {
          const t = queue[idx];
          requestTile('std', t.z, t.x, t.y, true);
        }
      }
      setTimeout(pump, 600);
    };
    setTimeout(pump, 1400);
  }
  idlePrefetchCities();

  function drawLayer(layer, maxZ, alpha = 1) {
    const wp = worldPx();
    const zi = Math.max(3, Math.min(maxZ, Math.round(cam.zoom)));
    const n = 1 << zi;
    const tilePx = wp / n;
    const halfW = (W * 0.52) / wp;
    const halfH = (H * 0.52) / wp;
    const tx0 = Math.floor((cam.cx - halfW) * n);
    const tx1 = Math.floor((cam.cx + halfW) * n);
    const ty0 = Math.max(0, Math.floor((cam.cy - halfH) * n));
    const ty1 = Math.min(n - 1, Math.floor((cam.cy + halfH) * n));

    const centerTx = cam.cx * n - 0.5;
    const centerTy = cam.cy * n - 0.5;
    const tiles = [];
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const d2 = (tx - centerTx) * (tx - centerTx) + (ty - centerTy) * (ty - centerTy);
        tiles.push({ tx, ty, d2 });
      }
    }
    tiles.sort((a, b) => a.d2 - b.d2);

    ctx.save();
    ctx.globalAlpha = alpha;
    for (let i = 0; i < tiles.length; i++) {
      const { tx, ty } = tiles[i];
      const wx = ((tx % n) + n) % n;
      const sx = (tx / n - cam.cx) * wp + W / 2;
      const sy = (ty / n - cam.cy) * wp + H / 2;
      const img = requestTile(layer, zi, wx, ty, false);
      if (img) {
        ctx.drawImage(img, Math.floor(sx), Math.floor(sy), Math.ceil(tilePx) + 1, Math.ceil(tilePx) + 1);
      } else if (layer === 'std' || layer === 'sat') {
        for (let shift = 1; shift <= 2; shift++) {
          const pz = zi - shift;
          if (pz < 3) break;
          const pImg = peekTile(layer, pz, wx >> shift, ty >> shift);
          if (pImg) {
            const scale = 1 << shift;
            const sw = pImg.width / scale;
            const sh = pImg.height / scale;
            const ox = (wx & (scale - 1)) * sw;
            const oy = (ty & (scale - 1)) * sh;
            ctx.drawImage(pImg, ox, oy, sw, sh, Math.floor(sx), Math.floor(sy), Math.ceil(tilePx) + 1, Math.ceil(tilePx) + 1);
            break;
          }
        }
      }
    }
    ctx.restore();
  }

  let lastFrameTime = 0;
  function renderMap(now) {
    if (Math.abs(cam.tz - cam.zoom) > 0.004) {
      cam.zoom += (cam.tz - cam.zoom) * 0.22;
      needsRedraw = true;
    } else if (cam.zoom !== cam.tz) {
      cam.zoom = cam.tz;
      needsRedraw = true;
    }

    if (!needsRedraw && now - lastFrameTime < 42) {
      requestAnimationFrame(renderMap);
      return;
    }
    lastFrameTime = now;
    needsRedraw = false;

    ctx.fillStyle = mapMode === 'satellite' ? '#101520' : '#f2efe9';
    ctx.fillRect(0, 0, W, H);

    if (mapMode === 'satellite') {
      drawLayer('sat', 18, 1);
      drawLayer('lbl', 18, 0.96);
    } else {
      drawLayer('std', 19, mapMode === 'transit' ? 0.88 : 1);
      if (mapMode === 'driving') drawLayer('trf', 18, 0.95);
    }

    const city = CITIES[activeCityKey];
    if (city) {
      const flatPts = [];
      city.legs.forEach((leg) => {
        const scr = leg.pts.map(([la, lo]) => latLonToScreen(la, lo));
        scr.forEach((p) => flatPts.push(p));
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        scr.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.strokeStyle = mapMode === 'satellite' ? 'rgba(16,21,32,0.88)' : 'rgba(255,255,255,0.95)';
        ctx.lineWidth = 9.5;
        ctx.stroke();
        ctx.strokeStyle = mapMode === 'driving' ? '#30d158' : leg.color;
        ctx.lineWidth = 5.5;
        ctx.stroke();
        ctx.restore();
      });

      if (flatPts.length >= 2) {
        const segs = flatPts.length - 1;
        const prog = ((now * 0.00014) % 1) * segs;
        const idx = Math.min(segs - 1, Math.floor(prog));
        const t = prog - idx;
        const px = flatPts[idx][0] + (flatPts[idx + 1][0] - flatPts[idx][0]) * t;
        const py = flatPts[idx][1] + (flatPts[idx + 1][1] - flatPts[idx][1]) * t;
        ctx.fillStyle = 'rgba(0, 113, 227, 0.24)';
        ctx.beginPath(); ctx.arc(px, py, 13.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(px, py, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0071e3';
        ctx.beginPath(); ctx.arc(px, py, 4.8, 0, Math.PI * 2); ctx.fill();
      }

      city.labels.forEach((lb) => {
        const [sx, sy] = latLonToScreen(lb.lat, lb.lon);
        ctx.fillStyle = lb.color;
        ctx.beginPath(); ctx.arc(sx, sy, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.font = '600 12px -apple-system, "PingFang SC", sans-serif';
        const tw = ctx.measureText(lb.text).width;
        ctx.fillStyle = mapMode === 'satellite' ? 'rgba(18,22,32,0.88)' : 'rgba(255,255,255,0.95)';
        ctx.beginPath();
        ctx.roundRect(sx + 10, sy - 12, tw + 14, 23, 8);
        ctx.fill();
        ctx.strokeStyle = mapMode === 'satellite' ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = mapMode === 'satellite' ? '#f5f5f7' : '#1d1d1f';
        ctx.fillText(lb.text, sx + 17, sy + 3.5);
      });
    }

    const curLat = yToLat(cam.cy);
    const curLon = xToLon(cam.cx);
    if (coordReadout) coordReadout.textContent = `${curLat.toFixed(4)}° N, ${curLon.toFixed(4)}° E`;
    if (scaleLabel) {
      const mPerPx = (156543.03392 * Math.cos((curLat * Math.PI) / 180)) / Math.pow(2, cam.zoom);
      const rawM = mPerPx * 72;
      scaleLabel.textContent = rawM >= 1000
        ? `${(rawM / 1000).toFixed(1)} 公里`
        : `${Math.max(20, Math.round(rawM / 20) * 20)} 米`;
    }

    requestAnimationFrame(renderMap);
  }
  requestAnimationFrame(renderMap);

  /* ================================================================
   * 2. INTERACTIVE 58-CITY SUBWAY TIMELINE
   * ================================================================ */
  const TRIPS = {
    sh: {
      dur: '27 分钟', fare: '¥4', eta: '陆家嘴上车 · 南京东路站内换乘 · 共 6 站',
      headLine: '2号线', headway: 5,
      badges: [{ label: '2号线', color: '#86b81c' }, { label: '10号线', color: '#9b7ede' }],
      stops: [
        { name: '陆家嘴', color: '#86b81c', tag: '上车', mins: 0 },
        { name: '南京东路', color: '#9b7ede', tag: '换乘 10号线', mins: 4, transfer: true },
        { name: '天潼路', color: '#9b7ede', tag: '下一站', mins: 7 },
        { name: '四川北路', color: '#9b7ede', tag: '', mins: 9 },
        { name: '海伦路', color: '#9b7ede', tag: '', mins: 11 },
        { name: '四平路', color: '#9b7ede', tag: '下车', mins: 16 },
      ],
    },
    bj: {
      dur: '18 分钟', fare: '¥3', eta: '国贸上车 · 10号线外环直达 · 共 3 站',
      headLine: '10号线', headway: 4,
      badges: [{ label: '10号线', color: '#009bc0' }],
      stops: [
        { name: '国贸', color: '#009bc0', tag: '上车', mins: 0 },
        { name: '金台夕照', color: '#009bc0', tag: '下一站', mins: 3 },
        { name: '呼家楼', color: '#009bc0', tag: '可换 6号线', mins: 6, transfer: true },
        { name: '团结湖', color: '#009bc0', tag: '下车 · 三里屯', mins: 9 },
      ],
    },
    sz: {
      dur: '24 分钟', fare: '¥4', eta: '深圳北站上车 · 4号线直达 · 共 6 站',
      headLine: '4号线', headway: 4,
      badges: [{ label: '4号线', color: '#da291c' }],
      stops: [
        { name: '深圳北站', color: '#da291c', tag: '上车', mins: 0 },
        { name: '白石龙', color: '#da291c', tag: '下一站', mins: 3 },
        { name: '上梅林', color: '#da291c', tag: '可换 9号线', mins: 9, transfer: true },
        { name: '莲花北', color: '#da291c', tag: '', mins: 12 },
        { name: '市民中心', color: '#da291c', tag: '下车', mins: 17 },
      ],
    },
  };

  let activeTrip = 'sh';
  function fmtClock(addMin) {
    const d = new Date(Date.now() + addMin * 60000);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function renderTrip(key) {
    activeTrip = key;
    const t = TRIPS[key];
    document.querySelectorAll('.seg-tab').forEach((b) => b.classList.toggle('active', b.dataset.trip === key));
    document.getElementById('trip-dur').textContent = t.dur;
    document.getElementById('trip-fare').textContent = t.fare;
    document.getElementById('trip-eta').textContent = t.eta;
    document.getElementById('trip-badges').innerHTML = renderLineBadges(t.badges);

    const nowMin = new Date().getMinutes();
    const nextMin = Math.max(1, t.headway - (nowMin % t.headway));
    const cd = document.getElementById('metro-countdown');
    if (cd) {
      cd.textContent = nextMin <= 1
        ? `${t.headLine} 下一班即将进站`
        : `${t.headLine} 下一班约 ${nextMin} 分钟进站`;
    }

    const rail = document.getElementById('metro-rail');
    rail.innerHTML = t.stops.map((st) => `
      <li class="st-item ${st.transfer ? 'transfer' : ''}" style="--seg-color:${st.color}">
        <span class="st-dot"></span>
        <div class="st-row">
          <span class="st-name">${st.name}</span>
          ${st.tag ? `<span class="st-note">${st.tag}</span>` : ''}
        </div>
        <span class="st-clock">${fmtClock(nextMin + st.mins)}</span>
      </li>
    `).join('');
  }
  renderTrip('sh');
  setInterval(() => renderTrip(activeTrip), 30000);
  document.querySelectorAll('.seg-tab').forEach((b) => b.addEventListener('click', () => renderTrip(b.dataset.trip)));

  /* ================================================================
   * 3. DARK SPATIAL-AUDIO KOKORO v1.1 VOICE STUDIO
   * ================================================================ */
  const VOICE_SAMPLES = {
    xiaoxia: {
      title: '林知夏 · 温柔知性', badge: 'Kokoro 真人声纹', accent: '#38bdf8',
      file: 'audio/xiaoxia.mp3',
      text: '「你好呀，我是林知夏。前方两百米准备左转，进入世纪大道，祝你一路顺风。」',
    },
    qinghe: {
      title: '苏清禾 · 专业领航', badge: 'Kokoro 真人声纹', accent: '#34d399',
      file: 'audio/qinghe.mp3',
      text: '「开始导航，全程六点八公里，预计二十三分钟到达。前方三百米请靠右行驶，进入高架匝道。」',
    },
    jingxing: {
      title: '沈景行 · 沉稳护航', badge: 'Kokoro 真人男声', accent: '#818cf8',
      file: 'audio/jingxing.mp3',
      text: '「路线已规划好，我是沈景行。稳步出发，沿当前道路直行五百米，我为你全程护航。」',
    },
    nuomi: {
      title: '糯米团 · 元气陪伴', badge: 'Kokoro 真人声纹', accent: '#fb923c',
      file: 'audio/nuomi.mp3',
      text: '「出发啦！下一班二号线列车大约两分钟后进站，到南京东路记得换乘十号线哦。」',
    },
    minimal: {
      title: '极简清静 · 核心播报', badge: 'Kokoro 真人声纹', accent: '#22d3ee',
      file: 'audio/minimal.mp3',
      text: '「前方两百米左转，世纪大道。」',
    },
    system: {
      title: '本机系统语音 · 离线兜底', badge: '系统原生 TTS', accent: '#94a3b8',
      file: 'audio/system.mp3',
      text: '「已切换为本机离线语音播报，前方两百米右转进入主干道。」',
    },
  };

  const studioCard = document.getElementById('voices');
  const studioPlayer = document.getElementById('studio-player');
  const studioPlayBtn = document.getElementById('studio-play-btn');
  const studioTitle = document.getElementById('studio-title');
  const studioBadge = document.getElementById('studio-badge');
  const studioQuote = document.getElementById('studio-quote');

  let selectedVoiceKey = 'xiaoxia';
  let curAudio = null;
  let isPlaying = false;

  function stopVoice() {
    if (curAudio) { curAudio.pause(); curAudio = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    isPlaying = false;
    studioPlayer?.classList.remove('playing');
  }

  function applyVoiceSelection(key, autoPlay) {
    const cfg = VOICE_SAMPLES[key];
    if (!cfg) return;
    selectedVoiceKey = key;
    document.querySelectorAll('.voice-tile').forEach((t) => {
      const act = t.dataset.voice === key;
      t.classList.toggle('active', act);
      if (act) t.style.setProperty('--tile-accent', cfg.accent);
    });
    if (studioCard) {
      studioCard.style.setProperty('--tile-accent', cfg.accent);
      studioCard.style.setProperty('--studio-glow', `${cfg.accent}38`);
    }
    if (studioTitle) studioTitle.textContent = cfg.title;
    if (studioBadge) studioBadge.textContent = cfg.badge;
    if (studioQuote) studioQuote.textContent = cfg.text;
    if (autoPlay) playSelectedVoice();
  }

  function playSelectedVoice() {
    stopVoice();
    const cfg = VOICE_SAMPLES[selectedVoiceKey];
    if (!cfg) return;
    isPlaying = true;
    studioPlayer?.classList.add('playing');

    const audio = new Audio(`${cfg.file}?v=1.3.2`);
    curAudio = audio;
    audio.onended = () => { if (curAudio === audio) stopVoice(); };
    audio.onerror = () => {
      if (curAudio !== audio) return;
      curAudio = null;
      if ('speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(cfg.text.replace(/[「」]/g, ''));
        u.lang = 'zh-CN';
        u.onend = () => stopVoice();
        u.onerror = () => stopVoice();
        window.speechSynthesis.speak(u);
      } else {
        stopVoice();
      }
    };
    audio.play().catch(() => audio.onerror());
  }

  applyVoiceSelection('xiaoxia', false);

  document.querySelectorAll('.voice-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      const k = tile.dataset.voice;
      if (k === selectedVoiceKey && isPlaying) {
        stopVoice();
      } else {
        applyVoiceSelection(k, true);
      }
    });
  });
  studioPlayBtn?.addEventListener('click', () => {
    if (isPlaying) stopVoice();
    else playSelectedVoice();
  });

  /* ================================================================
   * 4. GALLERY ARROWS, MIRROR AUTO-PROBE, QR SWITCH & LIGHTBOX
   * ================================================================ */
  const galStrip = document.getElementById('gallery-strip');
  document.getElementById('gal-prev')?.addEventListener('click', () => galStrip?.scrollBy({ left: -540, behavior: 'smooth' }));
  document.getElementById('gal-next')?.addEventListener('click', () => galStrip?.scrollBy({ left: 540, behavior: 'smooth' }));

  const mirrorItems = Array.from(document.querySelectorAll('.mirror-item'));
  const primaryLinks = document.querySelectorAll('.js-dl-primary');
  const mirrorStatusSpan = document.querySelector('#mirror-status span');
  const mirrorBtnLabel = document.getElementById('mirror-btn-label');
  const probes = [
    { idx: 0, name: '高速线路 1', ping: 'https://gh-proxy.org/' },
    { idx: 1, name: '高速线路 2', ping: 'https://gh-proxy.com/' },
    { idx: 2, name: '高速线路 3', ping: 'https://gh.ddlc.top/' },
    { idx: 3, name: '高速线路 4', ping: 'https://git.yylx.win/' },
  ];

  function pickMirror(idx, statusMsg, shortName) {
    const item = mirrorItems[idx];
    if (!item) return;
    mirrorItems.forEach((l) => l.classList.remove('active'));
    item.classList.add('active');
    const url = item.getAttribute('href');
    if (url) primaryLinks.forEach((a) => a.setAttribute('href', url));
    if (mirrorStatusSpan && statusMsg) mirrorStatusSpan.textContent = statusMsg;
    if (mirrorBtnLabel && shortName) mirrorBtnLabel.textContent = shortName;
  }

  let picked = false;
  probes.forEach((m) => {
    const t0 = performance.now();
    const ctrl = new AbortController();
    const tm = setTimeout(() => ctrl.abort(), 3200);
    fetch(m.ping, { mode: 'no-cors', cache: 'no-store', signal: ctrl.signal })
      .then(() => {
        clearTimeout(tm);
        const ms = Math.max(12, Math.round(performance.now() - t0));
        const item = mirrorItems[m.idx];
        const msEl = item?.querySelector('.ms-val');
        if (msEl) msEl.textContent = `${ms}ms`;
        if (!picked) {
          picked = true;
          pickMirror(m.idx, `已优选最快国内节点：${m.name} (${ms}ms) · 31.0 MB · 零广告免密钥`, `${m.name}`);
        }
      })
      .catch(() => clearTimeout(tm));
  });

  const qrPanel = document.getElementById('qr-panel');
  const qrImg = document.getElementById('qr-img');
  const qrTitle = document.getElementById('qr-title');
  const qrHint = document.getElementById('qr-hint');
  const payNote = document.getElementById('pay-note');

  document.querySelectorAll('.pay-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.pay;
      document.querySelectorAll('.pay-tab').forEach((b) => b.classList.toggle('active', b === btn));
      qrPanel?.setAttribute('data-pay', p);
      if (p === 'wechat') {
        qrImg.src = 'images/qr_wechat.png';
        qrTitle.textContent = '微信赞赏 · 首选';
        qrHint.textContent = '打开微信「扫一扫」';
        payNote.textContent = '打开微信「扫一扫」即可支持，感谢每一份鼓励。';
      } else {
        qrImg.src = 'images/qr_alipay.png';
        qrTitle.textContent = '支付宝赞赏';
        qrHint.textContent = '打开支付宝「扫一扫」';
        payNote.textContent = '打开支付宝「扫一扫」即可支持，感谢每一份鼓励。';
      }
    });
  });

  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-cap');
  document.querySelectorAll('[data-lightbox]').forEach((el) => {
    el.addEventListener('click', () => {
      lbImg.src = el.dataset.lightbox;
      lbCap.textContent = el.dataset.cap || '';
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
    });
  });
  const closeLb = () => { lb?.classList.remove('open'); lb?.setAttribute('aria-hidden', 'true'); };
  document.getElementById('lb-close')?.addEventListener('click', closeLb);
  lb?.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });
})();
