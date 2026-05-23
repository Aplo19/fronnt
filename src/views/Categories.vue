<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import Swal from 'sweetalert2'
import { useCategoryStore } from '../stores/categoryStore'

const store = useCategoryStore()
const editingId = ref(null)

const form = reactive({
  name: '',
})

const error = ref('')
const isEditing = computed(() => editingId.value !== null)

const resetForm = () => {
  form.name = ''
  editingId.value = null
  error.value = ''
}

const validate = () => {
  error.value = form.name.trim() ? '' : 'El nombre es obligatorio.'
  return !error.value
}

const startEdit = (category) => {
  editingId.value = category.id
  form.name = category.name
  error.value = ''
}

const submit = async () => {
  if (!validate()) {
    return
  }

  try {
    if (isEditing.value) {
      await store.updateCategory(editingId.value, { name: form.name })
    } else {
      await store.createCategory({ name: form.name })
    }

    await store.fetchCategories()

    await Swal.fire({
      icon: 'success',
      title: isEditing.value ? 'Categoria actualizada' : 'Categoria creada',
      text: store.successMessage,
      timer: 1500,
      showConfirmButton: false,
    })

    resetForm()
  } catch (requestError) {
    error.value = store.errorMessage || requestError.userMessage || 'No se pudo guardar la categoria.'

    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: error.value,
    })
  }
}

const removeCategory = async (category) => {
  const result = await Swal.fire({
    icon: 'warning',
    title: 'Eliminar categoria',
    text: `Se eliminara "${category.name}".`,
    showCancelButton: true,
    confirmButtonText: 'Eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#dc2626',
  })

  if (!result.isConfirmed) {
    return
  }

  try {
    await store.deleteCategory(category.id)
    await Swal.fire({
      icon: 'success',
      title: 'Categoria eliminada',
      text: store.successMessage,
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (requestError) {
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: store.errorMessage || requestError.userMessage || 'No se pudo eliminar la categoria.',
    })
  }
}

onMounted(() => {
  store.fetchCategories()
})
</script>

<template>
  <section class="space-y-6">
    <div class="grid gap-6 lg:grid-cols-[320px,1fr]">
      <article class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 class="text-2xl font-bold">
          {{ isEditing ? 'Editar categoria' : 'Nueva categoria' }}
        </h2>
        <p class="mt-2 text-sm text-slate-600">
          Gestion rapida de categorias para el CRUD.
        </p>

        <div v-if="error" class="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {{ error }}
        </div>

        <form class="mt-4 space-y-4" @submit.prevent="submit">
          <label class="block">
            <span class="mb-1 block text-sm font-medium text-slate-700">Nombre</span>
            <input
              v-model="form.name"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-500"
              type="text"
            >
          </label>

          <div class="flex gap-3">
            <button
              class="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              type="submit"
              :disabled="store.saving"
            >
              {{ store.saving ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear' }}
            </button>

            <button
              v-if="isEditing"
              class="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
              type="button"
              @click="resetForm"
            >
              Cancelar
            </button>
          </div>
        </form>
      </article>

      <div class="space-y-6">
        <div>
          <h2 class="text-3xl font-bold">Listado de categorias</h2>
          <p class="mt-2 text-slate-600">Crear, editar y eliminar categorias desde una sola vista.</p>
        </div>

        <div v-if="store.loading" class="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sky-800">
          Cargando categorias...
        </div>

        <div v-if="store.errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {{ store.errorMessage }}
        </div>

        <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <article
            v-for="category in store.categories"
            :key="category.id"
            class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h3 class="text-lg font-semibold text-slate-900">{{ category.name }}</h3>
            <p class="mt-2 text-sm text-slate-500">
              Productos asociados: {{ category.products_count ?? 0 }}
            </p>

            <div class="mt-4 flex gap-3">
              <button
                class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                type="button"
                @click="startEdit(category)"
              >
                Editar
              </button>
              <button
                class="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                type="button"
                @click="removeCategory(category)"
              >
                Eliminar
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
