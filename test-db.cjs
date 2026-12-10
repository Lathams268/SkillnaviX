require('dotenv').config();
const { Client } = require('pg');
const client = new Client({ connectionString: process.env.DATABASE_URL });
client.connect()
  .then(() => client.query('SELECT current_database()'))
  .then(res => console.log('Connected to', res.rows[0].current_database))
  .catch(err => console.error('Connection failed:', err.message))
  .finally(() => client.end());
