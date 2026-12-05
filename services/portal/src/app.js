const express = require('express');
const cors = require('cors');

const siteRoutes = require('./routes/site.routes');
const announcementRoutes = require('./routes/announcement.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'portal' }));

app.use('/api/site', siteRoutes);
app.use('/api/announcements', announcementRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => res.status(err.status || 500).json({ message: err.message }));

module.exports = app;
