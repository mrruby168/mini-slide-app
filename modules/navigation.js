import { getState, setState } from './store.js';
import { getLessonById } from './library_loader.js';

export function nextSlide() {
  const state = getState();
  const lesson = getLessonById(state.currentLessonId);
  if (!lesson || !lesson.slides) return;

  const maxIndex = lesson.slides.length - 1;
  if (state.currentSlideIndex < maxIndex) {
    setState({ currentSlideIndex: state.currentSlideIndex + 1 });
  }
}

export function prevSlide() {
  const state = getState();
  if (state.currentSlideIndex > 0) {
    setState({ currentSlideIndex: state.currentSlideIndex - 1 });
  }
}

export function goToSlide(index) {
  const state = getState();
  const lesson = getLessonById(state.currentLessonId);
  if (!lesson || !lesson.slides) return;

  const safeIndex = Math.max(0, Math.min(index, lesson.slides.length - 1));
  setState({ currentSlideIndex: safeIndex });
}
