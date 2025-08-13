const express = require('express');
const cors = require('cors');
const metricasRoutes = require('./routes/metricasRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/', metricasRoutes);

module.exports = app;
