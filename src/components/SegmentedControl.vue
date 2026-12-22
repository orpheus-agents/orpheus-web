<script setup lang="ts" generic="T extends string">
/** Switches a list between a few exclusive views. */
defineProps<{ label: string; options: readonly { value: T; label: string }[] }>()
const model = defineModel<T>({ required: true })
</script>
<template>
  <div class="segmented-control" role="group" :aria-label="label">
    <button
      v-for="option in options" :key="option.value" type="button" class="caps px-4 font-semibold transition sm:px-5"
      :class="model === option.value ? 'bg-ink text-surface' : 'text-muted hover:text-ink'" :aria-pressed="model === option.value" @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>
