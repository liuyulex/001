import { TILE_SIZE } from './constants.js'

export const dist  = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1)
export const angle = (x1, y1, x2, y2) => Math.atan2(y2 - y1, x2 - x1)
export const fmt   = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : n + ''
export const formatGold = fmt
export const uid   = () => Date.now().toString(36) + Math.random().toString(36).slice(2)

export const mousePos = (canvas, e) => {
  const r = canvas.getBoundingClientRect()
  return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) }
}

export const worldToGrid = (x, y) => ({ col: Math.floor(x / TILE_SIZE), row: Math.floor(y / TILE_SIZE) })
export const gridToWorld = (c, r) => ({ x: c * TILE_SIZE + TILE_SIZE / 2, y: r * TILE_SIZE + TILE_SIZE / 2 })
