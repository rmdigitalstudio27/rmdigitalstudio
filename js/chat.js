/* chat.js: obrolan AI. Hanya dimuat kalau dinyalakan dari panel admin. */
(function () {
'use strict';
const RM = window.RM, { esc } = RM, ik = window.IK, sesi = RM.uid(), riw = []; let kotak = null, sibuk = false;
const tb = document.createElement('button'); tb.type = 'button'; tb.className = 'buka-obrol'; tb.setAttribute('aria-label', 'Tanya asisten'); tb.innerHTML = ik('bot'); document.body.append(tb);
const gel = (t, k = '') => { const d = document.createElement('div'); d.className = 'gel ' + k; d.textContent = t; const i = kotak.querySelector('.isi-obrol'); i.append(d); i.scrollTop = i.scrollHeight; return d; };
function buka() {
  if (kotak) { kotak.hidden = false; tb.hidden = true; kotak.querySelector('input').focus(); return; }
  kotak = document.createElement('section'); kotak.className = 'obrol'; kotak.setAttribute('aria-label', 'Tanya asisten');
  kotak.innerHTML = `<header><div><b>Asisten RM</b><small>Jawaban otomatis dari AI, bisa keliru</small></div><button type="button" class="tutup" aria-label="Tutup">${ik('x')}</button></header><div class="isi-obrol" aria-live="polite"></div><form><input maxlength="400" aria-label="Pertanyaanmu" placeholder="Tulis pertanyaan" autocomplete="off"><button class="tombol ikon" aria-label="Kirim">${ik('send')}</button></form><div class="lanjut"><button type="button" class="tautan">Lanjut ke WhatsApp</button></div>`;
  document.body.append(kotak); tb.hidden = true; gel(RM.konten.atur.obrolan_sapa || 'Halo! Ada yang mau ditanyakan?'); RM.hangatkan();
  kotak.querySelector('.tutup').onclick = () => { kotak.hidden = true; tb.hidden = false; tb.focus(); };
  kotak.querySelector('.lanjut button').onclick = () => { const t = riw.filter(x => x.d === 'saya').slice(-1)[0]; RM.bukaWa('Halo RM Digital Studio, saya mau tanya soal pembuatan web.' + (t ? '\n' + t.t : '')); };
  kotak.addEventListener('keydown', e => { if (e.key === 'Escape') kotak.querySelector('.tutup').click(); });
  kotak.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const i = kotak.querySelector('input'), t = i.value.trim(); if (!t || sibuk) return; i.value = ''; gel(t, 'saya'); sibuk = true; const w = gel('Sedang menulis…', 'tunggu'), lama = riw.slice(-6); riw.push({ d: 'saya', t });
    try { const r = await RM.kirim('obrolan.tanya', { sesi, tanya: t, riwayat: lama }); if (!r.ok) throw r.error; w.remove(); gel(r.data.jawab); riw.push({ d: 'bot', t: r.data.jawab }); } catch (x) { w.textContent = (x && x.code && x.message) || 'Belum tersambung. Coba lagi atau lanjut lewat WhatsApp.'; }
    sibuk = false; i.focus();
  }; kotak.querySelector('input').focus();
}
tb.onclick = buka;
})();
