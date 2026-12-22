<p align="center">
  <img src="docs/images/icon.svg" width="96" height="96" alt="地图 Atlas Maps 图标" />
</p>

<h1 align="center">地图 · Atlas Maps</h1>

<p align="center">
  <strong>熟悉的苹果地图，原生运行在 Android。</strong><br/>
  面向 Android 原生打造的 iOS 26 风格苹果地图应用：Retina 超清图层、AGSL 液态玻璃光学折射、端侧 Kokoro v1.1 真人级神经网络导航语音、全国 58 城真地铁换乘与实时进站倒计时、三引擎极速瞬搜与 Android 16 导航实时活动（闭源免费发布）。
</p>

<p align="center">
  <a href="https://cndichengyu.github.io/atlas-maps/"><strong>🌐 访问交互式地图官网</strong></a>
  &nbsp;·&nbsp;
  <a href="https://gh-proxy.org/https://github.com/cndichengyu/atlas-maps/releases/download/v1.3.1/atlas-maps-v1.3.1.apk"><strong>国内高速下载 (v1.3.1 · 31.0 MB)</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/cndichengyu/atlas-maps/releases"><strong>📦 全部版本</strong></a>
</p>

---

## 画面一览

<p align="center">
  <img src="docs/images/home.png" width="185" alt="探索首页 · Retina 超清底图" />
  <img src="docs/images/modes_satellite.png" width="185" alt="高清卫星与路网标注" />
  <img src="docs/images/routes.png" width="185" alt="多备选驾车路线与路况彩段" />
  <img src="docs/images/transit.png" width="185" alt="全国 58 城真地铁换乘与进站倒计时" />
</p>

<p align="center">
  <img src="docs/images/voice_packs.png" width="185" alt="6 款自然中文导航语音包" />
  <img src="docs/images/nav_driving.png" width="185" alt="深色液态玻璃逐向语音导航" />
  <img src="docs/images/live_activity.png" width="185" alt="Android 16 原生实时活动卡片" />
  <img src="docs/images/live_pill.png" width="185" alt="Android 16 状态栏实时活动药丸" />
</p>

## 核心特性

- **Retina z=19 超清底图与四大地图视图**：高分屏自适应 DPI 瓦片层级 + 双三次重采样，彻底消除 1080p/2K 拉伸发糊；探索 / 驾车路况 / 公共交通 / 高清卫星自由切换。
- **端侧 Kokoro v1.1 真人级神经网络导航语音**：内置 Sherpa-ONNX 端侧推理引擎，支持一键国内多线路高速下载 5 款独立真人声纹（林知夏温柔女声、苏清禾专业女声、沈景行醇厚男声、糯米团清甜女声、极简清静），100% 离线实时流式合成、彻底告别机械机器人声；支持 AudioFocus 自动压低音乐音量与本机系统语音兜底。
- **全国 58 城真地铁换乘与实时进站倒计时**：免密钥覆盖北上广深成杭宁汉渝西津苏港澳台等 58 城轨交路网与首末班时刻，自动规划具体线路与换乘站、按官方色分段绘制、每 15 秒实时跳动显示「下一班几分钟进站」与可展开途经站点时间轴。
- **三引擎极速中文瞬搜**：本地 0ms 地铁站/缓存瞬搜 + ArcGIS 中文商铺地标 + Photon + OSM 三引擎并发流式竞速（最快约 270ms 出结果）。
- **iOS 26 液态玻璃光学与果冻物理**：Android 13+ 硬件高斯模糊串联 AGSL 曲面斜角折射、RGB 三通道棱镜色散、Apple Vibrancy 与果冻按压触感。
- **Android 16 导航实时活动（Live Updates）**：自动激活原生 `PROMOTED_ONGOING` + `ProgressStyle` 分段路况/线路进度条与状态栏实时药丸，锁屏一键切换语音或结束路线。
- **GPU 硬件纹理多线程引擎与纯净体验**：12 线程网络池 + 异步磁盘 + `Bitmap.Config.HARDWARE` 显存直解；支持自定义相册头像、自定义字体、软件内 4 线程 OTA 加速更新；零示例假数据、零广告、零 GMS。

## 下载安装

安装包 **31.0 MB**（含 `arm64-v8a` / `armeabi-v7a` 端侧神经网络语音推理引擎），官网与应用内更新均内置**多节点自动测速 + 4 线程分片并发下载**。国内用户推荐优先使用下方高速加速线路：

- **[国内高速线路 1（推荐）](https://gh-proxy.org/https://github.com/cndichengyu/atlas-maps/releases/download/v1.3.1/atlas-maps-v1.3.1.apk)**
- **[国内高速线路 2](https://gh-proxy.com/https://github.com/cndichengyu/atlas-maps/releases/download/v1.3.1/atlas-maps-v1.3.1.apk)**
- **[国内高速线路 3](https://gh.ddlc.top/https://github.com/cndichengyu/atlas-maps/releases/download/v1.3.1/atlas-maps-v1.3.1.apk)**
- **[国内高速线路 4](https://git.yylx.win/https://github.com/cndichengyu/atlas-maps/releases/download/v1.3.1/atlas-maps-v1.3.1.apk)**
- **[GitHub 官方直链 (atlas-maps-v1.3.1.apk)](https://github.com/cndichengyu/atlas-maps/releases/download/v1.3.1/atlas-maps-v1.3.1.apk)** · [查看 Releases 页面](https://github.com/cndichengyu/atlas-maps/releases/tag/v1.3.1)

### 安装要求
- Android 8.0（API 26）及以上，推荐 Android 13+ 体验完整 AGSL 实时液态玻璃折射，Android 16+ 体验原生状态栏实时活动药丸与 `ProgressStyle` 进度条。
- 本仓库仅用于交互式官方网站展示与正式版 APK 发布，应用源码以闭源方式维护。

## 支持作者 ☕

完全免费、无广告、个人长期打磨维护。如果「地图」让你的出行更加顺手从容，欢迎请作者喝杯咖啡（首选微信）：

<p align="center">
  <table>
    <tr>
      <td align="center" width="220">
        <img src="docs/images/qr_wechat.png" width="180" alt="微信赞赏（首选）" /><br/>
        <strong>微信赞赏（首选）</strong>
      </td>
      <td align="center" width="220">
        <img src="docs/images/qr_alipay.png" width="180" alt="支付宝赞赏" /><br/>
        <strong>支付宝赞赏</strong>
      </td>
    </tr>
  </table>
</p>

## Star History

<a href="https://www.star-history.com/#cndichengyu/atlas-maps&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=cndichengyu/atlas-maps&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=cndichengyu/atlas-maps&type=Date&theme=light" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=cndichengyu/atlas-maps&type=Date" />
  </picture>
</a>

---

同系列作品：[备忘录 · Memo Notes](https://cndichengyu.github.io/memo-notes/) · [图书 · Folio Books](https://cndichengyu.github.io/folio-books/) · [输入法 · iOS Keyboard](https://cndichengyu.github.io/ios-keyboard/) · [天气 · Atmos Weather](https://cndichengyu.github.io/atmos-weather/)
