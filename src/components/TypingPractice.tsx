import { useState, useEffect, useRef } from 'react'
import { isMobile, vibrate } from '../utils/device'
import { getPinyinForChar } from '../utils/pinyin'
import { playSuccessSound } from '../utils/sound'
import VirtualKeyboard from './VirtualKeyboard'

type Status = 'waiting' | 'typing' | 'finished'
type Language = 'zh' | 'en'

interface Stats {
  wpm: number
  accuracy: number
  correctChars: number
  totalChars: number
  errors: number
}

type ZhPracticeMode = 'short' | 'medium' | 'long'

const zhTextPools: Record<ZhPracticeMode, string[]> = {
  short: [
    '熟能生巧，坚持练习才能提高打字速度。',
    '打字是一项重要的技能，需要长期的练习和积累。',
    '学习打字不仅能提高工作效率，还能锻炼手指的灵活性。',
    '每天坚持练习十分钟，一个月后你会看到明显的进步。',
    '正确的指法是快速打字的基础，要从一开始就养成好习惯。',
    '打字时要保持放松的状态，不要过度紧张手指和手腕。',
    '专注力和耐心是提高打字速度的关键因素。',
    '通过不断练习，你的肌肉会形成记忆，打字会变得更加自然流畅。',
  ],
  medium: [
    '今天我给自己安排了三十分钟打字训练，先专注准确率，再慢慢提升节奏，这样进步会更稳定。',
    '当你保持正确坐姿并持续练习时，手指移动会越来越顺畅，输入中文也能做到又快又准。',
    '练习过程中不要害怕犯错，每次及时纠正并复盘原因，下一轮输入就会明显比刚才更从容。',
    '把常见词组反复敲打几遍后，你会发现大脑和手指配合更加默契，整段输入速度自然提升。',
  ],
  long: [
    '很多人练习打字时只关注速度，却忽略了节奏和准确率。更有效的方法是先用稳定节拍输入完整段落，遇到错误立刻停下来修正，再继续保持均匀输出。长期坚持后，你会发现不仅速度提高了，长时间输入时手腕也更轻松。',
    '如果你希望在工作学习中快速完成文字录入，可以把训练拆成多个阶段：先做基础指法和常用字练习，再进行三十到五十字短段落冲刺，最后挑战五十到一百字连续输入。这样的梯度训练能让你在保持准确率的前提下逐步突破瓶颈。',
    '打字能力提升的关键不是一次练很久，而是每天都练并且有明确目标。你可以先设定本轮准确率达到百分之九十五以上，再尝试缩短完成时间，同时记录每次最容易出错的词组。经过几周积累，你会形成稳定习惯，输入效率也会越来越高。',
  ],
}

const zhPracticeModeLabels: Record<ZhPracticeMode, string> = {
  short: '短句',
  medium: '30-50字',
  long: '50-100字',
}

const getRandomItem = (texts: string[]) => {
  if (texts.length === 0) return ''
  return texts[Math.floor(Math.random() * texts.length)]
}

const getRandomIndex = (length: number) => {
  if (length <= 0) return 0
  return Math.floor(Math.random() * length)
}

const getRandomZhSelection = (mode: ZhPracticeMode) => {
  const texts = zhTextPools[mode]
  const index = getRandomIndex(texts.length)
  return {
    index,
    text: texts[index] || '',
  }
}


const englishTexts = [
  'The quick brown fox jumps over the lazy dog.',
  'Practice makes perfect. Keep typing to improve your speed.',
  'TypeMaster helps you become a better typist through consistent practice.',
  'Typing is an essential skill in the digital age.',
  'Focus on accuracy first, then gradually increase your speed.',
  'Good posture and proper finger placement are crucial for typing.',
  'Regular practice will help you develop muscle memory.',
  'Stay relaxed and maintain a steady rhythm while typing.',
]

const TypingPractice = () => {
  const initialZhSelection = getRandomZhSelection('short')
  const [language, setLanguage] = useState<Language>('zh')
  const [zhPracticeMode, setZhPracticeMode] = useState<ZhPracticeMode>('short')
  const [selectedZhTextIndex, setSelectedZhTextIndex] = useState(initialZhSelection.index)
  const [targetText, setTargetText] = useState(initialZhSelection.text)
  const [userInput, setUserInput] = useState('')
  const [status, setStatus] = useState<Status>('waiting')
  const [startTime, setStartTime] = useState<number | null>(null)
  const [isMobileDevice, setIsMobileDevice] = useState(false)
  const [isComposing, setIsComposing] = useState(false)
  const [showPinyin, setShowPinyin] = useState(true)
  const [stats, setStats] = useState<Stats>({
    wpm: 0,
    accuracy: 100,
    correctChars: 0,
    totalChars: 0,
    errors: 0,
  })
  
  const hiddenInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setIsMobileDevice(isMobile())
  }, [])

  useEffect(() => {
    if (status === 'typing' && hiddenInputRef.current) {
      hiddenInputRef.current.focus()
    }
  }, [status])

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    if (!isComposing) {
      processInput(newValue)
    } else {
      setUserInput(newValue)
    }
  }

  const handleCompositionStart = () => {
    setIsComposing(true)
  }

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
    setIsComposing(false)
    const newValue = (e.target as HTMLInputElement).value
    processInput(newValue, true)
  }

  const processInput = (newInput: string, forceProcess: boolean = false) => {
    if (isComposing && !forceProcess) {
      setUserInput(newInput)
      return
    }

    if (newInput.length > targetText.length) {
      const trimmedInput = newInput.slice(0, targetText.length)
      setUserInput(trimmedInput)
      if (trimmedInput.length === targetText.length) {
        finishTyping(trimmedInput)
      }
      return
    }

    const lastChar = newInput[newInput.length - 1]
    const expectedChar = targetText[newInput.length - 1]
    
    if (lastChar !== expectedChar && isMobileDevice) {
      vibrate(30)
    }

    setUserInput(newInput)

    if (newInput.length === targetText.length) {
      finishTyping(newInput)
    }
  }

  const startTyping = () => {
    setStatus('typing')
    setStartTime(Date.now())
    setUserInput('')
    setStats({
      wpm: 0,
      accuracy: 100,
      correctChars: 0,
      totalChars: 0,
      errors: 0,
    })
  }

  const finishTyping = (finalInput: string) => {
    setStatus('finished')
    
    if (isMobileDevice) {
      vibrate(100)
    }
    
    playSuccessSound()
    
    calculateStats(finalInput)
    
    setTimeout(() => {
      if (hiddenInputRef.current) {
        hiddenInputRef.current.blur()
      }
    }, 100)
  }

  const calculateStats = (finalInput: string) => {
    if (!startTime) return

    const endTime = Date.now()
    const timeInSeconds = (endTime - startTime) / 1000
    const timeInMinutes = timeInSeconds / 60

    let correctChars = 0
    let errors = 0

    for (let i = 0; i < finalInput.length; i++) {
      if (finalInput[i] === targetText[i]) {
        correctChars++
      } else {
        errors++
      }
    }

    const totalChars = finalInput.length
    const accuracy = totalChars > 0 ? (correctChars / totalChars) * 100 : 0
    const wpm = Math.round((correctChars / 5) / timeInMinutes)

    setStats({
      wpm,
      accuracy: Math.round(accuracy * 10) / 10,
      correctChars,
      totalChars,
      errors,
    })
  }

  const resetPractice = () => {
    setStatus('waiting')
    setUserInput('')
    setStartTime(null)
  }

  const nextPractice = () => {
    if (language === 'zh') {
      const selection = getRandomZhSelection(zhPracticeMode)
      setSelectedZhTextIndex(selection.index)
      setTargetText(selection.text)
    } else {
      setTargetText(getRandomItem(englishTexts))
    }
    setStatus('typing')
    setUserInput('')
    setStartTime(Date.now())
    
    setTimeout(() => {
      if (hiddenInputRef.current) {
        hiddenInputRef.current.focus()
      }
    }, 100)
  }

  const switchLanguage = (newLang: Language) => {
    setLanguage(newLang)
    if (newLang === 'zh') {
      const texts = zhTextPools[zhPracticeMode]
      const nextIndex = selectedZhTextIndex < texts.length ? selectedZhTextIndex : 0
      setSelectedZhTextIndex(nextIndex)
      setTargetText(texts[nextIndex] || '')
    } else {
      setTargetText(getRandomItem(englishTexts))
    }
    setUserInput('')
    setStatus('waiting')
    setStartTime(null)
  }

  const switchZhPracticeMode = (newMode: ZhPracticeMode) => {
    setZhPracticeMode(newMode)
    const selection = getRandomZhSelection(newMode)
    setSelectedZhTextIndex(selection.index)
    setTargetText(selection.text)
    setUserInput('')
    setStatus('waiting')
    setStartTime(null)
  }

  const selectZhText = (index: number) => {
    const texts = zhTextPools[zhPracticeMode]
    setSelectedZhTextIndex(index)
    setTargetText(texts[index] || '')
    setUserInput('')
    setStatus('waiting')
    setStartTime(null)
  }

  const getCharStyle = (index: number): React.CSSProperties => {
    if (index >= userInput.length) {
      return { color: '#999' }
    }
    
    if (userInput[index] === targetText[index]) {
      return { color: '#22c55e', fontWeight: 'bold' }
    } else {
      return { color: '#ef4444', fontWeight: 'bold', backgroundColor: '#fee2e2' }
    }
  }

  const containerPadding = isMobileDevice ? '20px' : '40px'
  const titleFontSize = isMobileDevice ? '1.5rem' : '1.8rem'
  const textFontSize = isMobileDevice ? '1.2rem' : '1.8rem'
  const lineHeight = isMobileDevice ? '1.8rem' : '2.5rem'

  return (
    <div style={{ 
      maxWidth: '800px', 
      width: '100%', 
      backgroundColor: 'white', 
      borderRadius: '12px', 
      padding: containerPadding,
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      position: 'relative',
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        gap: '10px', 
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
      }}>
        <button
          onClick={() => switchLanguage('zh')}
          style={{
            padding: isMobileDevice ? '8px 20px' : '10px 24px',
            fontSize: isMobileDevice ? '0.9rem' : '1rem',
            backgroundColor: language === 'zh' ? '#3b82f6' : '#e5e7eb',
            color: language === 'zh' ? 'white' : '#374151',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: language === 'zh' ? 'bold' : 'normal',
            touchAction: 'manipulation',
            transition: 'all 0.2s',
          }}
          onMouseOver={(e) => {
            if (language !== 'zh') {
              e.currentTarget.style.backgroundColor = '#d1d5db'
            }
          }}
          onMouseOut={(e) => {
            if (language !== 'zh') {
              e.currentTarget.style.backgroundColor = '#e5e7eb'
            }
          }}
        >
          🇨🇳 中文
        </button>
        <button
          onClick={() => switchLanguage('en')}
          style={{
            padding: isMobileDevice ? '8px 20px' : '10px 24px',
            fontSize: isMobileDevice ? '0.9rem' : '1rem',
            backgroundColor: language === 'en' ? '#3b82f6' : '#e5e7eb',
            color: language === 'en' ? 'white' : '#374151',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: language === 'en' ? 'bold' : 'normal',
            touchAction: 'manipulation',
            transition: 'all 0.2s',
          }}
          onMouseOver={(e) => {
            if (language !== 'en') {
              e.currentTarget.style.backgroundColor = '#d1d5db'
            }
          }}
          onMouseOut={(e) => {
            if (language !== 'en') {
              e.currentTarget.style.backgroundColor = '#e5e7eb'
            }
          }}
        >
          🇬🇧 English
        </button>
      </div>

      {status === 'waiting' && (
        <div style={{ textAlign: 'center' }}>
          {language === 'zh' && (
            <div style={{
              marginBottom: '1.5rem',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: isMobileDevice ? '12px' : '16px',
            }}>
              <div style={{
                textAlign: 'center',
                fontSize: isMobileDevice ? '0.9rem' : '1rem',
                fontWeight: 'bold',
                color: '#334155',
                marginBottom: '0.9rem',
              }}>
                中文练习设置
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}>
                <button
                  onClick={() => setShowPinyin(!showPinyin)}
                  style={{
                    padding: isMobileDevice ? '8px 20px' : '10px 24px',
                    fontSize: isMobileDevice ? '0.9rem' : '1rem',
                    backgroundColor: showPinyin ? '#10b981' : '#e5e7eb',
                    color: showPinyin ? 'white' : '#374151',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: showPinyin ? 'bold' : 'normal',
                    touchAction: 'manipulation',
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={(e) => {
                    if (!showPinyin) {
                      e.currentTarget.style.backgroundColor = '#d1d5db'
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!showPinyin) {
                      e.currentTarget.style.backgroundColor = '#e5e7eb'
                    }
                  }}
                >
                  {showPinyin ? '✓ 显示拼音' : '显示拼音'}
                </button>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '10px',
                marginBottom: '1rem',
                flexWrap: 'wrap',
              }}>
                {(Object.keys(zhPracticeModeLabels) as ZhPracticeMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => switchZhPracticeMode(mode)}
                    style={{
                      padding: isMobileDevice ? '8px 20px' : '10px 24px',
                      fontSize: isMobileDevice ? '0.9rem' : '1rem',
                      backgroundColor: zhPracticeMode === mode ? '#8b5cf6' : '#e5e7eb',
                      color: zhPracticeMode === mode ? 'white' : '#374151',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: zhPracticeMode === mode ? 'bold' : 'normal',
                      touchAction: 'manipulation',
                      transition: 'all 0.2s',
                    }}
                    onMouseOver={(e) => {
                      if (zhPracticeMode !== mode) {
                        e.currentTarget.style.backgroundColor = '#d1d5db'
                      }
                    }}
                    onMouseOut={(e) => {
                      if (zhPracticeMode !== mode) {
                        e.currentTarget.style.backgroundColor = '#e5e7eb'
                      }
                    }}
                  >
                    {zhPracticeModeLabels[mode]}
                  </button>
                ))}
              </div>

              <div style={{
                textAlign: 'center',
                color: '#6b7280',
                fontSize: isMobileDevice ? '0.85rem' : '0.95rem',
                marginBottom: '0.75rem',
              }}>
                当前可选句子：{zhTextPools[zhPracticeMode].length} 条（已选第 {selectedZhTextIndex + 1} 条）
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '8px',
                flexWrap: 'wrap',
              }}>
                {zhTextPools[zhPracticeMode].map((_, index) => (
                  <button
                    key={`${zhPracticeMode}-${index}`}
                    onClick={() => selectZhText(index)}
                    style={{
                      padding: isMobileDevice ? '6px 14px' : '8px 16px',
                      fontSize: isMobileDevice ? '0.85rem' : '0.95rem',
                      backgroundColor: selectedZhTextIndex === index ? '#2563eb' : '#f3f4f6',
                      color: selectedZhTextIndex === index ? 'white' : '#374151',
                      border: 'none',
                      borderRadius: '999px',
                      cursor: 'pointer',
                      fontWeight: selectedZhTextIndex === index ? 'bold' : 'normal',
                      touchAction: 'manipulation',
                      transition: 'all 0.2s',
                    }}
                    onMouseOver={(e) => {
                      if (selectedZhTextIndex !== index) {
                        e.currentTarget.style.backgroundColor = '#e5e7eb'
                      }
                    }}
                    onMouseOut={(e) => {
                      if (selectedZhTextIndex !== index) {
                        e.currentTarget.style.backgroundColor = '#f3f4f6'
                      }
                    }}
                  >
                    第{index + 1}句
                  </button>
                ))}
              </div>
            </div>
          )}

          <p style={{ fontSize: isMobileDevice ? '1rem' : '1.2rem', marginBottom: '2rem', color: '#666' }}>
            {isMobileDevice ? '点击开始，使用虚拟键盘输入' : '准备好了吗？点击开始按钮开始练习！'}
          </p>
          <button
            onClick={startTyping}
            style={{
              padding: isMobileDevice ? '14px 28px' : '12px 32px',
              fontSize: '1.1rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              touchAction: 'manipulation',
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
          >
            开始练习
          </button>
        </div>
      )}

      {status === 'typing' && (
        <div>
          <input
            ref={hiddenInputRef}
            type="text"
            value={userInput}
            onChange={handleInput}
            onCompositionStart={handleCompositionStart}
            onCompositionEnd={handleCompositionEnd}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
            inputMode="text"
            style={{
              position: 'absolute',
              opacity: 0,
              pointerEvents: 'none',
              left: '-9999px',
            }}
          />
          
          <div 
            style={{ 
              fontSize: textFontSize, 
              lineHeight: lineHeight, 
              marginBottom: '2rem',
              fontFamily: 'monospace',
              letterSpacing: '0.05em',
              padding: isMobileDevice ? '15px' : '20px',
              backgroundColor: '#f9fafb',
              borderRadius: '8px',
              minHeight: isMobileDevice ? '80px' : '120px',
              wordBreak: 'break-word',
              cursor: 'pointer',
              border: '2px solid #3b82f6',
            }}
            onClick={() => {
              if (hiddenInputRef.current) {
                hiddenInputRef.current.focus()
              }
            }}
          >
            {targetText.split('').map((char, index) => {
              const charStyle = getCharStyle(index)
              const pinyinText = showPinyin && language === 'zh' ? getPinyinForChar(char) : ''
              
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
          </div>
          
          <div style={{ textAlign: 'center', color: '#666', fontSize: isMobileDevice ? '0.9rem' : '1rem' }}>
            <p>已输入: {userInput.length} / {targetText.length} 字符</p>
            <p style={{ marginTop: '10px', fontSize: isMobileDevice ? '0.8rem' : '0.9rem', color: '#999' }}>
              💡 点击蓝色边框区域开始输入
            </p>
          </div>

          <VirtualKeyboard 
            currentChar={targetText[userInput.length] || ''} 
            isMobile={isMobileDevice}
          />
        </div>
      )}

      {status === 'finished' && (
        <div style={{ textAlign: 'center' }} className="celebrate-animation">
          <h2 style={{ 
            fontSize: titleFontSize, 
            marginBottom: '2rem', 
            color: '#22c55e',
          }} className="bounce-animation">
            🎉 练习完成！🎊
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: isMobileDevice ? '1fr' : 'repeat(2, 1fr)', 
            gap: '20px',
            marginBottom: '2rem'
          }}>
            <div style={{ 
              padding: isMobileDevice ? '15px' : '20px', 
              backgroundColor: '#f0f9ff', 
              borderRadius: '8px',
              border: '2px solid #3b82f6',
              transform: 'translateZ(0)',
            }}>
              <div style={{ fontSize: isMobileDevice ? '2rem' : '2.5rem', fontWeight: 'bold', color: '#3b82f6' }}>
                {stats.wpm}
              </div>
              <div style={{ fontSize: isMobileDevice ? '0.9rem' : '1rem', color: '#666', marginTop: '8px' }}>
                WPM (每分钟词数)
              </div>
            </div>
            
            <div style={{ 
              padding: isMobileDevice ? '15px' : '20px', 
              backgroundColor: '#f0fdf4', 
              borderRadius: '8px',
              border: '2px solid #22c55e'
            }}>
              <div style={{ fontSize: isMobileDevice ? '2rem' : '2.5rem', fontWeight: 'bold', color: '#22c55e' }}>
                {stats.accuracy}%
              </div>
              <div style={{ fontSize: isMobileDevice ? '0.9rem' : '1rem', color: '#666', marginTop: '8px' }}>
                准确率
              </div>
            </div>
          </div>

          <div style={{ 
            padding: isMobileDevice ? '15px' : '20px', 
            backgroundColor: '#f9fafb', 
            borderRadius: '8px',
            marginBottom: '2rem',
            textAlign: 'left',
            fontSize: isMobileDevice ? '0.9rem' : '1rem'
          }}>
            <p style={{ marginBottom: '8px' }}>✅ 正确字符: {stats.correctChars}</p>
            <p style={{ marginBottom: '8px' }}>❌ 错误字符: {stats.errors}</p>
            <p>📝 总字符数: {stats.totalChars}</p>
          </div>

          <div style={{
            display: 'flex',
            gap: '15px',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}>
            <button
              onClick={resetPractice}
              style={{
                padding: isMobileDevice ? '14px 28px' : '12px 32px',
                fontSize: '1.1rem',
                backgroundColor: '#6b7280',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                touchAction: 'manipulation',
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#4b5563'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#6b7280'}
            >
              🔄 再试一次
            </button>
            
            <button
              onClick={nextPractice}
              style={{
                padding: isMobileDevice ? '14px 28px' : '12px 32px',
                fontSize: '1.1rem',
                backgroundColor: '#22c55e',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                touchAction: 'manipulation',
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#16a34a'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#22c55e'}
            >
              ➡️ 下一个
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TypingPractice
