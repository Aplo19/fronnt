import { defineStore } from 'pinia'
import api from '../services/api'

export const useProductStore = defineStore('products', {
  state: () => ({
    products: [],
    currentProduct: null,
    loading: false,
    saving: false,
    successMessage: '',
    errorMessage: '',
  }),
  actions: {
    clearMessages() {
      this.successMessage = ''
      this.errorMessage = ''
    },
    async fetchProducts() {
      this.loading = true
      this.errorMessage = ''

      try {
        const response = await api.get('/products')
        this.products = response.data.data
        this.successMessage = response.data.message || 'Productos cargados correctamente.'
      } catch (error) {
        this.errorMessage = error.userMessage || 'No se pudieron obtener los productos.'
      } finally {
        this.loading = false
      }
    },
    async fetchProduct(id) {
      this.loading = true
      this.errorMessage = ''

      try {
        const response = await api.get(`/products/${id}`)
        this.currentProduct = response.data.data
        return response.data.data
      } catch (error) {
        this.errorMessage = error.userMessage || 'No se pudo obtener el producto.'
        throw error
      } finally {
        this.loading = false
      }
    },
    async createProduct(payload) {
      this.saving = true
      this.errorMessage = ''

      try {
        const response = await api.post('/products', payload)
        this.successMessage = response.data.message || 'Producto creado correctamente.'
        return response.data.data
      } catch (error) {
        this.errorMessage = error.userMessage || 'No se pudo crear el producto.'
        throw error
      } finally {
        this.saving = false
      }
    },
    async updateProduct(id, payload) {
      this.saving = true
      this.errorMessage = ''

      try {
        const response = await api.put(`/products/${id}`, payload)
        this.successMessage = response.data.message || 'Producto actualizado correctamente.'
        return response.data.data
      } catch (error) {
        this.errorMessage = error.userMessage || 'No se pudo actualizar el producto.'
        throw error
      } finally {
        this.saving = false
      }
    },
    async deleteProduct(id) {
      this.saving = true
      this.errorMessage = ''

      try {
        const response = await api.delete(`/products/${id}`)
        this.products = this.products.filter((product) => product.id !== id)
        this.successMessage = response.data.message || 'Producto eliminado correctamente.'
      } catch (error) {
        this.errorMessage = error.userMessage || 'No se pudo eliminar el producto.'
        throw error
      } finally {
        this.saving = false
      }
    },
  },
})
