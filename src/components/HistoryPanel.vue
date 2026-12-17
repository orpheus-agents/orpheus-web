<script setup lang="ts">
import { toRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { RefreshCw } from 'lucide-vue-next'
import { useHistory } from '../composables/useHistory'
import { entity } from '../events/history'
import HistoryRow from './HistoryRow.vue'
import PageState from './PageState.vue'
import EmptyState from './EmptyState.vue'
// `actions` is the header slot of the run panel; the active tab shows its stream state there.
const props = defineProps<{ sid: string; rid: string; active: boolean; actions: HTMLElement | null }>()
const emit = defineEmits<{ changed: [] }>()
const { t } = useI18n()
const { items, loading, loadingMore, disconnected, error, next, trimmed, more, refresh } = useHistory(
  toRef(props, 'sid'),
  toRef(props, 'rid'),
  () => emit('changed'),
)
</script>
<template>
  <div>
    <Teleport v-if="active && actions" :to="actions">
      <div class="flex items-center gap-3 font-mono text-xs text-muted" role="status">
        <span class="caps flex items-center gap-2" :class="disconnected ? 'text-muted' : 'font-semibold text-accent-ink'"><span class="marker" :class="disconnected ? 'border border-muted' : 'bg-accent'" aria-hidden="true" /><span :class="{ 'max-sm:sr-only': !disconnected }">{{
          disconnected ? t('common.reconnecting') : t('history.live')
        }}</span></span><button class="icon-button" :aria-label="t('common.refresh')" @click="refresh">
          <RefreshCw class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </Teleport>
    <p v-if="trimmed" class="border-b border-line bg-surface-subtle px-6 py-3 text-xs text-muted">{{ t('history.windowHint') }}</p>
    <PageState v-if="loading || (error && !items.length)" class="border-0" :loading="loading" :error="error" @retry="refresh" />
    <EmptyState v-else-if="!items.length" :title="t('history.empty')" />
    <HistoryRow v-for="item in items" :key="entity(item).id" :item="item" />
    <div v-if="next" class="flex flex-col items-center gap-2 border-t border-line p-4">
      <p v-if="error" class="text-xs text-danger-ink" role="alert">{{ t('common.requestFailed') }}</p>
      <button class="button" :disabled="loadingMore" @click="more">{{ t('history.more') }}</button>
    </div>
  </div>
</template>
