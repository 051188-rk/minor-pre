// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Suppress source map warnings for PDF.js
const originalWarn = console.warn;
const ignoredWarnings = [
  /Failed to parse source map/,  // Suppress source map warnings
  /Can't resolve 'fs' in/,      // Suppress fs module warnings
  /Can't resolve 'zlib' in/     // Suppress zlib module warnings
];

console.warn = function (message, ...args) {
  if (ignoredWarnings.some(pattern => pattern.test(message))) {
    return;
  }
  originalWarn.apply(console, [message, ...args]);
};
