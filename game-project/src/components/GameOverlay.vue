<template>
  <div class="game-overlay" @click.self="$emit('resume')">
    <div class="overlay-box">
      <h2>{{ overlay.title }}</h2>
      <p>{{ overlay.msg }}</p>
      <div class="btns">
        <button class="btn btn-primary" @click="$emit(isOver?'restart':'resume')">{{ overlay.btn }}</button>
        <button class="btn btn-secondary" @click="$emit('go-home')">🚪 Menu</button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ overlay: Object, isOver: Boolean })
defineEmits(['resume', 'restart', 'go-home'])
</script>

<style scoped>
.game-overlay{position:absolute;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;z-index:10}
.overlay-box{text-align:center;background:rgba(26,26,46,.95);padding:40px 60px;border-radius:15px;border:2px solid #4a90e2}
.overlay-box h2{font-size:2em;margin-bottom:15px;color:#4a90e2}
.overlay-box p{margin-bottom:25px;color:#a0a0a0}
.btns{display:flex;gap:12px;justify-content:center}
.btn{padding:7px 14px;border:none;border-radius:6px;cursor:pointer;font-size:.85em;font-weight:bold;font-family:inherit;white-space:nowrap}
.btn-primary{background:linear-gradient(135deg,#4a90e2,#9055e6);color:#fff}
.btn-primary:hover{transform:translateY(-2px);box-shadow:0 4px 15px rgba(74,144,226,.5)}
.btn-secondary{background:rgba(74,144,226,.2);color:#e0e0e0;border:1px solid rgba(74,144,226,.4)}
.btn-secondary:hover{background:rgba(74,144,226,.4)}
</style>
