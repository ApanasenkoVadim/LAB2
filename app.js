const express = require('express');
const helmet = require('helmet');
const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');
const DOMPurify = createDOMPurify(new JSDOM('').window);

const app = express();
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"]
  }
}));

const comments = [];
const MAX_COMMENT_LENGTH = 200;

app.get('/', (req, res) => {
  res.render('index', { comments, error: null });
});

app.post('/comment', (req, res) => {
  const text = (req.body.text || '').trim();
  if (text.length > MAX_COMMENT_LENGTH) {
    return res.render('index', {
      comments,
      error: `Комментарий не более ${MAX_COMMENT_LENGTH} символов (сейчас ${text.length}).`
    });
  }
  if (!text.length) {
    return res.redirect('/');
  }
  const cleanText = DOMPurify.sanitize(text);
  comments.push(cleanText);
  res.redirect('/');
});

const server = app.listen(3000, '0.0.0.0', () => {
  console.log('Сервер запущен на http://localhost:3000');
});
server.on('error', (err) => {
  console.error(err);
  process.exit(1);
});
