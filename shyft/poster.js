/**
 * Printable Counter Standee Poster: generates an A5/A4 QR poster
 * linking directly to /s/:slug?src=qr so counter scans are tracked separately.
 */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

module.exports = (x, slug) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Counter poster · ${esc(x.name)}</title>
<style>
*{box-sizing:border-box}
body{margin:0;font:17px/1.5 -apple-system,system-ui,sans-serif;text-align:center;color:#111827;background:#f3f4f6;padding:24px}
main{background:#fff;max-width:540px;margin:0 auto 24px;padding:48px 36px;border-radius:28px;border:10px solid #111827;box-shadow:0 30px 60px -24px rgba(0,0,0,.22)}
.badge{display:inline-block;background:#111827;color:#fff;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:6px 14px;border-radius:999px;margin-bottom:18px}
h1{font:700 40px/1.1 Georgia,serif;margin:0 0 10px}
.sig{color:#4b5563;font-size:17px;margin:0 0 28px}
#qr{display:inline-flex;justify-content:center;padding:20px;border-radius:20px;border:2px dashed #d1d5db;background:#fff;margin-bottom:24px}
.cta{font-size:18px;font-weight:700;margin:0 0 8px}
.meta{font-size:14px;color:#6b7280;margin:0}
button{font:inherit;font-weight:600;background:#111827;color:#fff;border:0;border-radius:999px;padding:13px 28px;cursor:pointer}
@media print{body{background:#fff;padding:0}main{box-shadow:none;margin:0 auto}button{display:none}}
</style></head>
<body><main>
<div class="badge">Scan · Browse · WhatsApp</div>
<h1>${esc(x.name)}</h1>
${x.signature ? `<p class="sig">Famous for ${esc(x.signature)}</p>` : '<p class="sig">Scan to see our full menu &amp; timings</p>'}
<div id="qr"></div>
<p class="cta">Scan with your phone camera</p>
<p class="meta">${x.hours ? esc(x.hours) + ' · ' : ''}${x.phone ? 'WhatsApp: +91 ' + esc(x.phone) : ''}</p>
</main>
<button onclick="print()">Print counter poster</button>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
<script>var u=location.origin+'/s/${slug}?src=qr';if(window.QRCode)new QRCode(document.getElementById('qr'),{text:u,width:260,height:260,colorDark:'#111827',colorLight:'#ffffff'});else document.getElementById('qr').textContent=u</script>
</body></html>`;
