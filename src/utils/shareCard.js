import { toPng } from 'html-to-image';

const SITE = 'https://dc-wrapped-ui.pages.dev';

/** PNG data URL of `node` at 2x, using the exact dimensions of the card. */
export function captureCard(node) {
  return toPng(node, {
    pixelRatio: 2,
    backgroundColor: '#251b32',
    style: { margin: '0', maxWidth: 'none', boxSizing: 'border-box' },
    width: node.offsetWidth,
    height: node.offsetHeight,
    cacheBust: true,
  });
}

function download(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/**
 * mode 'share' uses the share sheet when the browser can share files, else downloads.
 * mode 'save' always downloads. Returns a short message for the toast.
 */
export async function shareCard(node, { filename, title, mode = 'share' }) {
  const dataUrl = await captureCard(node);
  if (mode === 'share' && navigator.canShare) {
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title, text: `${title} · ${SITE}` });
        return null;
      } catch (err) {
        if (err.name === 'AbortError') return null;
      }
    }
  }
  download(dataUrl, filename);
  return mode === 'share' ? 'Image saved. Post it with #DCWrapped2026.' : 'Image saved.';
}
