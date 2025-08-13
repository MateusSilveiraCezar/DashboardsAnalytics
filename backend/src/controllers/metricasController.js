const pool = require('../db/db');

async function getMetricasDiarias(req, res) {
  try {
    const query = `
      SELECT md.id, md.data, md.pagina_id, p.titulo AS titulo_pagina, md.visualizacoes, md.cliques, md.conversoes
      FROM metricas_diarias md
      JOIN paginas p ON p.id = md.pagina_id
      ORDER BY md.data ASC, md.pagina_id ASC
    `;
    const { rows } = await pool.query(query);
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar métricas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

module.exports = {
  getMetricasDiarias,
};
