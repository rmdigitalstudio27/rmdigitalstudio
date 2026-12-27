/* klien.js: deretan logo klien di dasar layar pertama. Hanya logonya, tanpa nama, dengan warna asli.
   Latar polos di sekeliling logo dibuang, lalu logonya diberi tepi seperti stiker supaya jelas di latar biru.
   Stiker terangkat bergantian; kursor membuatnya miring dan berkilau, di HP cukup disentuh atau digeser. */
(() => {
  const RM = window.RM, { $, esc } = RM, tenang = matchMedia('(prefers-reduced-motion:reduce)');
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, jepit = (x, a, b) => Math.max(a, Math.min(b, x));
  const muat = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });

  function olah(im) {
    const k = Math.min(1, 420 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k)), n = w * h, c0 = kanvas(w, h), g = c0.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, w, h); const D = g.getImageData(0, 0, w, h), d = D.data, tepi = [];
    for (let x = 0; x < w; x++) tepi.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) tepi.push(y * w, y * w + w - 1);
    /* latar polos dikenali dari garis tepi gambar; warnanya dipakai lagi untuk tepi stiker */
    let latar = null, foto = false; const jarak = i => Math.max(Math.abs(d[i * 4] - latar[0]), Math.abs(d[i * 4 + 1] - latar[1]), Math.abs(d[i * 4 + 2] - latar[2]));
    if (tepi.filter(i => d[i * 4 + 3] < 24).length < tepi.length * .05) { latar = [0, 1, 2].map(c => tepi.map(i => d[i * 4 + c]).sort((a, b) => a - b)[tepi.length >> 1]); if (tepi.filter(i => jarak(i) < 40).length < tepi.length * .9) { latar = null; foto = true; } }
    const luar = new Uint8Array(n), kosong = i => d[i * 4 + 3] < 24 || (latar && jarak(i) < 44);
    if (!foto) { const t = tepi.filter(i => kosong(i) && !luar[i] && (luar[i] = 1)), cek = j => { if (!luar[j] && kosong(j)) { luar[j] = 1; t.push(j); } }; while (t.length) { const i = t.pop(), x = i % w; if (x) cek(i - 1); if (x < w - 1) cek(i + 1); if (i >= w) cek(i - w); if (i < n - w) cek(i + w); } }
    let x0 = w, y0 = h, x1 = -1, y1 = -1, terang = 0, isi = 0; for (let i = 0; i < n; i++) if (!luar[i]) { const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (d[i * 4 + 3] > 128) { isi++; if (Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 205) terang++; } } if (x1 < 0) throw 0;
    const alas = latar || (terang > isi * .6 ? [0, 19, 68] : [255, 255, 255]);   // logo putih mendapat tepi navy
    /* siluet = logo beserta lubang di dalamnya, dilebarkan jadi tepi stiker */
    const S = new ImageData(w, h); for (let i = 0; i < n; i++) if (!luar[i]) { S.data[i * 4] = alas[0]; S.data[i * 4 + 1] = alas[1]; S.data[i * 4 + 2] = alas[2]; S.data[i * 4 + 3] = 255; } else d[i * 4 + 3] = 0;
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, R = Math.max(3, Math.sqrt(bw * bh) * .058), m = Math.ceil(R) + 1, sil = kanvas(w, h), c = kanvas(bw + m * 2, bh + m * 2), q = c.getContext('2d'); sil.getContext('2d').putImageData(S, 0, 0); g.putImageData(D, 0, 0);
    for (let r = R; r > 0; r -= Math.max(2, R / 3)) for (let t = 0; t < 40; t++) q.drawImage(sil, m - x0 + Math.cos(t * Math.PI / 20) * r, m - y0 + Math.sin(t * Math.PI / 20) * r); q.drawImage(sil, m - x0, m - y0); q.drawImage(c0, m - x0, m - y0);
    return { src: c.toDataURL('image/webp', .92), r: c.width / c.height, foto };
  }

  RM.olahLogo = async u => olah(await muat(u));
  const Klien = {
    kini: -1, tahan: 0,
    async isi(d, judul) {
      d = d.filter(x => x.logo); const w = $('#percaya'), u = $('#isiKlien'), no = this.no = (this.no || 0) + 1; w.hidden = !d.length; $('.depan').classList.toggle('ada-klien', !!d.length); if (!d.length) return;
      $('#judulKlien').textContent = judul || 'Dipercaya oleh'; this.kini = -1;
      u.innerHTML = d.map((x, i) => `<li style="--n:${i}">${x.tautan ? `<a href="${esc(x.tautan)}" target="_blank" rel="noopener" aria-label="${esc(x.nama)}" draggable="false"><span class="lg"></span></a>` : `<span role="img" aria-label="${esc(x.nama)}"><span class="lg"></span></span>`}</li>`).join('');
      this.li = [...u.children]; if (!this.siap) this.pasang(); dispatchEvent(new Event('resize'));
      for (let i = 0; i < d.length; i++) {
        const s = $('.lg', this.li[i]); let im; try { im = await muat(d[i].logo); } catch (e) { this.li[i].hidden = true; } if (no !== this.no) return; if (!im) continue;
        { let o; try { o = olah(im); } catch (e) { o = { src: im.src, r: im.naturalWidth / im.naturalHeight }; } const t = Math.min(1.12, Math.sqrt(1.5 / o.r), 3.1 / o.r); s.style.cssText = `--l:${(t * o.r).toFixed(3)};--t:${t.toFixed(3)}`; s.innerHTML = `<img src="${esc(o.src)}" alt="" draggable="false"><i></i>`; s.style.setProperty('--gbr', `url("${o.src}")`); }
        this.li[i].classList.add('ada'); await new Promise(y => setTimeout(y));
      }
      if (this.li.every(x => x.hidden)) { w.hidden = true; $('.depan').classList.remove('ada-klien'); dispatchEvent(new Event('resize')); }   // semua gambar gagal dimuat
    },
    /* i = logo yang disorot, -1 = tidak ada */
    sorot(i, ikut) {
      if (i === this.kini) return; this.li.forEach((x, k) => x.classList.toggle('nyala', k === i)); this.kini = i; if (i < 0) return;
      const p = $('#pitaL'), x = this.li[i]; if (ikut && p.scrollWidth > p.clientWidth + 2) p.scrollTo({ left: x.offsetLeft - (p.clientWidth - x.offsetWidth) / 2, behavior: 'smooth' }); if (ikut) this.geserCahaya(x.offsetLeft + x.offsetWidth / 2 - (p.scrollWidth > p.clientWidth + 2 ? jepit(x.offsetLeft - (p.clientWidth - x.offsetWidth) / 2, 0, p.scrollWidth - p.clientWidth) : 0), p.clientHeight / 2);
    },
    geserCahaya(x, y) { const s = $('#cahayaKlien'); s.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; s.style.opacity = 1; },
    pasang() {
      this.siap = true; const p = $('#pitaL'), w = $('#percaya'); new ResizeObserver(() => p.classList.toggle('lebih', p.scrollWidth > p.clientWidth + 2)).observe($('#isiKlien')); let tampak = false, kursor = false, seret = null, minta = 0, px = 0, py = 0;
      new IntersectionObserver(e => { tampak = e[e.length - 1].isIntersecting; }, { threshold: .6 }).observe(p);
      const bersih = () => { kursor = false; w.classList.remove('dipegang'); this.li.forEach(x => $('.lg', x).classList.remove('kena')); $('#cahayaKlien').style.opacity = 0; this.sorot(-1); this.tahan = Date.now() + 900; };
      const gambar = () => {
        minta = 0; if (!kursor) return; const r0 = p.getBoundingClientRect(); this.geserCahaya(px - r0.left, py - r0.top); let dekat = -1;
        this.li.forEach((x, i) => { const s = $('.lg', x), b = x.getBoundingClientRect(), kena = px >= b.left && px <= b.right && py >= b.top && py <= b.bottom; if (kena) dekat = i; const dx = px - (b.left + b.width / 2), dy = py - (b.top + b.height / 2);
          s.style.setProperty('--mx', (dx + s.offsetWidth / 2).toFixed(1) + 'px'); s.style.setProperty('--my', (dy + s.offsetHeight / 2).toFixed(1) + 'px'); s.classList.toggle('kena', kena); s.style.setProperty('--ry', kena ? (dx / b.width * 34).toFixed(1) + 'deg' : '0deg'); s.style.setProperty('--rx', kena ? (-dy / b.height * 26).toFixed(1) + 'deg' : '0deg'); });
        this.sorot(dekat);
      };
      p.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; px = e.clientX; py = e.clientY; if (!kursor) { kursor = true; w.classList.add('dipegang'); } if (seret) { const g = px - seret.x; if (Math.abs(g) > 5) seret.jalan = true; if (seret.jalan) p.scrollLeft = seret.s - g; } if (!minta) minta = requestAnimationFrame(gambar); });
      p.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { seret = null; bersih(); this.li.forEach(x => ['--rx', '--ry'].forEach(v => $('.lg', x).style.setProperty(v, '0deg'))); setTimeout(() => { if (!kursor) this.li.forEach(x => ['--mx', '--my'].forEach(v => $('.lg', x).style.removeProperty(v))); }, 500); } });
      p.addEventListener('pointerdown', e => { this.tahan = Date.now() + 5000; if (e.pointerType === 'mouse') { if (p.scrollWidth > p.clientWidth + 2) seret = { x: e.clientX, s: p.scrollLeft, jalan: false }; return; } const x = e.target.closest('li'); if (x) this.sorot(this.li.indexOf(x), true); });
      addEventListener('pointerup', () => { if (seret && seret.jalan) this.habisSeret = Date.now(); seret = null; });
      p.addEventListener('click', e => { if (Date.now() - (this.habisSeret || 0) < 120) { e.preventDefault(); e.stopPropagation(); } }, true);
      p.addEventListener('touchmove', () => { this.tahan = Date.now() + 5000; $('#cahayaKlien').style.opacity = 0; }, { passive: true });
      p.addEventListener('focusin', e => { const x = e.target.closest('li'); if (x && e.target.matches(':focus-visible')) { this.tahan = Date.now() + 8000; this.sorot(this.li.indexOf(x), true); } });
      setInterval(() => { if (tampak && !kursor && !document.hidden && !tenang.matches && Date.now() > this.tahan) { const L = this.li.length; for (let k = 1; k <= L; k++) { const n = (this.kini + k + L) % L; if (this.li[n].classList.contains('ada')) { this.sorot(n, true); break; } } } }, 2600);
    }
  };
  RM.Klien = Klien;
})();
