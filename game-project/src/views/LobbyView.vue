<template>
  <div id="ak-main" @mousemove="onBgMove" @mouseleave="onBgLeave" ref="mainRef">
    <!-- 背景图层 -->
    <div v-if="currentBgUrl" class="bg-layer"
         :style="{ backgroundImage: `url(${currentBgUrl})`, transform: bgTransform }"></div>
    <header class="topbar">
      <div class="topbar-left">
        <span class="icon-btn" v-for="i in 5" :key="i">
          <i class="ico ico-folder"></i>
        </span>
      </div>
      <div class="topbar-right">
        <div class="res" v-for="(r,i) in resources" :key="i">
          <i :class="r.iclass"></i><span class="res-val">{{ r.val }}</span><span class="res-add">+</span>
        </div>
        <div class="date">{{ now }}</div>
      </div>
    </header>

    <main class="content">
      <section class="left">
        <div class="player-info">
          <div class="avatar"><span>博士</span></div>
          <div class="detail">
            <div class="lv"><span class="lv-label">Lv</span><span class="lv-num">10</span></div>
            <div class="name">水晶</div>
            <div class="id">ID: 120879014102</div>
            <div class="ver">版本 1.0.0.0</div>
          </div>
        </div>
        <div class="assistant-area">
          <img :src="assistant.portraitUrl" class="assistant-portrait" />
          <div class="assistant-bar">
            <span class="icon-btn settings-btn" @click="showSettings=true" title="设置">
              <i class="ico ico-gear"></i>
            </span>
            <div class="greeting">
              <span class="text">{{ assistant.greeting }}</span><span class="arrow">&#9660;</span>
            </div>
          </div>
        </div>
      </section>

      <section class="right">
        <div class="op-banner" @click="showModal=true">
          <div class="op-main">
            <div class="energy"><span class="num">125</span><span class="label">理智</span></div>
            <div class="sub">/ 125</div>
          </div>
          <div class="op-title"><div class="main">作战</div><div class="sub">2-2 兵不接刃</div></div>
        </div>
        <div class="func-grid">
          <div class="func-btn large" @click="openOperatorDetail('amiya')"><i class="ico ico-squad"></i><span class="text">编队</span></div>
          <div class="func-btn large" @click="openOperatorDetail('amiya')"><i class="ico ico-roster"></i><span class="text">干员<br>角色管理</span></div>
        </div>
        <div class="recruit-row">
          <div class="func-btn accent"><span class="main-text">采购中心</span><span class="sub-text">公开招募</span></div>
          <div class="func-btn recruit"><span class="main-text">招募</span><span class="sub-text">干员寻访</span><span class="dot">1</span></div>
        </div>
        <div class="bottom-row">
          <div class="func-btn wide"><i class="ico ico-mission"></i><span class="text">任务</span></div>
          <div class="func-btn wide"><i class="ico ico-base"></i><span class="text">基建</span><span class="dot">2</span><span class="dot-small">10</span></div>
          <div class="func-btn wide"><i class="ico ico-storage"></i><span class="text">仓库</span></div>
        </div>
      </section>
    </main>

    <footer class="bottom-left">
      <div class="event-banner"><div class="title">异卵同生</div><div class="sub">新章节已开放</div><div class="tag">限时</div></div>
      <div class="btns"><button class="side-btn">好友</button><button class="side-btn">档案</button></div>
    </footer>

    <LevelModal v-if="showModal" :levels="LEVELS" @close="showModal=false" />
    <SettingsModal v-if="showSettings" :currentBg="currentBg" :currentAssistant="currentAssistantId"
                   @close="showSettings=false" @change-bg="setBg" @change-assistant="setAssistant" />
    <OperatorDetail v-if="viewingOp" :op="viewingOp" :hideSelect="true" @close="viewingOp=null" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { LEVELS, BG_IMAGES, ASSISTANTS, OPERATORS } from '../game/constants.js'
import LevelModal from '../components/LevelModal.vue'
import SettingsModal from '../components/SettingsModal.vue'
import OperatorDetail from '../components/OperatorDetail.vue'

const now = ref(''), showModal = ref(false), showSettings = ref(false), viewingOp = ref(null)
let timer

function openOperatorDetail(key) {
  viewingOp.value = OPERATORS[key] || null
}

const resources = [
  { iclass:'ico ico-diamond', val:'12500' },
  { iclass:'ico ico-coin',    val:'90056' },
  { iclass:'ico ico-crystal', val:'6480' }
]

// 背景 3D
const mainRef = ref(null), bgTransform = ref('')
function onBgMove(e) {
  if (!mainRef.value || !currentBgUrl.value) return
  const r = mainRef.value.getBoundingClientRect()
  const cx = (e.clientX - r.left) / r.width - 0.5, cy = (e.clientY - r.top) / r.height - 0.5
  bgTransform.value = `perspective(1200px) rotateX(${-cy * 4}deg) rotateY(${cx * 4}deg)`
}
function onBgLeave() { bgTransform.value = '' }

const currentBg = ref(localStorage.getItem('lobbyBg') || BG_IMAGES[0].id)
const currentBgUrl = computed(() => (BG_IMAGES.find(b => b.id === currentBg.value) || {}).url || '')
function setBg(id) { currentBg.value = id; localStorage.setItem('lobbyBg', id) }

const currentAssistantId = ref(localStorage.getItem('assistant') || ASSISTANTS[0].id)
const assistant = computed(() => ASSISTANTS.find(a => a.id === currentAssistantId.value) || ASSISTANTS[0])
function setAssistant(id) { currentAssistantId.value = id; localStorage.setItem('assistant', id) }

function tick() {
  const d = new Date()
  now.value = `${d.getFullYear()}/${pad(d.getMonth()+1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
function pad(n) { return n<10?'0'+n:n }
onMounted(() => { tick(); timer = setInterval(tick, 1000) })
onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
#ak-main { width:1280px; height:720px; background:linear-gradient(135deg,#1a1a2e,#2a2a3a 35%,#3a3545 60%,#2a2535); position:relative; overflow:hidden; margin:0 auto; box-shadow:0 0 40px rgba(0,0,0,.6) }
.bg-layer { position:absolute; inset:-5%; z-index:0; background-size:cover; background-position:center; opacity:.4; pointer-events:none; transition:transform .8s cubic-bezier(.23,1,.32,1),opacity .6s }
.topbar { position:absolute; top:0; left:0; right:0; z-index:20; display:flex; justify-content:space-between; align-items:center; padding:8px 24px; background:linear-gradient(180deg,rgba(0,0,0,.55),transparent) }
.topbar-left,.topbar-right { display:flex; align-items:center; gap:12px }

/* ---- 通用图标（CSS 绘制，替换为 <img> 即可换图） ---- */
.ico { display:inline-block; width:20px; height:20px; border-radius:3px; vertical-align:middle }
.ico-folder  { background:#5a6a8a; border:1px solid rgba(255,255,255,.2); border-radius:2px 4px 4px 4px; position:relative }
.ico-folder::before { content:''; position:absolute; top:-4px; left:0; width:10px; height:4px; background:#5a6a8a; border-radius:2px 2px 0 0 }
.ico-gear { width:18px; height:18px; border:2px solid #c0c0c0; border-radius:50%; position:relative }
.ico-gear::after { content:''; position:absolute; top:50%; left:50%; width:6px; height:6px; background:#c0c0c0; border-radius:50%; transform:translate(-50%,-50%) }
.ico-diamond { background:#4a90e2; clip-path:polygon(50% 0,100% 30%,80% 100%,20% 100%,0 30%) }
.ico-coin    { background:#ffd700; border-radius:50%; width:18px; height:18px }
.ico-crystal { background:linear-gradient(135deg,#9055e6,#6366f1); clip-path:polygon(50% 0,100% 40%,70% 100%,30% 100%,0 40%) }
.ico-squad   { background:linear-gradient(135deg,#e74c3c,#f39c12); clip-path:polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%) }
.ico-roster  { background:linear-gradient(135deg,#6366f1,#7c3aed); border-radius:50%; width:22px; height:22px }
.ico-mission { background:#27ae60; border-radius:3px }
.ico-base    { background:#e67e22; clip-path:polygon(50% 0,100% 30%,100% 100%,0 100%,0 30%) }
.ico-storage { background:#8e44ad; border-radius:3px }

.icon-btn { display:inline-flex; align-items:center; justify-content:center; width:34px; height:34px; background:rgba(0,0,0,.4); border:1px solid rgba(255,255,255,.12); border-radius:4px; cursor:pointer; transition:.2s }
.icon-btn:hover { background:rgba(255,255,255,.15); border-color:rgba(255,255,255,.3) }
.settings-btn { border-color:rgba(255,215,0,.25) }
.settings-btn:hover { border-color:rgba(255,215,0,.5); background:rgba(255,215,0,.1) }

.res { display:flex; align-items:center; background:rgba(0,0,0,.55); padding:4px 10px 4px 8px; border-radius:4px; border:1px solid rgba(255,255,255,.12); gap:6px }
.res-val { font-size:.95em; font-weight:bold; color:#fff }
.res-add { display:inline-flex; align-items:center; justify-content:center; width:18px; height:18px; background:#ffd700; color:#1a1a2e; font-weight:bold; font-size:.75em; border-radius:2px }
.date { font-size:.8em; color:#a0a0a0; background:rgba(0,0,0,.4); padding:6px 12px; border-radius:4px }

.content { position:absolute; z-index:5; top:52px; left:0; right:0; bottom:70px; display:flex; padding:16px 36px; gap:28px }
.left { flex:1; display:flex; flex-direction:column; justify-content:space-between; padding-top:16px }

.player-info { display:flex; align-items:center; gap:14px; background:rgba(0,0,0,.35); border:1px solid rgba(255,255,255,.12); border-left:3px solid #ffd700; padding:8px 14px; width:fit-content; transition:all .35s cubic-bezier(.23,1,.32,1); transform-style:preserve-3d }
.player-info:hover { transform:perspective(500px) translateZ(12px); box-shadow:0 8px 24px rgba(0,0,0,.3) }
.avatar { width:64px; height:64px; background:linear-gradient(135deg,#3a3545,#2a2535); border:2px solid rgba(255,215,0,.5); display:flex; align-items:center; justify-content:center; flex-shrink:0; font-size:1.4em; color:#808080; font-weight:bold }
.detail { display:flex; flex-direction:column; gap:2px }
.lv { display:flex; align-items:baseline; gap:4px }
.lv-label { font-size:.75em; color:#a0a0a0 }
.lv-num { font-size:1.7em; font-weight:bold; color:#ffd700 }
.name { font-size:1em; color:#fff; font-weight:bold }
.id { font-size:.7em; color:#808080 }
.ver { font-size:.65em; color:#606060 }

.assistant-area { flex:1; display:flex; flex-direction:column; justify-content:flex-end; padding-left:280px; padding-bottom:16px }

/* 助理肖像占位 → 替换为 <img> 即真实图片 */
.assistant-portrait {
  width:200px; height:280px;
  object-fit:cover; object-position:center top;
  border:1px solid rgba(255,255,255,.08);
  border-radius:12px 12px 0 0;
  display:block; margin-bottom:-1px;
  background:linear-gradient(180deg,rgba(74,144,226,.06),rgba(144,85,230,.04));
}

.assistant-bar { display:flex; align-items:center; gap:8px }
.assistant-bar .icon-btn { flex-shrink:0 }
.greeting { background:rgba(0,0,0,.6); border:1px solid rgba(255,255,255,.2); padding:8px 16px; cursor:pointer; display:flex; align-items:center; gap:10px; min-width:180px; flex:1 }
.greeting .text { font-size:.9em; color:#fff }
.greeting .arrow { color:#ffd700; font-size:.7em }

.right { width:360px; display:flex; flex-direction:column; gap:8px; padding-top:16px }
.op-banner { display:flex; align-items:center; gap:16px; background:linear-gradient(90deg,rgba(0,0,0,.55),rgba(255,215,0,.15)); border:2px solid rgba(255,215,0,.6); padding:10px 18px; cursor:pointer; transition:all .35s cubic-bezier(.23,1,.32,1); transform-style:preserve-3d }
.op-banner:hover { background:linear-gradient(90deg,rgba(0,0,0,.7),rgba(255,215,0,.3)); transform:perspective(600px) translateZ(20px) rotateY(-2deg); box-shadow:0 12px 32px rgba(255,215,0,.15),0 4px 8px rgba(0,0,0,.3) }
.op-main { display:flex; flex-direction:column; align-items:center }
.energy { display:flex; align-items:baseline; gap:4px }
.energy .num { font-size:2.2em; font-weight:bold; color:#fff; line-height:1 }
.energy .label { font-size:.8em; color:#ffd700 }
.op-main .sub { font-size:.8em; color:#a0a0a0 }
.op-title { display:flex; flex-direction:column; border-left:2px solid rgba(255,215,0,.5); padding-left:14px; flex:1 }
.op-title .main { font-size:1.7em; font-weight:bold; color:#fff; letter-spacing:4px }
.op-title .sub { font-size:.85em; color:#c0c0c0 }

.func-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px }
.func-btn { background:rgba(0,0,0,.45); border:1px solid rgba(255,255,255,.18); padding:13px 11px; cursor:pointer; transition:all .35s cubic-bezier(.23,1,.32,1); position:relative; display:flex; align-items:center; gap:10px; transform-style:preserve-3d }
.func-btn:hover { background:rgba(255,255,255,.12); border-color:rgba(255,215,0,.4); transform:perspective(400px) translateZ(14px) rotateX(-4deg); box-shadow:0 8px 20px rgba(0,0,0,.35),0 2px 6px rgba(255,215,0,.08) }
.func-btn.large { padding:14px 13px; justify-content:flex-start }
.func-btn.wide { justify-content:flex-start; padding:11px 13px }
.func-btn.accent { background:linear-gradient(90deg,rgba(100,200,255,.18),rgba(80,150,220,.08)); border-color:rgba(100,200,255,.35); flex-direction:column; align-items:flex-start; padding:11px 13px }
.func-btn.accent:hover { background:linear-gradient(90deg,rgba(100,200,255,.3),rgba(80,150,220,.15)); border-color:rgba(100,200,255,.6) }
.func-btn.recruit { flex-direction:column; align-items:flex-start; padding:11px 13px }
.text { font-size:1em; font-weight:bold; color:#e0e0e0; line-height:1.2 }
.main-text { font-size:1.1em; font-weight:bold; color:#fff }
.sub-text { font-size:.76em; color:#a0a0a0 }
.recruit-row { display:grid; grid-template-columns:1.2fr 1fr; gap:8px }
.bottom-row { display:grid; grid-template-columns:1fr 1.2fr 1fr; gap:8px }
.dot { position:absolute; top:6px; right:6px; background:#e74c3c; color:#fff; font-size:.65em; min-width:16px; height:16px; line-height:16px; text-align:center; border-radius:50%; padding:0 4px; font-weight:bold }
.dot-small { top:auto; bottom:6px; right:6px; background:#e67e22; color:#fff; font-size:.6em; min-width:14px; height:14px; line-height:14px; border-radius:50%; padding:0 3px }

.bottom-left { position:absolute; bottom:12px; left:24px; display:flex; align-items:center; gap:10px; z-index:15 }
.event-banner { background:linear-gradient(90deg,rgba(230,126,34,.25),rgba(230,126,34,.08)); border:1px solid rgba(230,126,34,.5); padding:8px 14px; position:relative; min-width:170px; cursor:pointer; transition:all .35s cubic-bezier(.23,1,.32,1); transform-style:preserve-3d }
.event-banner:hover { background:linear-gradient(90deg,rgba(230,126,34,.4),rgba(230,126,34,.15)); transform:perspective(500px) translateZ(16px) rotateX(-3deg); box-shadow:0 10px 28px rgba(230,126,34,.15),0 2px 6px rgba(0,0,0,.3) }
.event-banner .title { font-size:.95em; font-weight:bold; color:#fff }
.event-banner .sub { font-size:.75em; color:#d0c0a0 }
.tag { position:absolute; top:-8px; right:-6px; background:#e74c3c; color:#fff; font-size:.65em; padding:2px 6px; font-weight:bold }
.btns { display:flex; flex-direction:column; gap:4px }
.side-btn { background:rgba(0,0,0,.55); border:1px solid rgba(255,255,255,.2); color:#e0e0e0; padding:7px 16px; cursor:pointer; font-size:.88em; transition:.2s; font-family:inherit }
.side-btn:hover { background:rgba(255,255,255,.15); border-color:rgba(255,215,0,.4) }
</style>
