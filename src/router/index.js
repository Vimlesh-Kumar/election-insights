import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '../views/DashboardView.vue'
import ConstituencyView from '../views/ConstituencyView.vue'
import PartyView from '../views/PartyView.vue'
import TrendsView from '../views/TrendsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'dashboard', component: DashboardView },
    { path: '/constituency', name: 'constituency', component: ConstituencyView },
    { path: '/parties', name: 'parties', component: PartyView },
    { path: '/trends', name: 'trends', component: TrendsView },
  ],
})

export default router
