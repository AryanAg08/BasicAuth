const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const users = [];
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Signup
router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;

  try {

      const existingUser = users.find(user => user.email === email);
    if (existingUser) return res.status(400).json({ msg: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

   const newUser = { id: users.length + 1, name, email, password: hashedPassword };
    users.push(newUser);

    const token = jwt.sign({ userId: newUser.id }, process.env.JWT_SECRET, {
      expiresIn: '10h'
    });

    res.json({ token, user: { id: newUser.id, name: newUser.name, email: newUser.email } });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Login
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = users.find(user => user.email === email);
  if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '10h' });
  res.json({ token, user: { id: user.id, name: user.name, email } });
});


// Protected route 
app.get('/profile', authMiddleware, (req, res) => {
  const user = users.find(user => user.id === req.userId);
  if (!user) return res.status(404).json({ msg: 'User not found' });

  res.json({ id: user.id, name: user.name, email: user.email });
});

module.exports = router;
