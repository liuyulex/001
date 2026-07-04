<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <span class="modal-title">设置</span>
        <button class="modal-close" @click="$emit('close')">✕</button>
      </div>

      <!-- 用户信息 -->
      <div class="user-card">
        <div class="user-avatar">{{ (user?.nickname || user?.username || '?')[0] }}</div>
        <div class="user-detail">
          <div class="user-name">{{ user?.nickname || user?.username || '未知用户' }}</div>
          <div class="user-id">ID: {{ user?.id || '---' }}</div>
          <div class="user-username" v-if="user?.username">账号: {{ user.username }}</div>
        </div>
      </div>

      <div class="info-grid">
        <div class="info-item"><span class="lbl">等级</span><span class="val">Lv 10</span></div>
        <div class="info-item"><span class="lbl">注册时间</span><span class="val">{{ regDate }}</span></div>
        <div class="info-item"><span class="lbl">版本</span><span class="val">1.0.0.0</span></div>
        <div class="info-item"><span class="lbl">服务器</span><span class="val">方舟·初代</span></div>
      </div>

      <!-- 助理切换 -->
      <div class="section">
        <div class="section-title">助理选择</div>
        <div class="as-grid">
          <div
            class="as-item"
            :class="{ active: currentAssistant === a.id }"
            v-for="a in assistantList" :key="a.id"
            @click="selectAssistant(a.id)"
          >
            <img :src="a.portraitUrl" class="as-icon" />
            <span class="as-name">{{ a.name }}</span>
          </div>
        </div>
      </div>

      <!-- 背景切换 -->
      <div class="section">
        <div class="section-title">主界面背景</div>
        <div class="bg-grid">
          <div
            class="bg-item"
            :class="{ active: currentBg === bg.id }"
            v-for="bg in bgList" :key="bg.id"
            @click="selectBg(bg.id)"
          >
            <div class="bg-preview" :style="bgPreviewStyle(bg)"></div>
            <span class="bg-name">{{ bg.name }}</span>
          </div>
        </div>
      </div>

      <div class="actions">
        <button class="btn btn-danger" @click="logout">退出登录</button>
        <button class="btn btn-secondary" @click="$emit('close')">返回</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { BG_IMAGES, ASSISTANTS } from '../game/constants.js'

defineProps({ currentBg: String, currentAssistant: String })
const emit = defineEmits(['close', 'change-bg', 'change-assistant'])
const router = useRouter()

const bgList = BG_IMAGES
const assistantList = ASSISTANTS

function bgPreviewStyle(bg) {
  if (!bg.url) return { background: 'linear-gradient(135deg,#1a1a2e,#3a3545)' }
  const thumb = bg.url.replace(/w=\d+/, 'w=200').replace(/h=\d+/, 'h=112')
  return { backgroundImage: `url(${thumb})` }
}

function selectBg(id) { emit('change-bg', id) }
function selectAssistant(id) { emit('change-assistant', id) }

const user = computed(() => {
  try { return JSON.parse(localStorage.getItem('user')) } catch { return { nickname: '未知' } }
})
const regDate = computed(() => '---')

function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}
</script>

<style scoped>
.modal-overlay{
  position:fixed; top:0; left:0; width:100vw; height:100vh;
  background:rgba(0,0,0,.75); z-index:150;
  display:flex; align-items:center; justify-content:center;
}
.modal-content{
  background:linear-gradient(135deg,#1a1a2e,#2a2a3a);
  border:2px solid rgba(255,215,0,.3); border-radius:12px;
  padding:24px; width:420px; max-height:90vh; overflow-y:auto;
}
.modal-header{
  display:flex; justify-content:space-between; align-items:center;
  margin-bottom:20px; padding-bottom:12px;
  border-bottom:1px solid rgba(255,215,0,.2);
}
.modal-title{ font-size:1.2em; color:#ffd700; font-weight:bold }
.modal-close{
  background:transparent; border:none; color:#a0a0a0; font-size:1.2em;
  cursor:pointer; padding:4px 8px; transition:.2s;
}
.modal-close:hover{ color:#fff }

.user-card{
  display:flex; align-items:center; gap:14px;
  background:rgba(0,0,0,.35); border:1px solid rgba(255,255,255,.08);
  border-radius:8px; padding:14px; margin-bottom:16px;
}
.user-avatar{
  width:52px; height:52px; border-radius:50%;
  background:linear-gradient(135deg,#4a90e2,#9055e6);
  display:flex; align-items:center; justify-content:center;
  font-size:1.4em; font-weight:bold; color:#fff; flex-shrink:0;
}
.user-detail{ display:flex; flex-direction:column; gap:2px; }
.user-name{ font-size:1.05em; color:#fff; font-weight:bold }
.user-id{ font-size:.78em; color:#808080 }
.user-username{ font-size:.75em; color:#606060 }

.info-grid{
  display:grid; grid-template-columns:1fr 1fr; gap:8px;
  margin-bottom:20px;
}
.info-item{
  background:rgba(0,0,0,.3); border:1px solid rgba(255,255,255,.06);
  border-radius:6px; padding:10px 12px; display:flex; flex-direction:column; gap:4px;
}
.lbl{ font-size:.7em; color:#808080 }
.val{ font-size:.9em; color:#e0e0e0; font-weight:500 }

/* ====== 背景切换区 ====== */
.section { margin-bottom: 18px }
.section-title {
  font-size: .9em; color: #a0a0a0; margin-bottom: 10px;
  padding-bottom: 6px; border-bottom: 1px solid rgba(255,255,255,.06);
}
.bg-grid{
  display:grid; grid-template-columns: repeat(3,1fr); gap:8px;
}
.bg-item{
  cursor:pointer; text-align:center;
  padding:6px; border-radius:8px; transition:.2s;
  border:2px solid transparent;
}
.bg-item:hover{ background:rgba(255,255,255,.06); border-color:rgba(255,255,255,.15) }
.bg-item.active{
  background:rgba(255,215,0,.1);
  border-color:#ffd700;
}
.bg-preview{
  height:56px; border-radius:6px;
  background-size:cover; background-position:center;
  margin-bottom:4px;
}
.bg-name{ font-size:.72em; color:#c0c0c0 }
.bg-item.active .bg-name{ color:#ffd700; font-weight:bold }

/* ====== 助理切换区 ====== */
.as-grid {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
}
.as-item {
  cursor: pointer; text-align: center;
  padding: 10px 6px; border-radius: 8px; transition: .2s;
  border: 2px solid transparent;
}
.as-item:hover { background: rgba(255,255,255,.06); border-color: rgba(255,255,255,.15) }
.as-item.active { background: rgba(255,215,0,.1); border-color: #ffd700 }
.as-icon { width:44px; height:44px; display:block; margin:0 auto 4px; border-radius:50%; object-fit:cover; background:rgba(255,255,255,.1) }
.as-name { font-size: .72em; color: #c0c0c0 }
.as-item.active .as-name { color: #ffd700; font-weight: bold }

/* ====== 操作按钮 ====== */
.actions{ display:flex; gap:10px; justify-content:flex-end; }
.btn{
  padding:8px 20px; border:none; border-radius:6px; cursor:pointer;
  font-size:.9em; font-family:inherit; transition:.2s;
}
.btn-danger{ background:#c0392b; color:#fff }
.btn-danger:hover{ background:#e74c3c }
.btn-secondary{
  background:rgba(255,255,255,.08); color:#c0c0c0;
  border:1px solid rgba(255,255,255,.15);
}
.btn-secondary:hover{ background:rgba(255,255,255,.15); color:#fff }
</style>
