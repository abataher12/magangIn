/* Validasi & helper kecil (tanpa dependensi) */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const bad = function (msg) { return new HttpError(400, msg); };

function str(v, name, opts) {
  opts = opts || {};
  const s = v == null ? "" : String(v).trim();
  if (!s && opts.required) throw bad(name + " wajib diisi");
  if (s.length > (opts.max || 255)) throw bad(name + " terlalu panjang");
  return s;
}
function email(v) {
  const s = str(v, "Email", { required: true, max: 160 }).toLowerCase();
  if (!EMAIL.test(s)) throw bad("Format email tidak valid");
  return s;
}
function password(v) {
  const s = v == null ? "" : String(v);
  if (s.length < 8) throw bad("Kata sandi minimal 8 karakter");
  if (s.length > 72) throw bad("Kata sandi maksimal 72 karakter");   // batas bcrypt
  return s;
}
function oneOf(v, list, name) {
  if (list.indexOf(v) < 0) throw bad(name + " tidak valid");
  return v;
}
function id(v, name) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw bad((name || "ID") + " tidak valid");
  return n;
}
/* Bungkus handler async agar error masuk ke middleware error */
const wrap = function (fn) { return function (req, res, next) { Promise.resolve(fn(req, res, next)).catch(next); }; };

module.exports = { HttpError, bad, str, email, password, oneOf, id, wrap };
