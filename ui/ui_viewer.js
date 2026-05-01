import { getState, setState, subscribe } from '../modules/store.js';
import { getCurrentSlide, getCurrentLesson } from '../modules/slide_engine.js';
import { nextSlide, prevSlide, goToSlide } from '../modules/navigation.js';
import { renderSlide } from '../modules/renderer.js';

let _container = null;

export function initViewer(container) {
  _container = container;
  if (!container) return;

  render();

  subscribe((state, prevState) => {
    const lessonChanged = state.currentLessonId !== prevState?.currentLessonId;
    const indexChanged = state.currentSlideIndex !== prevState?.currentSlideIndex;
    const uiChanged = state.ui.focusMode !== prevState?.ui.focusMode || 
                      state.ui.editorOpen !== prevState?.ui.editorOpen;

    if (lessonChanged || indexChanged || uiChanged) {
      render();
    }
  });

  document.addEventListener('keydown', handleKeydown);
}

function handleKeydown(e) {
  const state = getState();
  if (!state.currentLessonId) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
    e.preventDefault();
    nextSlide();
  } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    e.preventDefault();
    prevSlide();
  } else if (e.key === 'Escape') {
    if (state.ui.focusMode) {
      setState({ ui: { ...state.ui, focusMode: false } });
    } else if (state.ui.editorOpen) {
      setState({ ui: { ...state.ui, editorOpen: false } });
    }
  } else if (e.key === 'f' && !e.ctrlKey && !e.metaKey) {
    setState({ ui: { ...state.ui, focusMode: !state.ui.focusMode } });
  }
}

function render() {
  if (!_container) return;
  const state = getState();
  const slideData = getCurrentSlide();

  if (!slideData) {
    _container.innerHTML = renderEmpty();
    attachEmptyListeners();
    return;
  }

  const { slide, index, total, lesson } = slideData;

  _container.innerHTML = `
    <div class="viewer-header">
      <div class="lesson-info">
        <span class="topic-badge">${capitalize(lesson.topic)}</span>
        <h2 class="lesson-title">${escapeHtml(lesson.title)}</h2>
      </div>
      <div class="viewer-actions">
        <button id="btn-editor" class="btn-icon" title="Toggle Editor">✏️</button>
        <button id="btn-fullscreen" class="btn-icon" title="Fullscreen (F)">⛶</button>
      </div>
    </div>
    <div class="slide-container">
      <button id="btn-prev" class="nav-btn nav-prev" ${index === 0 ? 'disabled' : ''}>‹</button>
      <div class="slide-wrapper">
        ${renderSlide(slide)}
      </div>
      <button id="btn-next" class="nav-btn nav-next" ${index === total - 1 ? 'disabled' : ''}>›</button>
    </div>
    <div class="viewer-footer">
      <div class="slide-counter">${index + 1} / ${total}</div>
      <div class="slide-dots">
        ${Array.from({ length: total }, (_, i) => `
          <span class="dot ${i === index ? 'active' : ''}" data-index="${i}" title="Go to slide ${i + 1}"></span>
        `).join('')}
      </div>
      <div class="slide-type">${slide.type.toUpperCase()}</div>
    </div>
  `;

  attachListeners();
}

function renderEmpty() {
  return `
    <div class="viewer-empty">
      <div class="empty-state">
        <div class="empty-icon">📖</div>
        <h1>Mini Slide Learning</h1>
        <p>Select a lesson from the sidebar to begin</p>
        <div class="shortcuts">
          <span><kbd>←</kbd> <kbd>→</kbd> Navigate</span>
          <span><kbd>F</kbd> Focus mode</span>
          <span><kbd>N</kbd> New lesson</span>
        </div>
      </div>
    </div>
  `;
}

function attachListeners() {
  const btnPrev = _container.querySelector('#btn-prev');
  const btnNext = _container.querySelector('#btn-next');
  const btnEditor = _container.querySelector('#btn-editor');
  const btnFullscreen = _container.querySelector('#btn-fullscreen');
  const dots = _container.querySelectorAll('.dot');

  if (btnPrev) btnPrev.addEventListener('click', () => prevSlide());
  if (btnNext) btnNext.addEventListener('click', () => nextSlide());

  if (btnEditor) {
    btnEditor.addEventListener('click', () => {
      const ui = getState().ui;
      setState({ ui: { ...ui, editorOpen: !ui.editorOpen } });
    });
  }

  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', toggleFullscreen);
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.dataset.index, 10);
      goToSlide(idx);
    });
  });
}

function attachEmptyListeners() {
  // No special listeners needed for empty state
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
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
