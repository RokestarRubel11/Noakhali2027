// Robust PDF delivery for desktop and mobile Chrome/Android.
// jsPDF doc.save() runs after async work (dynamic import, fonts, photos),
// when mobile browsers may have dropped the user gesture and silently block
// the download. Reserve a tab synchronously on mobile; deliver via a
// long-lived Blob URL with anchor download first and a new-tab fallback.
export interface PdfDocLike { output: (type: 'blob') => Blob; }
function isMobileBrowser(): boolean {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}
export function reservePdfWindow(): Window | null {
  if (!isMobileBrowser()) return null;
  try {
    const win = window.open('', '_blank');
    if (win) win.document.write('<title>PDF</title><p style="font-family:sans-serif;padding:24px">Preparing PDF...</p>');
    return win;
  } catch { return null; }
}
export function deliverPdf(doc: PdfDocLike, filename: string, reserved?: Window | null): void {
  const url = URL.createObjectURL(doc.output('blob'));
  window.setTimeout(() => URL.revokeObjectURL(url), 120000);
  if (reserved && !reserved.closed) {
    try { reserved.location.href = url; return; } catch { /* anchor fallback below */ }
  }
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  if (isMobileBrowser()) {
    window.setTimeout(() => { if (!window.open(url, '_blank')) window.location.href = url; }, 800);
  }
}
export function closeReservedPdfWindow(reserved?: Window | null): void {
  try { if (reserved && !reserved.closed) reserved.close(); } catch { /* ignore */ }
}
export function reportPdfError(error: unknown): void {
  console.error('PDF download failed:', error);
  window.alert('PDF download failed. Please try again.');
}
