export function createGameLoop({ onFrame }) {
  let rafId = null
  let running = false
  let lastTS = 0

  const stop = () => {
    running = false
    if (rafId) cancelAnimationFrame(rafId)
    rafId = null
  }

  const tick = ts => {
    if (!running) return

    const dt = ts - lastTS
    lastTS = ts
    onFrame(dt)
    rafId = requestAnimationFrame(tick)
  }

  const start = () => {
    stop()
    running = true
    lastTS = performance.now()
    rafId = requestAnimationFrame(tick)
  }

  return { start, stop, get running() { return running } }
}
