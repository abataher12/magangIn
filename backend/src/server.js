const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const cfg = require("./config");
const A = require("./middleware/auth");
const { HttpError } = require("./util");

const app = express();
app.disable("x-powered-by");
if (cfg.isProd) app.set("trust proxy", 1);   // di balik proxy hosting (Render/Railway/dll) agar rate-limit membaca IP asli

app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: cfg.corsOrigins, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use("/api", A.csrfGuard);

app.use("/api/auth", require("./routes/auth"));
app.use("/api/files", require("./routes/files"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/lecturer", require("./routes/lecturer"));
app.use("/api", require("./routes/public"));
app.use("/api", require("./routes/user"));
app.get("/api/health", function (req, res) { res.json({ ok: true }); });
app.use("/api", function (req, res, next) { next(new HttpError(404, "Endpoint tidak ditemukan")); });

/* Frontend statis (opsional, untuk development satu server). Hanya folder publik — BUKAN backend/ atau .env */
const root = path.resolve(__dirname, "..", "..");
["pages", "admin", "dosen", "css", "js", "data", "assets", "components"].forEach(function (d) {
  app.use("/" + d, express.static(path.join(root, d)));
});
app.get("/", function (req, res) { res.sendFile(path.join(root, "index.html")); });

/* Penanganan error terpusat — pesan internal tidak bocor ke klien */
app.use(function (err, req, res, next) {
  if (err && err.code === "LIMIT_FILE_SIZE") err = new HttpError(400, "Ukuran berkas terlalu besar");
  if (err && err.name === "MulterError") err = new HttpError(400, "Unggahan tidak valid");
  if (err && err.type === "entity.parse.failed") err = new HttpError(400, "Format JSON tidak valid");
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "Terjadi kesalahan pada server" : err.message });
});

if (require.main === module) {
  app.listen(cfg.port, function () { console.log("MagangIn API berjalan di http://localhost:" + cfg.port); });
}
module.exports = app;
