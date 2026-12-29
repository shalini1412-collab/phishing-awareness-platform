# Phishing Awareness and Detection Platform

Checks links and email text for phishing indicators, runs an awareness quiz and saves scores.

**Stack:** HTML, CSS, JavaScript, Node.js, Express, MongoDB Atlas (Mongoose)

**Security:** input validation, safe URL analysis (links are never visited), Helmet headers, rate limiting, safe DOM rendering, secrets in `.env`.

## Run
1. `npm install`
2. Copy `.env.example` to `.env` and add your MongoDB Atlas connection string.
3. `npm start`, then open http://localhost:3000

The checker uses simple rules, so a low score does not guarantee a link is safe.
