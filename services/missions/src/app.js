const express = require('express');
const cors = require('cors');

const publicRoutes = require('./routes/public.routes');
const missionRoutes = require('./routes/missions.routes');
const expenseRoutes = require('./routes/expenses.routes');
const reportRoutes = require('./routes/reports.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'missions' }));

app.use('/api/public', publicRoutes);
app.use('/api/missions', missionRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/reports', reportRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => res.status(err.status || 500).json({ message: err.message }));

module.exports = app;
