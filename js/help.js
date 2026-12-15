// Help box: a small "Questions?" button on every page that answers common questions
// (size, price, delivery, cash on delivery, returns, stock, pagdi) from the site's own data.
// Anything else opens WhatsApp with the customer's question already typed. Nothing is sent or stored here.
const data = (() => { try { return JSON.parse(document.getElementById('kk-data')?.textContent || '{}'); } catch { return {}; } })();
if (data.whatsapp && !document.querySelector('.qa')) {
  const products = data.products || [];
  const slug = (location.pathname.match(/\/product\/([^/]+)\.html$/) || [])[1] || (location.hash.match(/^#p-(.+)$/) || [])[1];
  const here = products.find((p) => p.slug === slug);
  const rupee = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
  const d = data.checkout?.delivery;
  const SIZES = [['0', '1.75', '4'], ['1', '2.2', '5'], ['2', '2.75', '6'], ['3', '3.15', '7'], ['4', '3.4', '8'], ['5', '3.8', '10'], ['6', '4.4', '12']];

  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) { if (k === 'class') n.className = v; else n.setAttribute(k, v); }
    for (const kid of kids) if (kid != null) n.append(kid);
    return n;
  };
  const p = (text) => el('p', {}, text);
  const table = (head, rows) => el('table', { class: 'qa__table' },
    el('thead', {}, el('tr', {}, ...head.map((h) => el('th', { scope: 'col' }, h)))),
    el('tbody', {}, ...rows.map((r) => el('tr', {}, ...r.map((c) => el('td', {}, c))))));
  const waHref = (text) => `https://wa.me/${data.whatsapp}?text=${encodeURIComponent(text)}`;
  const waLink = (label, text) => el('a', { class: 'btn btn--wa btn--small', href: waHref(text), target: '_blank', rel: 'noopener' }, label);
  const pageNote = () => (here ? ` (about ${here.code})` : '');

  const priceTable = (prod) => {
    if (!prod.prices) return p(`${prod.code} is priced on enquiry. Ask us on WhatsApp for the price in your size.`);
    const open = new Set(prod.sizes || []);
    return table(['Size', 'Price'], Object.entries(prod.prices).map(([s, v]) => [s, open.has(s) ? rupee(v) : `${rupee(v)} (sold out)`]));
  };

  const answers = {
    size: () => [
      p('Measure your Laddu Gopal ji from the base to the top of the head, without the pagdi, and pick the size below.'),
      table(['Size', 'Idol height (in)', 'Dress diameter (in)'], [...SIZES, ['7 and above', 'Larger', 'Made to order']]),
      p(here && here.code.startsWith('MNW') ? 'This chart is for velvet, net and pleated poshak. For this woollen design, send us the height and we will confirm the fit.' : 'This chart is for velvet, net and pleated poshak.'),
      p('Between two sizes? Send us a photo with a measuring tape on WhatsApp and we will tell you.'),
      waLink('Ask about size on WhatsApp', `Namaste, please help me choose the size${pageNote()}. My Laddu Gopal ji is ___ inches tall.`),
    ],
    price: () => {
      if (here) return [p(`${here.name} (${here.code}), price by size:`), priceTable(here), p('Prices change with size because bigger sizes need more fabric and work.')];
      const priced = products.filter((x) => x.prices);
      const lo = Math.min(...priced.map((x) => Math.min(...Object.values(x.prices))));
      const pick = el('select', { class: 'qa__select', 'aria-label': 'Choose a design' }, el('option', { value: '' }, 'Choose a design…'),
        ...products.map((x) => el('option', { value: x.code }, `${x.code}: ${x.name}`)));
      const out = el('div', { 'aria-live': 'polite' });
      pick.addEventListener('change', () => { const x = products.find((y) => y.code === pick.value); out.replaceChildren(...(x ? [priceTable(x)] : [])); });
      return [p(`Prices start at ${rupee(lo)} and change with size. Choose a design to see every size:`), pick, out];
    },
    delivery: () => [
      p(`We dispatch from Budaun, Uttar Pradesh. Delivery in India takes 3 to 5 days.${d ? ` Delivery charge is ${rupee(d.charge)}${d.freeFrom ? `, free on orders of ${rupee(d.freeFrom)} or more` : ''}.` : ''}`),
      p('We also ship worldwide. Tell us your country and the items you want, and we will quote shipping before you pay. International orders are prepaid only.'),
    ],
    cod: () => [
      p(data.checkout?.cod ? 'Yes. In India you can pay online (UPI, card, net banking) or choose Cash on Delivery at checkout.' : 'Please pay online at checkout.'),
      p('Orders from outside India are prepaid only.'),
    ],
    returns: () => [
      p('If your poshak arrives damaged or defective, tell us within 10 days of delivery and we will help.'),
      p('Size exchange is available. Message us on WhatsApp with your order number and we will guide you.'),
      waLink('Message us about an order', 'Namaste, I have a question about my order. Order number: '),
    ],
    stock: () => [
      ...(here?.sizes ? [p(`${here.code} sizes open to order now: ${here.sizes.join(', ')}.`)] : []),
      p('Each piece is from ready stock or made fresh for you. We confirm on WhatsApp before dispatch.'),
    ],
    pagdi: () => [
      p('Most velvet and pleated designs come with a matching pagdi. MNV007 is poshak only.'),
      p('Woollen designs are photographed with a matching cap. Please ask us what is included.'),
      waLink('Ask what is included', `Namaste, what is included with this design${pageNote()}?`),
    ],
  };
  const QUESTIONS = [['size', 'Which size fits?'], ['price', here ? 'Price for each size' : 'Prices'], ['delivery', 'Delivery and charges'], ['cod', 'Cash on Delivery?'], ['returns', 'Returns and exchange'], ['stock', 'Is it in stock?'], ['pagdi', 'Is the pagdi included?']];

  const body = el('div', { class: 'qa__body' });
  const back = el('button', { type: 'button', class: 'qa__back', hidden: '' }, '‹ All questions');
  const menuView = () => {
    back.hidden = true;
    const ask = el('textarea', { class: 'qa__ask', rows: '2', placeholder: 'Type any other question…', 'aria-label': 'Your question' });
    const send = el('a', { class: 'btn btn--wa btn--small', href: waHref(''), target: '_blank', rel: 'noopener' }, 'Ask on WhatsApp');
    const sync = () => { send.href = waHref(`Namaste${pageNote()}: ${ask.value.trim()}`); };
    ask.addEventListener('input', sync); sync();
    body.replaceChildren(
      p('Namaste! Tap a question:'),
      el('ul', { class: 'qa__list' }, ...QUESTIONS.map(([k, label]) => {
        const b = el('button', { type: 'button', class: 'qa__q' }, label);
        b.addEventListener('click', () => showAnswer(k, label));
        return el('li', {}, b);
      })),
      el('p', { class: 'qa__other' }, 'Something else? We reply on WhatsApp, 10 am to 8 pm.'), ask, send);
  };
  const showAnswer = (k, label) => {
    back.hidden = false;
    body.replaceChildren(el('h3', { class: 'qa__title', tabindex: '-1' }, label), ...answers[k]());
    body.querySelector('.qa__title').focus();
  };
  back.addEventListener('click', () => { menuView(); body.querySelector('.qa__q')?.focus(); });

  const panel = el('div', { class: 'qa__panel', id: 'qa-panel', role: 'dialog', 'aria-label': 'Questions and answers', hidden: '' },
    el('div', { class: 'qa__head' }, el('strong', {}, 'Questions? सवाल?'), back,
      (() => { const c = el('button', { type: 'button', class: 'qa__close', 'aria-label': 'Close' }, '×'); c.addEventListener('click', () => setOpen(false)); return c; })()),
    body);
  const toggle = el('button', { type: 'button', class: 'qa__toggle', 'aria-expanded': 'false', 'aria-controls': 'qa-panel' }, 'Questions?');
  const box = el('div', { class: 'qa' }, panel, toggle);
  const setOpen = (open) => {
    panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open));
    if (open) { menuView(); body.querySelector('.qa__q')?.focus(); } else toggle.focus();
  };
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
  document.body.append(box);
}
