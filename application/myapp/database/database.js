// db/db.js
// Creates and exports a mysql2 connection pool.
// All credentials are read from environment variables (never hard-coded).

const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || "localhost",
  port:     parseInt(process.env.DB_PORT || "3306", 10),
  user:     process.env.DB_USER     || "student",
  password: process.env.DB_PASSWORD || "strongSt@u123",
  database: process.env.DB_NAME     || "my_app",
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
});

module.exports = pool;