/** Ask the robot on the current page to do something: robotSay('ThumbsUp', 'Nice!') */
export function robotSay(gesture, message) {
  window.dispatchEvent(new CustomEvent('aucis:robot', { detail: { gesture, message } }))
}

/** Run `fn` now, or after the opening intro if it is still playing. */
export function afterIntro(fn) {
  if (document.documentElement.dataset.intro !== 'playing') return fn()
  window.addEventListener('aucis:intro-done', () => fn(), { once: true })
}
