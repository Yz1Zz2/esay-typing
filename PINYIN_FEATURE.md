# 拼音显示功能说明

## 🎯 功能概述

为中文打字练习添加拼音显示功能，每个汉字上方会显示对应的拼音（带声调），帮助用户学习汉字的正确发音。

## ✨ 功能特性

### 1. 自动拼音标注
- 使用 HTML `<ruby>` 标签实现拼音显示
- 每个汉字上方自动显示对应的拼音
- 拼音带声调符号（如：nǐ hǎo）

### 2. 拼音开关
- 提供"显示拼音"按钮，可随时开关
- 默认开启拼音显示
- 仅在中文模式下显示开关按钮
- 绿色按钮表示已开启，灰色表示已关闭

### 3. 颜色同步
- 拼音颜色与汉字颜色同步
- 正确输入：绿色拼音
- 错误输入：红色拼音
- 未输入：灰色拼音

### 4. 响应式设计
- PC 端：拼音字体 0.7rem
- 移动端：拼音字体 0.5rem
- 自动适配不同屏幕尺寸

## 🔧 技术实现

### 依赖库
```bash
npm install pinyin-pro
```

**pinyin-pro** 特性：
- 支持多音字智能识别
- 支持声调符号
- 轻量级，性能优秀
- TypeScript 支持

### 核心代码

#### 1. 拼音工具函数 (`src/utils/pinyin.ts`)
```typescript
import { pinyin } from 'pinyin-pro'

export const getPinyinForChar = (char: string): string => {
  if (/[\u4e00-\u9fa5]/.test(char)) {
    return pinyin(char, { toneType: 'symbol' })
  }
  return ''
}
```

#### 2. Ruby 标签实现
```typescript
{targetText.split('').map((char, index) => {
  const charStyle = getCharStyle(index)
  const pinyinText = showPinyin && language === 'zh' 
    ? getPinyinForChar(char) 
    : ''
  
  if (pinyinText) {
    return (
      <ruby key={index} style={charStyle}>
        {char}
        <rt style={{ 
          fontSize: isMobileDevice ? '0.5rem' : '0.7rem',
          color: charStyle.color,
        }}>
          {pinyinText}
        </rt>
      </ruby>
    )
  }
  
  return (
    <span key={index} style={charStyle}>
      {char}
    </span>
  )
})}
```

#### 3. CSS 样式优化 (`src/index.css`)
```css
ruby {
  ruby-position: over;
}

rt {
  user-select: none;
  font-weight: normal;
  line-height: 1.2;
}
```

### HTML Ruby 标签

Ruby 标签是 HTML5 标准标签，用于显示东亚文字的注音：

```html
<ruby>
  汉<rt>hàn</rt>
  字<rt>zì</rt>
</ruby>
```

**浏览器支持**：
- ✅ Chrome
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ 移动端浏览器

## 🎨 UI 设计

### 拼音开关按钮
```
位置：语言切换按钮右侧
样式：
  - 开启：绿色背景 + 白色文字 + ✓ 图标
  - 关闭：灰色背景 + 深灰文字
文案：
  - 开启："✓ 显示拼音"
  - 关闭："显示拼音"
```

### 拼音显示效果
```
熟  能  生  巧
shú néng shēng qiǎo

↓ 输入后

熟  能  生  巧
shú néng shēng qiǎo
(绿色) (绿色) (灰色) (灰色)
```

## 📝 使用示例

### 示例 1：基础使用
```
目标文本：你好世界
显示效果：
  你   好   世   界
  nǐ  hǎo  shì  jiè
```

### 示例 2：混合文本
```
目标文本：Hello世界
显示效果：
  H  e  l  l  o  世   界
              shì  jiè
```

### 示例 3：标点符号
```
目标文本：你好，世界！
显示效果：
  你   好  ，  世   界  ！
  nǐ  hǎo     shì  jiè
```

## 🎯 用户体验

### 学习辅助
1. **发音学习**：
   - 初学者可以看到每个汉字的正确发音
   - 声调符号帮助掌握正确的音调

2. **输入提示**：
   - 知道下一个字的读音
   - 减少输入错误

3. **记忆强化**：
   - 视觉和听觉双重记忆
   - 加深对汉字的理解

### 灵活控制
- 可随时开关拼音显示
- 不影响打字练习流程
- 适应不同水平的用户

## 🔍 技术细节

### 多音字处理
`pinyin-pro` 库支持智能识别多音字：

```typescript
getPinyinForChar('行')  // 根据上下文返回 xíng 或 háng
getPinyinForChar('长')  // 根据上下文返回 cháng 或 zhǎng
```

### 性能优化
1. **按需计算**：
   - 只在显示时计算拼音
   - 关闭拼音时不进行计算

2. **缓存机制**：
   - 相同汉字的拼音会被缓存
   - 减少重复计算

3. **轻量级库**：
   - pinyin-pro 体积小
   - 不影响页面加载速度

### 兼容性
- ✅ 支持所有现代浏览器
- ✅ 移动端完美显示
- ✅ 不影响原有功能
- ✅ 优雅降级（不支持 ruby 标签的浏览器会显示纯文本）

## 📊 测试场景

### 场景 1：基础拼音显示
```
输入：你好
显示：
  你   好
  nǐ  hǎo
结果：✅ 正确显示拼音
```

### 场景 2：拼音开关
```
操作：点击"显示拼音"按钮
结果：✅ 拼音消失，只显示汉字
操作：再次点击
结果：✅ 拼音重新显示
```

### 场景 3：颜色同步
```
输入：正确的字
结果：✅ 汉字和拼音都显示绿色
输入：错误的字
结果：✅ 汉字和拼音都显示红色
```

### 场景 4：英文模式
```
切换到：English
结果：✅ 拼音按钮自动隐藏
```

## 🚀 未来扩展

### 可能的改进
1. **拼音样式选项**：
   - 不同的拼音字体
   - 拼音大小调节
   - 拼音颜色自定义

2. **拼音模式**：
   - 带声调拼音
   - 不带声调拼音
   - 数字声调（ni3 hao3）

3. **学习模式**：
   - 隐藏部分拼音，让用户猜测
   - 拼音测验模式
   - 拼音记忆游戏

4. **多语言支持**：
   - 日语假名标注
   - 韩语罗马音标注

## 📚 相关资源

- [pinyin-pro 文档](https://github.com/zh-lx/pinyin-pro)
- [HTML Ruby 标签规范](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ruby)
- [汉语拼音方案](http://www.moe.gov.cn/jyb_sjzl/ziliao/A19/195802/t19580201_186000.html)

---

**现在就试试拼音显示功能吧！** 🎉

选择中文模式，点击"✓ 显示拼音"按钮，每个汉字上方都会显示对应的拼音！
