// A short buzz when a habit is completed. Android browsers have
// navigator.vibrate. iPhone Safari doesn't, but since iOS 18 it gives a
// light system tap when a switch-style checkbox is toggled, so on iPhone we
// toggle a hidden one. Both only work inside a tap handler. Does nothing
// where neither is available.

let label = null

function iosSwitch() {
  if (label) return label
  label = document.createElement('label')
  label.setAttribute('aria-hidden', 'true')
  label.style.display = 'none'
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.setAttribute('switch', '')
  label.append(input)
  document.body.append(label)
  return label
}

export function tapHaptic(pattern = 12) {
  if (typeof navigator.vibrate === 'function') {
    navigator.vibrate(pattern)
    return
  }
  try {
    iosSwitch().click()
  } catch {
    // No haptics here; the animation and sound still play.
  }
}
