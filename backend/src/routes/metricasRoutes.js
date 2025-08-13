const express = require('express');
const router = express.Router();
const { getMetricasDiarias } = require('../controllers/metricasController');

router.get('/metricas-diarias', getMetricasDiarias);

module.exports = router;
