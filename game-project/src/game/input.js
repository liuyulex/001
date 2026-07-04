import { mousePos, worldToGrid } from './helpers.js'

export function bindGameInput(game) {
  const canvas = game.canvas

  const onMouseMove = event => {
    const point = mousePos(canvas, event)
    game.hover = worldToGrid(point.x, point.y)
    game.notify()
  }

  const onClick = event => {
    const point = mousePos(canvas, event)
    game.click(point.x, point.y)
  }

  const onMouseLeave = () => {
    game.hover = null
    game.notify()
  }

  const onKeyDown = event => {
    if (event.key === 'Escape') {
      game.clearSelection()
    }
    if (event.key === ' ') {
      event.preventDefault()
      game.togglePause()
    }
  }

  canvas.addEventListener('mousemove', onMouseMove)
  canvas.addEventListener('click', onClick)
  canvas.addEventListener('mouseleave', onMouseLeave)
  document.addEventListener('keydown', onKeyDown)

  return () => {
    canvas.removeEventListener('mousemove', onMouseMove)
    canvas.removeEventListener('click', onClick)
    canvas.removeEventListener('mouseleave', onMouseLeave)
    document.removeEventListener('keydown', onKeyDown)
  }
}
