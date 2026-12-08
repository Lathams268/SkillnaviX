const pool = require('./db');
pool.query('SELECT 1 AS ok')
  .then(r => { console.log(r.rows[0]); return pool.end(); })
  .catch(e => { console.error(e.message); pool.end(); });
