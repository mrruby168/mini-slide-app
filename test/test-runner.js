/**
 * MINI TEST RUNNER
 * Zero-dependency test framework for ES Modules
 * Usage: import { describe, it, expect, beforeEach, runTests } from './test-runner.js';
 */

const _tests = [];
let _currentSuite = null;
let _beforeEachFn = null;
let _results = { passed: 0, failed: 0, errors: [] };

export function describe(name, fn) {
  _currentSuite = { name, tests: [] };
  fn();
  _tests.push(_currentSuite);
  _currentSuite = null;
}

export function it(name, fn) {
  if (!_currentSuite) throw new Error('it() must be inside describe()');
  _currentSuite.tests.push({ name, fn });
}

export function beforeEach(fn) {
  _beforeEachFn = fn;
}

function assertEqual(actual, expected, msg = '') {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`${msg}\nExpected: ${e}\nActual:   ${a}`);
  }
}

function assertTrue(val, msg = '') {
  if (!val) throw new Error(msg || `Expected true, got ${val}`);
}

function assertFalse(val, msg = '') {
  if (val) throw new Error(msg || `Expected false, got ${val}`);
}

function assertThrows(fn, msg = '') {
  let threw = false;
  try { fn(); } catch (e) { threw = true; }
  if (!threw) throw new Error(msg || 'Expected function to throw');
}

export function expect(actual) {
  return {
    toBe(expected) { assertEqual(actual, expected); },
    toEqual(expected) { assertEqual(actual, expected); },
    toBeTruthy() { assertTrue(actual); },
    toBeFalsy() { assertFalse(actual); },
    toBeNull() { assertEqual(actual, null); },
    toBeDefined() { assertTrue(actual !== undefined, `Expected defined, got undefined`); },
    toContain(item) { assertTrue(actual.includes(item), `Expected ${JSON.stringify(actual)} to contain ${JSON.stringify(item)}`); },
    toHaveLength(n) { assertEqual(actual.length, n, `Expected length ${n}, got ${actual.length}`); },
    toThrow() { assertThrows(actual); }
  };
}

export async function runTests() {
  _results = { passed: 0, failed: 0, errors: [] };
  const container = document.getElementById('test-results');
  if (container) container.innerHTML = '<h2>Running Tests...</h2>';

  for (const suite of _tests) {
    console.group(`🧪 ${suite.name}`);
    const suiteEl = document.createElement('div');
    suiteEl.className = 'suite';
    suiteEl.innerHTML = `<h3>${suite.name}</h3>`;

    for (const test of suite.tests) {
      try {
        if (_beforeEachFn) await _beforeEachFn();
        await test.fn();
        _results.passed++;
        console.log(`  ✅ ${test.name}`);
        suiteEl.innerHTML += `<div class="test pass">✅ ${test.name}</div>`;
      } catch (e) {
        _results.failed++;
        _results.errors.push({ suite: suite.name, test: test.name, error: e.message });
        console.error(`  ❌ ${test.name}: ${e.message}`);
        suiteEl.innerHTML += `<div class="test fail">❌ ${test.name}<pre>${e.message}</pre></div>`;
      }
    }

    console.groupEnd();
    if (container) container.appendChild(suiteEl);
  }

  const summary = document.createElement('div');
  summary.className = 'summary';
  summary.innerHTML = `
    <h2>Results: ${_results.passed} passed, ${_results.failed} failed</h2>
    ${_results.failed === 0 ? '🎉 All tests passed!' : '⚠️ Some tests failed. Check console for details.'}
  `;
  if (container) container.appendChild(summary);

  console.log(`\n📊 Results: ${_results.passed} passed, ${_results.failed} failed`);
  return _results;
}
