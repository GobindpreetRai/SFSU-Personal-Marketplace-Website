const state = { total: 0, perConvo: {} };

export function incrementConvo(convoId) {
  state.total++;
  state.perConvo[convoId] = (state.perConvo[convoId] || 0) + 1;
}

export function clearConvo(convoId, count) {
  state.total = Math.max(0, state.total - count);
  state.perConvo[convoId] = 0;
}

export function getTotal() { return state.total; }
export function getPerConvo() { return { ...state.perConvo }; }
export function resetTotal(val) { state.total = val; }
