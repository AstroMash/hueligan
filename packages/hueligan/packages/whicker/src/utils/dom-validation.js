/**
 * JSDOM-compatible DOM validation utilities
 * Handles instanceof checks that work in both browser and JSDOM environments
 */

/**
 * Check if an element is a valid HTMLElement
 * Works with both browser and JSDOM environments
 */
export function isValidHTMLElement(element) {
    console.log('isValidHTMLElement: Checking element:', element);
    if (!element) return false;

    // Try multiple approaches for compatibility

    // 1. Standard instanceof check (works in browser)
    if (typeof HTMLElement !== 'undefined' && element instanceof HTMLElement) {
        return true;
    }

    // 2. Check against window.HTMLElement (works in JSDOM)
    if (
        typeof window !== 'undefined' &&
        typeof window.HTMLElement !== 'undefined' &&
        element instanceof window.HTMLElement
    ) {
        return true;
    }

    // 3. Duck typing check for Node.js/test environments
    if (
        element &&
        typeof element.nodeType === 'number' &&
        element.nodeType === 1 && // Node.ELEMENT_NODE
        typeof element.tagName === 'string' &&
        typeof element.appendChild === 'function' &&
        typeof element.querySelector === 'function'
    ) {
        return true;
    }

    // 4. Constructor name check (fallback)
    if (
        element &&
        element.constructor &&
        (element.constructor.name === 'HTMLElement' ||
            element.constructor.name.includes('HTMLElement') ||
            element.constructor.name.endsWith('Element'))
    ) {
        return true;
    }

    return false;
}

/**
 * Get a safe reference to document
 * Works in both browser and JSDOM test environments
 */
export function getDocument() {
    // In browser or JSDOM with global document
    if (typeof document !== 'undefined') {
        return document;
    }

    // In JSDOM with window.document
    if (typeof window !== 'undefined' && window.document) {
        return window.document;
    }

    // In test environments, try to get from global
    if (typeof global !== 'undefined' && global.document) {
        return global.document;
    }

    throw new Error('Document is not available in this environment');
}

/**
 * Get a safe reference to window
 * Works in both browser and Node.js test environments
 */
export function getWindow() {
    // In browser
    if (typeof window !== 'undefined') {
        return window;
    }

    // In Node.js test environments
    if (typeof global !== 'undefined' && global.window) {
        return global.window;
    }

    throw new Error('Window is not available in this environment');
}

/**
 * Create an element safely in any environment
 */
export function createElement(tagName) {
    const doc = getDocument();
    return doc.createElement(tagName);
}

/**
 * Check if we're running in a test environment
 */
export function isTestEnvironment() {
    return (
        typeof process !== 'undefined' &&
        process.env &&
        (process.env.NODE_ENV === 'test' ||
            process.env.JEST_WORKER_ID !== undefined ||
            typeof global !== 'undefined')
    );
}
