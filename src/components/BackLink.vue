<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'
import type { RouteLocationRaw } from 'vue-router'
defineProps<{ to: RouteLocationRaw }>()
</script>
<template>
  <RouterLink :to="to" class="caps flex items-center gap-2 text-muted hover:text-ink">
    <ArrowLeft class="h-4 w-4 shrink-0" aria-hidden="true" /><slot />
  </RouterLink>
</template>
