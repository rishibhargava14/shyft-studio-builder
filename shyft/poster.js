// Printable counter poster: customers scan the QR and order from their phone.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
module.exports=(x,slug)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Counter poster · ${esc(x.name)}</title>
<style>body{margin:0;font:18px/1.5 system-ui,sans-serif;text-align:center;color:#161616;background:#eee}main{background:#fff;max-width:600px;margin:24px auto;padding:56px 32px;border:12px solid #161616}h1{font:600 44px/1.15 Georgia,serif;margin:0 0 8px}#qr{display:flex;justify-content:center;margin:36px 0}button{font:inherit;padding:12px 28px;margin-bottom:32px;cursor:pointer}@media print{body{background:#fff}main{margin:0 auto}button{display:none}}</style></head>
<body><main><h1>${esc(x.name)}</h1>${x.signature?`<p>Home of our ${esc(x.signature)}</p>`:''}<div id="qr"></div><p><b>Scan to see what we offer and order on WhatsApp</b></p></main><button onclick="print()">Print poster</button>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
<script>var u=location.origin+'/s/${slug}';if(window.QRCode)new QRCode(document.getElementById('qr'),{text:u,width:300,height:300});else document.getElementById('qr').textContent=u</script></body></html>`;
