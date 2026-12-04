const express = require("express");

const app = express();
const authRoutes = require('./routes/auth-routes')
const usersRoutes = require('./routes/user-routes')

app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'auth' });
});

module.exports = app;
