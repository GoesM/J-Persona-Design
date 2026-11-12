# J人形象 · 16Personalities 原图适配版 v0.2.0

双击 `index.html` 离线预览全部 8 位 J 型角色。此版直接适配网站公开 SVG，保留人物外观和道具；不是重新生成的近似人物。原始矢量存于 `references/16personalities`，逐项来源见 `references/sources.json`。

角色：INTJ 建筑师、ENTJ 指挥官、INFJ 提倡者、ENFJ 主人公、ISTJ 物流师、ESTJ 总经理、ISFJ 守卫者、ESFJ 执政官。

人物图像来源与权利归属：16Personalities / NERIS Analytics Limited。本包不提供这些人物的再授权。此版作为用户要求的外观适配与本地预览交付；原图并非本项目原创。

原版 v0.1.0 已保留在 release/J-Persona-Kit-0.1.0.zip。

## 新增：日程与账本专用图标 v0.3.0

双击 `app-icons.html` 查看 16 枚组合图标（每个人物两种）。成品见 `app-icons/`，接入说明见 `app-icons/README.md`。

## 目录与格式

- `src/characters.js`：由 build-reference.py 生成的内嵌矢量与动作渲染器。
- `src/j-persona.js`：零依赖 Web Component。支持 Electron / Chromium / Android WebView。
- `assets/类型/character.svg` / `character.png`：透明角色，PNG 为 512×512。
- `assets/类型/icon.svg` / `icon-{尺寸}.png`：带底色的完整方形图标，48/72/96/144/192/256/512/1024 像素。
- `assets/类型/app.ico`：包含 256px PNG 的 Windows ICO。
- `assets/类型/spritesheet.png`：2048×1536 透明精灵图，8 列 × 6 行，单帧 256×256。
- `assets/类型/atlas.json`：每个状态的帧矩形、播放速度与脚底锚点。
- `manifest.json`：版本、角色列表、资源路径和统一动作名称。
- `examples/`：最小嵌入示例与 Windows Electron 透明桌宠宿主示例。
- `preview/`：实际渲染截图与检查结果。

动作顺序：idle / sway / focus / celebrate / sleep / move。每个动作 8 帧，8 fps，循环 1 秒。专注和休息是轻微呼吸动作；动态为整幅插画的轻微变换：呼吸、摇摆、专注、弹跳、休息、平移；不是分肢骨骼动画，移动不包含迈腿，休息不改变原图眼睛。宿主负责移动桌宠窗口。统一画布 256×256，画布底部锚点 (128,232)，所有状态不裁切、不改变画布大小。

## 在现有两个 APP 中嵌入

把 `src` 放入应用资源目录。页面中按顺序引入：

```html
<script src="j-persona/src/characters.js"></script>
<script src="j-persona/src/j-persona.js"></script>
<j-persona id="companion" character="ISTJ" state="idle" style="width:160px"></j-persona>
```

```js
const pet = document.getElementById('companion');
pet.setAttribute('character', 'ISFJ');
pet.setAttribute('state', 'celebrate');
setTimeout(() => pet.setAttribute('state', 'idle'), 2000);
pet.setAttribute('paused', ''); // 暂停；removeAttribute('paused') 恢复
```

组件断开连接会取消动画；后台标签暂停帧更新；尊重系统“减少动态效果”。浏览器不支持自定义元素时，可直接显示 character.png 或使用精灵图。只引入 Web Component 无需复制全部 PNG；使用原生绘制时无需 JavaScript。

推荐事件映射：完成 TODO → celebrate；编辑日程 → focus；保存账目 → sway；空闲 → idle；休息模式 → sleep。动作持续时间和恢复由宿主管理，快速重复触发时请取消旧恢复计时器。

## Windows 图标与桌宠

Electron Builder 的 `build.win.icon` 指向所选角色的 `app.ico`，重新打包应用后生效。

透明桌宠示例：在项目根目录用 Electron 运行 `examples/desktop.cjs`。本工作区可执行：

```powershell
& '../日程app/node_modules/electron/dist/electron.exe' 'examples/desktop.cjs'
```

窗口可拖动，右键切换角色、动作或退出。示例是独立透明窗口宿主代码，并非已打包的桌宠 EXE；集成正式应用时复用主应用 Electron 运行时与生命周期。Web Component 可以直接嵌入两个 APP 的页面。

## Android

WebView 使用与上面相同的本地 HTML/JS 资源，启用 JavaScript。原生 Canvas 或 Compose 可按 atlas.json 的矩形绘制 spritesheet.png，不依赖 SVG 支持。

传统启动图标：将 icon-48/72/96/144/192.png 分别复制到 mipmap-mdpi/hdpi/xhdpi/xxhdpi/xxxhdpi，命名 ic_launcher.png。

自适应图标（API 26+）：将 `android-foreground.png`（432px，留有安全边距）复制为 `res/drawable-xxxhdpi/j_persona_foreground.png`；将 `android/ic_launcher.xml` 复制到 `res/mipmap-anydpi-v26/ic_launcher.xml`，将 `android/colors.xml` 合入 values/colors.xml。AndroidManifest 使用 `@mipmap/ic_launcher`。Android 13 单色主题图标尚未提供。Android 系统悬浮桌宠需要宿主另外实现悬浮窗服务与权限；本包提供角色渲染和动画资源。

## 修改与重建

修改 references 中的 SVG 后，先运行 `python scripts/build-reference.py`；随后，在本目录运行以下命令，使用已有 Electron 导出全部 SVG、PNG、ICO、精灵图、索引与预览截图：

```powershell
& '../日程app/node_modules/electron/dist/electron.exe' 'scripts/export.cjs'
```

其他工作区安装 Electron 后可用 `npm run export`。运行时本身零外部依赖；导出脚本需要 Electron。`.cache` 是本地导出缓存，不属于发布资源。

初版检查覆盖全部 8×6 角色状态渲染，以及 1440px、390px 页面无横向溢出。PNG/ICO 在 Electron 下导出；尚未在 Android 真机和 Windows 安装后的启动器中验收。未改动两个 APP 的代码或现有发布包。


## 桌宠动作 1.0.0

新增八位角色分肢动作资源，见 [pet/README.md](pet/README.md)。拖动行走、新增记录反馈和完成庆祝由日程app桌宠触发；此资源与原0.2.0六态轻量组件分开版本维护。

[下载桌宠动作资源 1.0.0](https://github.com/GoesM/J-Persona-Design/releases/tag/pet-v1.0.0) · [发布说明](release/pet-1.0.0.md)。完整桌宠程序随日程 APP 1.8.0 发布，本仓库维护形象、动作与导出资源。
