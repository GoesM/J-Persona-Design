# 八位角色的桌宠动作资源

版本 1.0.0。来源图形、服装与道具沿用已有角色素材；在原矢量形状上分组建立头部、眼睛、手臂、腿的独立变换。动作均为二维矢量关节动画，不包含三维骨骼或真实物理模拟。

按顺序加载 `pet-data.js`、`pet-runtime.js`，插入 `<j-pet character="ISTJ" state="idle"></j-pet>`。组件需要显式宽高。

属性：`character` 为八种 J 型人格；`state` 为 idle / walk / start / settle / wave / added / celebrate / sleep；`direction` 为 -1 / 1；`speed` 调整步频；`paused` 暂停动画。尊重系统“减少动态效果”。方向通过步态和倾斜体现，不镜像人物道具。宿主负责拖动窗口，资源本身不改变窗口位置。

- `src/pet-rigs.json`：逐角色形状分组和关节位置。
- `src/pet-parts.json`：来源形状边界记录，供可重复构建使用。
- `src/pet-runtime.js`：分肢动作、状态与播放组件。
- `scripts/build-pet.cjs`：构建本目录；当前工作区复用日程app的 jsdom 开发依赖。
- `scripts/inspect-rig.cjs`：在原图发生改变时重新检查编号和形状边界。更改分组前核对映射，不能直接套用旧编号。
- `scripts/pet-qa.cjs`：离屏渲染各角色动作检查图，输出在 preview/pet。

桌宠运行与交互由日程app维护；不得在日程app的资源副本里修改动画。人物来源和归属见 NOTICE.md。
