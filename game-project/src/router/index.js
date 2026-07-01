import { createRouter, createWebHistory } from 'vue-router'
import LobbyView from '../views/LobbyView.vue'
import GameView from '../views/GameView.vue'
import AuthView from '../views/AuthView.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: AuthView },
    { path: '/',      name: 'home',  component: LobbyView },
    { path: '/game',  name: 'game',  component: GameView }
  ]
})
