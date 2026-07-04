import { drawHpBar } from './unitRenderer.js'

export function drawEnemy(ctx, enemy) {
  ctx.fillStyle = enemy.color
  ctx.beginPath()
  ctx.arc(enemy.x, enemy.y, enemy.size, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#000'
  ctx.lineWidth = 2
  ctx.stroke()

  if (enemy.slowTimer > 0) {
    ctx.strokeStyle = '#64d2ff'
    ctx.beginPath()
    ctx.arc(enemy.x, enemy.y, enemy.size + 4, 0, Math.PI * 2)
    ctx.stroke()
  }

  drawHpBar(ctx, enemy, enemy.size * 2, enemy.size + 10)
}
