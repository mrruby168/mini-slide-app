import { getState, setState, subscribe } from '../modules/store.js';
import { getLessons } from '../modules/library_loader.js';

let _callbacks = {};
let _container = null;

export function initSidebar(container, callbacks = {}) {
  _callbacks = callbacks;
  _container = container;

  if (!container) return;

  render();

  subscribe((state) => {
    render();
  });
}

function render() {
  if (!_container) return;
  const state = getState();
  const topics = getLessons();
  const currentId = state.currentLessonId;
  const isDark = state.ui.theme === 'dark';

  _container.innerHTML = `
    <div class="sidebar-header">
      <div class="brand">
        <span class="brand-icon">📚</span>
        <h2>Slide Learning</h2>
      </div>
      <div class="header-actions">
        <button id="btn-theme" class="btn-icon" title="Toggle theme">${isDark ? '☀️' : '🌙'}</button>
        <button id="btn-new-lesson" class="btn-icon" title="New Lesson">+</button>
      </div>
    </div>
    <div class="sidebar-content">
      ${topics.length === 0 ? '<p class="empty-msg">No lessons yet</p>' : 
        topics.map(topic => renderTopic(topic, currentId)).join('')}
    </div>
    <div class="sidebar-footer">
      <button id="btn-toggle-focus" class="btn-text">
        ${state.ui.focusMode ? 'Exit Focus' : 'Focus Mode'}
      </button>
    </div>
  `;

  attachListeners();
}

function renderTopic(topic, currentId) {
  if (!topic.lessons || topic.lessons.length === 0) return '';
  return `
    <div class="topic-group">
      <h3 class="topic-name">${capitalize(topic.name)}</h3>
      <ul class="lesson-list">
        ${topic.lessons.map(lesson => `
          <li class="lesson-item ${lesson.id === currentId ? 'active' : ''}" 
              data-id="${lesson.id}">
            <span class="lesson-title">${escapeHtml(lesson.title)}</span>
            <span class="lesson-meta">${lesson.slides?.length || 0} slides</span>
          </li>
        `).join('')}
      </ul>
    </div>
  `;
}

function attachListeners() {
  _container.querySelectorAll('.lesson-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = item.dataset.id;
      if (_callbacks.onLessonSelect) _callbacks.onLessonSelect(id);
    });
  });

  const btnNew = _container.querySelector('#btn-new-lesson');
  if (btnNew) {
    btnNew.addEventListener('click', () => {
      setState({ ui: { ...getState().ui, editorOpen: true } });
      if (_callbacks.onNewLesson) _callbacks.onNewLesson();
    });
  }

  const btnFocus = _container.querySelector('#btn-toggle-focus');
  if (btnFocus) {
    btnFocus.addEventListener('click', () => {
      const ui = getState().ui;
      setState({ ui: { ...ui, focusMode: !ui.focusMode } });
    });
  }

  const btnTheme = _container.querySelector('#btn-theme');
  if (btnTheme) {
    btnTheme.addEventListener('click', () => {
      const ui = getState().ui;
      const newTheme = ui.theme === 'dark' ? 'light' : 'dark';
      setState({ ui: { ...ui, theme: newTheme } });
    });
  }
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(text) {
  if (typeof text !== 'string') return String(text);
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
