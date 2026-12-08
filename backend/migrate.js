const fs = require('fs');
const pool = require('./db');
const file = process.argv[2];

pool.query(fs.readFileSync(file, 'utf8'))
  .then(() => { console.log('Applied', file); return pool.end(); })
  .catch(e => { console.error(e.message); pool.end(); });
