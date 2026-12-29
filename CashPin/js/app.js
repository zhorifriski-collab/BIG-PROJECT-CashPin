// js/app.js : logika semua halaman CashPin
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const page = document.body.dataset.page;
const KAT = ["Makanan", "Transport", "Belanja", "Hiburan", "Tagihan", "Lainnya"];
let user = {}, transaksi = [], anggaran = [], target = [];

/* ===== Fungsi bantuan ===== */
const rp = n => "Rp " + Math.abs(n).toLocaleString("id-ID");
const rpS = n => (n < 0 ? "-" : "") + rp(n);
const rpT = n => (n < 0 ? "-" : "+") + rp(n);
const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const lalu = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const blnIni = () => iso().slice(0, 7);
const tglIndo = t => new Date(t + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
const nmBln = m => new Date(m + "-01T00:00:00").toLocaleDateString("id-ID", { month: "long", year: "numeric" });
const aman = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = el => Number(el.value.replace(/\D/g, "")) || 0;
const fmt = el => el.addEventListener("input", () => {
  const a = el.value.replace(/\D/g, "");
  el.value = a ? "Rp " + Number(a).toLocaleString("id-ID") : "";
});
const msg = (id, ok, teks) => { const el = $(id); el.classList.toggle("ok", ok); el.textContent = teks; };
const onSub = (id, fn) => $(id).addEventListener("submit", e => { e.preventDefault(); fn(e); });
const opsi = list => list.map(k => `<option>${k}</option>`).join("");
const total = list => {
  let m = 0, k = 0;
  for (const t of list) {
    if (t.nominal > 0) m += t.nominal;
    else k += Math.abs(t.nominal);
  }
  return { m, k, s: m - k };
};

/* ===== Koneksi ke PHP ===== */
async function api(file, data) {
  const opt = data ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) } : {};
  try {
    const r = await fetch("api/" + file, opt);
    const j = await r.json();
    if (r.status === 401 && page !== "login" && page !== "lupa") location.href = "login.html";
    return Object.assign({}, j, { ok: r.ok });
  } catch (err) {
    return { ok: false, error: "Tidak bisa terhubung ke server PHP. Buka lewat XAMPP: http://localhost/CashPin/login.html" };
  }
}

async function muat() {
  const d = await api("data.php");
  if (!d.ok) {
    $("main").innerHTML = `<p class="kosong">${aman(d.error || "Gagal memuat data.")}</p>`;
    return false;
  }
  user = d.user;
  transaksi = d.transaksi;
  anggaran = d.anggaran;
  target = d.target;
  return true;
}

/* ===== Komponen tampilan ===== */
const isiSaldo = () => {
  const t = total(transaksi);
  $("#saldo").textContent = rpS(t.s);
  $("#masuk").textContent = rp(t.m);
  $("#keluar").textContent = rp(t.k);
};
const baris = t => `<div class="baris"><div><b>${aman(t.nama)}</b><small>${aman(t.kategori)} · ${tglIndo(t.tanggal)}</small></div>
  <b class="${t.nominal < 0 ? "keluar" : "masuk"}">${rpT(t.nominal)}</b></div>`;
const prog = (nama, v, b, ket, warn) => {
  const p = b ? Math.round((v / b) * 100) : 0;
  const hi = warn && p >= 90;
  return `<div class="prog"><div class="baris"><b>${aman(nama)}</b><span class="${hi ? "keluar" : "abu"}">${p}%</span></div>
    <div class="bar"><i class="${hi ? "bahaya" : ""}" style="width:${Math.min(p, 100)}%"></i></div><small>${ket}</small></div>`;
};
const tbl = (head, rows, kosong) => (rows.length ? `<tr>${head}</tr>${rows.join("")}` : `<tr><td class="kosong">${kosong}</td></tr>`);

/* ===== Menu & keluar ===== */
const btnMenu = $("#menuToggle");
if (btnMenu) btnMenu.addEventListener("click", () => $("#mainNav").classList.toggle("buka"));
for (const a of $$(".nav-keluar")) {
  a.addEventListener("click", async e => {
    e.preventDefault();
    await api("akun.php", { aksi: "keluar" });
    location.href = "login.html";
  });
}

/* ===== Logika tiap halaman ===== */
const halaman = {
  login() {
    let daftar = false;
    $("#ketMode").addEventListener("click", e => {
      if (e.target.id !== "gantiMode") return;
      e.preventDefault();
      daftar = !daftar;
      $("#barisNama").hidden = !daftar;
      $("#barisLupa").hidden = daftar;
      $("#judul").textContent = daftar ? "Buat akun baru" : "Masuk ke akunmu";
      $("#btnKirim").textContent = daftar ? "Daftar" : "Masuk";
      $("#ketMode").innerHTML = daftar
        ? 'Sudah punya akun? <a href="#" id="gantiMode">Masuk</a>'
        : 'Belum punya akun? <a href="#" id="gantiMode">Daftar</a>';
      $("#pesan").textContent = "";
    });
    onSub("#formLogin", async () => {
      const email = $("#email").value.trim();
      const password = $("#pass").value;
      if (!email || password.length < 6) return msg("#pesan", false, "Isi email/nomor HP dan password minimal 6 karakter.");
      const r = await api("akun.php", { aksi: daftar ? "daftar" : "masuk", nama: $("#nama").value, email, password });
      if (!r.ok) return msg("#pesan", false, r.error);
      location.href = "beranda.html";
    });
  },

  lupa() {
    const token = new URLSearchParams(location.search).get("token");
    if (token) {
      $("#formMinta").hidden = true;
      $("#formReset").hidden = false;
      $("#judul").textContent = "Buat password baru";
    }
    onSub("#formMinta", async () => {
      const email = $("#email").value.trim();
      if (!email) return msg("#pesan", false, "Isi email atau nomor HP.");
      const r = await api("lupa.php", { aksi: "minta", email });
      if (!r.ok) return msg("#pesan", false, r.error);
      $("#pesan").classList.add("ok");
      $("#pesan").innerHTML = r.link
        ? `Link reset dibuat (simulasi pengiriman email): <a href="${aman(r.link)}"><b>klik di sini untuk reset password</b></a>. Berlaku 15 menit.`
        : "Jika akun terdaftar, link reset akan dikirim.";
    });
    onSub("#formReset", async () => {
      const p = $("#passBaru").value;
      if (p.length < 6) return msg("#pesan2", false, "Password baru minimal 6 karakter.");
      if (p !== $("#passUlang").value) return msg("#pesan2", false, "Password dan ulangannya tidak sama.");
      const r = await api("lupa.php", { aksi: "reset", token, password: p });
      if (!r.ok) return msg("#pesan2", false, r.error);
      alert("Password berhasil diubah. Silakan masuk dengan password baru.");
      location.href = "login.html";
    });
  },

  beranda() {
    const j = new Date().getHours();
    const sapa = j < 11 ? "Selamat pagi" : j < 15 ? "Selamat siang" : j < 19 ? "Selamat sore" : "Selamat malam";
    $("#sapa").textContent = `${sapa}, ${user.nama}.`;
    isiSaldo();
    $("#terbaru").innerHTML = transaksi.length ? transaksi.slice(0, 5).map(baris).join("") : '<p class="kosong">Belum ada transaksi.</p>';
  },

  tambah() {
    let masuk = false;
    const kat = $("#kategori");
    $("#tanggal").value = lalu(0);
    fmt($("#nominal"));
    const pilih = v => {
      masuk = v;
      $("#btnMasuk").classList.toggle("on", v);
      $("#btnKeluar").classList.toggle("on", !v);
      kat.disabled = v;
      if (v) kat.value = "Pemasukan";
      else if (kat.value === "Pemasukan") kat.value = "Makanan";
    };
    $("#btnKeluar").addEventListener("click", () => pilih(false));
    $("#btnMasuk").addEventListener("click", () => pilih(true));
    onSub("#formTambah", async () => {
      const n = num($("#nominal"));
      const k = masuk ? "Pemasukan" : kat.value;
      if (n <= 0) return msg("#pesan", false, "Isi nominal lebih dari 0.");
      const r = await api("transaksi.php", { tanggal: $("#tanggal").value || lalu(0), nama: $("#catatan").value.trim() || k, kategori: k, nominal: masuk ? n : -n });
      if (!r.ok) return msg("#pesan", false, r.error);
      location.href = "riwayat.html";
    });
  },

  riwayat() {
    $("#fKategori").innerHTML = '<option value="">Semua kategori</option>' + opsi([...KAT, "Pemasukan"]);
    const tampil = () => {
      const d = $("#fDari").value, s = $("#fSampai").value, k = $("#fKategori").value;
      const list = transaksi.filter(t => (!d || t.tanggal >= d) && (!s || t.tanggal <= s) && (!k || t.kategori === k));
      const t = total(list);
      $("#jumlah").textContent = list.length + " transaksi";
      $("#totalMasuk").textContent = rp(t.m);
      $("#totalKeluar").textContent = rp(t.k);
      if (!list.length) {
        $("#daftar").innerHTML = '<div class="kartu"><p class="kosong">Tidak ada transaksi yang cocok.</p></div>';
        return;
      }
      let html = "", prev = "";
      for (const x of list) {
        if (x.tanggal !== prev) {
          html += `${prev ? "</div>" : ""}<h3 class="grup">${tglIndo(x.tanggal)}</h3><div class="kartu">`;
          prev = x.tanggal;
        }
        html += baris(x);
      }
      $("#daftar").innerHTML = html + "</div>";
    };
    for (const id of ["#fDari", "#fSampai", "#fKategori"]) $(id).addEventListener("input", tampil);
    $("#btnReset").addEventListener("click", () => {
      $("#fDari").value = "";
      $("#fSampai").value = "";
      $("#fKategori").value = "";
      tampil();
    });
    tampil();
  },

  anggaran() {
    fmt($("#batas"));
    $("#kategoriAng").innerHTML = opsi(KAT);
    const tampil = () => {
      const bln = transaksi.filter(t => t.tanggal.startsWith(blnIni()));
      const peta = {};
      for (const a of anggaran) peta[a.kategori] = a.batas;
      let tb = 0, tp = 0;
      $("#daftar").innerHTML = KAT.map(k => {
        const p = total(bln.filter(t => t.kategori === k)).k;
        const b = peta[k];
        if (!b) return `<div class="kartu"><b>${k}</b><small style="display:block">Belum ada batas · terpakai ${rp(p)} bulan ini</small></div>`;
        tb += b; tp += p;
        const sisa = b - p;
        return `<div class="kartu">${prog(k, p, b, `${rp(p)} dari ${rp(b)} · ${sisa >= 0 ? "sisa " : "melebihi batas "}${rp(sisa)}`, true)}</div>`;
      }).join("");
      $("#totalBatas").textContent = rp(tb);
      $("#totalPakai").textContent = rp(tp);
      $("#sisa").textContent = rpS(tb - tp);
    };
    const isi = () => {
      const a = anggaran.find(x => x.kategori === $("#kategoriAng").value);
      $("#batas").value = a ? "Rp " + a.batas.toLocaleString("id-ID") : "";
    };
    $("#kategoriAng").addEventListener("change", isi);
    onSub("#formAnggaran", async () => {
      const r = await api("anggaran.php", { kategori: $("#kategoriAng").value, batas: num($("#batas")) });
      if (!r.ok) return msg("#pesan", false, r.error);
      await muat();
      tampil();
      msg("#pesan", true, "Batas anggaran disimpan.");
    });
    tampil();
    isi();
  },

  target() {
    const render = () => {
      $("#daftar").innerHTML = target.length
        ? target.map((g, i) => `<div class="kartu">
            ${prog(g.nama, g.terkumpul, g.target, `${rp(g.terkumpul)} dari ${rp(g.target)} · ${g.tenggat ? "tenggat " + tglIndo(g.tenggat) : "tanpa tenggat"}`, false)}
            <form class="form-setor" data-i="${i}"><input inputmode="numeric" placeholder="Rp 0" autocomplete="off" aria-label="Nominal tabungan">
            <button class="tombol" type="submit">Tambah Tabungan</button></form></div>`).join("")
        : '<div class="kartu"><p class="kosong">Belum ada target tabungan.</p></div>';
      for (const el of $$(".form-setor input")) fmt(el);
    };
    render();
    fmt($("#nomTarget"));
    onSub("#daftar", async e => {
      const n = num(e.target.querySelector("input"));
      if (n <= 0) return alert("Isi nominal tabungan lebih dari 0.");
      const r = await api("target.php", { aksi: "setor", id: target[e.target.dataset.i].id, nominal: n });
      if (!r.ok) return alert(r.error);
      await muat();
      render();
    });
    onSub("#formTarget", async e => {
      const r = await api("target.php", { aksi: "tambah", nama: $("#namaTarget").value.trim(), nominal: num($("#nomTarget")), tenggat: $("#tenggat").value });
      if (!r.ok) return msg("#pesan", false, r.error);
      e.target.reset();
      await muat();
      render();
      msg("#pesan", true, "Target tabungan dibuat.");
    });
  },

  laporan() {
    let per = "harian";
    const tampil = () => {
      const h = lalu(0), a = lalu(6);
      let list, ket;
      if (per === "harian") {
        list = transaksi.filter(t => t.tanggal === h);
        ket = "Hari ini, " + tglIndo(h);
      } else if (per === "mingguan") {
        list = transaksi.filter(t => t.tanggal >= a && t.tanggal <= h);
        ket = `7 hari terakhir (${tglIndo(a)} sampai ${tglIndo(h)})`;
      } else {
        list = transaksi.filter(t => t.tanggal.startsWith(blnIni()));
        ket = "Bulan " + nmBln(blnIni());
      }
      const t = total(list), pk = {};
      $("#ketPeriode").textContent = ket;
      $("#lapMasuk").textContent = rp(t.m);
      $("#lapKeluar").textContent = rp(t.k);
      $("#lapSelisih").textContent = rpS(t.s);
      for (const x of list) {
        if (x.nominal < 0) {
          if (!pk[x.kategori]) pk[x.kategori] = { j: 0, n: 0 };
          pk[x.kategori].j++;
          pk[x.kategori].n += Math.abs(x.nominal);
        }
      }
      const rKat = Object.keys(pk).map(k =>
        `<tr><td>${aman(k)}</td><td>${pk[k].j}x</td><td class="kanan">${rp(pk[k].n)}</td><td class="kanan">${Math.round((pk[k].n / t.k) * 100)}%</td></tr>`);
      $("#tabelKategori").innerHTML = tbl("<th>Kategori</th><th>Jumlah</th><th class='kanan'>Total</th><th class='kanan'>Persen</th>", rKat, "Belum ada pengeluaran pada periode ini.");
      const rTrx = list.map(x =>
        `<tr><td>${tglIndo(x.tanggal)}</td><td>${aman(x.nama)}</td><td>${aman(x.kategori)}</td><td class="kanan ${x.nominal < 0 ? "keluar" : "masuk"}">${rpT(x.nominal)}</td></tr>`);
      $("#tabelTransaksi").innerHTML = tbl("<th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class='kanan'>Nominal</th>", rTrx, "Belum ada transaksi pada periode ini.");
    };
    for (const b of $$(".tab")) {
      b.addEventListener("click", () => {
        per = b.dataset.p;
        for (const x of $$(".tab")) x.classList.toggle("on", x === b);
        tampil();
      });
    }
    $("#btnCetak").addEventListener("click", () => window.print());
    tampil();
  },

  dompet() {
    isiSaldo();
    const pb = {};
    for (const t of transaksi) {
      const b = t.tanggal.slice(0, 7);
      if (!pb[b]) pb[b] = { m: 0, k: 0 };
      if (t.nominal > 0) pb[b].m += t.nominal;
      else pb[b].k += Math.abs(t.nominal);
    }
    const rows = Object.keys(pb).sort().reverse().map(b => {
      const p = pb[b], s = p.m - p.k;
      return `<tr><td>${nmBln(b)}</td><td class="kanan">${rp(p.m)}</td><td class="kanan">${rp(p.k)}</td><td class="kanan ${s < 0 ? "keluar" : "masuk"}">${rpS(s)}</td></tr>`;
    });
    $("#tabelBulan").innerHTML = tbl("<th>Bulan</th><th class='kanan'>Pemasukan</th><th class='kanan'>Pengeluaran</th><th class='kanan'>Selisih</th>", rows, "Belum ada transaksi.");
  },

  profil() {
    const isi = () => {
      $("#profilNama").textContent = user.nama;
      $("#profilEmail").textContent = user.email;
      $("#inNama").value = user.nama;
      $("#inEmail").value = user.email;
      $(".foto").textContent = user.nama.charAt(0).toUpperCase();
    };
    isi();
    onSub("#formInfo", async () => {
      const r = await api("profil.php", { aksi: "info", nama: $("#inNama").value, email: $("#inEmail").value });
      if (r.ok) { await muat(); isi(); }
      msg("#pesanInfo", r.ok, r.ok ? "Informasi akun berhasil diubah." : r.error);
    });
    onSub("#formPass", async e => {
      if ($("#passBaru").value !== $("#passUlang").value) return msg("#pesanPass", false, "Password baru dan ulangannya tidak sama.");
      const r = await api("profil.php", { aksi: "password", lama: $("#passLama").value, baru: $("#passBaru").value });
      if (r.ok) e.target.reset();
      msg("#pesanPass", r.ok, r.ok ? "Password berhasil diubah." : r.error);
    });
  }
};

/* ===== Jalankan halaman ===== */
(async () => {
  if (!halaman[page]) return;
  if (page === "login" || page === "lupa" || await muat()) halaman[page]();
})();
