<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import AppHeader from './components/AppHeader.vue'
import EmptyState from './components/EmptyState.vue'
import SkeletonBlock from './components/SkeletonBlock.vue'
import ToastList from './components/ToastList.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import { useUnsavedGuard } from './composables/useUnsavedChanges'
import { useAuth } from './composables/useAuth'
import { provideToasts } from './composables/useToasts'
const { t } = useI18n()
const auth = useAuth()
const { asking, answer, confirmLeave } = useUnsavedGuard()
const { toasts, push, clear, dismiss, hold, release } = provideToasts()
async function logout() {
  if (!await confirmLeave()) return
  try {
    await auth.signOut()
    clear('logout')
  } catch {
    push('logout', 'error', t('auth.logoutFailed'))
  }
}
</script>
<template>
  <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface-raised focus:p-3">{{
    t('app.skip')
  }}</a>
  <AppHeader
    :session="auth.session.value"
    :ready="auth.state.value === 'ready'"
    :pending="auth.pending.value"
    @logout="logout"
  />
  <main id="main" class="mx-auto max-w-(--breakpoint-2xl) px-5 py-8 sm:px-8 sm:py-10">
    <RouterView v-if="auth.state.value === 'ready'" />
    <div v-else-if="auth.state.value === 'loading'" class="panel p-8" :aria-label="t('common.loading')">
      <SkeletonBlock height="8rem" />
    </div>
    <div v-else class="panel mx-auto mt-12 max-w-xl" :role="auth.state.value === 'signin' ? undefined : 'alert'">
      <EmptyState :title="t(`auth.${auth.state.value}Title`)" :hint="t(`auth.${auth.state.value}Hint`)">
        <button v-if="auth.state.value === 'signin'" type="button" class="button-primary" @click="auth.login">{{ t('auth.login') }}</button>
        <button v-else-if="auth.state.value !== 'disabled'" type="button" class="button" @click="auth.load">{{ t('common.retry') }}</button>
      </EmptyState>
    </div>
  </main>
  <ConfirmDialog
    :model-value="asking" danger :title="t('catalog.leaveTitle')" :hint="t('catalog.leaveHint')"
    :action="t('catalog.leave')" :cancel="t('catalog.stay')"
    @update:model-value="answer(false)" @confirm="answer(true)"
  />
  <ToastList :toasts="toasts" @dismiss="dismiss" @hold="hold" @release="release" />
</template>
