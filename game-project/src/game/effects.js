/**
 * effects.js — 特效层管理
 *
 * 特效系统架构：
 *   createEffectLayer()    → 初始化空特效数组
 *   emitAttackEffect()     → 攻击发生时注入特效对象
 *   updateEffectLayer()    → 每帧更新所有特效的生命周期
 *   drawEffectLayer()      → 渲染所有可见特效
 *
 * 特效对象接口：
 *   { update(dt) → this|null, draw(ctx), done: boolean }
 */

export function createEffectLayer() {
  return []
}

/**
 * 攻击特效注入点
 *
 * @param {Array} effects - 当前特效数组
 * @param {Object|null} attackEvent - 攻击事件数据，包含：
 *   - sourceX, sourceY       : 炮弹发射起点坐标（炮管末端）
 *   - sourceRotation         : 发射方向（弧度）
 *   - sourceType             : 发射塔类型
 *   - targetX, targetY       : 目标坐标
 *   - targetType             : 目标类型
 *   - damage                 : 伤害值
 *   - color                  : 防御塔颜色
 *
 * 示例：添加投射物特效
 *   effects.push({
 *     x: attackEvent.sourceX, y: attackEvent.sourceY,
 *     tx: attackEvent.targetX, ty: attackEvent.targetY,
 *     progress: 0, done: false,
 *     update(dt) {
 *       this.progress += dt / 200
 *       if (this.progress >= 1) { this.done = true }
 *       return this
 *     },
 *     draw(ctx) {
 *       const x = this.x + (this.tx - this.x) * this.progress
 *       const y = this.y + (this.ty - this.y) * this.progress
 *       ctx.drawImage(projectileImg, x - 8, y - 8, 16, 16)
 *     }
 *   })
 */
export function emitAttackEffect(effects, attackEvent) {
  if (!attackEvent) return effects

  // → 在此处添加攻击视觉特效（炮弹、激光、弹道等贴图动画）
  // → attackEvent 包含了完整的发射位置、目标位置和方向信息

  return effects
}

export function updateEffectLayer(effects, dt) {
  return effects
    .map(effect => (typeof effect.update === 'function' ? effect.update(dt) : effect))
    .filter(effect => effect && !effect.done)
}

export function drawEffectLayer(ctx, effects) {
  for (const effect of effects) {
    if (typeof effect.draw === 'function') effect.draw(ctx)
  }
}
