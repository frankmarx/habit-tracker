// The completion chime and the sound on/off setting (kept in localStorage,
// on by default). The chime is made with Web Audio (no sound files to
// download): a quick rising two-note "ding", brighter for streak milestones
// and a little arpeggio when everything is done.

const STORAGE_KEY = 'habit-tracker.sound'
const listeners = new Set()

export function soundOn() {
  return localStorage.getItem(STORAGE_KEY) !== 'off'
}

export function setSoundOn(on) {
  localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  listeners.forEach((listener) => listener())
}

// For useSyncExternalStore.
export function subscribeSound(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

let context = null

function note(frequency, start, length, volume) {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + length + 0.02)
}

// kind: 'done' | 'milestone' | 'allDone'. Must start inside a tap handler
// the first time (browsers only unlock audio on a user gesture).
export function playChime(kind = 'done') {
  if (!soundOn()) return
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') context.resume()
    const t = context.currentTime
    const notes = {
      done: [783.99, 1174.66], // G5, D6
      milestone: [783.99, 987.77, 1318.51], // G5, B5, E6
      allDone: [523.25, 659.25, 783.99, 1046.5], // C5, E5, G5, C6
    }[kind]
    notes.forEach((frequency, i) => note(frequency, t + i * 0.07, 0.45, 0.12))
  } catch {
    // No Web Audio: stay quiet.
  }
}
