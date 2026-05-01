const INITIAL_STATE = {
  lessons: [],
  currentLessonId: null,
  currentSlideIndex: 0,
  ui: {
    sidebarOpen: true,
    editorOpen: false,
    focusMode: false,
    theme: 'light'
  }
};

let _state = structuredClone ? structuredClone(INITIAL_STATE) : JSON.parse(JSON.stringify(INITIAL_STATE));
const _listeners = new Set();

function _deepClone(obj) {
  return structuredClone ? structuredClone(obj) : JSON.parse(JSON.stringify(obj));
}

export function getState() {
  return _deepClone(_state);
}

export function setState(partial) {
  const prevState = _deepClone(_state);

  for (const key of Object.keys(partial)) {
    if (key === 'ui' && typeof partial[key] === 'object' && !Array.isArray(partial[key])) {
      _state.ui = { ..._state.ui, ...partial[key] };
    } else {
      _state[key] = partial[key];
    }
  }

  const newState = _deepClone(_state);
  _listeners.forEach(listener => {
    try {
      listener(newState, prevState);
    } catch (e) {
      console.error('Store listener error:', e);
    }
  });
}

export function subscribe(listener) {
  _listeners.add(listener);
  return () => unsubscribe(listener);
}

export function unsubscribe(listener) {
  _listeners.delete(listener);
}

export function resetState() {
  _state = structuredClone ? structuredClone(INITIAL_STATE) : JSON.parse(JSON.stringify(INITIAL_STATE));
  setState({});
}
