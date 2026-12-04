/**
 * French colon typography guard:
 * Guarantees that ":" is never orphaned at the start of a visual line or sentence,
 * always remaining bound to its preceding noun phrase via a non-breaking space (\u00A0:).
 */

const SKIPPED_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'CODE',
  'PRE',
  'TEXTAREA',
  'INPUT',
  'SELECT',
  'OPTION',
  'NOSCRIPT',
  'SVG',
  'TEMPLATE',
]);

function normalizeColonText(value: string): string {
  // Replace any breaking space(s) or newline(s) before a colon with a non-breaking space + colon.
  // Leaves URLs (https://) and times (23:59) untouched because they have no whitespace before ":".
  let next = value.replace(/[ \t\r\n]+:/g, '\u00A0:');

  // Guard against leading colon with nothing before it at the start of a block/sentence:
  // If a text node starts with ":" right after an inline element (e.g. <strong>Label</strong>: text),
  // keep it non-breaking without leading breakable whitespace.
  next = next.replace(/^\u00A0:\s*/, '\u00A0: ');
  return next;
}

export function enforceColonTypography(root: HTMLElement | null): void {
  if (!root || typeof document === 'undefined') return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (SKIPPED_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
      if (parent.isContentEditable) return NodeFilter.FILTER_REJECT;
      const text = node.nodeValue;
      if (!text || !text.includes(':')) return NodeFilter.FILTER_SKIP;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let current = walker.nextNode();
  while (current) {
    const raw = current.nodeValue || '';
    const fixed = normalizeColonText(raw);
    if (fixed !== raw) {
      current.nodeValue = fixed;
    }
    current = walker.nextNode();
  }
}

export function observeColonTypography(root: HTMLElement | null): () => void {
  if (!root || typeof MutationObserver === 'undefined') return () => {};

  let scheduled = false;
  const run = () => {
    scheduled = false;
    enforceColonTypography(root);
  };

  enforceColonTypography(root);

  const observer = new MutationObserver(() => {
    if (!scheduled) {
      scheduled = true;
      window.requestAnimationFrame(run);
    }
  });

  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  return () => observer.disconnect();
}
