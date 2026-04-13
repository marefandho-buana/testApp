import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/homeView.vue'
import ClientView from '../views/clientView.vue'
import receivableView from '@/views/receivableView.vue'
import ReceivableCardView from '@/views/ReceivableCardView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/client',
      name: 'client',
      component: ClientView,
    },
    {
      path: '/transaction',
      name: 'transaction',
      component: () => import('@/views/TransactionView.vue'),
    },
     {
      path: '/receivable',
      name: 'receivable',
      component: receivableView,
    },
    {
      path: '/receivable-card',
      name: 'receivable-card',
      component: ReceivableCardView,
    },
  ],
})

export default router