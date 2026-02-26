import React from 'react'

interface VirtualKeyboardProps {
  currentChar: string
  isMobile: boolean
}

const keyboardLayout = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
  ['Tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
  ['Caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'Enter'],
  ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'Shift'],
  ['Space'],
]

const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({ currentChar, isMobile }) => {
  const getKeyStyle = (key: string): React.CSSProperties => {
    const isActive = key.toUpperCase() === currentChar.toUpperCase() || 
                     (key === 'Space' && currentChar === ' ')

    const baseStyle: React.CSSProperties = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: isMobile ? '24px' : '40px',
      height: isMobile ? '32px' : '45px',
      margin: isMobile ? '2px' : '3px',
      padding: isMobile ? '4px 6px' : '8px 12px',
      backgroundColor: isActive ? '#3b82f6' : '#ffffff',
      color: isActive ? '#ffffff' : '#374151',
      border: isActive ? '2px solid #2563eb' : '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: isMobile ? '0.7rem' : '0.9rem',
      fontWeight: isActive ? 'bold' : 'normal',
      boxShadow: isActive 
        ? '0 4px 6px rgba(59, 130, 246, 0.3)' 
        : '0 2px 4px rgba(0, 0, 0, 0.1)',
      transition: 'all 0.15s ease',
      cursor: 'default',
      userSelect: 'none',
      textTransform: 'uppercase',
    }

    if (key === 'Backspace' || key === 'Tab' || key === 'Caps' || key === 'Enter') {
      baseStyle.minWidth = isMobile ? '50px' : '70px'
      baseStyle.fontSize = isMobile ? '0.6rem' : '0.75rem'
    }

    if (key === 'Shift') {
      baseStyle.minWidth = isMobile ? '60px' : '90px'
      baseStyle.fontSize = isMobile ? '0.6rem' : '0.75rem'
    }

    if (key === 'Space') {
      baseStyle.minWidth = isMobile ? '200px' : '400px'
      baseStyle.fontSize = isMobile ? '0.6rem' : '0.75rem'
    }

    return baseStyle
  }

  const getKeyLabel = (key: string): string => {
    if (key === 'Space') return '空格'
    if (key === 'Backspace') return '退格'
    if (key === 'Enter') return '回车'
    if (key === 'Shift') return '⇧'
    if (key === 'Caps') return '⇪'
    if (key === 'Tab') return '⇥'
    return key
  }

  return (
    <div style={{
      backgroundColor: '#f9fafb',
      padding: isMobile ? '15px 10px' : '20px',
      borderRadius: '12px',
      border: '1px solid #e5e7eb',
      marginTop: '20px',
      overflow: 'auto',
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        minWidth: isMobile ? '320px' : '800px',
      }}>
        {keyboardLayout.map((row, rowIndex) => (
          <div
            key={rowIndex}
            style={{
              display: 'flex',
              justifyContent: 'center',
              width: '100%',
            }}
          >
            {row.map((key) => (
              <div key={key} style={getKeyStyle(key)}>
                {getKeyLabel(key)}
              </div>
            ))}
          </div>
        ))}
      </div>
      
      {currentChar && (
        <div style={{
          textAlign: 'center',
          marginTop: isMobile ? '10px' : '15px',
          fontSize: isMobile ? '0.85rem' : '1rem',
          color: '#6b7280',
        }}>
          {currentChar === ' ' 
            ? '💡 请按空格键' 
            : `💡 请按 "${currentChar.toUpperCase()}" 键`}
        </div>
      )}
    </div>
  )
}

export default VirtualKeyboard
