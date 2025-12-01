export default function tokenizeHtmlByWord(htmlString: string) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, "text/html");

  // ⭐️ CRITICAL FIX: Use a mutable object to hold the index,
  // allowing it to be updated by reference during recursion.
  const globalIndex = { count: 0 };

  function processNode(node: Node): DocumentFragment | null {
    if (node.nodeType === Node.TEXT_NODE) {
      // Regular expression to split by any whitespace, keeping the whitespace itself
      if (node.nodeValue === null) return null;
      const parts = node.nodeValue.split(/(\s+)/);

      const fragment = document.createDocumentFragment();

      for (const part of parts) {
        if (part.match(/\s+/)) {
          // Keep whitespace as-is
          fragment.appendChild(document.createTextNode(part));
        } else if (part.length > 0) {
          // Wrap the actual word
          const span = document.createElement("span");

          // ⭐️ FIX: Use and increment the global counter
          span.setAttribute("data-word-index", globalIndex.count.toString());
          globalIndex.count += 1; // Increment for the next word

          span.textContent = part;
          fragment.appendChild(span);
        }
      }
      return fragment;
    }

    // For element nodes (like <b>, <div>, <li>, etc.)
    if (node.nodeType === Node.ELEMENT_NODE) {
      // Only process children for elements that can contain text/other elements
      if ((node as Element).tagName.toLowerCase() !== "br") {
        // Skip <br> and other self-closing tags
        const children = Array.from(node.childNodes);
        for (const child of children) {
          const replacement = processNode(child);
          if (replacement) {
            node.replaceChild(replacement, child);
          }
        }
      }
    }
    return null;
  }

  // Start processing from the body children
  const children = Array.from(doc.body.childNodes);
  for (const child of children) {
    processNode(child);
  }

  return doc.body.innerHTML;
}
