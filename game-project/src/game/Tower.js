import { Unit } from './Unit.js'
import { TOWER_TYPES, TILE_SIZE } from './constants.js'
import { gridToWorld, dist, angle } from './helpers.js'
import { Projectile } from './Projectile.js'

export class Tower extends Unit {
  constructor(col, row, type) {
    const { x, y } = gridToWorld(col, row)
    const s = TOWER_TYPES[type]
    super(x, y, 100, 0, s.damage)
    Object.assign(this, { gridCol:col, gridRow:row, type, range:s.range, attackSpeed:s.attackSpeed, cost:s.cost, color:s.color, pColor:s.projectileColor, pSpeed:s.projectileSpeed, splash:s.splashRadius||0, slowEffect:s.slowEffect||1, slowDuration:s.slowDuration||0, chain:s.chainCount||0, icon:s.icon, cooldown:0, target:null, selected:false, rotation:0 })
  }
  update(dt, enemies, projectiles) {
    this.cooldown-=dt
    this.target = this.findTarget(enemies)
    if (this.target) {
      this.rotation = angle(this.x, this.y, this.target.x, this.target.y)
      if (this.cooldown<=0) { this.attack(projectiles); this.cooldown=1000/this.attackSpeed }
    }
  }
  findTarget(enemies) {
    let best=null, bestD=this.range
    for (const e of enemies) { if(!e.alive)continue; const d=dist(this.x,this.y,e.x,e.y); if(d<=bestD){bestD=d;best=e} }
    return best
  }
  attack(projectiles) {
    if (!this.target) return
    projectiles.push(new Projectile(this.x, this.y, this.target, this.damage, this.pSpeed, this.pColor, this.splash, this.slowEffect, this.slowDuration, this.chain))
  }
  draw(ctx) {
    const ts = TILE_SIZE
    if (this.selected) { ctx.strokeStyle='rgba(74,144,226,0.4)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(this.x,this.y,this.range,0,Math.PI*2); ctx.stroke(); ctx.fillStyle='rgba(74,144,226,0.08)'; ctx.fill() }
    ctx.fillStyle=this.color; ctx.beginPath(); ctx.arc(this.x,this.y,ts*.35,0,Math.PI*2); ctx.fill()
    ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke()
    ctx.save(); ctx.translate(this.x,this.y); ctx.rotate(this.rotation); ctx.fillStyle='#fff'; ctx.fillRect(0,-3,ts*.4,6); ctx.restore()
    ctx.font='16px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(this.icon,this.x,this.y-2)
    this.drawHpBar(ctx, ts*.6, 20)
  }
}
