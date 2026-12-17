const t = require('node:test'), a = require('node:assert'), U = require('./update');
const p = { hours: 'Every day · 8 am – 10 pm', phone: '9822012345', products: [{ name: 'Chai', price: '15' }, { name: 'Masala Chai', price: '20' }] };

t('price change touches only that item and can be restored', () => {
  const x = U.propose('Masala Chai is ₹25', p), n = U.apply(p, x);
  a.deepEqual(n.products.map(i => i.price), ['15', '25']);
  a.deepEqual(x.sections, ['Price list']);
  a.deepEqual(U.restore(n, U.snapshot(p)).products, p.products);
});
t('weekly closure changes hours; one-off closure only adds a banner', () => {
  a.match(U.propose('closed every Sunday', p).new, /Closed Sun$/);
  a.match(U.propose('closed on Saturdays', p).new, /Closed Sat$/);
  a.equal(U.propose('Closed this Sunday', p).field, 'dailyNote');
});
t('unclear messages ask instead of guessing', () => {
  for (const m of ['change my price', 'closed Sunday', 'hello', '']) a.ok(U.propose(m, p).question, m);
});
