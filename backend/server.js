require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { initFirebase } = require('./src/config/firebase');
const palletsRouter = require('./src/routes/pallets');
const reportsRouter = require('./src/routes/reports');
const inventoryRouter = require('./src/routes/inventory');
const logsRouter = require('./src/routes/logs');

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

initFirebase();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked: ${origin}`));
      }
    },
    methods: ['GET', 'POST'],
  })
);
app.use(express.json());

app.use('/api/pallets', palletsRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/logs', logsRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
