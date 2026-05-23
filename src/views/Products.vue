<script setup>
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import Swal from 'sweetalert2'
import { useProductStore } from '../stores/productStore'

const store = useProductStore()

const removeProduct = async (product) => {
  const result = await Swal.fire({
    icon: 'warning',
    title: 'Eliminar producto',
    text: `Se eliminara "${product.name}".`,
    showCancelButton: true,
    confirmButtonText: 'Eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#dc2626',
  })

  if (!result.isConfirmed) {
    return
  }

  try {
    await store.deleteProduct(product.id)
    await Swal.fire({
      icon: 'success',
      title: 'Producto eliminado',
      text: store.successMessage,
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (error) {
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: store.errorMessage || error.userMessage || 'No se pudo eliminar el producto.',
    })
  }
}

onMounted(() => {
  store.fetchProducts()
})
</script>

<template>
  <section class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-bold">Listado de productos</h2>
        <p class="text-sm text-slate-600">CRUD completo conectado al API REST.</p>
      </div>
      <div class="flex gap-3">
        <button
          class="rounded-lg bg-sky-600 px-4 py-2 font-semibold text-white hover:bg-sky-700"
          type="button"
          @click="store.fetchProducts"
        >
          Recargar
        </button>
        <RouterLink
          class="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800"
          to="/products/create"
        >
          Nuevo producto
        </RouterLink>
      </div>
    </div>

    <div v-if="store.loading" class="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sky-800">
      Cargando productos...
    </div>

    <div
      v-if="store.errorMessage"
      class="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
    >
      {{ store.errorMessage }}
    </div>

    <div
      v-if="store.successMessage && !store.loading && !store.errorMessage"
      class="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700"
    >
      {{ store.successMessage }}
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <article
        v-for="product in store.products"
        :key="product.id"
        class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div class="flex items-start justify-between gap-4">
          <div>
            <h3 class="text-lg font-semibold">{{ product.name }}</h3>
            <p class="mt-1 text-sm text-slate-600">
              {{ product.description || 'Sin descripcion registrada.' }}
            </p>
          </div>
          <span class="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
            S/ {{ product.price }}
          </span>
        </div>

        <div class="mt-4 flex items-center justify-between text-sm text-slate-500">
          <span>Stock: {{ product.stock ?? 0 }}</span>
          <span>Categoria: {{ product.category?.name || 'Sin categoria' }}</span>
        </div>

        <div class="mt-4 flex gap-3">
          <RouterLink
            :to="`/products/${product.id}/edit`"
            class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Editar
          </RouterLink>
          <button
            class="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            type="button"
            @click="removeProduct(product)"
          >
            Eliminar
          </button>
        </div>
      </article>
    </div>
  </section>
</template>
