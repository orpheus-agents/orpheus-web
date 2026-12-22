import { computed, ref, watch, type Ref } from 'vue'

/** Form fields of a record. A refresh replaces them only while nobody has started editing. */
export function useDraft<R, T extends object>(record: () => R, fields: (record: R) => T) {
  const form = ref(fields(record())) as Ref<T>
  const baseline = ref(JSON.stringify(form.value))
  const dirty = computed(() => JSON.stringify(form.value) !== baseline.value)
  function reset(next: R = record()) {
    form.value = fields(next)
    baseline.value = JSON.stringify(form.value)
  }
  watch([() => JSON.stringify(fields(record())), dirty], ([next, editing]) => {
    if (next === baseline.value) return
    if (!editing) reset()
    else if (next === JSON.stringify(form.value)) baseline.value = next
  })
  return { form, dirty, reset }
}
