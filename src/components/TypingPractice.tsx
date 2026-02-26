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

const chineseTexts = [
  '熟能生巧，坚持练习才能提高打字速度。',
  '打字是一项重要的技能，需要长期的练习和积累。',
  '学习打字不仅能提高工作效率，还能锻炼手指的灵活性。',
  '每天坚持练习十分钟，一个月后你会看到明显的进步。',
  '正确的指法是快速打字的基础，要从一开始就养成好习惯。',
  '打字时要保持放松的状态，不要过度紧张手指和手腕。',
  '专注力和耐心是提高打字速度的关键因素。',
  '通过不断练习，你的肌肉会形成记忆，打字会变得更加自然流畅。',
]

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
  const [language, setLanguage] = useState<Language>('zh')
  const [targetText, setTargetText] = useState(chineseTexts[0])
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
    const texts = language === 'zh' ? chineseTexts : englishTexts
    const randomText = texts[Math.floor(Math.random() * texts.length)]
    setTargetText(randomText)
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
    const texts = newLang === 'zh' ? chineseTexts : englishTexts
    const randomText = texts[Math.floor(Math.random() * texts.length)]
    setTargetText(randomText)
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
        {language === 'zh' && (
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
        )}
      </div>

      {status === 'waiting' && (
        <div style={{ textAlign: 'center' }}>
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
