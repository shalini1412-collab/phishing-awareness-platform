module.exports = [
  { q: 'From: support@paypa1-secure.com. "Your account is locked. Verify now."', phishing: true, why: 'The sender domain uses the digit 1 in place of the letter l.' },
  { q: 'Your college portal, which you typed yourself, shows your semester timetable.', phishing: false, why: 'You reached it yourself and it asks for nothing secret.' },
  { q: 'SMS: "You won Rs 50,000! Share the OTP to receive it."', phishing: true, why: 'Nobody needs your OTP to send you money.' },
  { q: 'Link: http://192.168.4.20/sbi/login', phishing: true, why: 'Banks do not ask you to log in at a bare IP address.' },
  { q: 'A shop you just ordered from emails a receipt with your order number and no request for details.', phishing: false, why: 'It matches your action and asks for nothing.' },
  { q: '"HR: open the attached salary_list.pdf.exe today."', phishing: true, why: 'The file is really a program, not a PDF.' }
];
