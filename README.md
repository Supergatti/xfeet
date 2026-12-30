# xfeet

**像 `Ctrl + F` 一样，在 X（Twitter）时间线里直接搜索图片内容。**  
纯浏览器本机离线运行，无需 Python、无需本地服务器、无需上传图片到任何云端——安装扩展后点击图标即可开扫。

---

## 核心特性

- **100% 本地离线 AI 推理**：基于 ONNX Runtime Web（WASM SIMD 多线程 + 可选 WebGPU 显卡加速），在独立离屏 Worker 中运行，不卡顿网页滚动。
- **姿态 + 目标双引擎级联**：采用 `RTMW-256×192` 全身姿态关键点为主引擎（CPU 下约 `0.3 秒/张`），自动识别姿势标签（`抬脚 / 跪姿 / 站姿 / 坐姿 / 躺卧 / 特写`），配合 `FootYOLO-320` 兜底纯特写与远景。
- **一键切换模式与加速**：
  - **快速模式 / 精准模式**：日常刷推用快速模式流畅省电，需要极致召回时一键切精准模式（双模型深度扫描）。
  - **标准模式 / 显卡加速**：默认 CPU 零依赖即开即用，点右上角「⚡ 尝试加速」可一键检测并启用 WebGPU，不支持时自动保持标准模式。
- **悬浮发现图集 + 自动回跳定位**：
  - 浏览时间线时，命中的图片自动按顺序收录到可拖拽悬浮图集中；
  - 点击缩略图或按 `Enter` / `Shift + Enter` 平滑定位到原图（即使已被 X 虚拟滚动卸载的旧帖，也会自动滚回原位置触发 X 重新加载并居中高亮）；
  - 点击缩略图右上角 `⤢` 可查看带框大图，点 `↗` 一键打开原帖。

---

## 快速安装与构建

> 本仓库不包含大体积 ONNX 模型权重，构建前请先准备好模型文件放入 `models/` 目录。

### 1. 安装依赖
```bash
git clone https://github.com/Supergatti/xfeet.git
cd xfeet
npm ci --ignore-scripts
```

### 2. 准备模型权重
将以下两个 ONNX 模型放入 `models/` 目录（支持直接放入原版 FP32，或量化瘦身后的 `pose_fp16.onnx` + `foot_int8.onnx`）：
- **全身姿态模型**：`models/rtmw-dw-x-l_simcc-cocktail14_270e-256x192_20231122.onnx`（来自 [RTMLib / RTMW](https://github.com/Tau-J/rtmlib)）
- **脚部检测模型**：`models/footyolo_v8x_320.onnx`（基于 [foot-yolov8x-v20](https://huggingface.co/vladmandic/yolo-detailers/blob/main/foot-yolov8x-v20.pt) 导出为 `320×320` 单类 ONNX）

### 3. 打包扩展并加载到 Chrome / Edge
```bash
node build.mjs          # 默认优先打包瘦身版（FP16 姿态 + INT8 检测）
# node build.mjs --full # 或强制使用原版 FP32 权重
```
1. 打开 `chrome://extensions/`（或 `edge://extensions/`），开启右上角 **开发者模式**。
2. 点击 **「加载已解压的扩展程序」**，选择本项目生成的 `extension/` 文件夹。
3. 打开任意 X（Twitter）时间线或搜索结果页，点击浏览器右上角 **xfeet** 图标即可开始使用。

---

## 快捷键

| 按键 | 功能 |
| :--- | :--- |
| `Enter` / `Shift + Enter` | 跳转到下一张 / 上一张命中图片 |
| `←` / `→` | 大图预览浮层内切换上一张 / 下一张 |
| `Esc` | 关闭预览浮层或关闭 xfeet 面板 |

---

## License

[MIT](./LICENSE) — 仅代码采用 MIT 协议开源，第三方预训练模型权重请遵循各自原始仓库许可协议。
