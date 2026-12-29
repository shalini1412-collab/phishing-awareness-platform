// Analyses the text of a URL or email. It never opens or visits the link.
const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly'];
const BRANDS = ['google', 'paypal', 'amazon', 'microsoft', 'apple', 'sbi', 'hdfc', 'icici'];

function verdict(findings) {
  const score = Math.min(100, findings.reduce((s, f) => s + f.points, 0));
  const level = score >= 60 ? 'High risk' : score >= 30 ? 'Suspicious' : 'No strong warning signs';
  return { score, level, findings: findings.map(f => f.text) };
}

function analyzeUrl(input) {
  let url;
  try { url = new URL(/^[a-z]+:\/\//i.test(input) ? input : 'http://' + input); }
  catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol)) return null;
  const host = url.hostname.toLowerCase();
  const found = [];
  const add = (cond, points, text) => cond && found.push({ points, text });
  add(url.protocol === 'http:', 20, 'Does not use HTTPS');
  add(/^\d{1,3}(\.\d{1,3}){3}$/.test(host), 40, 'Uses an IP address instead of a domain name');
  add(url.username || url.password, 40, 'Contains "@" login text that hides the real site');
  add(host.includes('xn--'), 40, 'Uses look-alike international characters');
  add(SHORTENERS.includes(host), 30, 'Shortened link hides the destination');
  add(host.split('.').length > 4, 20, 'Has too many subdomains');
  add((host.match(/-/g) || []).length >= 2, 15, 'Domain has several hyphens');
  add(/login|verify|secure|update|account|password/i.test(url.href), 20, 'Uses words common in credential theft');
  add(input.length > 90, 10, 'Unusually long link');
  const official = b => [`${b}.com`, `${b}.in`, `${b}.co.in`].some(d => host === d || host.endsWith('.' + d));
  add(BRANDS.some(b => host.split(/[.-]/).includes(b) && !official(b)), 40, 'Mentions a known brand on an unfamiliar domain');
  return verdict(found);
}

function analyzeEmail(text) {
  const rules = [
    [/urgent|immediately|within 24 hours|suspended|blocked/i, 30, 'Creates urgency or fear'],
    [/otp|password|pin|cvv|verify your account/i, 30, 'Asks for secret details'],
    [/won|lottery|prize|free|reward|refund/i, 25, 'Promises money or a prize'],
    [/dear (customer|user|sir|madam)/i, 15, 'Generic greeting'],
    [/click (here|the link|below)/i, 20, 'Pushes you to click a link'],
    [/https?:\/\//i, 10, 'Contains a link: check it separately']
  ];
  return verdict(rules.filter(r => r[0].test(text)).map(([, points, t]) => ({ points, text: t })));
}
module.exports = { analyzeUrl, analyzeEmail };
