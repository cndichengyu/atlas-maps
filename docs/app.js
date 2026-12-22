(() => {
  /* ================================================================
   * 1. FULL-BLEED INTERACTIVE REAL RETINA MAP ENGINE (AMap GCJ-02 Tiles)
   * ================================================================ */
  const canvas = document.getElementById('live-map-canvas');
  const ctx = canvas.getContext('2d');
  const coordReadout = document.getElementById('coord-readout');
  const scaleLabel = document.getElementById('scale-label');
  const miniDur = document.getElementById('mini-dur');
  const miniLive = document.getElementById('mini-live');
  const miniBadges = document.getElementById('mini-badges');
  const miniSub = document.getElementById('mini-sub');

  // 5 座真实中国城市 + 精选演示地铁路线（GCJ-02 精确匹配高德瓦片）
  const CITIES = {
    shanghai: {
      name: '上海 · 陆家嘴',
      lat: 31.246, lon: 121.494, zoom: 14.3,
      dur: '27分钟', live: '● 2号线 下一班约 2 分钟进站',
      sub: '陆家嘴上车 · 南京东路换乘 · 共 6 站 · ¥4',
      badges: [{ label: '🚇 2号线', color: '#86b81c' }, { label: '🚇 10号线', color: '#9b7ede' }],
      legs: [
        { color: '#86b81c', pts: [[31.2383, 121.5021], [31.2380, 121.4846]] },
        { color: '#9b7ede', pts: [[31.2380, 121.4846], [31.2439, 121.4819], [31.2519, 121.4836], [31.2591, 121.4892], [31.2683, 121.4946], [31.2747, 121.5015]] },
      ],
      labels: [
        { lat: 31.2383, lon: 121.5021, text: '陆家嘴', color: '#86b81c', hub: true },
        { lat: 31.2380, lon: 121.4846, text: '南京东路 · 换乘', color: '#9b7ede', hub: true },
        { lat: 31.2747, lon: 121.5015, text: '四平路', color: '#9b7ede', hub: true },
      ],
    },
    beijing: {
      name: '北京 · 国贸',
      lat: 39.918, lon: 116.458, zoom: 14.2,
      dur: '18分钟', live: '● 10号线 下一班即将进站',
      sub: '国贸上车 · 团结湖下车 · 10号线直达 · ¥3',
      badges: [{ label: '🚇 10号线', color: '#009bc0' }, { label: '🚇 1号线', color: '#c23a30' }],
      legs: [
        { color: '#c23a30', pts: [[39.9087, 116.4342], [39.9087, 116.4472], [39.9087, 116.4618]] },
        { color: '#009bc0', pts: [[39.9087, 116.4618], [39.9168, 116.4618], [39.9242, 116.4618], [39.9337, 116.4618]] },
      ],
      labels: [
        { lat: 39.9087, lon: 116.4618, text: '国贸 · 换乘', color: '#009bc0', hub: true },
        { lat: 39.9337, lon: 116.4618, text: '团结湖 / 三里屯', color: '#009bc0', hub: true },
      ],
    },
    shenzhen: {
      name: '深圳 · 湾畔',
      lat: 22.541, lon: 114.058, zoom: 14.3,
      dur: '16分钟', live: '● 4号线 下一班约 3 分钟进站',
      sub: '市民中心 → 会展中心 → 深圳湾方向 · ¥3',
      badges: [{ label: '🚇 4号线', color: '#da291c' }, { label: '🚇 1号线', color: '#00a651' }],
      legs: [
        { color: '#da291c', pts: [[22.5486, 114.0597], [22.5410, 114.0598], [22.5349, 114.0598]] },
        { color: '#00a651', pts: [[22.5349, 114.0598], [22.5348, 114.0468], [22.5356, 114.0298]] },
      ],
      labels: [
        { lat: 22.5486, lon: 114.0597, text: '市民中心', color: '#da291c', hub: true },
        { lat: 22.5349, lon: 114.0598, text: '会展中心 · 换乘', color: '#00a651', hub: true },
      ],
    },
    chengdu: {
      name: '成都 · 春熙路',
      lat: 30.657, lon: 104.076, zoom: 14.4,
      dur: '14分钟', live: '● 2号线 下一班约 2 分钟进站',
      sub: '春熙路上车 · 天府广场换乘 1号线 · ¥2',
      badges: [{ label: '🚇 2号线', color: '#ef6c00' }, { label: '🚇 1号线', color: '#1b3b8c' }],
      legs: [
        { color: '#ef6c00', pts: [[30.6548, 104.0815], [30.6573, 104.0658]] },
        { color: '#1b3b8c', pts: [[30.6573, 104.0658], [30.6486, 104.0658], [30.6382, 104.0658]] },
      ],
      labels: [
        { lat: 30.6548, lon: 104.0815, text: '春熙路', color: '#ef6c00', hub: true },
        { lat: 30.6573, lon: 104.0658, text: '天府广场 · 换乘', color: '#1b3b8c', hub: true },
      ],
    },
    hangzhou: {
      name: '杭州 · 西湖',
      lat: 30.256, lon: 120.163, zoom: 14.3,
      dur: '12分钟', live: '● 1号线 下一班约 3 分钟进站',
      sub: '龙翔桥上车 · 凤起路换乘 2号线 · ¥2',
      badges: [{ label: '🚇 1号线', color: '#e62e2d' }, { label: '🚇 2号线', color: '#f39800' }],
      legs: [
        { color: '#e62e2d', pts: [[30.2546, 120.1636], [30.2621, 120.1635], [30.2705, 120.1634]] },
        { color: '#f39800', pts: [[30.2621, 120.1635], [30.2620, 120.1745], [30.2618, 120.1865]] },
      ],
      labels: [
        { lat: 30.2546, lon: 120.1636, text: '龙翔桥 · 西湖', color: '#e62e2d', hub: true },
        { lat: 30.2621, lon: 120.1635, text: '凤起路 · 换乘', color: '#f39800', hub: true },
      ],
    },
  };

  let activeCityKey = 'shanghai';
  let mapMode = 'explore'; // explore | driving | transit | satellite
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0;

  // Web Mercator 相机状态（支持平滑飞行与拖拽平移）
  function lonToX(lon) { return (lon + 180) / 360; }
  function latToY(lat) {
    const r = lat * Math.PI / 180;
    return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2;
  }
  function xToLon(x) { return x * 360 - 180; }
  function yToLat(y) {
    const n = Math.PI - 2 * Math.PI * y;
    return 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  }

  let cam = {
    cx: lonToX(CITIES.shanghai.lon),
    cy: latToY(CITIES.shanghai.lat),
    zoom: CITIES.shanghai.zoom,
    tx: lonToX(CITIES.shanghai.lon),
    ty: latToY(CITIES.shanghai.lat),
    tz: CITIES.shanghai.zoom,
  };

  function worldPx(z = cam.zoom) { return 256 * Math.pow(2, z); }
  function latLonToScreen(lat, lon) {
    const wp = worldPx();
    return [
      (lonToX(lon) - cam.cx) * wp + W / 2,
      (latToY(lat) - cam.cy) * wp + H / 2,
    ];
  }

  // 高清瓦片缓存（与 App 同源高德 Retina wprd style=7&scl=1 + 卫星 + 实时路况）
  const tileCache = new Map();
  const MAX_TILES = 360;

  function tileUrl(layer, z, x, y) {
    const srv = 1 + ((x + y) & 3);
    if (layer === 'sat') return `https://webst0${srv}.is.autonavi.com/appmaptile?style=6&x=${x}&y=${y}&z=${z}`;
    if (layer === 'lbl') return `https://webst0${srv}.is.autonavi.com/appmaptile?style=8&scl=1&x=${x}&y=${y}&z=${z}`;
    if (layer === 'trf') return `https://tm.amap.com/trafficengine/mapabc/traffictile?v=1.0&;t=1&x=${x}&y=${y}&z=${z}`;
    return `https://wprd0${srv}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scl=1&style=7&x=${x}&y=${y}&z=${z}`;
  }

  function getTile(layer, z, x, y) {
    const key = `${layer}/${z}/${x}/${y}`;
    let entry = tileCache.get(key);
    if (entry) return entry.ready ? entry.img : null;
    if (tileCache.size > MAX_TILES) {
      const firstKey = tileCache.keys().next().value;
      tileCache.delete(firstKey);
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    entry = { img, ready: false };
    tileCache.set(key, entry);
    img.onload = () => { entry.ready = true; };
    img.onerror = () => { entry.ready = false; };
    img.src = tileUrl(layer, z, x, y);
    return null;
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // 鼠标/触控拖拽平移
  let dragging = false, lastX = 0, lastY = 0;
  canvas.addEventListener('pointerdown', (e) => {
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
    cam.tx = cam.cx;
    cam.ty = cam.cy;
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function flyToCity(key) {
    const c = CITIES[key];
    if (!c) return;
    activeCityKey = key;
    // 稍微偏左留白给右下角与左下角卡片，让路线视觉居中偏右上
    cam.tx = lonToX(c.lon) - 0.000018;
    cam.ty = latToY(c.lat) + 0.000010;
    cam.tz = c.zoom;
    document.querySelectorAll('.city-btn').forEach((b) => b.classList.toggle('active', b.dataset.city === key));
    if (miniDur) miniDur.textContent = c.dur;
    if (miniLive) miniLive.textContent = c.live;
    if (miniSub) miniSub.textContent = c.sub;
    if (miniBadges) {
      miniBadges.innerHTML = c.badges
        .map((b) => `<span class="line-badge" style="background:${b.color}">${b.label}</span>`)
        .join('<span>›</span>');
    }
  }
  flyToCity('shanghai');

  document.querySelectorAll('.city-btn').forEach((b) => b.addEventListener('click', () => flyToCity(b.dataset.city)));
  document.querySelectorAll('.mode-tab').forEach((b) => {
    b.addEventListener('click', () => {
      mapMode = b.dataset.mode;
      document.body.setAttribute('data-map-mode', mapMode);
      document.querySelectorAll('.mode-tab').forEach((x) => x.classList.toggle('active', x === b));
    });
  });

  document.getElementById('btn-zoom-in')?.addEventListener('click', () => { cam.tz = Math.min(18, cam.tz + 1); });
  document.getElementById('btn-zoom-out')?.addEventListener('click', () => { cam.tz = Math.max(10, cam.tz - 1); });
  document.getElementById('btn-recenter')?.addEventListener('click', () => flyToCity(activeCityKey));

  function drawLayer(layer, maxZ, alpha = 1) {
    const wp = worldPx();
    // 高分屏自动提升 1 级瓦片保持 Retina 锐度
    const zi = Math.max(3, Math.min(maxZ, Math.round(cam.zoom + (dpr > 1.3 ? 0.65 : 0.15))));
    const n = 1 << zi;
    const tilePx = wp / n;
    const halfW = (W * 0.55) / wp;
    const halfH = (H * 0.55) / wp;
    const tx0 = Math.floor((cam.cx - halfW) * n);
    const tx1 = Math.floor((cam.cx + halfW) * n);
    const ty0 = Math.max(0, Math.floor((cam.cy - halfH) * n));
    const ty1 = Math.min(n - 1, Math.floor((cam.cy + halfH) * n));

    ctx.save();
    ctx.globalAlpha = alpha;
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const wx = ((tx % n) + n) % n;
        const sx = (tx / n - cam.cx) * wp + W / 2;
        const sy = (ty / n - cam.cy) * wp + H / 2;
        const img = getTile(layer, zi, wx, ty);
        if (img) {
          ctx.drawImage(img, Math.floor(sx), Math.floor(sy), Math.ceil(tilePx) + 1, Math.ceil(tilePx) + 1);
        } else if (layer === 'std' || layer === 'sat') {
          // 父瓦片平滑兜底
          const pz = zi - 1;
          const pImg = pz >= 3 ? getTile(layer, pz, wx >> 1, ty >> 1) : null;
          if (pImg) {
            const ox = (wx & 1) * (pImg.width / 2);
            const oy = (ty & 1) * (pImg.height / 2);
            ctx.drawImage(pImg, ox, oy, pImg.width / 2, pImg.height / 2, Math.floor(sx), Math.floor(sy), Math.ceil(tilePx) + 1, Math.ceil(tilePx) + 1);
          }
        }
      }
    }
    ctx.restore();
  }

  function renderMap(now) {
    // 相机平滑插值飞跃
    if (!dragging) {
      cam.cx += (cam.tx - cam.cx) * 0.10;
      cam.cy += (cam.ty - cam.cy) * 0.10;
      cam.zoom += (cam.tz - cam.zoom) * 0.12;
    }

    ctx.fillStyle = mapMode === 'satellite' ? '#101620' : '#f2efe8';
    ctx.fillRect(0, 0, W, H);

    // 柔和底纹网格（瓦片未就绪时不白屏）
    ctx.strokeStyle = mapMode === 'satellite' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    if (mapMode === 'satellite') {
      drawLayer('sat', 18, 1);
      drawLayer('lbl', 18, 0.96);
    } else {
      drawLayer('std', 19, mapMode === 'transit' ? 0.86 : 1);
      if (mapMode === 'driving') drawLayer('trf', 18, 0.95);
    }

    // 绘制当前城市的真实彩色地铁 / 路况路线 + 移动蓝点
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
        ctx.strokeStyle = 'rgba(255,255,255,0.95)';
        ctx.lineWidth = 11;
        ctx.stroke();
        ctx.strokeStyle = mapMode === 'driving' ? '#22c55e' : leg.color;
        ctx.lineWidth = 6.5;
        ctx.stroke();
        ctx.restore();
      });

      // 沿折线平滑移动的苹果蓝导航光点
      if (flatPts.length >= 2) {
        const segs = flatPts.length - 1;
        const prog = ((now * 0.00018) % 1) * segs;
        const idx = Math.min(segs - 1, Math.floor(prog));
        const t = prog - idx;
        const px = flatPts[idx][0] + (flatPts[idx + 1][0] - flatPts[idx][0]) * t;
        const py = flatPts[idx][1] + (flatPts[idx + 1][1] - flatPts[idx][1]) * t;
        const pulseR = 14 + Math.sin(now * 0.005) * 4;
        ctx.fillStyle = 'rgba(0, 122, 255, 0.24)';
        ctx.beginPath(); ctx.arc(px, py, pulseR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(px, py, 8.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#007aff';
        ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
      }

      // 站点圆环与白底高对比标签
      city.labels.forEach((lb) => {
        const [sx, sy] = latLonToScreen(lb.lat, lb.lon);
        ctx.fillStyle = lb.color;
        ctx.beginPath(); ctx.arc(sx, sy, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(sx, sy, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.font = '700 12.5px -apple-system, "PingFang SC", sans-serif';
        const tw = ctx.measureText(lb.text).width;
        ctx.fillStyle = mapMode === 'satellite' ? 'rgba(18,22,30,0.88)' : 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.roundRect(sx + 11, sy - 13, tw + 14, 24, 9);
        ctx.fill();
        ctx.fillStyle = mapMode === 'satellite' ? '#f8fafc' : '#12151c';
        ctx.fillText(lb.text, sx + 18, sy + 3.5);
      });
    }

    // 更新顶部经纬度 & 比例尺
    const curLat = yToLat(cam.cy);
    const curLon = xToLon(cam.cx);
    if (coordReadout) {
      coordReadout.textContent = `${curLat.toFixed(4)}° N · ${curLon.toFixed(4)}° E · Z${cam.zoom.toFixed(1)}`;
    }
    if (scaleLabel) {
      const mPerPx = 156543.03392 * Math.cos(curLat * Math.PI / 180) / Math.pow(2, cam.zoom);
      const rawM = mPerPx * 96;
      const nice = rawM >= 1000 ? `${(rawM / 1000).toFixed(1)} 公里` : `${Math.max(20, Math.round(rawM / 20) * 20)} 米`;
      scaleLabel.textContent = `0  ·  ${nice}`;
    }

    requestAnimationFrame(renderMap);
  }
  requestAnimationFrame(renderMap);

  /* ================================================================
   * 2. INTERACTIVE 58-CITY SUBWAY TRANSFER & LIVE ARRIVAL BOARD
   * ================================================================ */
  const TRIPS = {
    sh: {
      dur: '27分钟', fare: '¥4', eta: '陆家嘴上车 · 南京东路站内换乘 · 共 6 站',
      headLine: '2号线', headway: 5,
      badges: [{ label: '🚇 2号线', color: '#86b81c' }, { label: '🚇 10号线', color: '#9b7ede' }],
      stops: [
        { name: '陆家嘴', color: '#86b81c', tag: '上车', mins: 0 },
        { name: '南京东路', color: '#9b7ede', tag: '换乘 10号线', mins: 4, transfer: true },
        { name: '天潼路', color: '#9b7ede', tag: '下一站', mins: 7 },
        { name: '四川北路', color: '#9b7ede', tag: '', mins: 9 },
        { name: '海伦路', color: '#9b7ede', tag: '', mins: 11 },
        { name: '邮电新村', color: '#9b7ede', tag: '', mins: 13 },
        { name: '四平路', color: '#9b7ede', tag: '下车', mins: 16 },
      ],
    },
    bj: {
      dur: '18分钟', fare: '¥3', eta: '国贸上车 · 10号线外环直达 · 共 3 站',
      headLine: '10号线', headway: 4,
      badges: [{ label: '🚇 10号线', color: '#009bc0' }],
      stops: [
        { name: '国贸', color: '#009bc0', tag: '上车', mins: 0 },
        { name: '金台夕照', color: '#009bc0', tag: '下一站', mins: 3 },
        { name: '呼家楼', color: '#009bc0', tag: '可换 6号线', mins: 6, transfer: true },
        { name: '团结湖', color: '#009bc0', tag: '下车 · 三里屯', mins: 9 },
      ],
    },
    sz: {
      dur: '24分钟', fare: '¥4', eta: '深圳北站上车 · 4号线直达 · 共 6 站',
      headLine: '4号线', headway: 4,
      badges: [{ label: '🚇 4号线', color: '#da291c' }],
      stops: [
        { name: '深圳北站', color: '#da291c', tag: '上车', mins: 0 },
        { name: '白石龙', color: '#da291c', tag: '下一站', mins: 3 },
        { name: '民乐', color: '#da291c', tag: '', mins: 6 },
        { name: '上梅林', color: '#da291c', tag: '换乘 9号线', mins: 9, transfer: true },
        { name: '莲花北', color: '#da291c', tag: '', mins: 12 },
        { name: '少年宫', color: '#da291c', tag: '', mins: 14 },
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
    document.querySelectorAll('.metro-preset-btn').forEach((b) => b.classList.toggle('active', b.dataset.trip === key));
    document.getElementById('trip-dur').textContent = t.dur;
    document.getElementById('trip-fare').textContent = t.fare;
    document.getElementById('trip-eta').textContent = t.eta;
    document.getElementById('trip-badges').innerHTML = t.badges
      .map((b) => `<span class="line-badge" style="background:${b.color}">${b.label}</span>`)
      .join('<span>›</span>');

    const nowMin = new Date().getMinutes();
    const nextMin = Math.max(1, t.headway - (nowMin % t.headway));
    const cd = document.getElementById('metro-countdown');
    if (cd) {
      cd.textContent = nextMin <= 1
        ? `${t.headLine} 下一班列车即将进站 · 后续 ${nextMin + t.headway} 分钟`
        : `${t.headLine} 下一班约 ${nextMin} 分钟后进站 · 后续 ${nextMin + t.headway} 分钟`;
    }

    const rail = document.getElementById('metro-rail');
    rail.innerHTML = t.stops.map((st) => `
      <div class="rail-stop ${st.transfer ? 'transfer' : ''}" style="--seg-color:${st.color}">
        <span class="rail-dot"></span>
        <span class="st-name">${st.name}</span>
        <span class="st-time">${fmtClock(nextMin + st.mins)}</span>
        ${st.tag ? `<span class="st-tag">${st.tag}</span>` : ''}
      </div>
    `).join('');
  }
  renderTrip('sh');
  setInterval(() => renderTrip(activeTrip), 30000);
  document.querySelectorAll('.metro-preset-btn').forEach((b) => b.addEventListener('click', () => renderTrip(b.dataset.trip)));

  /* ================================================================
   * 3. INTERACTIVE NATURAL VOICE AUDITION STUDIO
   * ================================================================ */
  const VOICE_SAMPLES = {
    xiaoxia: { text: '你好呀，我是林知夏。前方两百米准备左转，进入世纪大道，祝你一路顺风。', spd: 4, rate: 1.0, pitch: 1.02 },
    qinghe:  { text: '开始导航，全程六点八公里，预计二十三分钟到达。前方三百米请靠右行驶，进入高架匝道。', spd: 5, rate: 1.08, pitch: 0.96 },
    jingxing:{ text: '路线已规划好，我是沈景行。稳步出发，沿当前道路直行五百米，我为你全程护航。', spd: 4, rate: 0.96, pitch: 0.78 },
    nuomi:   { text: '出发咯！下一班二号线列车大约两分钟后进站，到南京东路记得换乘十号线哦。', spd: 5, rate: 1.06, pitch: 1.15 },
    minimal: { text: '前方两百米左转，世纪大道。', spd: 5, rate: 1.05, pitch: 0.98 },
    system:  { text: '已切换为本机离线语音播报，前方两百米右转进入主干道。', spd: 5, rate: 1.02, pitch: 1.0 },
  };

  let curAudio = null;
  let playingKey = null;

  function stopVoiceDemo() {
    if (curAudio) { curAudio.pause(); curAudio = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    document.querySelectorAll('.voice-card').forEach((c) => {
      c.classList.remove('playing');
      const l = c.querySelector('.lbl');
      if (l) l.textContent = '试听';
    });
    playingKey = null;
  }

  function playVoiceDemo(key, card) {
    if (playingKey === key) { stopVoiceDemo(); return; }
    stopVoiceDemo();
    const cfg = VOICE_SAMPLES[key];
    if (!cfg) return;
    playingKey = key;
    card.classList.add('playing');
    const lbl = card.querySelector('.lbl');
    if (lbl) lbl.textContent = '停止';

    // 优先尝试国内高速自然人声流，若浏览器跨域策略受限则无缝回退 Web Speech API
    const audio = new Audio(`https://fanyi.baidu.com/gettts?lan=zh&text=${encodeURIComponent(cfg.text)}&spd=${cfg.spd}&source=web`);
    audio.playbackRate = cfg.rate;
    audio.preservesPitch = false;
    curAudio = audio;
    audio.onended = () => { if (playingKey === key) stopVoiceDemo(); };
    audio.onerror = () => {
      if (playingKey !== key) return;
      curAudio = null;
      if ('speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(cfg.text);
        u.lang = 'zh-CN';
        u.rate = cfg.rate;
        u.pitch = cfg.pitch;
        u.onend = () => { if (playingKey === key) stopVoiceDemo(); };
        u.onerror = () => { if (playingKey === key) stopVoiceDemo(); };
        window.speechSynthesis.speak(u);
      } else {
        stopVoiceDemo();
      }
    };
    audio.play().catch(() => audio.onerror());
  }

  document.querySelectorAll('.voice-card').forEach((card) => {
    card.querySelector('.voice-play-btn')?.addEventListener('click', () => playVoiceDemo(card.dataset.voice, card));
  });

  /* ================================================================
   * 4. MULTI-MIRROR AUTO LATENCY PROBE
   * ================================================================ */
  const mirrorChips = Array.from(document.querySelectorAll('.mirror-chip'));
  const primaryLinks = document.querySelectorAll('.js-dl-primary');
  const mirrorStatus = document.getElementById('mirror-status');
  const probes = [
    { idx: 0, name: '高速线路 1', ping: 'https://gh-proxy.org/' },
    { idx: 1, name: '高速线路 2', ping: 'https://gh-proxy.com/' },
    { idx: 2, name: '高速线路 3', ping: 'https://gh.ddlc.top/' },
    { idx: 3, name: '高速线路 4', ping: 'https://git.yylx.win/' },
  ];

  function pickMirror(idx, text) {
    const chip = mirrorChips[idx];
    if (!chip) return;
    mirrorChips.forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    const url = chip.getAttribute('href');
    if (url) primaryLinks.forEach((a) => a.setAttribute('href', url));
    if (mirrorStatus && text) mirrorStatus.textContent = text;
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
        const chip = mirrorChips[m.idx];
        if (chip) chip.textContent = `${m.name} · ${ms}ms`;
        if (!picked) {
          picked = true;
          pickMirror(m.idx, `⚡ 已自动优选最快节点：${m.name}（${ms}ms · 12.8 MB）`);
        }
      })
      .catch(() => clearTimeout(tm));
  });

  /* ================================================================
   * 5. SUPPORT QR SWITCH & LIGHTBOX
   * ================================================================ */
  const qrPanel = document.getElementById('qr-panel');
  const qrImg = document.getElementById('qr-img');
  const qrTitle = document.getElementById('qr-title');
  const qrHint = document.getElementById('qr-hint');
  const payNote = document.getElementById('pay-note');

  document.querySelectorAll('.pay-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.pay;
      document.querySelectorAll('.pay-btn').forEach((b) => b.classList.toggle('active', b === btn));
      qrPanel.setAttribute('data-pay', p);
      if (p === 'wechat') {
        qrImg.src = 'images/qr_wechat.png';
        qrTitle.textContent = '微信赞赏 · 推荐首选';
        qrHint.textContent = '打开微信「扫一扫」';
        payNote.textContent = '打开微信「扫一扫」，感谢你的每一份鼓励！';
      } else {
        qrImg.src = 'images/qr_alipay.png';
        qrTitle.textContent = '支付宝赞赏';
        qrHint.textContent = '打开支付宝「扫一扫」';
        payNote.textContent = '打开支付宝「扫一扫」，感谢你的每一份鼓励！';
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
  const closeLb = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); };
  document.getElementById('lb-close')?.addEventListener('click', closeLb);
  lb?.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });
})();
