<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ActiveBadge from './ActiveBadge.vue'
import ConfirmDialog from './ConfirmDialog.vue'
/** Activity and deletion of a record. Without `active` the record can only be deleted. */
// The explicit null keeps an absent `active` from being cast to false.
const props = withDefaults(defineProps<{
  kind: 'accounts' | 'profiles' | 'templates' | 'services'
  name: string
  active?: boolean | null
  pending: boolean
  warning?: string
}>(), { active: null, warning: undefined })
const emit = defineEmits<{ toggle: [active: boolean]; remove: [] }>()
const { t } = useI18n()
const disabling = ref(false)
const deleting = ref(false)
// The result is on the page or in a toast, and a modal would cover both.
watch(() => props.pending, (pending) => { if (!pending) disabling.value = deleting.value = false })
</script>
<template>
  <section class="panel flex flex-col gap-4 p-5">
    <template v-if="typeof active === 'boolean'">
      <ActiveBadge class="self-start" :active="active" />
      <p class="text-sm text-muted">{{ t(`${kind}.activeHint`) }}</p>
    </template>
    <p v-else class="text-sm text-muted">{{ t(`${kind}.deleteHint`) }}</p>
    <div class="flex flex-wrap gap-3">
      <button v-if="typeof active === 'boolean'" type="button" class="button" :disabled="pending" @click="active ? disabling = true : emit('toggle', true)">
        {{ t(active ? 'templates.disable' : 'templates.enable') }}
      </button>
      <button type="button" class="button-danger" :disabled="pending" @click="deleting = true">{{ t('templates.delete') }}</button>
    </div>
    <ConfirmDialog
      v-if="typeof active === 'boolean'"
      v-model="disabling" :title="t(`${kind}.disableTitle`, { name })" :hint="t(`${kind}.disableHint`)"
      :action="t('templates.disable')" :pending="pending" @confirm="emit('toggle', false)"
    />
    <ConfirmDialog
      v-model="deleting" danger :title="t(`${kind}.deleteTitle`, { name })" :hint="t(`${kind}.deleteHint`)" :warning="warning"
      :action="t('templates.confirm')" :pending="pending" @confirm="emit('remove')"
    />
  </section>
</template>
