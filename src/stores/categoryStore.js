import { defineStore } from 'pinia'
import api from '../services/api'

export const useCategoryStore = defineStore('categories', {
  state: () => ({
    categories: [],
    loading: false,
    saving: false,
    errorMessage: '',
    successMessage: '',
  }),
  actions: {
    clearMessages() {
      this.errorMessage = ''
      this.successMessage = ''
    },
    async fetchCategories() {
      this.loading = true
      this.errorMessage = ''

      try {
        const response = await api.get('/categories')
        this.categories = response.data.data
        this.successMessage = response.data.message || 'Categorias cargadas correctamente.'
      } catch (error) {
        this.errorMessage = error.userMessage || 'No se pudieron obtener las categorias.'
      } finally {
        this.loading = false
      }
    },
    async createCategory(payload) {
      this.saving = true
      this.errorMessage = ''

      try {
        const response = await api.post('/categories', payload)
        this.successMessage = response.data.message || 'Categoria creada correctamente.'
        return response.data.data
      } catch (error) {
        this.errorMessage = error.userMessage || 'No se pudo crear la categoria.'
        throw error
      } finally {
        this.saving = false
      }
    },
    async updateCategory(id, payload) {
      this.saving = true
      this.errorMessage = ''

      try {
        const response = await api.put(`/categories/${id}`, payload)
        this.successMessage = response.data.message || 'Categoria actualizada correctamente.'
        return response.data.data
      } catch (error) {
        this.errorMessage = error.userMessage || 'No se pudo actualizar la categoria.'
        throw error
      } finally {
        this.saving = false
      }
    },
    async deleteCategory(id) {
      this.saving = true
      this.errorMessage = ''

      try {
        const response = await api.delete(`/categories/${id}`)
        this.categories = this.categories.filter((category) => category.id !== id)
        this.successMessage = response.data.message || 'Categoria eliminada correctamente.'
      } catch (error) {
        this.errorMessage = error.userMessage || 'No se pudo eliminar la categoria.'
        throw error
      } finally {
        this.saving = false
      }
    },
  },
})
