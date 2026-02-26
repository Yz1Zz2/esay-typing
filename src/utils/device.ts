export const isMobile = (): boolean => {
  if (typeof window === 'undefined') return false
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  ) || window.innerWidth < 768
}

export const vibrate = (duration: number = 50): void => {
  if ('vibrate' in navigator) {
    navigator.vibrate(duration)
  }
}
