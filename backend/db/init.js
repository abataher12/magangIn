/* Membuat database + semua tabel dari schema.sql  ->  npm run db:init */
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const cfg = require("../src/config");

(async function () {
  const name = cfg.db.database;
  if (!/^[A-Za-z0-9_]+$/.test(name)) throw new Error("DB_NAME hanya boleh huruf/angka/underscore");
  let sql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  const opts = { host: cfg.db.host, port: cfg.db.port, user: cfg.db.user, password: cfg.db.password, ssl: cfg.db.ssl, multipleStatements: true };
  if (cfg.db.exists) {
    /* Hosting: database sudah dibuat lewat panel, user biasanya tidak boleh CREATE DATABASE */
    sql = sql.replace(/CREATE DATABASE IF NOT EXISTS magangin[^;]*;/, "").replace("USE magangin;", "");
    opts.database = name;
  } else {
    sql = sql.replace("CREATE DATABASE IF NOT EXISTS magangin", "CREATE DATABASE IF NOT EXISTS `" + name + "`").replace("USE magangin;", "USE `" + name + "`;");
  }
  const conn = await mysql.createConnection(opts);
  await conn.query(sql);
  await conn.end();
  console.log("Database '" + name + "' siap.");
})().catch(function (e) { console.error(e.message); process.exit(1); });
