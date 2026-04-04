/**
 * Colored console.log using the browser's %c format.
 * @param message - Text to log (can include %c for multiple styles).
 * @param style - CSS style string, e.g. 'color: orange; font-weight: bold'.
 * @param args - Additional values to log (like normal console.log).
 *
 * @example
 * log('Hello', 'color: blue');
 * log('%c Error ', 'color: white; background: red', errorObject);
 * log('%c A %c B', 'color: red', 'color: blue');
 */
export function log(
  message: string,
  style?: string,
  ...args: unknown[]
): void {
  if (style !== undefined) {
    console.log(`%c${message}`, style, ...args);
  } else {
    console.log(message, ...args);
  }
}

/** Preset styles for common use. */
export const logStyle = {
  dim: 'color: #888',
  bold: 'font-weight: bold',
  info: 'color: #0af',
  success: 'color: #0a0',
  warn: 'color: #fa0',
  error: 'color: #f44; font-weight: bold',
} as const;
