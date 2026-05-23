<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Swal from 'sweetalert2'
import { useCategoryStore } from '../stores/categoryStore'
import { useProductStore } from '../stores/productStore'

const route = useRoute()
const router = useRouter()
const categoryStore = useCategoryStore()
const productStore = useProductStore()
const serverError = ref('')

const productId = computed(() => route.params.id)
const isEditMode = computed(() => Boolean(productId.value))

const form = reactive({
  name: '',
  description: '',
  price: '',
  stock: '',
  category_id: '',
})

const errors = reactive({
  name: '',
  price: '',
  stock: '',
  category_id: '',
})

const hasErrors = computed(() => Object.values(errors).some(Boolean))

const validate = () => {
  errors.name = form.name.trim() ? '' : 'El nombre es obligatorio.'
  errors.price = Number(form.price) > 0 ? '' : 'El precio debe ser numerico y mayor que 0.'
  errors.stock = Number.isInteger(Number(form.stock)) && Number(form.stock) >= 0
    ? ''
    : 'El stock debe ser un numero entero igual o mayor que 0.'
  errors.category_id = form.category_id ? '' : 'Debes seleccionar una categoria.'

  return !hasErrors.value
}

const assignForm = (product) => {
  form.name = product.name || ''
  form.description = product.description || ''
  form.price = product.price || ''
  form.stock = product.stock ?? ''
  form.category_id = product.category_id || ''
}

const resetForm = () => {
  form.name = ''
  form.description = ''
  form.price = ''
  form.stock = ''
  form.category_id = ''
}

const submit = async () => {
  serverError.value = ''

  if (!validate()) {
    return
  }

  const payload = {
    ...form,
    price: Number(form.price),
    stock: Number(form.stock),
    category_id: Number(form.category_id),
  }

  try {
    let message = 'Producto creado'

    if (isEditMode.value) {
      await productStore.updateProduct(productId.value, payload)
      message = 'Producto actualizado'
    } else {
      await productStore.createProduct(payload)
      resetForm()
    }

    await Swal.fire({
      icon: 'success',
      title: message,
      text: productStore.successMessage,
      timer: 1800,
      showConfirmButton: false,
    })

    router.push('/products')
  } catch (error) {
    serverError.value = productStore.errorMessage || error.userMessage || 'No se pudo guardar el producto.'

    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: serverError.value,
    })
  }
}

onMounted(async () => {
  await categoryStore.fetchCategories()

  if (isEditMode.value) {
    const product = await productStore.fetchProduct(productId.value)
    assignForm(product)
  }
})
</script>

<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <div class="mb-6">
      <h2 class="text-3xl font-bold">
        {{ isEditMode ? 'Editar producto' : 'Formulario de producto' }}
      </h2>
      <p class="mt-2 text-slate-600">
        Validacion en cliente, estados visuales y envio al API.
      </p>
    </div>

    <div v-if="serverError" class="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
      {{ serverError }}
    </div>

    <div
      v-if="productStore.loading"
      class="mb-4 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sky-800"
    >
      Cargando informacion del producto...
    </div>

    <form class="grid gap-4 md:grid-cols-2" @submit.prevent="submit">
      <label class="block">
        <span class="mb-1 block text-sm font-medium text-slate-700">Nombre</span>
        <input
          v-model="form.name"
          class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-500"
          type="text"
        >
        <small v-if="errors.name" class="text-red-600">{{ errors.name }}</small>
      </label>

      <label class="block">
        <span class="mb-1 block text-sm font-medium text-slate-700">Categoria</span>
        <select
          v-model="form.category_id"
          class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-500"
        >
          <option value="">Selecciona una categoria</option>
          <option
            v-for="category in categoryStore.categories"
            :key="category.id"
            :value="category.id"
          >
            {{ category.name }}
          </option>
        </select>
        <small v-if="errors.category_id" class="text-red-600">{{ errors.category_id }}</small>
      </label>

      <label class="block">
        <span class="mb-1 block text-sm font-medium text-slate-700">Precio</span>
        <input
          v-model="form.price"
          class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-500"
          type="number"
          min="0"
          step="0.01"
        >
        <small v-if="errors.price" class="text-red-600">{{ errors.price }}</small>
      </label>

      <label class="block">
        <span class="mb-1 block text-sm font-medium text-slate-700">Stock</span>
        <input
          v-model="form.stock"
          class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-500"
          type="number"
          min="0"
          step="1"
        >
        <small v-if="errors.stock" class="text-red-600">{{ errors.stock }}</small>
      </label>

      <label class="block md:col-span-2">
        <span class="mb-1 block text-sm font-medium text-slate-700">Descripcion</span>
        <textarea
          v-model="form.description"
          class="min-h-32 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-500"
        />
      </label>

      <div class="flex gap-3 md:col-span-2">
        <button
          class="rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          type="submit"
          :disabled="productStore.saving || categoryStore.loading || productStore.loading"
        >
          {{ productStore.saving ? 'Guardando...' : isEditMode ? 'Actualizar producto' : 'Crear producto' }}
        </button>

        <button
          class="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
          type="button"
          @click="router.push('/products')"
        >
          Cancelar
        </button>
      </div>
    </form>
  </section>
</template>
