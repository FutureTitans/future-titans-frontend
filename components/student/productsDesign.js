'use client';

// Inlines the animated Products design INTO the page (no iframe — the app sets
// X-Frame-Options: DENY, which blocks even same-origin framing). The design is a canvas export
// with its own React runtime, so we:
//   1. fetch the served design HTML (public/products-design/index.html, nav already stripped),
//   2. drop its <body> (the <x-dc> markup + its logic <script type="text/x-dc">) into a host node,
//   3. load the design's own runtime (react / react-dom / support) once; support.js auto-boots on
//      load and mounts the <x-dc> it finds in the document.
// The host node is a module singleton: on client-side navigation away we PARK it in a detached
// holder (keeping its one React root / rAF loop) and re-attach the same node on return, so repeat
// visits never boot a second copy or stack animation loops.

const DESIGN_URL = '/products-design/index.html';
const RUNTIME = [
  '/products-design/_runtime/react.js',
  '/products-design/_runtime/react-dom.js',
  '/products-design/_runtime/support.js',
];

let gNode = null;       // the booted design host (created once)
let gHolder = null;     // detached parking element
let gBooted = false;    // has the runtime mounted the design at least once
let gPending = null;    // in-flight mount promise (dedupe concurrent calls)

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-pd-rt="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === '1') resolve();
      else existing.addEventListener('load', () => resolve(), { once: true });
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = false; // preserve execution order (react → react-dom → support)
    s.setAttribute('data-pd-rt', src);
    s.addEventListener('load', () => { s.dataset.loaded = '1'; resolve(); }, { once: true });
    s.addEventListener('error', () => reject(new Error(`failed to load ${src}`)), { once: true });
    document.head.appendChild(s);
  });
}

async function buildNode() {
  const res = await fetch(DESIGN_URL, { credentials: 'same-origin' });
  const html = await res.text();
  const m = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  // The design uses relative paths (./assets, ./_runtime) that worked when it was its own
  // document under /products-design/. Inlined at /products those break, so make them absolute.
  const bodyInner = (m ? m[1] : html)
    .replace(/\.\/assets\//g, '/products-design/assets/')
    .replace(/\.\/_runtime\//g, '/products-design/_runtime/');
  const node = document.createElement('div');
  node.setAttribute('data-products-design', '');
  node.style.minHeight = '100%';
  node.innerHTML = bodyInner; // inserts the <x-dc> element + the inert text/x-dc logic script
  return node;
}

// Attach the design into `container`; returns a detach() that parks the node for reuse.
export async function mountProductsDesign(container) {
  if (!gNode && !gPending) {
    gPending = (async () => {
      const node = await buildNode();
      container.appendChild(node);              // must be IN the document before the runtime boots
      await loadScript(RUNTIME[0]);
      await loadScript(RUNTIME[1]);
      await loadScript(RUNTIME[2]);             // support.js auto-boots (document.readyState is ready)
      gBooted = true;
      gNode = node;
      return node;
    })();
  }

  if (gPending) {
    try { await gPending; } finally { gPending = null; }
  }

  if (gNode && gNode.parentNode !== container) {
    container.appendChild(gNode);
    // Re-mount only if a previous boot never happened (rare race); normal re-visits keep the root.
    if (!gBooted && typeof window !== 'undefined' && typeof window.__dcBoot === 'function') {
      try { window.__dcBoot(); gBooted = true; } catch (_) { /* ignore */ }
    }
  }

  return () => {
    if (!gHolder) {
      gHolder = document.createElement('div');
      gHolder.style.display = 'none';
      gHolder.setAttribute('data-products-design-holder', '');
      document.body.appendChild(gHolder);
    }
    if (gNode && gNode.parentNode) gHolder.appendChild(gNode);
  };
}
