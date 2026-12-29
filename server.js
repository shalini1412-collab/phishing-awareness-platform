require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const { analyzeUrl, analyzeEmail } = require('./analyzer');
const questions = require('./quiz');

const Result = mongoose.model('Result', new mongoose.Schema({
  name: { type: String, required: true, maxlength: 30 },
  score: Number,
  total: Number
}, { timestamps: true }));

const app = express();
app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));
app.use(express.static(path.join(__dirname, 'public')));

const text = (v, max) => typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null;

app.post('/api/check-url', (req, res) => {
  const url = text(req.body?.url, 2000);
  const result = url && analyzeUrl(url);
  result ? res.json(result) : res.status(400).json({ error: 'Enter a valid web address.' });
});
app.post('/api/check-email', (req, res) => {
  const email = text(req.body?.email, 5000);
  email ? res.json(analyzeEmail(email)) : res.status(400).json({ error: 'Paste the email text.' });
});
app.get('/api/quiz', (req, res) => res.json(questions.map(x => x.q)));
app.post('/api/quiz', async (req, res) => {
  const name = text(req.body?.name, 30);
  const answers = req.body?.answers;
  if (!name || !Array.isArray(answers) || answers.length !== questions.length || !answers.every(a => typeof a === 'boolean'))
    return res.status(400).json({ error: 'Enter your name and answer every question.' });
  const review = questions.map((x, i) => ({ correct: answers[i] === x.phishing, why: x.why }));
  const score = review.filter(r => r.correct).length;
  try {
    await Result.create({ name, score, total: questions.length });
    res.json({ score, total: questions.length, review });
  } catch { res.status(500).json({ error: 'Could not save the score.' }); }
});
app.get('/api/results', async (req, res) => {
  try { res.json(await Result.find().sort({ createdAt: -1 }).limit(10).select('name score total -_id')); }
  catch { res.status(500).json({ error: 'Could not load results.' }); }
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 3000, () => console.log(`Open http://localhost:${process.env.PORT || 3000}`)))
  .catch(err => { console.error('MongoDB connection failed:', err.message); process.exit(1); });
