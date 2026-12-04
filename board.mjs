const verified = [
  { date: '2026-12-04T19:20:00+02:00', title: 'Power interruption at North Residence', detail: 'Campus facilities is investigating. Updates will be posted when the team has verified them.' },
  { date: '2026-12-04T18:55:00+02:00', title: 'Library access restored', detail: 'The library is operating on its normal schedule.' },
];
const storageKey = 'afterlight.reports.v1';
const feed = document.querySelector('#feed');
const report = document.querySelector('#report');
const form = document.querySelector('#report-form');
const connection = document.querySelector('#connection');
const formError = document.querySelector('#form-error');
const notice = document.querySelector('#notice');
const filters = [...document.querySelectorAll('[data-filter]')];
const displayDate = new Intl.DateTimeFormat('en-BW', {
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Africa/Gaborone',
});
let reports = [];
let activeFilter = 'all';

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (Array.isArray(saved)) reports = saved.filter(item => item && typeof item.title === 'string' && typeof item.detail === 'string' && Number.isFinite(Date.parse(item.date)));
} catch {
  notice.hidden = false;
  notice.textContent = 'Saved reports could not be read on this device.';
}

function appendText(parent, tag, content, className) {
  const element = document.createElement(tag);
  element.textContent = content;
  if (className) element.className = className;
  parent.append(element);
  return element;
}

function render() {
  const entries = [
    ...verified.map(entry => ({ ...entry, type: 'verified' })),
    ...reports.map(entry => ({ ...entry, type: 'report' })),
  ].filter(entry => activeFilter === 'all' || entry.type === activeFilter)
    .sort((first, second) => Date.parse(second.date) - Date.parse(first.date));
  feed.replaceChildren();
  if (!entries.length) appendText(feed, 'li', 'No reports saved on this device.', 'empty');
  for (const entry of entries) {
    const row = appendText(feed, 'li', '', 'entry');
    const date = appendText(row, 'time', `${displayDate.format(new Date(entry.date))} CAT`);
    date.dateTime = entry.date;
    const content = appendText(row, 'div', '');
    appendText(content, 'span', entry.type === 'verified' ? 'Verified fixture' : 'Local report · unverified', 'tag');
    appendText(content, 'h3', entry.title);
    appendText(content, 'p', entry.detail);
  }
}

function setFilter(value) {
  activeFilter = value;
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === value));
  render();
}

function showNetworkStatus() {
  connection.textContent = navigator.onLine ? 'Online · sample board' : 'Offline · cached board';
}

for (const button of filters) button.addEventListener('click', () => setFilter(button.dataset.filter));
document.querySelector('#open-report').addEventListener('click', () => {
  formError.hidden = true;
  report.showModal();
});
document.querySelector('#close-report').addEventListener('click', () => report.close());
form.addEventListener('submit', event => {
  event.preventDefault();
  const input = new FormData(form);
  const location = input.get('location').trim();
  const detail = input.get('detail').trim();
  if (!location || !detail) {
    formError.textContent = 'Enter a location and describe what happened.';
    formError.hidden = false;
    return;
  }
  const entry = {
    date: new Date().toISOString(),
    title: `${input.get('service')} · ${location}`,
    detail,
  };
  const updated = [entry, ...reports];
  try {
    localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch {
    formError.textContent = 'This browser could not save the report. Your text is still here.';
    formError.hidden = false;
    return;
  }
  reports = updated;
  report.close();
  form.reset();
  setFilter('report');
  notice.textContent = 'Report saved to this device.';
  notice.hidden = false;
});

window.addEventListener('online', showNetworkStatus);
window.addEventListener('offline', showNetworkStatus);
showNetworkStatus();
render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    if (!notice.hidden) return;
    notice.textContent = 'Offline caching could not be prepared in this browser.';
    notice.hidden = false;
  });
}
