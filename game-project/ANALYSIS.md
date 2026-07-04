# 方舟塔防 — 项目架构分析表

> 生成日期：2026-07-04  
> 技术栈：Vue 3 + Vite + Vue Router + Canvas 2D  
> 入口：`src/main.js` → `App.vue` → Router → `GameView.vue` → `Game.js`

---

## 一、项目文件总览

```
src/
├── main.js                          # 应用入口，挂载 Vue + Router
├── App.vue                          # 根组件（仅 <router-view/>）
├── router/index.js                  # 路由配置（登录/大厅/战斗 3 页）
│
├── game/                            # ★ 游戏引擎（纯 JS，无 Vue 依赖）
│   ├── index.js                     # 统一导出（barrel）
│   ├── constants.js                 # 全局配置常量
│   ├── helpers.js                   # 数学/坐标工具函数
│   ├── Game.js                      # 主执行类（唯一有状态对象）
│   ├── Unit.js                      # 实体基类
│   ├── Tower.js                     # 防御塔实体
│   ├── Enemy.js                     # 敌人实体
│   ├── Map.js                       # 瓦片地图 + 路径生成
│   ├── gameLoop.js                  # requestAnimationFrame 循环
│   ├── gameState.js                 # 关卡解析 / 出怪队列 / 状态构建
│   ├── gameSystems.js               # 系统编排（调度所有子系统）
│   ├── combat.js                    # 战斗逻辑（索敌/旋转/攻击）
│   ├── spawnSystem.js               # 出怪队列处理
│   ├── effects.js                   # 特效层管理（预留扩展点）
│   ├── input.js                     # 鼠标/键盘输入绑定
│   ├── rendering.js                 # 渲染主编排
│   ├── towerRenderer.js             # 防御塔渲染（炮管贴图预留位）
│   ├── enemyRenderer.js             # 敌人渲染
│   ├── unitRenderer.js              # 通用渲染（血条）
│   └── towerLayout.js               # 炮管挂载坐标计算
│
├── views/                           # 页面视图
│   ├── AuthView.vue                 # 登录页
│   ├── LobbyView.vue                # 大厅主页
│   └── GameView.vue                 # 战斗页面（桥接 Vue ↔ Game）
│
└── components/                      # UI 组件
    ├── TowerPanel.vue               # 底部干员选择面板
    ├── GameOverlay.vue              # 暂停/胜负遮罩
    ├── LevelModal.vue               # 关卡选择 + 编队弹窗
    ├── SettingsModal.vue            # 设置弹窗（背景/助理/退出）
    └── OperatorDetail.vue           # 干员详情弹窗
```

---

## 二、模块耦合关系图

```
                     ┌────────────────────────────┐
                     │     GameView.vue (桥接)      │
                     │   Vue reactive ↔ Game 实例    │
                     └──────────┬─────────────────┘
                                │ new Game(canvas)
                                ▼
                     ┌────────────────────────────┐
                     │        Game.js (主控)        │
                     │  持有所有状态，委派给子系统     │
                     └──┬───┬───┬───┬───┬────────┘
                        │   │   │   │   │
          ┌─────────────┘   │   │   │   └──────────────┐
          ▼                 ▼   │   ▼                   ▼
   ┌──────────────┐ ┌─────────┐│┌───────────┐  ┌──────────────┐
   │ gameLoop.js  │ │input.js │││effects.js │  │ gameState.js │
   │ (帧循环)      │ │(输入)   │││(特效管理)  │  │ (状态构建)    │
   └──────────────┘ └─────────┘│└───────────┘  └──────────────┘
                               ▼
                     ┌────────────────────────────┐
                     │    gameSystems.js (编排)     │
                     │  advanceGame() 调度子系统     │
                     └──┬──────┬──────┬───────────┘
                        │      │      │
              ┌─────────┘      │      └──────────┐
              ▼                ▼                  ▼
     ┌──────────────┐ ┌──────────────┐  ┌──────────────────┐
     │spawnSystem.js│ │  combat.js   │  │ Tower/Enemy 实体  │
     │  (出怪处理)   │ │ (索敌/攻击)  │  │   .update(dt)     │
     └──────────────┘ └──────┬───────┘  └──────────────────┘
                             │
                             ▼
                     ┌────────────────┐
                     │ towerLayout.js │
                     │ (炮管坐标计算)  │
                     └────────────────┘

   ── 渲染管线（独立于更新逻辑）──

   ┌──────────────┐     ┌──────────────────┐
   │ rendering.js │────▶│  Map.draw(ctx)    │
   │  (主编排)     │     │  towerRenderer    │
   └──────────────┘     │  enemyRenderer    │
                        │  unitRenderer     │
                        │  effects.draw     │
                        └──────────────────┘

   ── 基础层（被所有模块引用）──

   ┌────────────────┐     ┌──────────────┐
   │  constants.js  │     │  helpers.js  │
   │ (配置/类型定义) │     │ (数学/坐标)  │
   └────────────────┘     └──────────────┘
```

---

## 三、各文件函数详细分析

### 3.1 基础工具层

#### `constants.js` — 全局配置常量
| 导出 | 类型 | 作用 | 被谁引用 |
|------|------|------|---------|
| `MAP_COLS` | Number(12) | 地图列数 | Game.js, Map.js, helpers.js |
| `MAP_ROWS` | Number(8) | 地图行数 | Game.js, Map.js |
| `TILE_SIZE` | Number(80) | 格子像素尺寸 | Game.js, Map.js, helpers.js, towerLayout.js, towerRenderer.js |
| `TILE` | Object | 瓦片类型枚举 (GRASS/PATH/TOWER_SLOT/ARK/SPAWN/WALL/WATER/TREE) | Map.js |
| `COLORS` | Object | 渲染颜色配置表 | Map.js |
| `OPERATORS` | Object | 干员（防御塔）配置表 | constants.js内部(TOWER_TYPES), TowerPanel, LevelModal, LobbyView, OperatorDetail |
| `TOWER_TYPES` | = OPERATORS | 防御塔配置别名 | Game.js, Tower.js, rendering.js, TowerPanel |
| `ENEMY_TYPES` | Object | 敌人类型配置表 | Enemy.js |
| `LEVELS` | Array(3) | 关卡配置（路线/出怪/金币/血量） | gameState.js, LobbyView, LevelModal |
| `BG_IMAGES` | Array(6) | 大厅背景选项 | LobbyView, SettingsModal |
| `ASSISTANTS` | Array(1) | 助理干员选项 | LobbyView, SettingsModal |

#### `helpers.js` — 数学与坐标工具
| 导出 | 签名 | 作用 | 被谁引用 |
|------|------|------|---------|
| `dist` | (x1,y1,x2,y2)→Number | 两点欧几里得距离 | combat.js |
| `angle` | (x1,y1,x2,y2)→Number | 两点间角度(弧度) | combat.js |
| `fmt` / `formatGold` | (n)→String | 数字格式化 (1000→"1.0K") | gameState.js, TowerPanel.vue |
| `uid` | ()→String | 生成唯一ID | Unit.js |
| `mousePos` | (canvas,event)→{x,y} | 鼠标事件→Canvas坐标 | input.js |
| `worldToGrid` | (x,y)→{col,row} | 世界坐标→网格坐标 | Game.js, input.js |
| `gridToWorld` | (c,r)→{x,y} | 网格坐标→世界坐标 | Tower.js |

---

### 3.2 实体类层

#### `Unit.js` — 实体基类
| 成员 | 作用 | 耦合 |
|------|------|------|
| `constructor(x,y,hp,speed,damage)` | 初始化通用属性 | 被 Tower.js, Enemy.js 继承 |
| `takeDamage(n)` | 扣血，≤0 标记死亡 | combat.js 调用 |
| `hpPct` getter | 血量百分比 | unitRenderer.js 使用 |

#### `Tower.js` — 防御塔
| 成员 | 作用 | 耦合 |
|------|------|------|
| `constructor(col,row,type)` | 从 TOWER_TYPES 读取配置，网格→世界坐标 | 依赖 Unit, constants, helpers |
| `update(dt, enemies)` | 冷却计算→索敌→旋转→触发攻击 | 调用 combat.js (findLeadTarget, rotationToTarget, applyOperatorAttack) |
| `attack()` | 执行攻击，返回攻击事件 | 调用 combat.js (applyOperatorAttack) |

#### `Enemy.js` — 敌人
| 成员 | 作用 | 耦合 |
|------|------|------|
| `constructor(path, type)` | 从 ENEMY_TYPES 读取配置，初始化路径跟随 | 依赖 Unit, constants |
| `update(dt)` | 沿路径移动，处理减速 | 纯逻辑，无外部依赖 |
| `applySlow(factor, duration)` | 施加减速效果 | combat.js 调用 |

#### `Map.js` — 瓦片地图
| 成员 | 作用 | 耦合 |
|------|------|------|
| `constructor(waypoints)` | 生成地图瓦片+路径+建塔位 | 依赖 constants |
| `_buildPath(wp)` | 曼哈顿距离插值生成路径瓦片 | 内部方法 |
| `_buildPathArray(wp)` | 生成世界坐标路径数组供 Enemy 使用 | 内部方法 |
| `_genSlots()` | 路径两侧生成建塔位 | 内部方法 |
| `canPlace(col,row,towers)` | 检查是否可放置防御塔 | Game.js 调用 |
| `draw(ctx)` | 渲染全图（草地/路径/方舟/出生点/墙/水/树/网格） | rendering.js 调用 |
| `drawPreview(ctx,col,row,ok,range)` | 放置预览（绿色/红色框+射程圈） | rendering.js 调用 |

---

### 3.3 纯逻辑子系统层

#### `combat.js` — 战斗系统
| 导出 | 作用 | 输入 | 输出 | 被谁调用 |
|------|------|------|------|---------|
| `findLeadTarget(source, enemies)` | 在射程内找路径最远的敌人 | Tower + enemies[] | Enemy 或 null | Tower.update() |
| `rotationToTarget(source, target)` | 计算朝向目标的弧度 | Tower + Enemy | Number | Tower.update() |
| `applyOperatorAttack(source, target)` | 执行攻击+减速，返回攻击事件 | Tower + Enemy | AttackEvent 对象 | Tower.attack() |

> **AttackEvent 数据结构**: `{ sourceId, sourceType, sourceX, sourceY, sourceRotation, targetId, targetType, targetX, targetY, damage, color }`

#### `spawnSystem.js` — 出怪系统
| 导出 | 作用 | 输入 | 输出 | 被谁调用 |
|------|------|------|------|---------|
| `flushSpawnQueue({queue,path,enemies,elapsed,createEnemy})` | 根据累计时间消耗出怪队列 | 出怪队列+路径+时间 | {elapsed, spawned} | gameSystems.js |

#### `effects.js` — 特效系统
| 导出 | 作用 | 状态 | 被谁调用 |
|------|------|------|---------|
| `createEffectLayer()` | 初始化空特效数组 | 返回 [] | Game.resetState() |
| `emitAttackEffect(effects, attackEvent)` | **攻击特效注入点**（当前为空壳） | 返回 effects | gameSystems.updateTowers() |
| `updateEffectLayer(effects, dt)` | 更新特效生命周期 | 返回过滤后数组 | gameSystems.advanceGame() |
| `drawEffectLayer(ctx, effects)` | 渲染所有特效 | 无 | rendering.drawGameFrame() |

#### `towerLayout.js` — 炮管布局
| 导出 | 作用 | 返回 | 被谁调用 |
|------|------|------|---------|
| `getTowerAttackMount(tower)` | 计算炮管挂载点坐标和朝向 | `{x, y, rotation}` | combat.applyOperatorAttack() |

---

### 3.4 渲染子系统层

#### `rendering.js` — 渲染主编排
| 导出 | 作用 | 渲染顺序 |
|------|------|---------|
| `drawGameFrame(game)` | 清空画布 → 地图 → 放置预览 → 塔 → 敌人 → 特效 | 调用链入口 |

#### `towerRenderer.js` — 防御塔渲染
| 导出 | 作用 | 绘制内容 | 贴图扩展点 |
|------|------|---------|-----------|
| `drawTower(ctx, tower)` | 渲染单个防御塔 | 射程圈(选中时) + 圆形基座 + 文字标记 + 血条 | **炮管贴图预留位已标注** |

#### `enemyRenderer.js` — 敌人渲染
| 导出 | 作用 | 绘制内容 |
|------|------|---------|
| `drawEnemy(ctx, enemy)` | 渲染单个敌人 | 圆形体 + 描边 + 减速光圈 + 血条 |

#### `unitRenderer.js` — 通用渲染
| 导出 | 作用 | 被谁调用 |
|------|------|---------|
| `drawHpBar(ctx, unit, width, yOffset)` | 绘制血条（绿/橙/红三色） | towerRenderer, enemyRenderer |

---

### 3.5 系统编排层

#### `gameSystems.js` — 游戏系统编排
| 导出 | 作用 | 调用的子系统 |
|------|------|-------------|
| `advanceGame(game, dt)` | 每帧更新总调度 | spawnEnemies, updateTowers, updateEnemies, updateEffectLayer, collectRewards, hasClearedLevel |
| `spawnEnemies(game)` | 出怪 | spawnSystem.flushSpawnQueue, Enemy 构造 |
| `updateTowers(game, dt)` | 防御塔更新+攻击 | Tower.update, effects.emitAttackEffect |
| `updateEnemies(game, dt)` | 敌人移动+到达终点检测 | Enemy.update |
| `collectRewards(game)` | 收集击杀奖励+清除死亡敌人 | 直接操作 game 状态 |

#### `gameLoop.js` — 帧循环
| 导出 | 作用 | 被谁调用 |
|------|------|---------|
| `createGameLoop({onFrame})` | 创建 RAF 循环，返回 {start, stop, running} | Game.js 构造函数 |

#### `input.js` — 输入系统
| 导出 | 作用 | 绑定的事件 | 被谁调用 |
|------|------|------------|---------|
| `bindGameInput(game)` | 绑定鼠标移动/点击/离开 + 键盘(Esc暂停/空格暂停) | 返回 unbind 函数 | Game.start() |

#### `gameState.js` — 状态管理
| 导出 | 作用 | 被谁调用 |
|------|------|---------|
| `resolveLevel(search?)` | 从 URL 参数解析关卡配置 | Game 构造函数 |
| `createSpawnQueue(schedule)` | 从关卡 schedule 生成出怪队列 | Game.resetState() |
| `normalizeFrameDelta(dt)` | 防止帧间隔过大/过小 | gameSystems.advanceGame() |
| `hasClearedLevel(game)` | 判断是否通关 | gameSystems.advanceGame() |
| `buildStateInfo(game)` | 构建 UI 状态快照 | Game.stateInfo getter |

---

### 3.6 主执行类

#### `Game.js` — 游戏主控
| 成员 | 作用 | 耦合关系 |
|------|------|---------|
| `constructor(canvas)` | 初始化画布、关卡、循环 | 依赖 constants, Map, GameLoop, gameState |
| `start()` | 启动输入绑定+渲染+循环 | 依赖 input, gameLoop |
| `destroy()` | 停止循环+解绑输入 | 依赖 gameLoop, input |
| `reset()` | 重置状态+重启 | 内部方法 |
| `resetState()` | 重置所有游戏状态 | 依赖 gameState, effects, Map |
| `click(x,y)` | 处理点击（放置/选择塔） | 依赖 helpers, Tower |
| `clearSelection()` | 清除选择 | — |
| `clearTowerSelection()` | 清除塔选择 | — |
| `selectType(type)` | 选择防御塔类型 | 依赖 constants |
| `place(col,row)` | 放置防御塔 | 依赖 Map, Tower |
| `togglePause()` | 暂停/恢复 | — |
| `toggleSpeed()` | 切换速度 (1x/2x/3x) | — |
| `update(dt)` | 委派给 gameSystems.advanceGame | 依赖 gameSystems |
| `draw()` | 委派给 rendering.drawGameFrame | 依赖 rendering |
| `gameOver()` / `victory()` | 结束状态 | — |
| `notify()` | 通知 Vue UI 状态变化 | 回调 onStateChange |
| `stateInfo` getter | 构建 UI 状态 | 依赖 gameState |

---

### 3.7 Vue 视图层

#### `GameView.vue` — 战斗页面（Vue ↔ Game 桥接）
| 功能 | 实现 | 耦合 |
|------|------|------|
| 初始化游戏 | `new Game(canvas)` → `game.start()` | 直接依赖 Game.js |
| 状态同步 | `game.onStateChange` 回调 → Vue reactive | 通过 buildStateInfo 数据 |
| 控制操作 | togglePause/toggleSpeed/selectType/reset | 调用 Game 方法 |
| 组件 | TowerPanel, GameOverlay | 子组件 |

#### `LobbyView.vue` — 大厅页面
| 功能 | 实现 | 依赖的 game 模块 |
|------|------|-----------------|
| 3D 背景视差 | CSS transform | — |
| 关卡选择弹窗 | LevelModal | LEVELS |
| 设置弹窗 | SettingsModal | BG_IMAGES, ASSISTANTS |
| 干员详情 | OperatorDetail | OPERATORS |
| 时间显示 | setInterval | — |

#### `AuthView.vue` — 登录页面
| 功能 | 实现 | 耦合 |
|------|------|------|
| 昵称登录 | localStorage 存储 | 无 game 依赖 |
| 跳转大厅 | router.push('/') | — |

#### `TowerPanel.vue` — 底部干员面板
| 功能 | 实现 | 依赖 |
|------|------|------|
| 显示可用干员 | 从 localStorage.squad 或 OPERATORS 读取 | OPERATORS, helpers.formatGold |
| 选择干员部署 | emit('select', key) | — |
| 右键查看详情 | OperatorDetail 弹窗 | — |

#### `GameOverlay.vue` — 游戏状态遮罩
| 功能 | 实现 | 依赖 |
|------|------|------|
| 显示暂停/胜负 | overlay.title/msg/btn | 无 game 依赖（纯展示） |
| 操作按钮 | emit resume/restart/go-home | — |

#### `LevelModal.vue` — 关卡选择 + 编队
| 功能 | 实现 | 依赖 |
|------|------|------|
| 关卡列表 | props.levels 渲染卡片 | OPERATORS |
| 编队选择 | 选 slots 名干员 | — |
| 出击 | 存 squad 到 localStorage → router.push | — |

#### `SettingsModal.vue` — 设置弹窗
| 功能 | 实现 | 依赖 |
|------|------|------|
| 用户信息展示 | localStorage.user | — |
| 背景切换 | emit('change-bg') | BG_IMAGES |
| 助理切换 | emit('change-assistant') | ASSISTANTS |
| 退出登录 | 清除 localStorage → /login | — |

#### `OperatorDetail.vue` — 干员详情弹窗
| 功能 | 实现 | 依赖 |
|------|------|------|
| 显示属性 | op 对象直接渲染 | 无 game 依赖（纯展示） |
| 编入队伍 | emit('select', key) | — |

---

## 四、数据流向图

### 4.1 每帧更新流
```
RAF tick (gameLoop.js)
  → Game.update(dt)
    → gameSystems.advanceGame(game, dt)
      → normalizeFrameDelta(dt) × speed        [gameState.js]
      → spawnEnemies(game)                      [spawnSystem.js → Enemy构造]
      → updateTowers(game, dt)                  [Tower.update → combat.js]
        → Tower.update: findLeadTarget → rotationToTarget → attack
        → Tower.attack: applyOperatorAttack → getTowerAttackMount [towerLayout.js]
        → emitAttackEffect(effects, attackEvent) [effects.js]
      → updateEnemies(game, dt)                 [Enemy.update]
      → updateEffectLayer(effects, dt)          [effects.js]
      → collectRewards(game)                    [直接操作]
      → hasClearedLevel → victory               [gameState.js]
```

### 4.2 每帧渲染流
```
Game.draw()
  → rendering.drawGameFrame(game)
    → ctx.clearRect                              [清空]
    → Map.draw(ctx)                              [地图瓦片 + 网格]
    → Map.drawPreview(ctx, ...)                  [放置预览(如有)]
    → towerRenderer.drawTower(ctx, tower) × N   [防御塔 + 血条]
    → enemyRenderer.drawEnemy(ctx, enemy) × N   [敌人 + 血条]
    → effects.drawEffectLayer(ctx, effects)      [特效层]
```

### 4.3 Vue ↔ Game 通信流
```
[Vue 侧]                          [Game 侧]
GameView.vue
  new Game(canvas)  ───────────▶  Game.constructor()
  game.start()      ───────────▶  bindInput + loop.start
  game.onStateChange = callback ◀── game.notify()
                                     ↑ 每次状态变化时调用
                                     ↑ 返回 buildStateInfo(game) 快照
  操作按钮 → game.togglePause() ─▶  修改 game.state
           → game.selectType()  ─▶  修改 game.selType
           → game.reset()       ─▶  重置所有状态
```

---

## 五、扩展指南

### 添加新防御塔
1. 在 `constants.js` 的 `OPERATORS` 对象中添加新条目
2. 配置项：key, name, class, rarity, unlocked, cost, damage, range, attackSpeed, color, marker, skill, skillDesc, portraitClass
3. 无需修改任何其他文件 — 系统自动识别

### 添加新敌人类型
1. 在 `constants.js` 的 `ENEMY_TYPES` 中添加新条目
2. 配置项：name, hp, speed, damage, reward, color, size
3. 在 `LEVELS` 的 schedule 中引用该类型

### 添加炮管贴图特效
1. 加载图片资源（推荐在 GameView.vue 或 Game.js 构造函数中）
2. 在 `towerRenderer.js` 的 **炮管贴图预留位** 添加 `ctx.drawImage` 代码
3. 使用 `tower.rotation` 进行旋转绘制
4. 炮管末端坐标从 `getTowerAttackMount(tower)` 获取

### 添加攻击特效（弹道/激光/爆炸）
1. 在 `effects.js` 的 `emitAttackEffect()` 函数中创建特效对象
2. 特效对象需实现：`{ update(dt)→this, draw(ctx), done:boolean }`
3. `attackEvent` 包含完整的发射位置、目标位置、方向信息

### 添加新关卡
1. 在 `constants.js` 的 `LEVELS` 数组中追加对象
2. 配置 waypoints（路径点）、schedule（出怪波次）、gold、hp

### 添加新游戏子系统
1. 在 `src/game/` 新建文件，导出纯函数
2. 在 `index.js` 中注册导出
3. 在 `gameSystems.advanceGame()` 中调用

---

## 六、已修复的问题记录

| # | 文件 | 问题 | 修复 |
|---|------|------|------|
| 1 | TowerPanel.vue | goldFmt 与 helpers.js 的 fmt() 重复定义 | TowerPanel 改用 formatGold 导入 |
| 2 | GameView.vue | 向 GameOverlay 传递未声明的 :isOver prop | 移除冗余 prop 传递 |
| 3 | SettingsModal.vue | emit 名称 camelCase 与监听 kebab-case 不匹配 | 统一为 kebab-case |
| 4 | towerRenderer.js | 炮管视觉样式未清理 | 已标注贴图预留位，保持干净 |
| 5 | effects.js | 攻击特效为空壳无文档 | 添加了完整的扩展文档和示例 |

---

## 七、外部依赖

| 依赖 | 版本 | 用途 | 必要性 |
|------|------|------|--------|
| vue | ^3.4.0 | UI 框架 | ✅ 核心 |
| vue-router | ^4.3.0 | 页面路由 | ✅ 核心 |
| @vitejs/plugin-vue | ^5.0.0 | Vite Vue 插件 | ✅ 构建 |
| vite | ^5.4.0 | 构建工具 | ✅ 构建 |

> **无冗余依赖** — 所有依赖均为 Vue 3 项目最小必要集。
