# 语言选择功能说明

## 🌐 新增功能

### 中英文切换
用户现在可以在中文和英文之间自由切换练习文本！

## 📝 文本库

### 中文文本库（8条）
1. 熟能生巧，坚持练习才能提高打字速度。
2. 打字是一项重要的技能，需要长期的练习和积累。
3. 学习打字不仅能提高工作效率，还能锻炼手指的灵活性。
4. 每天坚持练习十分钟，一个月后你会看到明显的进步。
5. 正确的指法是快速打字的基础，要从一开始就养成好习惯。
6. 打字时要保持放松的状态，不要过度紧张手指和手腕。
7. 专注力和耐心是提高打字速度的关键因素。
8. 通过不断练习，你的肌肉会形成记忆，打字会变得更加自然流畅。

### 英文文本库（8条）
1. The quick brown fox jumps over the lazy dog.
2. Practice makes perfect. Keep typing to improve your speed.
3. TypeMaster helps you become a better typist through consistent practice.
4. Typing is an essential skill in the digital age.
5. Focus on accuracy first, then gradually increase your speed.
6. Good posture and proper finger placement are crucial for typing.
7. Regular practice will help you develop muscle memory.
8. Stay relaxed and maintain a steady rhythm while typing.

## 🎨 UI 设计

### 语言切换按钮
- 位置：页面顶部中央
- 样式：
  - 选中状态：蓝色背景 + 白色文字 + 加粗
  - 未选中状态：灰色背景 + 深灰文字
  - 悬停效果：背景色变深
- 图标：
  - 中文：🇨🇳 中文
  - 英文：🇬🇧 English

### 响应式设计
- PC 端：按钮较大（10px 24px）
- 移动端：按钮较小（8px 20px）
- 自动换行：小屏幕时按钮自动换行

## 🔧 技术实现

### 状态管理
```typescript
type Language = 'zh' | 'en'
const [language, setLanguage] = useState<Language>('zh')
```

### 语言切换逻辑
```typescript
const switchLanguage = (newLang: Language) => {
  setLanguage(newLang)
  const texts = newLang === 'zh' ? chineseTexts : englishTexts
  const randomText = texts[Math.floor(Math.random() * texts.length)]
  setTargetText(randomText)
  setUserInput('')
  setStatus('waiting')
  setStartTime(null)
}
```

### 随机文本选择
- 切换语言时：从对应语言的文本库中随机选择
- 再来一次时：从当前语言的文本库中随机选择

## ✨ 用户体验

### 默认语言
- 默认选中：中文
- 首次加载：显示中文练习文本

### 切换行为
1. 点击语言按钮
2. 立即切换到对应语言
3. 随机选择该语言的练习文本
4. 重置练习状态
5. 清空已输入内容

### 练习中切换
- 可以在任何状态下切换语言
- 切换后自动重置到等待状态
- 不会丢失之前的练习记录（如果已完成）

## 🎯 使用场景

### 中文练习
- 适合：中文输入法练习
- 特点：汉字输入、拼音输入
- 难度：相对较高（需要输入法转换）

### 英文练习
- 适合：英文键盘练习
- 特点：直接字母输入
- 难度：相对较低（无需输入法）

## 📊 统计说明

### WPM 计算
- 中文和英文使用相同的计算公式
- 公式：(正确字符数 / 5) / 时间(分钟)
- 注意：中文一个汉字算一个字符

### 准确率
- 按字符级别计算
- 中文：每个汉字算一个字符
- 英文：每个字母算一个字符

## 🚀 未来扩展

### 可能的改进
1. 添加更多语言（日语、韩语等）
2. 难度分级（简单、中等、困难）
3. 自定义文本输入
4. 文本分类（技术、文学、新闻等）
5. 记住用户的语言偏好（localStorage）

---

**现在就试试中英文切换功能吧！** 🎉
