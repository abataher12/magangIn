const express = require("express");
const { q, tx } = require("../db");
const A = require("../middleware/auth");
const up = require("../middleware/upload");
const S = require("../serialize");
const U = require("../util");

const r = express.Router();
r.use(A.need("lecturer"));

/* Dosen menanggapi permintaan rekomendasi (multipart: status, reply, letter[pdf]) */
r.post("/recommendations/:id/respond", up.parser(["letter"]), U.wrap(async function (req, res) {
  const id = U.id(req.params.id, "Permintaan");
  const status = U.oneOf(req.body.status, ["Disetujui", "Ditolak"], "Keputusan");
  const reply = U.str(req.body.reply, "Pesan", { max: 500 });
  const rows = await q("SELECT r.id, r.user_id, j.title, l.name AS lname FROM recommendations r LEFT JOIN jobs j ON j.id = r.job_id JOIN lecturers l ON l.id = r.lecturer_id WHERE r.id = ? AND r.lecturer_id = ?", [id, req.auth.id]);
  if (!rows.length) throw new U.HttpError(404, "Permintaan tidak ditemukan");   // bukan miliknya = tidak ada

  let letterId = null;
  const f = req.files && req.files.letter && req.files.letter[0];
  if (status === "Disetujui" && f) letterId = (await up.saveFile(f, { type: "lecturer", id: req.auth.id }, "letter", "pdf")).id;

  await tx(async function (run) {
    await run("UPDATE recommendations SET status = ?, reply = ?, responded_at = NOW(), letter_file_id = CASE WHEN ? = 'Ditolak' THEN NULL ELSE COALESCE(?, letter_file_id) END WHERE id = ?",
      [status, reply, status, letterId, id]);
    await S.notify(run, rows[0].user_id, rows[0].lname + (status === "Disetujui" ? " menyetujui" : " menolak") + " permintaan rekomendasimu untuk " + (rows[0].title || "lowongan") + ".", "status.html", status === "Disetujui" ? "success" : "error");
  });
  res.json({ ok: true });
}));

module.exports = r;
