const { Pool } = require('pg');  // IMPORTAÇÃO QUE FALTOU
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

module.exports = pool;
