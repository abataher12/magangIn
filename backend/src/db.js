const mysql = require("mysql2/promise");
const cfg = require("./config");

const pool = mysql.createPool({
  host: cfg.db.host, port: cfg.db.port, user: cfg.db.user, password: cfg.db.password, database: cfg.db.database, ssl: cfg.db.ssl,
  waitForConnections: true, connectionLimit: 10, charset: "utf8mb4", dateStrings: true
});

/* q(sql, params) -> array baris (SELECT) atau objek hasil (INSERT/UPDATE) */
async function q(sql, params) { const r = await pool.query(sql, params || []); return r[0]; }

/* Jalankan beberapa query dalam satu transaksi */
async function tx(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const run = async function (sql, params) { const r = await conn.query(sql, params || []); return r[0]; };
    const out = await fn(run);
    await conn.commit();
    return out;
  } catch (e) { await conn.rollback(); throw e; }
  finally { conn.release(); }
}

module.exports = { pool, q, tx };
