<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="logo">
        <div class="logo-icon"></div>
        <h1>方舟塔防</h1>
        <p>输入昵称，加入战斗</p>
      </div>

      <transition name="fade">
        <div v-if="error" class="error-msg">{{ error }}</div>
      </transition>

      <form @submit.prevent="login">
        <div class="field">
          <label>昵称</label>
          <input id="nickname" name="nickname" v-model.trim="nickname"
                 placeholder="输入你的昵称" maxlength="20"
                 :disabled="loading" autofocus />
        </div>

        <button :disabled="loading" class="btn-primary">
          <span v-if="loading" class="spinner"></span>
          {{ loading ? '处理中...' : '进入游戏' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const nickname = ref('')
const loading = ref(false)
const error = ref('')

function login() {
  error.value = ''
  const name = nickname.value.trim()
  if (!name) return error.value = '请输入昵称'
  if (name.length < 2) return error.value = '昵称至少 2 个字符'

  loading.value = true
  setTimeout(() => {
    localStorage.setItem('token', 'guest-' + name + Date.now())
    localStorage.setItem('user', JSON.stringify({
      id: '10001', nickname: name, username: name,
      created_at: new Date().toISOString()
    }))
    router.push('/')
  }, 600)
}
</script>

<style scoped>
.auth-page {
  display:flex; align-items:center; justify-content:center;
  min-height:100vh; width:100%;
  background:linear-gradient(135deg,#0a0a14,#1a1040 50%,#0f1a2e);
  overflow:hidden;
}
.auth-card {
  background:rgba(30,41,59,.92); backdrop-filter:blur(20px);
  border-radius:20px; padding:40px 44px; width:400px;
  box-shadow:0 8px 32px rgba(0,0,0,.4),0 1px 0 rgba(255,255,255,.05) inset;
  color:#e2e8f0;
}
.logo { text-align:center; margin-bottom:28px }
.logo-icon { width:64px; height:64px; margin:0 auto 8px; background:linear-gradient(135deg,#6366f1,#7c3aed); border-radius:16px }
/* 替换为 <img src="logo.png"> 即可 */
.logo h1 { font-size:26px; margin:4px 0 6px;
  background:linear-gradient(90deg,#818cf8,#c084fc);
  -webkit-background-clip:text; -webkit-text-fill-color:transparent;
}
.logo p { color:#94a3b8; font-size:14px }
.field { margin-bottom:16px }
.field label { display:block; font-size:13px; color:#94a3b8; margin-bottom:5px }
.field input {
  display:block; width:100%; padding:11px 14px;
  border:1px solid #334155; border-radius:10px;
  background:rgba(15,23,42,.8); color:#f1f5f9;
  font-size:15px; outline:none;
  transition:border-color .25s,box-shadow .25s;
}
.field input:focus { border-color:#6366f1; box-shadow:0 0 0 3px rgba(99,102,241,.15) }
.field input:disabled { opacity:.5 }
.btn-primary {
  width:100%; padding:12px; border:none; border-radius:10px;
  background:linear-gradient(135deg,#6366f1,#7c3aed);
  color:#fff; font-size:16px; font-weight:600;
  cursor:pointer; transition:all .25s; margin-top:6px;
  display:flex; align-items:center; justify-content:center; gap:8px;
}
.btn-primary:hover:not(:disabled) {
  transform:translateY(-1px); box-shadow:0 4px 15px rgba(99,102,241,.4);
}
.btn-primary:disabled { opacity:.6; cursor:not-allowed }
.spinner {
  width:18px; height:18px;
  border:2px solid rgba(255,255,255,.3);
  border-top-color:#fff; border-radius:50%;
  animation:spin .6s linear infinite;
}
@keyframes spin { to { transform:rotate(360deg) } }
.error-msg {
  background:rgba(220,38,38,.2); border:1px solid rgba(220,38,38,.4);
  color:#fecaca; padding:10px 14px; border-radius:10px;
  font-size:13px; margin-bottom:16px; text-align:center;
}
.fade-enter-active,.fade-leave-active { transition:opacity .3s }
.fade-enter-from,.fade-leave-to { opacity:0 }
</style>
