<script setup lang="ts">
import ServiceEditor from '../components/ServiceEditor.vue'
defineProps<{ id?: string }>()
</script>
<template>
  <ServiceEditor :id="id" :key="id" />
</template>
