import { TOWER_TYPES } from './constants.js'
import { drawEffectLayer } from './effects.js'
import { drawEnemy } from './enemyRenderer.js'
import { drawTower } from './towerRenderer.js'

export function drawGameFrame(game) {
  const ctx = game.ctx
  if (!ctx) return

  ctx.clearRect(0, 0, game.width, game.height)
  game.map.draw(ctx)

  if (game.hover && game.selType) {
    const ok = game.map.canPlace(game.hover.col, game.hover.row, game.towers)
    const range = TOWER_TYPES[game.selType]?.range
    game.map.drawPreview(ctx, game.hover.col, game.hover.row, ok, range)
  }

  for (const tower of game.towers) drawTower(ctx, tower)
  for (const enemy of game.enemies) drawEnemy(ctx, enemy)
  drawEffectLayer(ctx, game.effects)
}
