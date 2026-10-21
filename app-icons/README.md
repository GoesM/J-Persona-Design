# 日程 / 账本程序图标 · v0.3.0

共 16 组：每种 XXXJ 人物各有 schedule（日程）和 ledger（账本）两枚程序图标。双击上一级的 app-icons.html 可逐组预览和下载；原角色预览 index.html 也提供入口与两种应用示例。

设计保持人物和原本道具完整，右下方加入功能面板。日程使用青绿色日程板与完成勾；账本使用暖金色封面、人民币符号及加号硬币。人物来源记录沿用 ../references/sources.json，权利说明见 ../LICENSE.md。

## 文件

每个 `类型/schedule/` 或 `类型/ledger/` 中包含：

- `icon.svg`：可编辑的圆角组合图标，256×256 设计画布。
- `icon-尺寸.png`：16、24、32、48、64、72、96、128、144、192、256、512、1024 像素，圆角外透明。
- `icon-square-512.png`：满底方形版本，适合平台自行裁切。
- `foreground.svg` / `foreground-512.png`：透明组合前景，无底板。
- `app.ico`：16、24、32、48、64、128、256px 七尺寸 Windows 图标。
- `android/res/`：可复制的 Android 传统及 API 26+ 自适应启动图标资源。自适应前景留出裁切边距。
- `android-foreground.png`：432px 自适应前景。

`manifest.json` 提供完整图标路径索引。

## 接入

Windows Electron Builder：将 build.win.icon 指向选定目录的 app.ico，然后重新打包。

Android：选中一套 android/res 的内容合入应用 res，Manifest 的 android:icon 指向 @mipmap/ic_launcher；如项目设置了 android:roundIcon，也使用 @mipmap/ic_launcher。这些目录的资源名称相同，应选择一套，不能将 16 套直接合并。Android 13 单色主题图标不在本次交付范围内。

页面即时渲染：先引入 ../src/characters.js，再引入 ../src/app-icons.js，调用 `JAppIcons.svg('INTJ','schedule')` 或 `JAppIcons.svg('INTJ','ledger')`。可选 `{square:true}` 或 `{transparent:true}`。

修改 `src/app-icons.js` 后，在项目根目录运行：

```powershell
& '../日程app/node_modules/electron/dist/electron.exe' 'scripts/export-app-icons.cjs'
```

已检查预览全部图片加载、桌面与手机宽度无横向溢出，检查 PNG 和 ICO 尺寸、透明边角，以及自适应前景安全区。未替换现有两款 APP 的已发布图标，未做 Android 真机安装验证。
