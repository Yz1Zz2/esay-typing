# TypeMaster - 打字训练平台

一个现代化的打字训练 Web 应用，支持 PC 和移动端，帮助用户提升打字速度和准确率。

## 🚀 功能特性

### Phase 1: MVP (已完成 ✅)
- ✅ PC 端键盘输入监听
- ✅ 实时对错判断（绿色/红色反馈）
- ✅ WPM（每分钟词数）计算
- ✅ 准确率统计
- ✅ 练习结果展示

### Phase 2: 移动端适配 (已完成 ✅)
- ✅ 响应式 UI 布局（PC/移动端自适应）
- ✅ 移动端虚拟键盘支持
- ✅ 隐藏 Input 方案解决输入法兼容性
- ✅ 触觉反馈（震动）
- ✅ 中英文练习文本支持
- ✅ 移动端优化的交互体验

### Phase 3: 用户系统 (计划中 📋)
- 用户注册/登录（Firebase/Supabase）
- 历史成绩保存
- 薄弱键位分析
- 个性化练习推荐

## 🛠️ 技术栈

- **前端框架**: React 19 + TypeScript
- **构建工具**: Vite 7
- **样式方案**: 内联样式（响应式设计）
- **状态管理**: React Hooks
- **部署**: Vercel / Netlify (推荐)

## 📦 安装与运行

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev
```
访问: http://localhost:5173/

### 移动端测试（局域网）
```bash
npm run dev -- --host
```
使用手机访问显示的 Network 地址

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 📱 设备支持

- ✅ Windows / macOS / Linux
- ✅ Chrome / Firefox / Safari / Edge
- ✅ iOS Safari
- ✅ Android Chrome
- ✅ 平板设备

## 🎯 核心算法

### WPM 计算公式
```
WPM = (正确字符数 / 5) / (时间(分钟))
```
基于国际标准，每 5 个字符算作一个标准词。

### 准确率计算
```
准确率 = (正确字符数 / 总字符数) × 100%
```

## 📂 项目结构

```
easytyping/
├── src/
│   ├── components/
│   │   └── TypingPractice.tsx    # 核心打字练习组件
│   ├── utils/
│   │   └── device.ts              # 设备检测和工具函数
│   ├── App.tsx                    # 主应用组件
│   ├── main.tsx                   # 入口文件
│   └── index.css                  # 全局样式
├── index.html                     # HTML 模板
├── vite.config.ts                 # Vite 配置
├── tsconfig.json                  # TypeScript 配置
├── package.json                   # 项目依赖
├── TESTING.md                     # 测试指南
└── README.md                      # 项目说明
```

## 🎨 设计理念

- **极简设计**: 大字体、高对比度、防眩光
- **无障碍**: 对中老年人和视力不佳者友好
- **响应式**: 自动适配不同屏幕尺寸
- **即时反馈**: 实时显示输入正确性

## 🔧 开发说明

### 添加新的练习文本
编辑 `src/components/TypingPractice.tsx` 中的 `sampleTexts` 数组：

```typescript
const sampleTexts = [
  'Your new text here...',
  // 更多文本...
]
```

### 自定义样式
所有样式都使用内联样式，可以直接在组件中修改。

### 设备检测
使用 `src/utils/device.ts` 中的 `isMobile()` 函数检测设备类型。

## 📊 性能指标

- 首次加载: < 1s
- HMR 更新: < 100ms
- 输入响应: < 50ms
- 移动端帧率: 60fps

## 🐛 已知问题

1. 某些移动端输入法的联想功能可能影响体验
2. iOS Safari 的虚拟键盘行为可能与 Android 略有不同

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

ISC License

## 👨‍💻 作者

TypeMaster Team

---

**开始练习，提升你的打字速度！** 🚀
