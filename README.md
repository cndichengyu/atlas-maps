<p align="center">
  <img src="docs/images/icon.svg" width="96" height="96" alt="地图 Atlas Maps 图标" />
</p>

<h1 align="center">地图 · Atlas Maps</h1>

<p align="center">
  <strong>山河路网，一眼明澈。</strong><br/>
  面向 Android 原生打造的 iOS 26 风格苹果地图应用：AGSL 液态玻璃光学折射、Android 16 导航实时活动、GPU 硬件纹理多线程引擎、高德实时路况、五模式多路线与中文逐向语音导航（闭源免费发布）。
</p>

<p align="center">
  <a href="https://cndichengyu.github.io/atlas-maps/"><strong>🌐 访问官方网站</strong></a>
  &nbsp;·&nbsp;
  <a href="https://gh-proxy.org/https://github.com/cndichengyu/atlas-maps/releases/download/v1.1.1/atlas-maps-v1.1.1.apk"><strong>⚡ 国内高速下载 (v1.1.1 · 12.8 MB)</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/cndichengyu/atlas-maps/releases"><strong>📦 全部版本</strong></a>
</p>

---

## 画面一览

<p align="center">
  <img src="docs/images/home.png" width="185" alt="探索首页 · 液态玻璃折射" />
  <img src="docs/images/modes_light.png" width="185" alt="浅色地图模式面板" />
  <img src="docs/images/modes_satellite.png" width="185" alt="高清卫星与路网标注" />
  <img src="docs/images/routes.png" width="185" alt="多备选驾车路线与路况彩段" />
</p>

<p align="center">
  <img src="docs/images/nav_driving.png" width="185" alt="深色液态玻璃逐向语音导航" />
  <img src="docs/images/nav_expanded.png" width="185" alt="导航展开控制抽屉" />
  <img src="docs/images/live_activity.png" width="185" alt="Android 16 原生实时活动卡片" />
  <img src="docs/images/live_pill.png" width="185" alt="Android 16 状态栏实时活动药丸" />
</p>

## 核心特性

- **iOS 26 液态玻璃光学与果冻物理**：Android 13+ 硬件高斯模糊串联 AGSL 曲面斜角折射、RGB 三通道棱镜色散、Apple Vibrancy 与底部暖色焦散；支持 X/Y 异相微胀、橡皮筋微拖、触点扩散光波、胶囊组联动与线性马达震感。
- **Android 16 导航实时活动（Live Updates）**：开始驾车、步行、骑行或公交导航自动激活原生 `PROMOTED_ONGOING` + `ProgressStyle` 分段路况进度条与状态栏药丸，锁屏一键切换语音或结束路线，Android 8–15 自动无缝兼容常驻导航卡片。
- **GPU 硬件纹理与多线程防卡顿引擎**：三级独立线程池（8 线程网络 + 2 线程异步磁盘 + 多核 `Bitmap.Config.HARDWARE` 显存直解），底图与液态玻璃显存脏缓存、60fps 独立定位蓝点图层、后台预投影路线折线、VSYNC 锁帧惯性滑行与全量后台持久化。
- **四大地图视图与实时路况**：探索 / 驾车 / 公共交通 / 高清卫星自由切换，高德 GCJ-02 精准纠偏底图、实时 RGBA 路况层、卫星路网标注、动态三段比例尺、液态玻璃指北针与左上角天气/国标 AQI 徽章。
- **五模式路线规划与中文语音导航**：驾车、步行、公共交通、骑行、网约车深链全支持；支持多备选路线、避开收费/高速/渡轮、多途经停靠站、深色液态玻璃转向横幅、原生中文 TTS 逐向播报与异常上报。
- **个性定制与开箱即用**：支持相册自定义圆形头像与昵称、内置 iOS 字体与自定义 `.ttf/.otf` 导入、免密钥开箱即用（可选填入高德 Web 服务 API Key 解锁全量国内商铺与精准换乘）、软件内一键检查与安装更新；零示例假数据、零广告、零 Google Play 依赖。

## 下载安装

安装包已做深度瘦身（仅 **12.8 MB**），应用内更新同时内置**多节点并发测速 + 4 线程分片并发下载**。国内用户推荐优先使用下方高速加速线路：

- ⚡ **[国内高速线路 1（推荐）](https://gh-proxy.org/https://github.com/cndichengyu/atlas-maps/releases/download/v1.1.1/atlas-maps-v1.1.1.apk)**
- ⚡ **[国内高速线路 2](https://gh-proxy.com/https://github.com/cndichengyu/atlas-maps/releases/download/v1.1.1/atlas-maps-v1.1.1.apk)**
- ⚡ **[国内高速线路 3](https://gh.ddlc.top/https://github.com/cndichengyu/atlas-maps/releases/download/v1.1.1/atlas-maps-v1.1.1.apk)**
- ⚡ **[国内高速线路 4](https://git.yylx.win/https://github.com/cndichengyu/atlas-maps/releases/download/v1.1.1/atlas-maps-v1.1.1.apk)**
- 🌐 **[GitHub 官方直链 (atlas-maps-v1.1.1.apk)](https://github.com/cndichengyu/atlas-maps/releases/download/v1.1.1/atlas-maps-v1.1.1.apk)** · [查看 Releases 页面](https://github.com/cndichengyu/atlas-maps/releases/tag/v1.1.1)

### 安装要求
- Android 8.0（API 26）及以上，推荐 Android 13+ 体验完整 AGSL 实时液态玻璃折射，Android 16+ 体验原生状态栏实时活动药丸与 `ProgressStyle` 路况进度条。
- 本仓库仅用于官方网站展示与正式版 APK 发布，应用源码以闭源方式维护。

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
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=cndichengyu/atlas-maps&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=cndichengyu/atlas-maps&type=Date" />
  </picture>
</a>

---

同系列作品：[备忘录 · Memo Notes](https://cndichengyu.github.io/memo-notes/) · [图书 · Folio Books](https://cndichengyu.github.io/folio-books/) · [输入法 · iOS Keyboard](https://cndichengyu.github.io/ios-keyboard/) · [天气 · Atmos Weather](https://cndichengyu.github.io/atmos-weather/)
