import { getState, setState, subscribe } from '../modules/store.js';

const LAYOUT_HTML = `
  <div id="app-layout" class="app-layout">
    <aside id="sidebar" class="sidebar"></aside>
    <main id="viewer" class="viewer"></main>
    <aside id="editor" class="editor-panel hidden"></aside>
  </div>
`;

export function initLayout() {
  const root = document.getElementById('app') || document.body;
  root.innerHTML = LAYOUT_HTML;

  subscribe((state) => {
    updateLayout(state.ui);
  });

  updateLayout(getState().ui);
}

function updateLayout(ui) {
  const layout = document.getElementById('app-layout');
  const editor = document.getElementById('editor');
  const sidebar = document.getElementById('sidebar');
  const html = document.documentElement;

  if (!layout) return;

  layout.classList.toggle('sidebar-closed', !ui.sidebarOpen);
  layout.classList.toggle('editor-open', ui.editorOpen);
  layout.classList.toggle('focus-mode', ui.focusMode);

  if (sidebar) {
    if (!ui.sidebarOpen) sidebar.classList.add('hidden');
    else sidebar.classList.remove('hidden');
  }
  if (editor) {
    if (!ui.editorOpen) editor.classList.add('hidden');
    else editor.classList.remove('hidden');
  }

  // Theme
  html.setAttribute('data-theme', ui.theme || 'light');
}

export function getContainers() {
  return {
    sidebar: document.getElementById('sidebar'),
    viewer: document.getElementById('viewer'),
    editor: document.getElementById('editor')
  };
}
