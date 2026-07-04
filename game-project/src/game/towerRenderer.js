import { TILE_SIZE } from './constants.js'
import { drawHpBar } from './unitRenderer.js'

export function drawTower(ctx, tower) {
  const ts = TILE_SIZE

  // 选中时显示射程圈
  if (tower.selected) {
    ctx.strokeStyle = 'rgba(74,144,226,0.4)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(tower.x, tower.y, tower.range, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(74,144,226,0.08)'
    ctx.fill()
  }

  // ========== 防御塔基座 ==========
  // TODO: 替换为基座贴图 → ctx.drawImage(towerBaseImage, tower.x - ts/2, tower.y - ts/2, ts, ts)
  ctx.fillStyle = tower.color
  ctx.beginPath()
  ctx.arc(tower.x, tower.y, ts * 0.34, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.font = `bold ${ts * 0.28}px Arial`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#fff'
  ctx.fillText(tower.marker, tower.x, tower.y)

  // ========== 炮管/武器贴图（预留位置） ==========
  // tower.rotation 已实时追踪目标角度（弧度）
  // 在此处绘制炮管贴图：
  //
  // ctx.save()
  // ctx.translate(tower.x, tower.y)
  // ctx.rotate(tower.rotation)
  // ctx.drawImage(barrelImage, 0, -barrelHeight/2, barrelLength, barrelHeight)
  // ctx.restore()
  //
  // 炮管挂载坐标可通过 getTowerAttackMount(tower) 获取：
  //   mount.x, mount.y       → 炮弹发射起点
  //   mount.rotation         → 炮管朝向弧度

  drawHpBar(ctx, tower, ts * 0.6)
}
