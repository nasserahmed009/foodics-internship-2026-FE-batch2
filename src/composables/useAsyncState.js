import { reactive, toRefs } from 'vue'

export function useAsyncState(asyncFn) {
  const state = reactive({
    data: null,
    loading: false,
    error: null,
  })

  const run = async (...args) => {
    state.loading = true
    state.error = null
    try {
      state.data = await asyncFn(...args)
      return state.data
    } catch (err) {
      state.error = err
      throw err
    } finally {
      state.loading = false
    }
  }

  return { ...toRefs(state), run }
}
