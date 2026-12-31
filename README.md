# xfeet

[![直接下载 xfeet v1.2.5 免编译版](download.svg)](https://github.com/Supergatti/xfeet/releases/download/v1.2.5/xfeet-v1.2.5.zip)

**[下载完整 ZIP · 507 MiB](https://github.com/Supergatti/xfeet/releases/download/v1.2.5/xfeet-v1.2.5.zip)**　·　[安装步骤](#直接安装)　·　[版本记录与校验文件](https://github.com/Supergatti/xfeet/releases/latest)

一个 ZIP 包含扩展、运行库和三个模型，无需编译或另装 Node.js、Python。解压后，在浏览器的扩展管理页开启开发者模式，点击「加载已解压的扩展程序」，选择含 `manifest.json` 的目录。

一个运行在 Chrome / Edge 里的 **X（Twitter）离线识图筛选插件**。  
刷时间线或搜索结果页时，点一下浏览器右上角的插件图标，它会自动扫描页面上的图片，把命中的图片画框高亮，并按顺序收进右上角的悬浮小图集，方便你像 `Ctrl + F` 一样逐张跳转、看大图或直达原帖。

所有识别都在**你自己的电脑本地完成**——不需要装 Python、不需要起本地服务器、也不会把任何图片或账号信息传到网上。

---

## 你能用它做什么

1. **边刷边筛，自动收进小图集**  
   打开任意 X 页面（主页、搜索页、博主媒体页），启动插件后往下滑，命中的图片会自动出现在右侧悬浮窗的缩略图网格里，并在原图上标出青绿色检测框。
2. **定位原图**
   点击图集里的任意缩略图，或按 `Enter` / `Shift + Enter`，页面会自动滚到对应图片并居中高亮。哪怕 X 已经把旧帖子从页面里回收了，插件也会先滚回它原来的位置等 X 重新加载再定位。
3. **自动识别姿势标签**  
   每张命中图片左下角会自动标出姿势类型（`抬脚`、`跪姿`、`站姿`、`坐姿`、`躺卧`、`特写`），方便一眼分辨。
4. **看大图 & 找原帖**  
   鼠标移到缩略图上，点右上角 `⤢` 可以查看高清大图。X 原生大图和插件预览都不显示检测框或方向箭头。点 `↗` 会在新标签页打开原帖。

---

## 界面按钮说明

| 区域 / 按钮 | 作用 |
| :--- | :--- |
| **顶部拖动条** | 按住 `xfeet` 标题栏可自由拖动悬浮窗位置 |
| **`⚡ 尝试加速`** | 默认使用 CPU 稳定运行；点击会检测显卡（WebGPU）是否可用，可用则开启加速，不支持会自动保持标准模式 |
| **`暂停` / `继续`** | 暂时停止或恢复扫描（保留已扫出的图集） |
| **`↑` / `↓`** | 跳到上一张 / 下一张命中图片（对应快捷键 `Shift + Enter` / `Enter`） |
| **`快速模式` / `精准模式`** | **快速模式**适合日常流畅刷图；**精准模式**会启用双模型深度补检，更全面但稍慢 |
| **`重扫`** | 重新扫描当前页面上的图片 |
| **`清空`** | 清空当前图集列表并重新开始 |
| **`收起` / `展开`** | 折叠或展开下方的缩略图网格，减少遮挡 |

---

## 直接安装

1. 从 [GitHub Releases](https://github.com/Supergatti/xfeet/releases/latest) 下载附件中以 `xfeet-v` 开头的 ZIP。GitHub 自动生成的 Source code 压缩包只包含源码。
2. 解压到固定目录，确认里面有 `manifest.json`、三个 ONNX 模型和运行库。
3. 在 Chrome 打开 `chrome://extensions/`，在 Edge 打开 `edge://extensions/`。开启开发者模式，点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的目录。
4. 刷新已打开的 X 标签页，点击扩展图标。升级时用新版本替换原目录内容，重新加载扩展并刷新页面。

下载页同时提供 `SHA256SUMS.txt`。可使用 PowerShell 的 `Get-FileHash .\xfeet-v1.2.5.zip -Algorithm SHA256` 核对文件。

### 为什么提供 ZIP？

普通 Windows 和 macOS 用户无法在 Chrome 中直接安装 GitHub 托管的 CRX。请保留解压后的目录。移走或删除它会导致浏览器找不到扩展文件。详见 [Chrome 分发说明](https://developer.chrome.com/docs/extensions/how-to/distribute) 和 [Edge 本地加载指南](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading)。

## 从源码构建

### 第 1 步：下载代码并安装依赖
需要电脑已安装 [Node.js](https://nodejs.org/)（18 及以上版本）：
```bash
git clone https://github.com/Supergatti/xfeet.git
cd xfeet
npm ci --ignore-scripts
```

### 第 2 步：放入模型文件
在项目根目录新建 `models/` 文件夹，放入以下两个 ONNX 模型（支持原版 FP32，或量化瘦身后的 `pose_fp16.onnx` + `foot_int8.onnx`）：

- **姿态模型**：`models/rtmw-dw-x-l_simcc-cocktail14_270e-256x192_20231122.onnx`（来源：[RTMLib / RTMW](https://github.com/Tau-J/rtmlib)）
- **检测模型**：`models/footyolo_v8x_320.onnx`（由 [foot-yolov8x-v20](https://huggingface.co/vladmandic/yolo-detailers/blob/main/foot-yolov8x-v20.pt) 导出的 `320×320` ONNX）

- **可选人体模型**：将兼容的 [YOLOX](https://github.com/Megvii-BaseDetection/YOLOX) 模型放在 `models/yolox.onnx`，用于多人图片。

### 第 3 步：打包扩展
```bash
node build.mjs          # 默认：优先使用瘦身版模型（体积更小、更快）
# node build.mjs --full # 可选：强制使用原版 FP32 模型
```
打包完成后，项目下会生成可直接安装的 **`extension/`** 文件夹。

### 第 4 步：加载到 Chrome / Edge
1. 浏览器地址栏输入 `chrome://extensions/`（Edge 输入 `edge://extensions/`）。
2. 打开右上角的 **开发者模式**。
3. 点击 **「加载已解压的扩展程序」**，选择刚刚生成的 **`extension/`** 文件夹。
   > ⚠️ **注意**：一定要选 **`extension/`**，不要选 `src/`（`src/` 里没有模型文件和推理库，直接加载会报错无法运行）。
4. 打开 X（`x.com`），刷新一下页面，点击浏览器右上角 **xfeet** 图标即可开始使用。

---

## 快捷键

| 按键 | 功能 |
| :--- | :--- |
| `Enter` / `Shift + Enter` | 跳转到下一张 / 上一张命中图片 |
| `←` / `→` | 在大图预览弹窗中切换上一张 / 下一张 |
| `Esc` | 关闭大图预览；再次按下关闭 xfeet 面板 |

---

## 常见问题

- **点图标没反应或提示推理失败？**  
  1. 确认在 `chrome://extensions/` 里加载的是 **`extension/`** 目录，而不是 `src/`；  
  2. 更新代码并重新 `node build.mjs` 后，需要在扩展管理页点一下 **重新加载**，再刷新 X 网页。
- **为什么默认用 CPU，不直接开显卡加速？**  
  不同浏览器和显卡驱动对 WebGPU 兼容性差异较大，默认 CPU（WASM 多线程）兼容性更好；想提速时点右上角 **`⚡ 尝试加速`** 即可一键测试切换。
- **会上传我的图片或读取我的 X 账号吗？**  
  不会。所有模型与推理引擎都打包在本地扩展里，仅在浏览器内部处理当前页面可见图片，通过 X 的图片域名 `pbs.twimg.com` 获取图片，在本地完成推理。插件不会把图片上传给外部推理服务。

---

## 项目目录说明

```text
xfeet/
├── src/          # 扩展源码（页面悬浮窗、后台调度、推理逻辑）
├── models/       # 本地存放的 ONNX 模型权重（不提交到 Git）
├── build.mjs     # 打包脚本：将源码 + ONNX Runtime Web + 模型合并输出到 extension/
└── extension/    # 打包产物（加载到 Chrome/Edge 的就是这个文件夹）
```

---

## 技术实现与开源协议

- **推理框架**：ONNX Runtime Web（WASM SIMD 多线程 + 可选 WebGPU），运行在 Chrome Offscreen 离屏页面中，不阻塞网页滚动。
- **检测管线**：`RTMW-256×192` 全身姿态关键点优先筛选 + `FootYOLO-320` 兜底特写与远景。
- **License**：[MIT](./LICENSE)（仅本项目代码采用 MIT 协议，第三方预训练模型请遵循各自原始仓库许可协议）。
