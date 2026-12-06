const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const cfg = require("../config");
const { q } = require("../db");
const { bad } = require("../util");

const dir = path.resolve(cfg.uploadDir);
fs.mkdirSync(dir, { recursive: true });

const TYPES = {
  pdf: { mimes: ["application/pdf"], ext: ".pdf", max: 700 * 1024 * 3 },
  image: { mimes: ["image/jpeg", "image/png", "image/webp"], ext: null, max: 5 * 1024 * 1024 }
};
const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "application/pdf": ".pdf" };

/* Cek isi file (magic bytes), bukan hanya klaim mime dari browser */
function sniff(buf) {
  if (buf.slice(0, 5).toString() === "%PDF-") return "application/pdf";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.slice(0, 4).toString() === "RIFF" && buf.slice(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

/* Multer menyimpan di memori (batas kecil), lalu saveFile() memvalidasi & menulis ke disk */
function parser(fields) {
  return multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: fields.length } })
    .fields(fields.map(function (f) { return { name: f, maxCount: 1 }; }));
}

async function saveFile(file, owner, kind, type) {
  const spec = TYPES[type];
  const real = sniff(file.buffer);
  if (!real || spec.mimes.indexOf(real) < 0) throw bad(type === "pdf" ? "Berkas harus PDF" : "Gambar harus JPG, PNG, atau WebP");
  if (file.size > spec.max) throw bad("Ukuran berkas terlalu besar");
  const stored = crypto.randomBytes(24).toString("hex") + EXT[real];
  fs.writeFileSync(path.join(dir, stored), file.buffer, { mode: 0o640 });
  const original = path.basename(file.originalname || "berkas").replace(/[^\w.\- ()]/g, "_").slice(0, 120);
  const r = await q("INSERT INTO files (owner_type, owner_id, kind, original_name, stored_name, mime, size) VALUES (?,?,?,?,?,?,?)",
    [owner.type, owner.id, kind, original, stored, real, file.size]);
  return { id: r.insertId, name: original };
}

function removeFile(stored) { try { fs.unlinkSync(path.join(dir, path.basename(stored))); } catch (e) { /* abaikan */ } }

module.exports = { dir, parser, saveFile, removeFile };
