import { useState, useEffect } from 'react'
import TypingPractice from './components/TypingPractice'
import { isMobile } from './utils/device'

function App() {
  const [isMobileDevice, setIsMobileDevice] = useState(false)

  useEffect(() => {
    setIsMobileDevice(isMobile())
  }, [])

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      padding: isMobileDevice ? '10px' : '20px' 
    }}>
      <h1 style={{ 
        fontSize: isMobileDevice ? '1.8rem' : '2.5rem', 
        fontWeight: 'bold', 
        marginBottom: isMobileDevice ? '1.5rem' : '2rem', 
        color: '#333',
        textAlign: 'center'
      }}>
        TypeMaster 打字训练
      </h1>
      <TypingPractice />
    </div>
  )
}

export default App
