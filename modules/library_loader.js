import { loadLessons as loadLocalLessons } from './storage.js';

let _staticLibrary = null;
let _combinedLessons = [];

export async function loadLibrary() {
  try {
    const response = await fetch('./data/library.json');
    if (!response.ok) throw new Error('Failed to load library.json');
    _staticLibrary = await response.json();
  } catch (e) {
    console.warn('No static library found, using local only', e);
    _staticLibrary = { topics: [] };
  }

  const localLessons = loadLocalLessons();
  const staticLessons = _staticLibrary.topics?.flatMap(t => t.lessons || []) || [];

  const lessonMap = new Map();
  staticLessons.forEach(l => lessonMap.set(l.id, l));
  localLessons.forEach(l => lessonMap.set(l.id, l));

  _combinedLessons = Array.from(lessonMap.values());
  return getLessons();
}

export function getLessons() {
  const topics = {};
  const topicNames = ['code', 'math', 'chemistry'];
  topicNames.forEach(t => topics[t] = []);

  if (_staticLibrary?.topics) {
    _staticLibrary.topics.forEach(t => {
      if (!topics[t.name]) topics[t.name] = [];
    });
  }

  _combinedLessons.forEach(lesson => {
    if (!topics[lesson.topic]) topics[lesson.topic] = [];
    topics[lesson.topic].push(lesson);
  });

  return Object.entries(topics)
    .map(([name, lessons]) => ({ name, lessons }))
    .filter(t => t.lessons.length > 0);
}

export function getLessonById(id) {
  return _combinedLessons.find(l => l.id === id) || null;
}

export function getAllLessons() {
  return _combinedLessons;
}
