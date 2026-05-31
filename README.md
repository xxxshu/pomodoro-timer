# 🍅 番茄钟

基于 Electron 的桌面番茄工作法计时器。极简界面，常驻托盘，帮你专注工作、规律休息。

![Electron](https://img.shields.io/badge/Electron-25-47848F?logo=electron)
![Platform](https://img.shields.io/badge/Platform-Windows-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## 功能特性

- **三模式计时** — 工作（25 min）、短休息（5 min）、长休息（15 min），时长与间隔均可配置
- **环形进度条** — SVG 实时渲染，工作模式番茄红，休息模式中性灰，切换带过渡动画
- **系统托盘常驻** — 关闭窗口不退出，右键菜单支持开始/暂停、重置、显示/隐藏
- **桌面通知** — 每阶段结束弹出系统原生通知，点击可唤出主窗口
- **数据统计** — 今日番茄数与专注时长汇总，近 7 日柱状对比图
- **窗口置顶** — 一键钉在所有窗口之上
- **本地存储** — 所有数据 JSON 本地持久化，无需网络，无需账号

## 截图

<p align="center">
  <img src="renderer/assets/icon.png" width="100" alt="番茄钟图标">
</p>

## 下载安装

前往 [Releases](https://github.com/xxxshu/pomodoro-timer/releases/latest) 下载：

| 文件 | 说明 |
|------|------|
| `番茄钟 Setup x.x.x.exe` | NSIS 安装程序（推荐） |
| `番茄钟-x.x.x-portable.exe` | 免安装便携版 |

支持 Windows x64 / ia32。

## 技术架构

```
├── main.js              # Electron 主进程（窗口、托盘、IPC）
├── preload.js           # contextBridge 安全桥接
├── renderer/
│   ├── index.html       # 页面结构
│   ├── scripts/
│   │   ├── timer.js         # 计时引擎（状态机 + 发布/订阅）
│   │   ├── progress-ring.js # SVG 环形进度条
│   │   ├── controls.js      # 按钮控制逻辑
│   │   ├── stats.js         # 数据统计与渲染
│   │   ├── settings.js      # 设置面板
│   │   ├── ipc-bridge.js    # IPC 通信桥
│   │   └── app.js           # 应用入口
│   ├── styles/          # CSS 模块化样式
│   └── assets/          # 图标、字体
└── data/                # 运行时 JSON 数据（settings / stats）
```

**核心状态机**：三种模式（work / shortBreak / longBreak）× 四种状态（idle / running / paused / finished）

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发
npm start

# 打包
npm run dist
```

## License

MIT
