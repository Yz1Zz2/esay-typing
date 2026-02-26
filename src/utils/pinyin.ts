import { pinyin } from 'pinyin-pro'

export const getPinyin = (text: string): string => {
  return pinyin(text, { toneType: 'symbol', type: 'array' }).join(' ')
}

export const getPinyinForChar = (char: string): string => {
  if (/[\u4e00-\u9fa5]/.test(char)) {
    return pinyin(char, { toneType: 'symbol' })
  }
  return ''
}
