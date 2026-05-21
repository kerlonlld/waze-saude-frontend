import { createRouter, createWebHistory } from 'vue-router'
import PacienteView from '../views/PacienteView.vue'
import PainelUbsView from '../views/PainelUbsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'paciente', component: PacienteView },
    { path: '/painel/:unidadeId', name: 'painel', component: PainelUbsView, props: true }
  ]
})

export default router