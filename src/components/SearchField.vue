<script setup lang="ts">
import { Search } from 'lucide-vue-next'
/** Filters a list while typing; Enter applies the text at once. */
const query = defineModel<string>({ required: true })
defineProps<{ label: string }>()
defineEmits<{ search: [] }>()
</script>
<template>
  <form class="relative w-full sm:w-96" role="search" @submit.prevent="$emit('search')">
    <Search class="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" aria-hidden="true" />
    <input v-model="query" type="search" class="field pl-9" :placeholder="label" :aria-label="label">
  </form>
</template>
