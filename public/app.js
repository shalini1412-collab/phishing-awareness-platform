const $ = id => document.getElementById(id);
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text, className: cls || '' });

async function api(path, body) {
  const res = await fetch(path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({ error: 'Too many requests. Try again later.' }));
  if (!res.ok) throw new Error(data.error);
  return data;
}
async function check(path, body, out) {
  try {
    const r = await api(path, body);
    const cls = r.score >= 60 ? 'high' : r.score >= 30 ? 'mid' : 'ok';
    const list = el('ul', '');
    list.append(...r.findings.map(f => el('li', f)));
    out.replaceChildren(el('h3', `${r.level} (risk ${r.score}/100)`, cls), list);
  } catch (e) { out.replaceChildren(el('p', e.message, 'high')); }
}
$('urlBtn').onclick = () => check('/api/check-url', { url: $('url').value }, $('urlOut'));
$('emailBtn').onclick = () => check('/api/check-email', { email: $('email').value }, $('emailOut'));

async function loadResults() {
  const rows = await api('/api/results');
  $('results').replaceChildren(...rows.map(r => el('li', `${r.name}: ${r.score}/${r.total}`)));
}
async function loadQuiz() {
  const qs = await api('/api/quiz');
  qs.forEach((q, i) => {
    const box = el('fieldset', '');
    box.append(el('p', q));
    for (const [label, value] of [['Phishing', 'true'], ['Safe', 'false']]) {
      const l = el('label', '');
      l.append(Object.assign(document.createElement('input'), { type: 'radio', name: 'q' + i, value }), label);
      box.append(l);
    }
    $('quiz').append(box);
  });
}
$('quizBtn').onclick = async () => {
  const answers = [...document.querySelectorAll('#quiz fieldset')].map(f => {
    const c = f.querySelector('input:checked');
    return c ? c.value === 'true' : null;
  });
  try {
    const r = await api('/api/quiz', { name: $('name').value, answers });
    $('quizOut').replaceChildren(el('h3', `You scored ${r.score}/${r.total}`),
      ...r.review.map((x, i) => el('p', `${i + 1}. ${x.correct ? 'Correct' : 'Wrong'}: ${x.why}`, x.correct ? 'ok' : 'high')));
    loadResults();
  } catch (e) { $('quizOut').replaceChildren(el('p', e.message, 'high')); }
};
loadQuiz();
loadResults();
