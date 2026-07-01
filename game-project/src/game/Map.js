import { MAP_COLS, MAP_ROWS, TILE_SIZE, COLORS, TILE } from './constants.js'

const NS = 42
function hash(c, r) { return ((c*3747+r*6682+NS)%1000)/1000 }

/**
 * GameMap —— 网格瓦片地图
 * 按 waypoints 插值生成敌人行走路径，两侧自动生成建塔位
 */
export class GameMap {
  constructor(waypoints) {
    this.cols = MAP_COLS; this.rows = MAP_ROWS; this.ts = TILE_SIZE

    // 初始化全图瓦片（草地基底 + 随机装饰）
    this.tiles = []
    for (let r = 0; r < this.rows; r++) {
      this.tiles[r] = []
      for (let c = 0; c < this.cols; c++) {
        const h = hash(c, r)
        if (h < 0.05)      this.tiles[r][c] = TILE.WATER
        else if (h < 0.10) this.tiles[r][c] = TILE.TREE
        else if (h < 0.13) this.tiles[r][c] = TILE.WALL
        else               this.tiles[r][c] = TILE.GRASS
      }
    }

    // 解析 waypoints → 网格路径
    this.path = []         // [{x, y, col, row}, ...]
    this._pathSet = new Set()
    this._slots = []       // [{col, row}, ...]
    this._buildPath(waypoints || [
      {col:0,row:1},{col:6,row:1},{col:6,row:4},{col:11,row:4}
    ])

    // 路径画完后在两侧生成建塔位
    this._genSlots()
  }

  // ==================== 路径生成 ====================
  _buildPath(wp) {
    for (let i = 0; i < wp.length - 1; i++) {
      const a = wp[i], b = wp[i + 1]
      // 曼哈顿距离插值：先水平再垂直
      let c = a.col, r = a.row
      while (c !== b.col || r !== b.row) {
        this._setTile(c, r, TILE.PATH)
        if (c !== b.col) c += c < b.col ? 1 : -1
        else             r += r < b.row ? 1 : -1
      }
    }
    // 最后一个点
    const last = wp[wp.length - 1]
    this._setTile(last.col, last.row, TILE.PATH)

    // 端点标记
    const first = wp[0]
    this._setTile(first.col, first.row, TILE.SPAWN)
    this._setTile(last.col, last.row, TILE.ARK)

    // 生成 path 数组（世界坐标）供 Enemy 使用
    this._buildPathArray(wp)
  }

  _setTile(c, r, type) {
    if (c >= 0 && c < this.cols && r >= 0 && r < this.rows) {
      this.tiles[r][c] = type
      this._pathSet.add(`${c},${r}`)
    }
  }

  _buildPathArray(wp) {
    this.path = []
    for (let i = 0; i < wp.length - 1; i++) {
      const a = wp[i], b = wp[i + 1]
      let c = a.col, r = a.row
      while (c !== b.col || r !== b.row) {
        const cx = c * this.ts + this.ts / 2
        const ry = r * this.ts + this.ts / 2
        this.path.push({ x: cx, y: ry, col: c, row: r })
        if (c !== b.col) c += c < b.col ? 1 : -1
        else             r += r < b.row ? 1 : -1
      }
    }
    const last = wp[wp.length - 1]
    this.path.push({
      x: last.col * this.ts + this.ts / 2,
      y: last.row * this.ts + this.ts / 2,
      col: last.col, row: last.row
    })
  }

  // ==================== 建塔位生成 ====================
  _genSlots() {
    this._slots = []
    const spec = new Set(this._pathSet) // 路径/方舟/出生点
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const k = `${c},${r}`
        if (spec.has(k)) continue
        // 检查8邻域是否靠近路径
        let near = false
        NEAR: for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            if (spec.has(`${c + dc},${r + dr}`)) { near = true; break NEAR }
          }
        }
        if (near) {
          this.tiles[r][c] = TILE.TOWER_SLOT
          this._slots.push({ col: c, row: r })
        }
      }
    }
  }

  canPlace(col, row, towers) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return false
    const t = this.tiles[row][col]
    if (t !== TILE.TOWER_SLOT && t !== TILE.GRASS) return false
    return !towers.some(t => t.gridCol === col && t.gridRow === row)
  }

  // ==================== 渲染 ====================
  draw(ctx) {
    const ts = this.ts
    // 背景底色
    ctx.fillStyle = '#111'
    ctx.fillRect(0, 0, this.cols * ts, this.rows * ts)

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const x = c * ts, y = r * ts
        this._drawTile(ctx, x, y, this.tiles[r][c], c, r)
      }
    }
    this._drawGrid(ctx)
  }

  _drawTile(ctx, x, y, type, c, r) {
    const ts = this.ts
    switch (type) {
      case TILE.GRASS:
        this._drawGrass(ctx, x, y, ts, c, r)
        break
      case TILE.PATH:
        this._drawPath(ctx, x, y, ts)
        break
      case TILE.TOWER_SLOT:
        this._drawGrass(ctx, x, y, ts, c, r)
        this._drawSlotMarker(ctx, x, y, ts)
        break
      case TILE.ARK:
        this._drawPath(ctx, x, y, ts)
        this._drawArk(ctx, x, y, ts)
        break
      case TILE.SPAWN:
        this._drawPath(ctx, x, y, ts)
        this._drawSpawn(ctx, x, y, ts)
        break
      case TILE.WALL:
        this._drawWall(ctx, x, y, ts)
        break
      case TILE.WATER:
        this._drawWater(ctx, x, y, ts)
        break
      case TILE.TREE:
        this._drawGrass(ctx, x, y, ts, c, r)
        this._drawTree(ctx, x, y, ts)
        break
    }
  }

  // ---- 草地 ----
  _drawGrass(ctx, x, y, ts, c, r) {
    const shade = (c + r) % 3
    const colors = [COLORS.GRASS, COLORS.GRASS_LIGHT, COLORS.GRASS_DARK]
    ctx.fillStyle = colors[shade]
    ctx.fillRect(x, y, ts, ts)
    // 草地点缀
    if ((c * 7 + r * 11) % 5 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.03)'
      ctx.fillRect(x + ts * 0.3, y + ts * 0.4, 3, 3)
    }
  }

  // ---- 路径 ----
  _drawPath(ctx, x, y, ts) {
    ctx.fillStyle = COLORS.PATH
    ctx.fillRect(x, y, ts, ts)
    // 路面纹理
    ctx.fillStyle = COLORS.PATH_CENTER
    ctx.fillRect(x + 4, y + 4, ts - 8, ts - 8)
    // 随机石子
    const h = hash(~~(x / ts), ~~(y / ts))
    if (h > 0.5) {
      ctx.fillStyle = COLORS.PATH_EDGE
      ctx.beginPath()
      ctx.arc(x + ts * 0.3, y + ts * 0.6, 3, 0, Math.PI * 2)
      ctx.fill()
    }
    if (h < 0.2) {
      ctx.fillStyle = COLORS.SAND
      ctx.beginPath()
      ctx.arc(x + ts * 0.7, y + ts * 0.35, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // ---- 建塔位标记 ----
  _drawSlotMarker(ctx, x, y, ts) {
    const mx = x + ts / 2, my = y + ts / 2
    ctx.strokeStyle = COLORS.SLOT_BORDER
    ctx.lineWidth = 2
    ctx.setLineDash([4, 4])
    ctx.strokeRect(x + 3, y + 3, ts - 6, ts - 6)
    ctx.setLineDash([])
    // 中心小十字
    ctx.strokeStyle = COLORS.SLOT_BORDER
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(mx - 6, my); ctx.lineTo(mx + 6, my)
    ctx.moveTo(mx, my - 6); ctx.lineTo(mx, my + 6)
    ctx.stroke()
  }

  // ---- 方舟 ----
  _drawArk(ctx, x, y, ts) {
    const mx = x + ts / 2, my = y + ts / 2
    // 光环
    const grad = ctx.createRadialGradient(mx, my, ts * 0.15, mx, my, ts * 0.6)
    grad.addColorStop(0, COLORS.ARK_BASE)
    grad.addColorStop(1, 'transparent')
    ctx.fillStyle = grad
    ctx.beginPath(); ctx.arc(mx, my, ts * 0.6, 0, Math.PI * 2); ctx.fill()

    // 底座
    ctx.fillStyle = COLORS.ARK_BASE
    ctx.beginPath(); ctx.arc(mx, my, ts * 0.3, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke()

    // 标识
    ctx.font = `${ts * 0.45}px serif`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fff'
    ctx.fillText('🏰', mx, my)
  }

  // ---- 出生点 ----
  _drawSpawn(ctx, x, y, ts) {
    const mx = x + ts / 2, my = y + ts / 2
    ctx.fillStyle = COLORS.SPAWN_RED
    ctx.beginPath(); ctx.arc(mx, my, ts * 0.35, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = 'rgba(255,80,80,0.9)'; ctx.lineWidth = 2; ctx.stroke()
    ctx.font = `${ts * 0.35}px serif`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fff'
    ctx.fillText('👾', mx, my)
  }

  // ---- 墙壁 ----
  _drawWall(ctx, x, y, ts) {
    ctx.fillStyle = '#3a3a3a'
    ctx.fillRect(x, y, ts, ts)
    ctx.fillStyle = '#555'
    ctx.fillRect(x + 2, y + 2, ts - 4, ts - 4)
    // 砖纹
    ctx.strokeStyle = '#444'; ctx.lineWidth = 1
    for (let i = 1; i < 3; i++) {
      ctx.beginPath()
      ctx.moveTo(x, y + ts * (i / 3)); ctx.lineTo(x + ts, y + ts * (i / 3))
      ctx.stroke()
    }
  }

  // ---- 水域 ----
  _drawWater(ctx, x, y, ts) {
    ctx.fillStyle = COLORS.WATER
    ctx.fillRect(x, y, ts, ts)
    // 波光
    ctx.fillStyle = COLORS.WATER_LIGHT
    const h = hash(~~(x / ts), ~~(y / ts))
    ctx.fillRect(x + ts * 0.2, y + ts * (0.3 + h * 0.3), ts * 0.25, 2)
    ctx.fillRect(x + ts * 0.55, y + ts * (0.4 + h * 0.2), ts * 0.2, 2)
  }

  // ---- 树 ----
  _drawTree(ctx, x, y, ts) {
    const mx = x + ts / 2, my = y + ts / 2
    ctx.fillStyle = '#1a4a1a'
    ctx.beginPath(); ctx.arc(mx, my - ts * 0.15, ts * 0.35, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#2d6e2d'
    ctx.beginPath(); ctx.arc(mx - ts * 0.12, my - ts * 0.1, ts * 0.28, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(mx + ts * 0.14, my - ts * 0.12, ts * 0.26, 0, Math.PI * 2); ctx.fill()
    // 树干
    ctx.fillStyle = '#5c3a1e'
    ctx.fillRect(mx - 3, my + ts * 0.1, 6, ts * 0.25)
  }

  // ---- 网格线 ----
  _drawGrid(ctx) {
    const w = this.cols * this.ts, h = this.rows * this.ts
    ctx.strokeStyle = COLORS.GRID_LINE; ctx.lineWidth = 1
    for (let r = 0; r <= this.rows; r++) {
      const y = r * this.ts
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
    }
    for (let c = 0; c <= this.cols; c++) {
      const x = c * this.ts
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke()
    }
  }

  // ==================== 放置预览 ====================
  drawPreview(ctx, col, row, ok, range) {
    const ts = this.ts
    const x = col * ts, y = row * ts
    // 填充
    ctx.fillStyle = ok ? 'rgba(74,222,128,0.25)' : 'rgba(248,113,113,0.25)'
    ctx.fillRect(x, y, ts, ts)
    // 边框
    ctx.strokeStyle = ok ? '#4ade80' : '#f87171'
    ctx.lineWidth = 3
    ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2)
    // 射程
    if (ok && range) {
      const mx = col * ts + ts / 2, my = row * ts + ts / 2
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 3])
      ctx.beginPath(); ctx.arc(mx, my, range, 0, Math.PI * 2); ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(255,255,255,0.04)'
      ctx.beginPath(); ctx.arc(mx, my, range, 0, Math.PI * 2); ctx.fill()
    }
  }
}
