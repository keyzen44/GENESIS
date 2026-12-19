// Imperative bridge to the <PageCurtain /> component (animated page transitions).
let api = null

export const curtain = {
  register(next) {
    api = next
  },
  unregister(current) {
    if (api === current) api = null
  },
  ready: () => api !== null,
  cover: (label) => (api ? api.cover(label) : Promise.resolve()),
  reveal: () => (api ? api.reveal() : Promise.resolve()),
}
