import { createRouter, createWebHistory } from 'vue-router'

import Products from '../views/Products.vue'
import Categories from '../views/Categories.vue'
import Dashboard from '../views/Dashboard.vue'
import ProductForm from '../views/ProductForm.vue'


const routes = [
  { path: '/',component:Dashboard},
  {path: '/products',component:Products},
  {path: '/products/create',component:ProductForm},
  {path: '/products/:id/edit',component:ProductForm},
  {path: '/categories',component:Categories},
]


const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
