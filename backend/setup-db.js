const fs = require('fs');
const pool = require('./db');

pool.query(fs.readFileSync('schema.sql', 'utf8'))
  .then(() => { console.log('Tables created'); return pool.end(); })
  .catch(e => { console.error(e.message); pool.end(); });
