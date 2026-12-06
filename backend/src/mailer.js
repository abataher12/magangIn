const nodemailer = require("nodemailer");
const cfg = require("./config");

const transport = cfg.smtp.host
  ? nodemailer.createTransport({ host: cfg.smtp.host, port: cfg.smtp.port, secure: cfg.smtp.port === 465, auth: cfg.smtp.user ? { user: cfg.smtp.user, pass: cfg.smtp.pass } : undefined })
  : null;

/* Tanpa SMTP (mode dev) isi email dicetak ke konsol supaya alur reset sandi tetap bisa dicoba */
async function send(to, subject, text, html) {
  if (!transport) { console.log("\n[EMAIL dev] ke: " + to + "\nsubjek: " + subject + "\n" + text + "\n"); return; }
  await transport.sendMail({ from: cfg.smtp.from, to: to, subject: subject, text: text, html: html });
}

async function sendReset(to, name, link) {
  const text = "Halo " + name + ",\n\nKami menerima permintaan atur ulang kata sandi MagangIn.\nBuka tautan berikut (berlaku 30 menit, sekali pakai):\n" + link + "\n\nJika bukan kamu, abaikan email ini.";
  const html = "<p>Halo " + String(name).replace(/[<>&]/g, "") + ",</p><p>Kami menerima permintaan atur ulang kata sandi MagangIn. Tautan berlaku <b>30 menit</b> dan hanya bisa dipakai sekali.</p>" +
    '<p><a href="' + link + '">Atur ulang kata sandi</a></p><p>Jika bukan kamu, abaikan email ini.</p>';
  await send(to, "Atur ulang kata sandi MagangIn", text, html);
}

module.exports = { send, sendReset };
