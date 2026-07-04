export function drawHpBar(ctx, unit, width, yOffset = -20) {
  if (unit.hpPct >= 1) return

  const x = unit.x - width / 2
  const y = unit.y + yOffset

  ctx.fillStyle = '#333'
  ctx.fillRect(x, y, width, 4)
  ctx.fillStyle = unit.hpPct < 0.3 ? '#f44336' : unit.hpPct < 0.6 ? '#ff9800' : '#4caf50'
  ctx.fillRect(x, y, width * unit.hpPct, 4)
}
