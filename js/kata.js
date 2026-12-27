/* kata.js: Testimoni. Setumpuk kartu yang bisa dilempar ke samping, dengan daftar pemakainya di sebelah kiri.
   Baru ada satu testimoni pun tetap tampil sebagai tumpukan. Teksnya apa adanya, tidak diubah. */
(() => {
'use strict';
const RM = window.RM, { $, esc } = RM, ik = window.IK, $$ = s => [...document.querySelectorAll(s)], tenang = matchMedia('(prefers-reduced-motion:reduce)');
/*ikon:star external-link arrow-right*/
const inisial = n => n.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(x => !/^(bu|ibu|pak|bapak|kak|mas|mbak)$/i.test(x)).slice(0, 2).map(x => x[0] || '').join('').toUpperCase() || 'RM', sama = (a, b) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

/* nama yang diisi dengan nama produk dianggap web yang dipakai, lalu sekolah atau usahanya yang tampil sebagai pemberi testimoni.
   Wajah: foto orangnya, atau logo klien yang namanya sama, atau inisial */
function rapi(x, klien) {
  const P = RM.konten.produk, polos = s => s.trim().replace(/^["“”']+([\s\S]*?)["“”']+$/, '$1').trim(), cocok = P.find(p => sama(p.nama, x.nama) || sama(RM.Karya.belah(p)[0], x.nama)), produk = P.find(p => p.id === x.produk) || cocok, tukar = cocok && x.instansi, nama = tukar ? x.instansi : x.nama, instansi = tukar || sama(x.nama, x.instansi) ? '' : x.instansi, kl = klien.find(k => k.logo && (sama(k.nama, x.instansi) || sama(k.nama, x.nama)));
  return { nama, instansi, produk, isi: RM.utuh(polos(x.isi)), bintang: x.bintang, foto: x.foto, logo: !x.foto && kl ? kl.logo : '' };
}
const muka = x => x.foto || x.logo ? `<img class="${x.foto ? '' : 'logo'}" src="${esc(x.foto || x.logo)}" alt="" loading="lazy" decoding="async" draggable="false" data-inisial="${esc(inisial(x.nama))}">` : `<i>${esc(inisial(x.nama))}</i>`;

const Testi = {
  isi(d0, klien) {
    const d = d0.map(x => rapi(x, klien)); this.d = d; this.u = d.map((_, i) => i); ['#testimoni', '#navTesti', '#kakiTesti'].forEach(x => $(x).hidden = !d.length); if (!d.length) return;
    const n = d.length, el = $('#isiTesti');
    $('#ketTesti').hidden = $('#arahT').hidden = n < 2; el.dataset.n = n;
    el.innerHTML = d.map((x, i) => { const p = x.produk, g = p && RM.Karya.gbr(p)[0]; return `<figure class="testi${x.bintang ? '' : ' tanpa-b'}" data-i="${i}"><span class="petik" aria-hidden="true">“</span>${x.bintang ? `<div class="bintang" role="img" aria-label="${x.bintang} dari 5 bintang">${[1, 2, 3, 4, 5].map(b => `<span class="${b <= x.bintang ? 'isi-b' : ''}">${ik('star')}</span>`).join('')}</div>` : ''}<blockquote class="${x.isi.length > 260 ? 'panjang' : x.isi.length < 90 ? 'pendek' : ''}">${esc(x.isi)}</blockquote>${x.isi.length > 260 ? '<button type="button" class="semua-t" data-semua-t>Baca semua</button>' : ''}<figcaption><span class="wajah">${muka(x)}</span><span><b>${esc(x.nama)}</b>${x.instansi ? `<small>${esc(x.instansi)}</small>` : ''}</span></figcaption>${p ? `<div class="pakai">${g ? `<img src="${esc(g)}" alt="" loading="lazy" decoding="async">` : ''}<span><small>Web yang dipakai</small><b>${esc(RM.Karya.belah(p)[0])}</b></span>${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener" data-prod="${p.id}">Lihat demo${ik('external-link')}</a>` : `<a href="#portfolio" data-buka-k="${p.id}">Lihat webnya${ik('arrow-right')}</a>`}</div>` : ''}</figure>`; }).join('');
    const org = x => `<span class="wajah">${muka(x)}</span><span><b>${esc(x.nama)}</b>${x.instansi ? `<small>${esc(x.instansi)}</small>` : ''}</span>`; $('#orang').innerHTML = n < 2 ? `<div class="satu">${org(d[0])}</div>` : d.map((x, i) => `<button type="button" data-orang="${i}">${org(x)}</button>`).join('');
    this.susun(); this.ukur(); this.olah = false; if (this.dekat) this.logo(); if (this.siap) return; this.siap = true; addEventListener('resize', () => this.ukur()); this.seret(el); new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); this.dekat = true; this.logo(); } }, { rootMargin: '900px' }).observe($('#testimoni'));
    new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); if (this.d.length > 1 && !tenang.matches) { el.classList.add('ajak'); setTimeout(() => el.classList.remove('ajak'), 1500); } } }, { threshold: .6 }).observe(el);
  },
  susun() { const el = $('#isiTesti'); this.u.forEach((i, k) => { const c = $(`.testi[data-i="${i}"]`, el); c.style.setProperty('--k', k); c.classList.toggle('jauh', k > 2); c.inert = k > 0; c.setAttribute('aria-hidden', k > 0); c.style.zIndex = 20 - k; }); $$('#orang button').forEach((b, i) => { const p = i === this.u[0]; b.setAttribute('aria-pressed', p); if (p && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); }); $('#hitT').textContent = `${this.u[0] + 1} dari ${this.d.length}`; },
  /* logo yang dipakai sebagai foto: latar polosnya dibuang lalu ditampilkan utuh di dalam lingkaran. Foto orang dibiarkan memenuhi lingkaran */
  async logo() {
    if (this.olah) return; this.olah = true; const d = this.d;
    for (const u of new Set(d.map(x => x.foto || x.logo).filter(Boolean))) {
      let o; try { o = await RM.olahLogo(u); } catch (e) { continue; } if (d !== this.d) return; if (o.foto) continue; const m = 100 / Math.hypot(1, o.r);
      $$('.testimoni .wajah img').forEach(g => { if (g.getAttribute('src') !== u) return; g.src = o.src; g.className = 'utuh-l'; g.style.cssText = `width:${(m * o.r).toFixed(1)}%;height:${m.toFixed(1)}%`; }); await new Promise(y => setTimeout(y));
    }
  },
  ukur() { $$('.semua-t').forEach(b => { const q = b.previousElementSibling; b.hidden = !q.classList.contains('utuh') && q.scrollHeight <= q.clientHeight + 3; }); },
  atas() { return $(`#isiTesti .testi[data-i="${this.u[0]}"]`); },
  /* arah 1: kartu atas dilempar ke belakang; -1: kartu paling belakang kembali ke depan */
  maju(arah = 1, sisi = -1) {
    if (this.d.length < 2 || this.sibuk) return; const c = arah > 0 ? this.atas() : $(`#isiTesti .testi[data-i="${this.u.at(-1)}"]`), pindah = () => arah > 0 ? this.u.push(this.u.shift()) : this.u.unshift(this.u.pop());
    if (tenang.matches) { pindah(); return this.susun(); } this.sibuk = true; const luar = `translate3d(${sisi * 118}%,-4%,0) rotate(${sisi * 14}deg)`;
    if (arah > 0) { const dari = getComputedStyle(c).transform; c.animate([{ transform: dari }, { transform: luar }], { duration: 260, easing: 'cubic-bezier(.4,0,.7,.4)' }).onfinish = () => { c.style.removeProperty('--dx'); pindah(); this.susun(); c.animate([{ transform: luar, opacity: 0 }, { transform: getComputedStyle(c).transform, opacity: getComputedStyle(c).opacity }], { duration: 260, easing: 'ease-out' }); this.sibuk = false; }; }
    else { pindah(); this.susun(); c.animate([{ transform: luar, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => this.sibuk = false; }
  },
  pilih(i) { if (i === this.u[0] || this.sibuk) return; const j = this.u.indexOf(i); this.u = [this.u[0], ...this.u.slice(j), ...this.u.slice(1, j)]; this.susun(); this.maju(1, -1); },
  seret(el) {
    let x0 = 0, y0 = 0, dx = 0, t0 = 0, c = null, kunci = false;
    el.addEventListener('pointerdown', e => { if (this.sibuk || this.d.length < 2 || e.button || e.target.closest('a,button')) return; c = e.target.closest('.testi'); if (c !== this.atas()) { c = null; return; } x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = e.timeStamp; kunci = false; });
    el.addEventListener('pointermove', e => { if (!c) return; dx = e.clientX - x0; if (!kunci) { if (Math.abs(dx) < 8) return; if (Math.abs(e.clientY - y0) > Math.abs(dx)) { c = null; return; } kunci = true; c.setPointerCapture(e.pointerId); c.classList.add('ditarik'); } c.style.setProperty('--dx', dx + 'px'); });
    const lepas = e => { if (!c) return; const k = c; c = null; if (!kunci) return; k.classList.remove('ditarik'); const cepat = Math.abs(dx) / Math.max(1, e.timeStamp - t0); if (e.type === 'pointerup' && (Math.abs(dx) > 90 || (cepat > .5 && Math.abs(dx) > 30))) this.maju(1, Math.sign(dx)); else k.style.removeProperty('--dx'); };
    el.addEventListener('pointerup', lepas); el.addEventListener('pointercancel', lepas);
  }
};
RM.Kata = Testi;
document.addEventListener('click', e => { const b = e.target.closest('[data-testi],[data-orang],[data-semua-t]'); if (!b) return; if (b.dataset.testi) Testi.maju(+b.dataset.testi); else if (b.dataset.orang) Testi.pilih(+b.dataset.orang); else b.previousElementSibling.classList.add('utuh'); });
document.addEventListener('error', e => { const t = e.target; if (!t.closest) return; if (t.dataset.inisial) t.outerHTML = `<i>${esc(t.dataset.inisial)}</i>`; else if (t.closest('.pakai')) t.remove(); }, true);
})();
