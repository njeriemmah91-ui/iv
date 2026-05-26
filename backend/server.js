const express = require('express');
const path = require('path');
const session = require('express-session');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session middleware
app.use(session({
  secret: 'mindbloom-secret-key',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const journalRoutes = require('./routes/journalRoutes');

// Middleware to check authentication
const requireAuth = (req, res, next) => {
  if (!req.session.user) return res.redirect('/login');
  next();
};

app.use('/api', requireAuth, journalRoutes);

// Login page
app.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/home');
  res.render('login');
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, error: 'Email and password required' });
  // Any email/password combination works for demo
  req.session.user = { email };
  res.json({ success: true, user: { email }, redirect: '/home' });
});

app.get('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ success: false, error: 'Failed to log out' });
    }
    res.json({ success: true, redirect: '/login' });
  });
});

app.get('/session', (req, res) => {
  res.json({ user: req.session.user || null });
});

// Protected routes
app.get('/', (req, res) => {
  if (req.session.user) return res.redirect('/home');
  res.render('login');
});

app.get('/home', requireAuth, (req, res) => {
  res.render('index', { user: req.session.user });
});

app.get('/journal', requireAuth, (req, res) => {
  res.render('journal', { user: req.session.user });
});

app.get('/history', requireAuth, (req, res) => {
  res.render('history', { user: req.session.user });
});

app.get('/music', requireAuth, (req, res) => {
  res.render('music', { user: req.session.user });
});

app.listen(PORT, () => {
  console.log(`\n🌿 Mental Wellness App running at http://localhost:${PORT}\n`);
});