const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.PGHOST || "localhost",
  port: process.env.PGPORT || 5432,
  user: process.env.PGUSER || "gecci",
  password: process.env.PGPASSWORD || "gecci_pro_2026",
  database: process.env.PGDATABASE || "gecci_pro",
  ssl: process.env.PGSSL === "false" ? false : { rejectUnauthorized: false },
});

module.exports = { pool };
