import { createRouter, createWebHistory } from 'vue-router'

import Products from '../views/Products.vue'
import Categories from '../views/Categories.vue'
import Dashboard from '../views/Dashboard.vue'


const routes = [
  { path: '/',component:Dashboard},
  {path: '/products',component:Products},
  {path: '/categories',component:Categories},
]


const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
