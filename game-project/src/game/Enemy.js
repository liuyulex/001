import { Unit } from './Unit.js'
import { ENEMY_TYPES } from './constants.js'

export class Enemy extends Unit {
  constructor(path, type) {
    const s = ENEMY_TYPES[type], p0 = path[0]||{x:0,y:0}
    super(p0.x, p0.y, s.hp, s.speed, s.damage)
    Object.assign(this, { type, path, pathIndex:0, reward:s.reward, color:s.color, size:s.size, name:s.name, slowTimer:0, curSpeed:s.speed, reachedEnd:false })
  }
  update(dt) {
    if (!this.alive) return
    if (this.slowTimer>0) { this.slowTimer-=dt; if(this.slowTimer<=0) this.curSpeed=this.speed }
    if (this.pathIndex>=this.path.length) return
    const t = this.path[this.pathIndex], dx=t.x-this.x, dy=t.y-this.y, d=Math.hypot(dx,dy)
    if (d<3) { if(++this.pathIndex>=this.path.length){this.reachedEnd=true;this.alive=false} }
    else { const m=(this.curSpeed*dt)/16; this.x+=dx/d*m; this.y+=dy/d*m }
  }
  applySlow(f,d) { this.curSpeed=this.speed*f; this.slowTimer=d }
  draw(ctx) {
    ctx.fillStyle=this.color; ctx.beginPath(); ctx.arc(this.x,this.y,this.size,0,Math.PI*2); ctx.fill()
    ctx.strokeStyle='#000'; ctx.lineWidth=2; ctx.stroke()
    if (this.slowTimer>0) { ctx.strokeStyle='#64d2ff'; ctx.beginPath(); ctx.arc(this.x,this.y,this.size+4,0,Math.PI*2); ctx.stroke() }
    this.drawHpBar(ctx, this.size*2, this.size+10)
  }
}
