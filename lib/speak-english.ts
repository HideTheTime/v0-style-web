/**
 * 使用浏览器内置 Web Speech API（免费、无需密钥）。
 * 见：https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis
 */

const AMERICAN_LANG = "en-US"

function normalizeLang(lang: string) {
  return lang.replace(/_/g, "-").toLowerCase()
}

/** 优先美式（en-US），避免落到 en-GB / en-AU 等 */
function pickAmericanVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined") return null
  const list = window.speechSynthesis.getVoices()
  if (!list.length) return null

  const us = list.filter((v) => {
    const l = normalizeLang(v.lang)
    return l === "en-us" || l.startsWith("en-us-")
  })
  if (us.length > 0) {
    return us.find((v) => v.default) ?? us[0]
  }

  const notBritish = list.filter((v) => {
    const l = normalizeLang(v.lang)
    return !l.startsWith("en-gb") && !l.startsWith("en-au") && l.startsWith("en")
  })
  if (notBritish.length > 0) {
    return notBritish.find((v) => v.default) ?? notBritish[0]
  }

  return list.find((v) => normalizeLang(v.lang).startsWith("en")) ?? null
}

export function speakEnglishWord(text: string) {
  if (typeof window === "undefined") return
  const t = text.trim()
  if (!t) return

  const synth = window.speechSynthesis

  const run = () => {
    synth.cancel()
    const u = new SpeechSynthesisUtterance(t)
    u.lang = AMERICAN_LANG
    u.rate = 0.92
    const voice = pickAmericanVoice()
    if (voice) u.voice = voice
    synth.speak(u)
  }

  if (synth.getVoices().length > 0) {
    run()
    return
  }

  const onVoices = () => {
    synth.removeEventListener("voiceschanged", onVoices)
    run()
  }
  synth.addEventListener("voiceschanged", onVoices)
}

export function stopSpeaking() {
  if (typeof window === "undefined") return
  window.speechSynthesis.cancel()
}
