/**
 * Client runtime embedded into every published site:
 * 1. Live IST open/closed status (respecting owner day-to-day overrides).
 * 2. Interactive order / booking selector bar routed directly to WhatsApp.
 */
module.exports = function (phone, hours, mode, statusOverride) {
  var el = document.getElementById('live');
  if (el) {
    if (statusOverride === 'open_override') {
      el.innerHTML = '<span class="dot on"></span> Open today · Message us on WhatsApp';
    } else if (statusOverride === 'closed_override') {
      el.innerHTML = '<span class="dot off"></span> Closed today · Leave a WhatsApp message';
    } else {
      var m = hours.match(/(\d+)(?::(\d+))?\s*(am|pm)\D+?(\d+)(?::(\d+))?\s*(am|pm)/i);
      if (m) {
        var t = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
        var h = t.getHours() + t.getMinutes() / 60, d = t.getDay();
        var a = (m[1] % 12) + (m[2] || 0) / 60 + (/pm/i.test(m[3]) ? 12 : 0);
        var b = (m[4] % 12) + (m[5] || 0) / 60 + (/pm/i.test(m[6]) ? 12 : 0);
        var day = !(/Mon.Sat/.test(hours) && d === 0) && !(/Mon.Fri/.test(hours) && (d === 0 || d === 6)) && !(/Tue.Sun/.test(hours) && d === 1) && hours.indexOf('Closed ' + 'Sun Mon Tue Wed Thu Fri Sat'.split(' ')[d]) < 0;
        el.innerHTML = day && h >= a && h < b
          ? '<span class="dot on"></span> Open now · till ' + m[4] + (m[5] ? ':' + m[5] : '') + ' ' + m[6]
          : '<span class="dot off"></span> Closed now · ' + hours;
      } else if (hours) {
        el.innerHTML = '<span class="dot on"></span> ' + hours;
      }
    }
  }
  var list = {}, bar = document.getElementById('cart'), verb = (mode === 'booking' || mode === 'service') ? 'Selected' : 'Added', action = (mode === 'booking' || mode === 'service') ? 'enquire about' : 'order';
  function syncBar() {
    var n = 0, sum = 0, all = true, lines = [];
    for (var i in list) {
      if (!list[i].q) continue;
      n += list[i].q; sum += list[i].q * list[i].p;
      if (!list[i].p) all = false;
      lines.push(list[i].q + ' x ' + i);
    }
    if (!n) { bar.hidden = true; return; }
    var total = all && sum > 0 ? ' · ₹' + sum : '';
    bar.hidden = false;
    bar.querySelector('span').textContent = 'Send ' + n + ' item' + (n > 1 ? 's' : '') + total + ' on WhatsApp';
    bar.querySelector('a').href = 'https://wa.me/91' + phone + '?text=' + encodeURIComponent('Hi, I would like to ' + action + ':\n' + lines.join('\n') + (all && sum > 0 ? '\nEstimated total: ₹' + sum : ''));
  }
  document.querySelectorAll('[data-add]').forEach(function (x) {
    x.onclick = function () {
      var k = x.dataset.add;
      list[k] = list[k] || { q: 0, p: +x.dataset.price || 0 };
      list[k].q++;
      x.textContent = verb + ' (' + list[k].q + ')';
      x.classList.add('picked');
      syncBar();
    };
  });
  var clr = document.getElementById('cart-clr');
  if (clr) {
    clr.onclick = function (e) {
      e.preventDefault(); list = {};
      document.querySelectorAll('[data-add]').forEach(function (x) { x.textContent = x.dataset.lbl || 'Add'; x.classList.remove('picked'); });
      syncBar();
    };
  }
};
