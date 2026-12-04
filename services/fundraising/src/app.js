const express = require('express');
const cors = require('cors');

const publicRoutes = require('./routes/public.routes');
const campaignRoutes = require('./routes/campaigns.routes');
const entryRoutes = require('./routes/entries.routes');
const summaryRoutes = require('./routes/summary.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'fundraising' }));

app.use('/api/public', publicRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/entries', entryRoutes);
app.use('/api/summary', summaryRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// attrape par exemple un JSON mal formé dans la requête
app.use((err, req, res, next) => res.status(err.status || 500).json({ message: err.message }));

module.exports = app;
