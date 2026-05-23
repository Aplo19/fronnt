<template>
    <div class="p-6">
        <h1 class="text-2xl font-bold mb-4">Products</h1>
        <button @click="load" class="bg-blue-500 text-white px-4 py-2 rounded">Cargar productos</button>
        <div v-if="store.loading" class="mt-4">Cargando...</div>
        <ul v-else class="mt-4">
            <li v-for="p in store.products" :key="p.id">
                {{ p.name }} - S/. {{ p.price }}
            </li>
        </ul>
    </div>
</template>
<script setup>
import { useProductStore } from '../stores/productStore';
const store = useProductStore();
const load = () => {
    store.fetchProducts();
}   
</script>
