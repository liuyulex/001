import { uid, dist } from './helpers.js'

export class Projectile {
  constructor(x, y, target, damage, speed, color, splash=0, slowEffect=1, slowDuration=0, chain=0) {
    Object.assign(this, { id:uid(), x, y, target, damage, speed, color, splash, slowEffect, slowDuration, chain, alive:true, size:5 })
  }
  update(dt, enemies) {
    if (!this.alive||!this.target||!this.target.alive) { this.alive=false; return }
    const dx=this.target.x-this.x, dy=this.target.y-this.y, d=Math.hypot(dx,dy)
    if (d<10) { this.hit(enemies); return }
    const m=(this.speed*dt)/16; this.x+=dx/d*m; this.y+=dy/d*m
  }
  hit(enemies) {
    if (this.splash>0) {
      for (const e of enemies) { if(!e.alive)continue; if(dist(this.x,this.y,e.x,e.y)<=this.splash){ e.takeDamage(this.damage); if(this.slowDuration>0) e.applySlow(this.slowEffect,this.slowDuration) } }
    } else {
      if (this.target&&this.target.alive) { this.target.takeDamage(this.damage); if(this.slowDuration>0) this.target.applySlow(this.slowEffect,this.slowDuration) }
      if (this.chain>0) this.chainLightning(enemies)
    }
    this.alive=false
  }
  chainLightning(enemies) {
    let cur=this.target, left=this.chain, hit=new Set([cur.id])
    while (left>0) {
      let next=null, bestD=100
      for (const e of enemies) { if(!e.alive||hit.has(e.id))continue; const d=dist(cur.x,cur.y,e.x,e.y); if(d<bestD){bestD=d;next=e} }
      if (next) { next.takeDamage(this.damage*.7); hit.add(next.id); cur=next; left-- } else break
    }
  }
  draw(ctx) {
    ctx.fillStyle=this.color; ctx.beginPath(); ctx.arc(this.x,this.y,this.size,0,Math.PI*2); ctx.fill()
    ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=1; ctx.stroke()
    // 光晕效果
    ctx.fillStyle=this.color.replace('#','rgba(').replace(/(..)(..)(..)/,(r,g,b)=>`${parseInt(r,16)},${parseInt(g,16)},${parseInt(b,16)},0.25)`); ctx.beginPath(); ctx.arc(this.x,this.y,this.size+3,0,Math.PI*2); ctx.fill()
  }
}
