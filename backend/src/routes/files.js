const path = require("path");
const express = require("express");
const { q } = require("../db");
const A = require("../middleware/auth");
const up = require("../middleware/upload");
const U = require("../util");

const r = express.Router();

/* Unduh berkas — hanya pihak yang berhak:
   admin: semua | pemilik berkas | mahasiswa: surat rekomendasi miliknya | dosen: surat yang ia unggah */
r.get("/:id", U.wrap(async function (req, res) {
  const id = U.id(req.params.id, "Berkas");
  const rows = await q("SELECT * FROM files WHERE id = ?", [id]);
  if (!rows.length) throw new U.HttpError(404, "Berkas tidak ditemukan");
  const f = rows[0];

  let allowed = !!A.read(req, "admin");
  const user = !allowed && A.read(req, "user");
  const lec = !allowed && A.read(req, "lecturer");
  if (!allowed && user) {
    allowed = (f.owner_type === "user" && f.owner_id === user.id) ||
      (await q("SELECT 1 FROM recommendations WHERE letter_file_id = ? AND user_id = ?", [id, user.id])).length > 0;
  }
  if (!allowed && lec) allowed = f.owner_type === "lecturer" && f.owner_id === lec.id;
  if (!allowed) throw new U.HttpError(403, "Tidak punya akses ke berkas ini");

  res.setHeader("Content-Type", f.mime);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, max-age=0, must-revalidate");
  const inline = f.kind === "photo" || req.query.download !== "1";
  res.setHeader("Content-Disposition", (inline ? "inline" : "attachment") + '; filename="' + encodeURIComponent(f.original_name) + '"');
  res.sendFile(path.join(up.dir, f.stored_name));
}));

module.exports = r;
