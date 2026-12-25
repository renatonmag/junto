/**
 * Saves `source` once it has gone `delay` ms without a change, and before
 * leaving the page. Call it in a component inside the page.
 */
export function useAutosave<T extends object>(source: Ref<T>, save: (value: T) => Promise<unknown>, delay = 400) {
  const status = ref<'saved' | 'saving' | 'error'>('saved')
  const error = shallowRef<unknown>()

  let dirty = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let running: Promise<void> = Promise.resolve()

  async function run() {
    dirty = false
    status.value = 'saving'
    try {
      await save({ ...source.value })
      if (!dirty) status.value = 'saved'
    } catch (cause) {
      // A newer change is about to be saved, and includes this one
      if (dirty) return
      dirty = true
      error.value = cause
      status.value = 'error'
    }
  }

  /** Saves pending changes now, and resolves when every save has finished. */
  function flush() {
    clearTimeout(timer)
    // One save at a time, so an older value never overwrites a newer one
    running = running.then(() => dirty ? run() : undefined)
    return running
  }

  watch(source, () => {
    dirty = true
    status.value = 'saving'
    clearTimeout(timer)
    timer = setTimeout(flush, delay)
  }, { deep: true, flush: 'sync' })

  // Waiting lets the next page load what was just saved. When offline a save
  // never finishes, so don't wait for long
  onBeforeRouteLeave(async () => {
    await Promise.race([flush(), new Promise(resolve => setTimeout(resolve, 2000))])
    return status.value === 'saved' || window.confirm('Your latest changes are not saved. Leave anyway?')
  })

  function onBeforeUnload(event: BeforeUnloadEvent) {
    if (status.value === 'saved') return
    flush()
    event.preventDefault()
  }
  onMounted(() => window.addEventListener('beforeunload', onBeforeUnload))
  onBeforeUnmount(() => {
    clearTimeout(timer)
    window.removeEventListener('beforeunload', onBeforeUnload)
  })

  return { status, error, flush }
}
