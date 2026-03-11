import { materials } from './materials.js';

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

/**
 * 1) Buat project di Firebase Console
 * 2) Enable Authentication -> Sign-in method -> Google
 * 3) Copy Firebase config ke object di bawah ini
 */
const firebaseConfig = {
  apiKey: "AIzaSyDtIfzZZfVOCrdoiRLj_TryAggVO7k04lo",
  authDomain: "arbs-project.firebaseapp.com",
  projectId: "arbs-project",
  storageBucket: "arbs-project.firebasestorage.app",
  messagingSenderId: "269381081080",
  appId: "1:269381081080:web:69296f8df429b3af37a80d",
  measurementId: "G-RXK7Z973LX"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

const $app = document.getElementById('app');

const state = {
  user: null,
  route: parseRoute(location.hash),
  videoUrl: "./video/edukasi.mp4", 
};

window.addEventListener('hashchange', () => {
  state.route = parseRoute(location.hash);
  render();
});

function parseRoute(hash) {
  const clean = (hash || '#/login').replace('#', '');
  const [path, query] = clean.split('?');
  const parts = path.split('/').filter(Boolean);
  const q = Object.fromEntries(new URLSearchParams(query || ''));
  return { parts, q };
}

function nav(to) {
  location.hash = to;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function layout(content) {
  const isLogin = state.route.parts[0] === 'login';  // Menyaring halaman login

  // Hanya tampilkan konten tanpa header dan footer jika di halaman login
  if (isLogin) {
    return `
      <div class="min-h-screen bg-slate-950 text-white relative overflow-hidden">
        ${content}
      </div>
    `;
  }

  const userChip = state.user ? `
    <div class="flex items-center gap-3">
      <img class="h-9 w-9 rounded-full" src="${escapeHtml(state.user.photoURL || '')}" alt="">
      <div class="leading-tight">
        <div class="text-sm font-semibold">${escapeHtml(state.user.displayName || 'User')}</div>
        <div class="text-xs text-slate-500">${escapeHtml(state.user.email || '')}</div>
      </div>
    </div>
  ` : '';

  const topbar = state.user ? `
    <div class="sticky top-0 z-10 border-b bg-black/50 backdrop-blur">
      <div class="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button class="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
            Tele-Edukasi
          </button>
          <span class="text-xs text-slate-500">ARBsmart</span>
          <img src="./logo.png" alt="ARBsmart" class="h-14 w-auto" />
          <img src="./logo fik.png" alt="ARBsmart" class="h-16 w-auto" />
          <img src="./logo uksw.png" alt="ARBsmart" class="h-8 w-auto" />
        </div>
        <div class="flex items-center gap-4">
          ${userChip}
          <button class="rounded-xl px-3 py-2 text-sm font-semibold bg-slate-900 text-white hover:opacity-90" onclick="window.__logout()">
            Keluar
          </button>
        </div>
      </div>
    </div>
  ` : '';

  // Kembalikan layout dengan header dan footer hanya jika bukan halaman login
  return `${topbar}<main class="mx-auto max-w-5xl px-4 py-6">${content}</main>`;
}

window.__nav = (to) => nav(to);
window.__login = async () => {
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    alert("Login gagal: " + (e?.message || e));
    console.error(e);
  }
};
window.__logout = async () => {
  await signOut(auth);
};

onAuthStateChanged(auth, (user) => {
  state.user = user;
  // routing guard
  if (!user) {
    nav('#/login');
  } else {
    const p0 = state.route.parts[0];
    if (!p0 || p0 === 'login') nav('#/dashboard');
  }
  render();
});

window.__scrollTo = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

function viewLogin() {
  return `
    <!-- Glow background -->
    <div class="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-green-300/25 blur-3xl"></div>
    <div class="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-blue-400/25 blur-3xl"></div>

    <!-- NAVBAR -->
    <div class="sticky top-0 z-20 border-b border-white/10 bg-slate-950/60 backdrop-blur">
      <div class="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <button class="flex items-center gap-3" onclick="window.__scrollTo('hero')">
          <img src="./logo.png" alt="ARBs Diabetes Care" class="h-14 w-auto" />
          <img src="./logo fik.png" alt="ARBs Diabetes Care" class="h-16 w-auto" />
          <img src="./logo uksw.png" alt="ARBs Diabetes Care" class="h-8 w-auto" />
          <span class="font-extrabold tracking-tight">ARBsmart</span>
        </button>

        <div class="hidden md:flex items-center gap-8 text-sm">
          <button class="hover:text-blue-300 transition" onclick="window.__scrollTo('hero')">Beranda</button>
          <button class="hover:text-blue-300 transition" onclick="window.__scrollTo('about')">Tentang Kami</button>
          <button class="hover:text-blue-300 transition" onclick="window.__scrollTo('contact')">Kontak Kami</button>
        </div>

        <button class="rounded-2xl bg-blue-500 px-4 py-2 text-sm font-semibold hover:bg-blue-400 transition"
          onclick="window.__login()">
          Login Google
        </button>
      </div>
    </div>

    <!-- HERO -->
    <section id="hero" class="relative mx-auto max-w-6xl px-6 pt-14 pb-16">
      <div class="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <div class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/80 anim-fadeup delay-100">
            Tele-Edukasi • ARBsmart
          </div>

          <h1 class="mt-5 text-4xl font-black tracking-tight sm:text-5xl anim-fadeup delay-200">
          Edukasi ARBsmart untuk Pasien Diabetes,
          <span class="text-blue-300 anim-fadeup delay-300">ringkas dan terstruktur</span>.
          </h1>

          <p class="mt-4 text-white/75 leading-relaxed anim-fadeup delay-450">
          Akses 8 materi edukasi + 1 video MP4. Masuk dengan Google untuk membuka dashboard belajar.
          </p>

          <div class="mt-8 flex flex-wrap gap-3 anim-fadeup delay-600">
            <button class="rounded-2xl bg-blue-500 px-5 py-3 font-semibold hover:bg-blue-400 transition"
              onclick="window.__login()">
              Login dengan Google
            </button>
            <button class="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 font-semibold hover:bg-white/10 transition"
              onclick="window.__scrollTo('about')">
              Tentang Kami ↓
            </button>
          </div>
        </div>

      <div class="flex justify-center">
        <img src="gambar dokter.png" 
          alt="Login with Google" 
          class="cursor-pointer" 
          style="width:350px; height:auto;
                 animation: fadeInZoomBounce 0.7s ease-out both,
                 floating 3.2s ease-in-out infinite 0.7s;"
      </div>
    </div>
  </div>
    </section>

    <!-- ABOUT -->
    <section id="about" class="mx-auto max-w-6xl px-6 py-16 border-t border-white/10">
      <h2 class="text-2xl font-black tracking-tight">Tentang Kami</h2>
      <div class="mt-3 text-white/75 leading-relaxed space-y-4">
        <p>ARBsmart.com adalah platform edukasi kesehatan yang berfokus pada pemanfaatan terapi ARBsmart dalam perawatan Diabetes Melitus Tipe 2.</p>
        <p>Kami menyediakan informasi terpercaya mengenai fungsi ARBsmart dalam mengontrol tekanan darah sekaligus melindungi ginjal dan jantung dari komplikasi diabetes.</p>
        <p>Selain artikel informatif, kami juga menyediakan video edukasi mengenai pemanfaatan terapi ARBsmart dalam perawatan Diabetes Melitus Tipe 2 untuk memudahkan pemahaman pengguna.</p>
        <p>Melalui platform ini, masyarakat dapat memahami cara penggunaan, efek samping, serta pentingnya pemantauan terapi secara rutin.</p>
        <p>ARBsmart.com hadir sebagai sumber informasi berbasis ilmiah yang mendukung pengelolaan diabetes yang lebih aman, efektif, dan berkelanjutan.</p>
      </div>

      <div class="mt-6 grid gap-4 md:grid-cols-3">
        <div class="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div class="font-extrabold">Ringkas</div>
          <div class="mt-1 text-sm text-white/70">Materi singkat, jelas, dan mudah dipahami.</div>
        </div>
        <div class="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div class="font-extrabold">Terstruktur</div>
          <div class="mt-1 text-sm text-white/70">8 topik edukasi + 1 video MP4.</div>
        </div>
        <div class="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div class="font-extrabold">Akses Mudah</div>
          <div class="mt-1 text-sm text-white/70">Cukup login Google, bisa dari HP/laptop.</div>
        </div>
      </div>
    </section>

    <!-- CONTACT -->
    <section id="contact" class="mx-auto max-w-6xl px-6 py-16 border-t border-white/10">
  <h2 class="text-2xl font-black tracking-tight">Kontak Kami</h2>

  <p class="mt-4 text-white/75 leading-relaxed">
    Apakah Anda memerlukan bantuan atau memiliki pertanyaan tentang layanan kami? Jangan ragu untuk menghubungi kami.
    Tim kami siap memberikan solusi terbaik dan informasi yang Anda butuhkan terkait edukasi terapi ARBsmart dalam perawatan
    Diabetes Melitus Tipe 2.
  </p>

  <div class="mt-8 space-y-4">
    <div class="flex items-start gap-4">
      <div class="mt-1 text-xl">📍</div>
      <div>
        <div class="font-extrabold">Alamat:</div>
        <div class="text-white/75">Jl. Kartini No. 11A</div>
      </div>
    </div>

    <div class="flex items-start gap-4">
      <div class="mt-1 text-xl">📞</div>
      <div>
        <div class="font-extrabold">Hubungi Kami:</div>
        <div class="text-white/75">0298324861</div>
      </div>
    </div>

    <div class="flex items-start gap-4">
      <div class="mt-1 text-xl">📧</div>
      <div>
        <div class="font-extrabold">Email:</div>
        <div class="text-white/75">ask@ARBsmart.com</div>
      </div>
    </div>
  </div>

  <p class="mt-8 text-white/75 leading-relaxed">
    Kami siap membantu Anda mendapatkan informasi yang akurat dan terpercaya demi pengelolaan diabetes yang lebih optimal.
  </p>

  <div class="mt-10 text-center text-xs text-white/50">
    © ${new Date().getFullYear()} ARBsmart
  </div>
</section>
  </div>`;
}

function cardMenu({ title, subtitle, href, badge = "", icon = "📘" }) {
  return `
  <a href="${href}"
     class="group relative overflow-hidden rounded-3xl border border-slate-200 bg-blue-300 p-6 shadow-sm
            transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-slate-300">

    <div class="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-blue-600/10 blur-2xl opacity-0 group-hover:opacity-100 transition"></div>

    <div class="flex items-start gap-4">
      <div class="shrink-0 h-12 w-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-xl
                  shadow-sm group-hover:scale-[1.03] transition">
        ${icon}
      </div>

      <div class="min-w-0 flex-1">
        <div class="flex items-start justify-between gap-3">
          <div class="text-lg font-extrabold leading-snug text-slate-900">
            ${escapeHtml(title ?? "")}
          </div>

          ${badge ? `
            <div class="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
              ${escapeHtml(badge)}
            </div>
          ` : ``}
        </div>

        <div class="mt-1 text-sm text-slate-600">
          ${escapeHtml(subtitle ?? "")}
        </div>

        <div class="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
          Buka
          <span class="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
        </div>
      </div>
    </div>
  </a>`;
}

function viewDashboard() {
  const iconByIndex = ["📘","🧠","💊","⚠️","🩺","⛔","🚫","👩‍⚕️"]; // 1–8

  const cards = materials.map((m, idx) =>
    cardMenu({
      title: `${idx + 1}. ${m.title}`,
      subtitle: "Materi edukasi ringkas dan terstruktur",
      href: `#/materi?id=${encodeURIComponent(m.id)}`,
      badge: "Materi",
      icon: iconByIndex[idx] || "📘",
    })
  ).join("");

  const videoCard = cardMenu({
    title: "9. Video Edukasi",
    subtitle: "Tonton video MP4 edukasi",
    href: "#/video",
    badge: "Video",
    icon: "🎬",
  });

  return layout(`
    <style>
      @keyframes float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-8px); }
      }
      .animate-float {
        animation: float 3s ease-in-out infinite;
      }
      .quiz-card:hover .quiz-icon {
        animation: float 1s ease-in-out infinite;
      }
    </style>

    <div class="rounded-3xl border border-slate-200 bg-blue-300 p-6 shadow-sm transition-all duration-500 hover:shadow-md">
      <div class="flex items-end justify-between gap-4">
        <div>
          <div class="text-sm font-semibold text-slate-500 uppercase tracking-widest">Tele-Edukasi</div>
          <div class="mt-1 text-4xl font-black tracking-tight text-slate-900">Dashboard</div>
          <div class="mt-1 text-slate-700 font-medium">Pilih materi edukasi atau tonton video pembelajaran.</div>
        </div>

        <button class="rounded-2xl px-5 py-3 text-sm font-bold border border-white/40 bg-white/80 backdrop-blur-sm text-slate-900 hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-sm"
                onclick="window.__nav('#/about')">
          Tentang
        </button>
      </div>
    </div>

    <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      ${cards}
      ${videoCard}
    </div>

    <div class="quiz-card mt-8 relative overflow-hidden rounded-3xl border border-slate-200 bg-blue-300 p-8 shadow-md transition-all duration-500 hover:shadow-xl hover:-translate-y-1 cursor-pointer group"
         onclick="window.__nav('#/quiz')">
      
      <div class="absolute -right-10 -bottom-10 h-40 w-40 bg-white/20 rounded-full blur-3xl group-hover:bg-white/30 transition-colors duration-500"></div>
      <div class="absolute -left-10 -top-10 h-32 w-32 bg-blue-400/30 rounded-full blur-2xl"></div>

      <div class="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div class="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
          <div class="quiz-icon h-20 w-20 rounded-2xl bg-white/40 backdrop-blur-md flex items-center justify-center text-4xl shadow-inner border border-white/40 group-hover:scale-110 transition-transform duration-500">
            📝
          </div>
          <div>
            <div class="inline-block px-3 py-1 rounded-full bg-slate-900/10 text-[10px] font-black uppercase tracking-[0.2em] text-slate-700 mb-2">
              Kuis Mandiri
            </div>
            <div class="text-3xl font-black text-slate-900 leading-tight">Evaluasi Status Kesehatan</div>
            <p class="text-slate-700 text-base font-medium mt-2 max-w-md opacity-90">
              Instrumen skrining mandiri untuk mengukur indikator kondisi anda.
            </p>
          </div>
        </div>
        
        <div class="shrink-0">
           <div class="flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-lg shadow-xl group-hover:bg-blue-600 group-hover:scale-105 transition-all duration-300">
             Mulai Kuis
             <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 group-hover:translate-x-2 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 7l5 5m0 0l-5 5m5-5H6" />
             </svg>
           </div>
        </div>
      </div>
    </div>
  `);
}

function renderBlocks(blocks) {
  return blocks.map((b) => {
    if (b.type === 'p') {
      return `<p class="mt-3 leading-relaxed text-slate-800">${escapeHtml(b.text)}</p>`;
    }
    if (b.type === 'bullets') {
      const items = b.items.map(it => `<li class="mt-1">${escapeHtml(it)}</li>`).join('');
      return `
        <div class="mt-5">
          <div class="font-bold">${escapeHtml(b.title)}</div>
          <ul class="mt-2 list-disc pl-5 text-slate-800">${items}</ul>
        </div>
      `;
    }
    if (b.type === 'callout') {
      const base = b.kind === 'warning'
        ? 'border-amber-200 bg-amber-50 text-amber-900'
        : 'border-blue-200 bg-blue-50 text-blue-900';
      return `<div class="mt-5 rounded-2xl border ${base} p-4 text-sm leading-relaxed">${escapeHtml(b.text)}</div>`;
    }
    return '';
  }).join('');
}

let totalIndikator = 0; 

window.goBack = function() {
  try {
    const appContainer = document.getElementById('app'); 
    if(appContainer) {
      appContainer.innerHTML = viewDashboard(); 
    } else {
      window.history.back();
    }
  } catch (error) {
    window.history.back();
  }
}

window.updateTotal = function() {
  totalIndikator = 0; 

  // Mengambil nilai dari 6 pertanyaan
  for (let i = 1; i <= 6; i++) {
    const q = document.querySelector(`input[name="q${i}"]:checked`);
    if (q) totalIndikator += parseInt(q.value);
  }

  const totalElement = document.getElementById("total-indicator");
  if (totalElement) {
      totalElement.textContent = `Total Skor: ${totalIndikator}`;
  }

  const resultElement = document.getElementById("result");
  if (resultElement) {
    if (totalIndikator >= 9) {
      // TINGGI (9-12)
      resultElement.innerHTML = `
        <div class="animate-pop mt-4 p-4 bg-red-100 border-l-4 border-red-500 rounded-r-lg shadow-sm">
          <p class="text-red-700 font-bold text-lg">Indikasi Tinggi</p>
          <p class="text-red-600 font-medium text-sm">Gejala-gejala yang ada menunjukkan masalah kesehatan yang lebih serius. Segera hubungi dokter atau tenaga medis.</p>
        </div>
      `;
    } else if (totalIndikator >= 5) {
      // RENDAH (5-8)
      resultElement.innerHTML = `
        <div class="animate-pop mt-4 p-4 bg-amber-100 border-l-4 border-amber-500 rounded-r-lg shadow-sm">
          <p class="text-amber-700 font-bold text-lg">Indikasi Rendah</p>
          <p class="text-amber-600 font-medium text-sm">Ada beberapa gejala yang perlu diperhatikan lebih lanjut. Sebaiknya konsultasikan dengan dokter.</p>
        </div>
      `;
    } else {
      // NORMAL (0-4)
      resultElement.innerHTML = `
        <div class="animate-pop mt-4 p-4 bg-emerald-100 border-l-4 border-emerald-500 rounded-r-lg shadow-sm">
          <p class="text-emerald-700 font-bold text-lg">Kondisi Normal</p>
          <p class="text-emerald-600 font-medium text-sm">Anda dalam kondisi baik, hanya perlu pemeriksaan rutin.</p>
        </div>
      `;
    }
  }
}

function viewQuiz() {
  // Helper untuk membuat card pertanyaan
  const createQuestion = (id, text, options) => `
    <div class="bg-white/70 p-5 rounded-2xl shadow-sm border border-white mb-6">
      <p class="font-bold text-lg text-slate-700 mb-3">${id}. ${text}</p>
      <div class="flex flex-col space-y-2">
        ${options.map(opt => `
          <label class="flex items-start p-3 bg-white hover:bg-sky-50 rounded-xl cursor-pointer transition-all border border-transparent hover:border-sky-300 shadow-sm group">
            <input type="radio" name="q${id}" value="${opt.val}" onclick="updateTotal()" class="w-5 h-5 mt-1 cursor-pointer">
            <div class="ml-3">
              <span class="block font-bold text-slate-700">${opt.label} (${opt.val} Poin)</span>
              <span class="block text-sm text-slate-500 leading-tight">${opt.desc}</span>
            </div>
          </label>
        `).join('')}
      </div>
    </div>
  `;

  return layout(`
    <style>
      @keyframes popIn {
        0% { opacity: 0; transform: translateY(-10px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      .animate-pop { animation: popIn 0.4s ease-out forwards; }
      input[type="radio"] { accent-color: #0369a1; }
    </style>

    <div class="max-w-2xl mx-auto rounded-3xl border border-sky-300 bg-gradient-to-br from-sky-100 to-sky-200 p-6 md:p-8 shadow-md text-slate-800 font-sans relative">
      
      <button type="button" onclick="goBack()" class="flex items-center space-x-1 text-sky-700 hover:text-sky-900 font-medium transition-colors mb-6">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd" />
        </svg>
        <span>Kembali ke Dashboard</span>
      </button>

      <div class="mb-8 border-b border-sky-300/60 pb-4 text-center">
        <h2 class="text-3xl font-black text-sky-900 drop-shadow-sm uppercase">Kuis Kesehatan</h2>
        <p class="text-sky-700 font-medium italic">Evaluasi Kondisi Terapi ARBs</p>
      </div>

      <form id="quiz-form">
        ${createQuestion(1, "Apakah gula darah Anda saat ini normal?", [
          { val: 0, label: "Normal", desc: "70-100 mg/dL saat puasa." },
          { val: 1, label: "Rendah", desc: "Terkendali (100-126 mg/dL)." },
          { val: 2, label: "Tinggi", desc: ">126 mg/dL atau gejala haus/BAK." }
        ])}

        ${createQuestion(2, "Apakah saat ini wajah Anda bengkak?", [
          { val: 0, label: "Normal", desc: "Tidak ada pembengkakan." },
          { val: 1, label: "Rendah", desc: "Sedikit bengkak sesekali." },
          { val: 2, label: "Tinggi", desc: "Sangat bengkak (tanda masalah ginjal/obat)." }
        ])}

        ${createQuestion(3, "Apakah saat BAK jumlah urin sedikit atau menurun?", [
          { val: 0, label: "Normal", desc: "BAK normal, warna jernih/kuning." },
          { val: 1, label: "Rendah", desc: "Sedikit berkurang dari biasanya." },
          { val: 2, label: "Tinggi", desc: "Sangat sedikit atau tidak ada sama sekali." }
        ])}

        ${createQuestion(4, "Apakah saat berpindah posisi Anda merasa pusing?", [
          { val: 0, label: "Normal", desc: "Tidak merasa pusing." },
          { val: 1, label: "Rendah", desc: "Sering pusing tapi masih terkendali." },
          { val: 2, label: "Tinggi", desc: "Pusing parah saat berpindah posisi." }
        ])}

        ${createQuestion(5, "Apakah Anda merasa mudah lelah?", [
          { val: 0, label: "Normal", desc: "Energi cukup sepanjang hari." },
          { val: 1, label: "Rendah", desc: "Mudah lelah setelah aktivitas." },
          { val: 2, label: "Tinggi", desc: "Sangat lelah meskipun sudah istirahat." }
        ])}

        ${createQuestion(6, "Apakah Anda merasa penglihatan mulai kabur?", [
          { val: 0, label: "Normal", desc: "Penglihatan normal." },
          { val: 1, label: "Rendah", desc: "Sedikit kabur sesekali (malam hari)." },
          { val: 2, label: "Tinggi", desc: "Sangat kabur atau hilang sementara." }
        ])}

        <div class="mt-10">
          <div class="bg-sky-900 text-white p-6 rounded-2xl shadow-xl border border-sky-700">
            <div id="total-indicator" class="text-xl font-black mb-1">Total Skor: 0</div> 
            <div id="result">
               <p class="text-sky-300 text-sm italic">Pilih jawaban untuk melihat indikasi kesehatan.</p>
            </div> 
          </div>
        </div>

        <div class="mt-8 p-6 rounded-3xl border border-white bg-white/40 shadow-sm text-center">
          <p class="text-slate-700 font-semibold mb-5 leading-relaxed">
            Jika Anda memiliki keluhan dan pertanyaan terkait obat ARBs, segera konsultasikan bersama kami melalui kontak di bawah ini:
          </p>
          
          <div class="flex flex-col gap-3 max-w-sm mx-auto">
            <div class="flex items-center justify-center gap-3 bg-white/80 p-3 rounded-2xl border border-sky-100 shadow-sm">
              <div class="h-9 w-9 bg-sky-600 rounded-xl flex items-center justify-center text-white shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <span class="text-sky-900 font-bold text-base">ask@ARBsmart.com</span>
            </div>

            <div class="flex items-center justify-center gap-3 bg-white/80 p-3 rounded-2xl border border-sky-100 shadow-sm">
              <div class="h-9 w-9 bg-pink-500 rounded-xl flex items-center justify-center text-white shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6.62 10.79a15.15 15.15 0 006.59 6.59l2.2-2.2a1 1 0 011.11-.27c1.12.45 2.33.69 3.58.69a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.24 2.46.69 3.58a1 1 0 01-.27 1.11l-2.2 2.2z"/>
                </svg>
              </div>
              <span class="text-sky-900 font-bold text-lg tracking-wider">0298324861</span>
            </div>
          </div>

          <div class="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-left">
            <div class="h-6 w-6 bg-rose-500 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm">
              <span class="font-bold text-xs">i</span>
            </div>
            <p class="text-rose-700 text-sm font-bold leading-snug">
              Segera kunjungi layanan kesehatan terdekat apabila kondisi tidak kunjung membaik.
            </p>
          </div>
        </div>
        </div>
      </form>
    </div>
  `);
}

function viewMateri() {
  const id = state.route.q.id;
  const m = materials.find(x => x.id === id) || materials[0];

  // Cek apakah ini halaman "Keamanan Terapi & Kapan Konsultasi"
  const isKeamananTerapiPage = m.title === 'Keamanan Terapi & Kapan Konsultasi';  // Point yang sesuai

  // Menentukan apakah materi ini adalah "Pengertian ARBs" atau "Cara Mengatasi & Pemantauan"
  const isPengertianArbsPage = m.title === 'Pengertian ARBs';  // Point 1
  const isCaraMengatasiPage = m.title === 'Cara Mengatasi & Pemantauan';  // Point 5
  const isFungsiArbsPadaPasienDiabetesPage = m.title === 'Fungsi ARBs pada Pasien Diabetes'; // Point 2
  const isCaraPenggunaanARBs = m.title === 'Cara Penggunaan ARBs'; // Point 3
  const isEfekSampingARBs = m.title === 'Efek Samping ARBs'; // Point 4
  const isKontraindikasiARBs = m.title === 'Kontraindikasi ARBs'; // Point 6
  const isHalyangPerluDihindari = m.title === 'Hal yang Perlu Dihindari'; // Point 7
  const isPeranPerawatdalamTerapiARBs = m.title === 'Peran Perawat dalam Terapi ARBs'; // Point 8

  return layout(`
    <div class="flex items-start justify-between gap-4">
      <div>
        <div class="text-xs text-slate-500">Materi Edukasi</div>
        <div class="text-2xl font-black tracking-tight">${escapeHtml(m.title)}</div>
      </div>
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        ← Kembali
      </button>
    </div>

    <div class="mt-6 rounded-3xl border bg-blue-300 p-6 shadow-sm">
      ${renderBlocks(m.blocks)}

      ${isPengertianArbsPage ? `
        <section class="mt-8 rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10 animate-fade-up">
        
        <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div class="max-w-3xl">
            <p class="text-slate-800 leading-relaxed text-lg">
              <span class="font-semibold text-sky-950">ARBs (Angiotensin II Receptor Blockers)</span> adalah golongan obat antihipertensi
              yang bekerja dengan menghambat kerja hormon angiotensin II sehingga pembuluh darah menjadi lebih relaks dan
              tekanan darah menurun.
            </p>

            <div class="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="rounded-2xl bg-white/40 border border-white/50 p-4 shadow-sm hover:bg-white/60 transition">
                <p class="text-xs text-sky-900/80 uppercase tracking-wider font-medium">Golongan</p>
                <p class="font-bold text-slate-900 text-lg">Antihipertensi</p>
              </div>
              <div class="rounded-2xl bg-white/40 border border-white/50 p-4 shadow-sm hover:bg-white/60 transition">
                <p class="text-xs text-sky-900/80 uppercase tracking-wider font-medium">Target</p>
                <p class="font-bold text-slate-900 text-lg">Reseptor AT1</p>
              </div>
              <div class="rounded-2xl bg-white/40 border border-white/50 p-4 shadow-sm hover:bg-white/60 transition">
                <p class="text-xs text-sky-900/80 uppercase tracking-wider font-medium">Efek</p>
                <p class="font-bold text-slate-900 text-lg">Tekanan darah turun</p>
              </div>
            </div>
          </div>

          <div class="rounded-2xl bg-white/35 border border-white/40 px-5 py-4 w-full md:w-[220px] shadow-inner text-center shrink-0">
            <p class="text-sm text-sky-950/80 font-medium">Materi</p>
            <p class="text-3xl font-black text-slate-900">1 <span class="text-xl text-slate-500 font-bold">/ 8</span></p>
            <div class="mt-3 h-2.5 w-full rounded-full bg-white/50 overflow-hidden border border-white/20">
              <div class="h-full w-[12.5%] bg-sky-900 rounded-full shadow-md"></div>
            </div>
          </div>
        </div>

        <div class="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:items-start">
          
          <div class="lg:col-span-2">
            <h2 class="text-2xl font-extrabold text-slate-900 tracking-tight">Cara Kerja (ringkas)</h2> 

            <div class="group rounded-2xl bg-blue-100/70 border border-blue-200 p-6 hover:bg-blue-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  🧬
                </div>
                <div>
                  <h3 class="font-bold text-blue-950 text-lg">ARB menghentikan sinyal yang membuat pembuluh darah menyempit</h3>
                  <p class="mt-1 text-blue-900/90 leading-relaxed text-sm font-medium">Di dalam tubuh ada sinyal yang bisa membuat pembuluh darah menjadi sempit. Obat ARB bekerja dengan mematikan sinyal tersebut.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-emerald-100/70 border border-emerald-200 p-6 hover:bg-emerald-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  🩸
                </div>
                <div>
                  <h3 class="font-bold text-emerald-950 text-lg">Pembuluh darah menjadi lebih rileks</h3>
                  <p class="mt-1 text-emerald-900/90 leading-relaxed text-sm font-medium">Karena sinyal penyempit dimatikan, pembuluh darah bisa lebih santai dan tidak tegang.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-amber-100/70 border border-amber-200 p-6 hover:bg-amber-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  📉
                </div>
                <div>
                  <h3 class="font-bold text-amber-950 text-lg">Tekanan darah menjadi turun</h3>
                  <p class="mt-1 text-amber-900/90 leading-relaxed text-sm font-medium">Saat pembuluh darah lebih rileks, darah bisa mengalir lebih lancar sehingga tekanan darah menurun.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-purple-100/70 border border-purple-200 p-6 hover:bg-purple-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  🛡️
                </div>
                <div>
                  <h3 class="font-bold text-purple-950 text-lg">Ginjal lebih terlindungi</h3>
                  <p class="mt-1 text-purple-900/90 leading-relaxed text-sm font-medium">Obat ini juga membantu mengurangi tekanan di ginjal, sehingga ginjal tidak bekerja terlalu berat dan risiko kerusakan bisa diperlambat.</p>
                </div>
              </div>
            </div>

            <h2 class="mt-9 text-2xl font-extrabold text-slate-900 tracking-tight">Contoh Obat ARBs</h2>

            <div class="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <div class="rounded-2xl bg-white/40 border border-white/50 p-3 hover:bg-white/60 transition duration-300 cursor-pointer shadow-sm group text-center border-white/50 hover:border-white/80">
                <div class="aspect-square rounded-xl bg-white/70 grid place-items-center overflow-hidden border border-white/30 shadow-inner group-hover:bg-white transition-colors">
                  <img src="losartan.jpeg" alt="Losartan" class="w-full h-full object-contain p-2 group-hover:scale-110 transition duration-300 filter drop-shadow-sm group-hover:drop-shadow" />
                </div>
                <p class="mt-3 font-bold text-slate-950">Losartan</p>
              </div>

              <div class="rounded-2xl bg-white/40 border border-white/50 p-3 hover:bg-white/60 transition duration-300 cursor-pointer shadow-sm group text-center border-white/50 hover:border-white/80">
                <div class="aspect-square rounded-xl bg-white/70 grid place-items-center overflow-hidden border border-white/30 shadow-inner group-hover:bg-white transition-colors">
                  <img src="valsartan.jpeg" alt="Valsartan" class="w-full h-full object-contain p-2 group-hover:scale-110 transition duration-300 filter drop-shadow-sm group-hover:drop-shadow" />
                </div>
                <p class="mt-3 font-bold text-slate-950">Valsartan</p>
              </div>

              <div class="rounded-2xl bg-white/40 border border-white/50 p-3 hover:bg-white/60 transition duration-300 cursor-pointer shadow-sm group text-center border-white/50 hover:border-white/80">
                <div class="aspect-square rounded-xl bg-white/70 grid place-items-center overflow-hidden border border-white/30 shadow-inner group-hover:bg-white transition-colors">
                  <img src="candesartan.jpeg" alt="Candesartan" class="w-full h-full object-contain p-2 group-hover:scale-110 transition duration-300 filter drop-shadow-sm group-hover:drop-shadow" />
                </div>
                <p class="mt-3 font-bold text-slate-950">Candesartan</p>
              </div>

              <div class="rounded-2xl bg-white/40 border border-white/50 p-3 hover:bg-white/60 transition duration-300 cursor-pointer shadow-sm group text-center border-white/50 hover:border-white/80">
                <div class="aspect-square rounded-xl bg-white/70 grid place-items-center overflow-hidden border border-white/30 shadow-inner group-hover:bg-white transition-colors">
                  <img src="telmisartan.jpeg" alt="Telmisartan" class="w-full h-full object-contain p-2 group-hover:scale-110 transition duration-300 filter drop-shadow-sm group-hover:drop-shadow" />
                </div>
                <p class="mt-3 font-bold text-slate-950">Telmisartan</p>
              </div>

              <div class="rounded-2xl bg-white/40 border border-white/50 p-3 hover:bg-white/60 transition duration-300 cursor-pointer shadow-sm group text-center border-white/50 hover:border-white/80">
                <div class="aspect-square rounded-xl bg-white/70 grid place-items-center overflow-hidden border border-white/30 shadow-inner group-hover:bg-white transition-colors">
                  <img src="irbesartan.jpeg" alt="Irbesartan" class="w-full h-full object-contain p-2 group-hover:scale-110 transition duration-300 filter drop-shadow-sm group-hover:drop-shadow" />
                </div>
                <p class="mt-3 font-bold text-slate-950">Irbesartan</p>
              </div>
            </div>
          </div>

          <aside class="rounded-3xl bg-white/20 border border-white/40 p-5 shadow-inner self-stretch lg:self-start lg:sticky lg:top-8">
            <div class="rounded-2xl bg-white/30 border border-white/40 p-5 flex items-center justify-center shadow-inner">
              <img src="materi 7.png" alt="Ilustrasi Dokter & Checklist Obat"
                   class="max-h-[220px] w-auto img-float drop-shadow-2xl" />
            </div>

            <div class="mt-6 rounded-2xl bg-sky-950/10 border border-sky-950/10 p-5 shadow-sm hover:bg-sky-950/15 transition-colors">
              <div class="flex items-center gap-2.5">
                <span class="text-xl filter drop-shadow-sm">💡</span>
                <h3 class="text-xl font-black text-sky-950 tracking-tight">Tips Praktis</h3>
              </div>
              <p class="mt-3 text-sky-900 leading-relaxed text-sm font-medium p-1 bg-white/20 rounded-lg">
                Simpan daftar obat di HP agar mudah ditunjukkan saat kontrol.
              </p>
            </div>
          </aside>
        </div>

        <div class="mt-9 rounded-2xl bg-white/35 border border-white/40 p-7 shadow-sm relative overflow-hidden group border border-white/50 hover:border-white/80 transition-all duration-300">
          <div class="absolute -bottom-6 -right-4 text-8xl font-black text-sky-900/10 select-none group-hover:scale-110 transition duration-500">?</div>
          
          <h3 class="text-xl font-extrabold text-slate-900 tracking-tight relative z-10">Referensi Ilmiah</h3>
          <ul class="mt-4 text-sm text-slate-800 list-disc pl-5 space-y-2.5 relative z-10 font-medium italic">
            <li class="leading-relaxed">Heroweti, J., & Rokhmawati, I. (2023). Analisis efektivitas biaya kombinasi CCB-ACEI dan CCB-ARB pada pasien hipertensi dengan penyerta DM tipe II. <span class="italic">Jurnal Mandala Pharmacon Indonesia</span>, 9(1), 94–99. https://doi.org/10.35311/jmpi.v9i1.311.</li>
            <li class="leading-relaxed">Nuryanti, E., & Pranata, S. (2024). Perbandingan efektivitas calcium channel blocker (CCB) dan angiotensin receptor blocker (ARB) pada pasien hipertensi: Literature review. <span class="italic">Medula</span>, 14(4). https://doi.org/10.53089/medula.v14i4.1047.</li>
          </ul>
        </div>

      </section>
      ` : ''}

      <!-- Tampilkan gambar di "Cara Mengatasi & Pemantauan" (Point 5) -->
      ${isCaraMengatasiPage ? `
        <section class="rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10 animate-fade-up">
        
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div class="flex-1">
            <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/40 border border-white/50 text-slate-800 text-sm font-medium">
              Materi Edukasi • ARBs
            </span>

            <h1 class="mt-4 text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
              Keamanan Terapi & <br class="hidden md:block"/> Kapan Konsultasi
            </h1>

            <p class="mt-3 text-slate-800 text-lg leading-relaxed max-w-3xl font-medium opacity-90">
              Untuk menjaga keamanan terapi ARBs, pemantauan rutin diperlukan. Jangan menghentikan obat sendiri meskipun muncul keluhan ringan.
            </p>
          </div>

          <div class="shrink-0">
            <div class="rounded-3xl bg-white/25 border border-white/40 px-8 py-7 w-full md:w-[190px] text-center shadow-inner">
              <p class="text-slate-700 text-lg font-medium">Materi</p>
              <p id="materiText" class="mt-1 text-3xl font-black text-slate-900">5 <span class="text-xl text-slate-500">/ 8</span></p>

              <div class="mt-4 h-3 w-full rounded-full bg-white/40 overflow-hidden border border-white/20">
                <div id="materiBar" class="h-full bg-sky-900 rounded-full shadow-md" style="width:62.5%"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div class="lg:col-span-2 space-y-6">

            <div class="rounded-3xl bg-white/30 border border-white/40 p-7 shadow-sm transition hover:shadow-md">
              <h2 class="text-2xl font-black text-slate-900 tracking-tight">
                Menjaga Keamanan Terapi
              </h2>

              <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="rounded-2xl bg-sky-100/70 border border-sky-200 p-5 hover:bg-sky-200/80 transition-all duration-300 transform hover:scale-[1.03] shadow-sm cursor-default group">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl group-hover:scale-110 transition filter drop-shadow-sm">🫘</div>
                    <div>
                      <p class="font-bold text-sky-950 text-lg">Fungsi Ginjal</p>
                      <p class="text-sky-900/90 text-sm font-medium">Pemantauan berkala oleh dokter.</p>
                    </div>
                  </div>
                </div>

                <div class="rounded-2xl bg-orange-100/70 border border-orange-200 p-5 hover:bg-orange-200/80 transition-all duration-300 transform hover:scale-[1.03] shadow-sm cursor-default group">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl group-hover:scale-110 transition filter drop-shadow-sm">🧂</div>
                    <div>
                      <p class="font-bold text-orange-950 text-lg">Cek Elektrolit</p>
                      <p class="text-orange-900/90 text-sm font-medium">Terutama kadar Kalium darah.</p>
                    </div>
                  </div>
                </div>

                <div class="rounded-2xl bg-emerald-100/70 border border-emerald-200 p-5 hover:bg-emerald-200/80 transition-all duration-300 transform hover:scale-[1.03] shadow-sm cursor-default group">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl group-hover:scale-110 transition filter drop-shadow-sm">🍬</div>
                    <div>
                      <p class="font-bold text-emerald-950 text-lg">Glukosa Darah</p>
                      <p class="text-emerald-900/90 text-sm font-medium">Rutin cek gula darah Anda.</p>
                    </div>
                  </div>
                </div>

                <div class="rounded-2xl bg-blue-100/70 border border-blue-200 p-5 hover:bg-blue-200/80 transition-all duration-300 transform hover:scale-[1.03] shadow-sm cursor-default group">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl group-hover:scale-110 transition filter drop-shadow-sm">🏥</div>
                    <div>
                      <p class="font-bold text-blue-950 text-lg">Kontrol Rutin</p>
                      <p class="text-blue-900/90 text-sm font-medium">Jadwalkan kunjungan ke RS/Klinik.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div class="mt-6 rounded-2xl bg-rose-100/60 border border-rose-200 p-6 shadow-sm hover:shadow-md transition">
                <p class="font-black text-rose-900 flex items-center gap-3 text-lg">
                  <span class="bg-white/60 rounded-lg p-1 filter drop-shadow-sm">📌</span> Catatan Penting
                </p>
                <p class="mt-2 text-rose-950 leading-relaxed font-bold italic p-1 bg-white/20 rounded-lg shadow-inner">
                  Pasien tidak boleh menghentikan obat sendiri meskipun merasa bosan atau muncul keluhan ringan. Konsultasikan semua perubahan pada dokter Anda.
                </p>
              </div>
            </div>

            <div class="rounded-3xl bg-white/20 border border-white/40 p-7 shadow-sm transition hover:shadow-md">
              <h2 class="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                <span class="text-rose-500 animate-pulse filter drop-shadow-sm">🆘</span> Segera Konsultasi Jika:
              </h2>

              <div class="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div class="group cursor-help text-center">
                  <div class="aspect-square rounded-2xl bg-white/40 border border-white/60 overflow-hidden shadow-sm group-hover:shadow-md transition-all duration-300 group-hover:-translate-y-2">
                    <img src="pusing.jpg" alt="Pusing Berat" class="w-full h-full object-cover img-float-subtle opacity-95 group-hover:opacity-100 transition" />
                  </div>
                  <p class="mt-3 font-bold text-slate-900 text-sm">Pusing Berat</p>
                </div>

                <div class="group cursor-help text-center">
                  <div class="aspect-square rounded-2xl bg-white/40 border border-white/60 overflow-hidden shadow-sm group-hover:shadow-md transition-all duration-300 group-hover:-translate-y-2">
                    <img src="lemas.jpg" alt="Lemes Ekstrem" class="w-full h-full object-cover img-float-subtle opacity-95 group-hover:opacity-100 transition" />
                  </div>
                  <p class="mt-3 font-bold text-slate-900 text-sm">Lemas Ekstrem</p>
                </div>

                <div class="group cursor-help text-center">
                  <div class="aspect-square rounded-2xl bg-white/40 border border-white/60 overflow-hidden shadow-sm group-hover:shadow-md transition-all duration-300 group-hover:-translate-y-2">
                    <img src="bengkak.jpg" alt="Bengkak Wajah" class="w-full h-full object-cover img-float-subtle opacity-95 group-hover:opacity-100 transition" />
                  </div>
                  <p class="mt-3 font-bold text-slate-900 text-sm">Bengkak Wajah</p>
                </div>

                <div class="group cursor-help text-center">
                  <div class="aspect-square rounded-2xl bg-white/40 border border-white/60 overflow-hidden shadow-sm group-hover:shadow-md transition-all duration-300 group-hover:-translate-y-2">
                    <img src="kencing'.jpg" alt="Urine Sedikit" class="w-full h-full object-cover img-float-subtle opacity-95 group-hover:opacity-100 transition" />
                  </div>
                  <p class="mt-3 font-bold text-slate-900 text-xs leading-tight">Urine Sangat<br/>Sedikit</p>
                </div>
              </div>
            </div>

          </div>

          <aside class="space-y-6 flex flex-col self-stretch lg:self-start sticky top-8">
            <div class="rounded-3xl bg-sky-950/10 border border-sky-900/10 p-6 shadow-sm hover:bg-sky-950/15 transition-colors">
              <p class="text-xl font-black text-sky-950 tracking-tight">Ringkasan Cepat</p>
              <ul class="mt-4 space-y-3 text-sky-900 font-medium p-1 bg-white/20 rounded-xl shadow-inner">
                <li class="flex gap-3 items-center"><span class="bg-white/60 rounded-lg p-1 text-xs filter drop-shadow-sm">✅</span> Pantau ginjal & kalium rutin.</li>
                <li class="flex gap-3 items-center"><span class="bg-white/60 rounded-lg p-1 text-xs filter drop-shadow-sm">✅</span> Patuh jadwal minum obat.</li>
                <li class="flex gap-3 items-center"><span class="bg-white/60 rounded-lg p-1 text-xs filter drop-shadow-sm">✅</span> Segera lapor gejala berat.</li>
              </ul>
            </div>

            <div class="rounded-3xl bg-white/30 border border-white/40 p-6 shadow-sm hover:bg-white/40 transition">
              <p class="text-xl font-black text-slate-900 tracking-tight">Tips Praktis</p>
              <ul class="mt-4 space-y-3 text-slate-800 font-medium pl-1">
                <li class="flex items-center gap-3">
                  <span class="bg-sky-100 rounded-lg p-2 text-sm filter drop-shadow-sm">⏰</span>
                  Gunakan alarm harian.
                </li>
                <li class="flex items-center gap-3">
                  <span class="bg-orange-100 rounded-lg p-2 text-sm filter drop-shadow-sm">📝</span>
                  Catat tensi & gula darah.
                </li>
                <li class="flex items-center gap-3">
                  <span class="bg-emerald-100 rounded-lg p-2 text-sm filter drop-shadow-sm">📋</span>
                  List obat saat kontrol.
                </li>
              </ul>
            </div>

            <div class="rounded-3xl bg-amber-100/60 border border-amber-200 p-6 shadow-sm hover:bg-amber-200/80 transition">
              <p class="text-xs font-bold text-amber-700 uppercase tracking-widest text-xs opacity-80">Kesimpulan</p>
              <p class="mt-2 text-amber-950 font-bold text-sm leading-relaxed p-1 bg-white/20 rounded-lg shadow-inner">
                Keamanan terapi ARBs bergantung pada pemantauan rutin dan kejujuran Anda saat kontrol.
              </p>
            </div>
          </aside>
        </div>

        <div class="mt-9 rounded-2xl bg-white/35 border border-white/40 p-7 shadow-sm relative overflow-hidden group border border-white/50 hover:border-white/80 transition-all duration-300">
          <div class="absolute -bottom-6 -right-4 text-8xl font-black text-sky-900/10 select-none group-hover:scale-110 transition duration-500 pointer-events-none">?</div>
          
          <h3 class="text-xl font-extrabold text-slate-900 tracking-tight relative z-10">Referensi Ilmiah</h3>
          <ul class="mt-4 text-sm text-slate-800 list-disc pl-5 space-y-2.5 relative z-10 font-medium italic opacity-95 group-hover:opacity-100 transition-opacity">
            <li class="leading-relaxed">Utami, P. R., Pratiwi, E. D., & Tiyas, D. S. A. (2026). Pengaruh faktor risiko terhadap efek samping hipotensi ortostatik pada pasien hipertensi dengan komorbid diabetes mellitus. <span class="italic">Sinteza: Jurnal Farmasi Klinis dan Sains Bahan Alam</span>, 6(1), 17–28.</li>
          </ul>
        </div>
      </section>
      ` : ''}

      <!-- Fungsi Arbs Pada Pasien Diabetes" (Point 2) -->
      ${isFungsiArbsPadaPasienDiabetesPage ? `
        <div class="rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10 animate-fade-up">
        
        <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div>
            <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/40 border border-white/50 text-slate-800 text-sm font-medium">
              Materi Edukasi • ARBs
            </span>
            <h2 class="mt-3 text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Manfaat ARBs pada pasien diabetes
            </h2>
            <p class="mt-2 text-slate-700 leading-relaxed max-w-2xl opacity-90">
              ARBs merupakan lini pertama terapi pada pasien hipertensi dengan Diabetes Meliputi tipe II.
            </p>
          </div>

          <div class="rounded-2xl bg-white/35 border border-white/40 px-5 py-4 w-full md:w-[220px] shadow-inner text-center shrink-0">
            <p class="text-sm text-sky-950/80 font-medium">Materi</p>
            <p class="text-3xl font-black text-slate-900">2 <span class="text-xl text-slate-500 font-bold">/ 8</span></p>
            <div class="mt-3 h-2.5 w-full rounded-full bg-white/50 overflow-hidden border border-white/20">
              <div class="h-full w-[25%] bg-sky-900 rounded-full shadow-md"></div>
            </div>
          </div>
        </div>

        <div class="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 md:items-start">
          
          <div class="md:col-span-2 space-y-4">
            
            <div class="group rounded-2xl bg-blue-100/70 border border-blue-200 p-6 hover:bg-blue-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  📉
                </div>
                <div>
                  <h3 class="font-bold text-blue-950 text-lg">Menurunkan tekanan darah</h3>
                  <p class="mt-1 text-blue-900/90 leading-relaxed text-sm font-medium">Membantu tekanan darah lebih terkontrol.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-emerald-100/70 border border-emerald-200 p-6 hover:bg-emerald-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  🍬
                </div>
                <div>
                  <h3 class="font-bold text-emerald-950 text-lg">Tidak memberi efek metabolik</h3>
                  <p class="mt-1 text-emerald-900/90 leading-relaxed text-sm font-medium">Lebih aman terhadap kontrol glukosa darah.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-amber-100/70 border border-amber-200 p-6 hover:bg-amber-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  🧪
                </div>
                <div>
                  <h3 class="font-bold text-amber-950 text-lg">Membantu menjaga gula darah tetap stabil</h3>
                  <p class="mt-1 text-amber-900/90 leading-relaxed text-sm font-medium">Membantu tubuh mengontrol kadar gula darah dengan lebih baik.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-purple-100/70 border border-purple-200 p-6 hover:bg-purple-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  🫘
                </div>
                <div>
                  <h3 class="font-bold text-purple-950 text-lg">Melindungi ginjal</h3>
                  <p class="mt-1 text-purple-900/90 leading-relaxed text-sm font-medium">Membantu mencegah kerusakan ginjal akibat komplikasi diabetes.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-rose-100/70 border border-rose-200 p-6 hover:bg-rose-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  💗
                </div>
                <div>
                  <h3 class="font-bold text-rose-950 text-lg">Melindungi jantung</h3>
                  <p class="mt-1 text-rose-900/90 leading-relaxed text-sm font-medium">Membantu menurunkan risiko penyakit jantung kronis.</p>
                </div>
              </div>
            </div>
            
            <div class="group rounded-2xl bg-slate-100/70 border border-slate-300 p-6 hover:bg-slate-300/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  🧠
                </div>
                <div>
                  <h3 class="font-bold text-slate-950 text-lg">Mengurangi risiko stroke</h3>
                  <p class="mt-1 text-slate-900/90 leading-relaxed text-sm font-medium">Membantu menjaga kesehatan pembuluh darah di otak.</p>
                </div>
              </div>
            </div>
          </div>

          <aside class="rounded-3xl bg-white/20 border border-white/40 p-5 shadow-inner self-stretch lg:self-start sticky top-8">
            <div class="rounded-2xl bg-white/30 border border-white/40 p-4 flex items-center justify-center shadow-inner">
              <img src="materi 7.png" alt="Ilustrasi" class="max-h-[180px] w-auto object-contain img-float drop-shadow-2xl" />
            </div>
            
            <div class="space-y-4 w-full mt-5">
              <div class="rounded-xl bg-white/40 border border-white/50 p-4 hover:bg-white/60 transition shadow-sm">
                <div class="flex items-center gap-2 mb-2">
                  <span class="text-xl filter drop-shadow-sm">💡</span>
                  <p class="text-xl font-black text-slate-900 tracking-tight">Tips Praktis</p>
                </div>
                <ul class="text-slate-700 text-sm space-y-2 list-disc pl-5 font-medium">
                  <li>Catat tekanan darah & gula darah rutin, lalu tunjukkan saat kontrol.</li>
                </ul>
              </div>

              <div class="rounded-xl bg-sky-950/10 border border-sky-950/10 p-5 shadow-sm hover:bg-sky-950/15 transition-colors">
                <p class="font-black text-sky-950 text-lg tracking-tight uppercase tracking-widest text-xs">Intinya</p>
                <p class="mt-2 text-sky-900leading-relaxed text-sm font-medium p-1 bg-white/20 rounded-lg shadow-inner">
                  Jadi, ARBs bukan hanya menurunkan tensi, tetapi juga benteng pencegah komplikasi jantung dan ginjal pada pasien diabetes.
                </p>
              </div>
            </div>
          </aside>
        </div>

        <div class="mt-9 rounded-2xl bg-white/35 border border-white/40 p-7 shadow-sm relative overflow-hidden group border border-white/50 hover:border-white/80 transition-all duration-300">
          <div class="absolute -bottom-6 -right-4 text-8xl font-black text-sky-900/10 select-none group-hover:scale-110 transition duration-500 pointer-events-none">?</div>
          
          <h3 class="text-xl font-extrabold text-slate-900 tracking-tight relative z-10">Referensi Ilmiah</h3>
          <ul class="mt-4 text-sm text-slate-800 list-disc pl-5 space-y-2.5 relative z-10 font-medium italic opacity-95 group-hover:opacity-100 transition-opacity">
            <li class="leading-relaxed">Nuryanti, E., & Pranata, S. (2024). Perbandingan efektivitas calcium channel blocker (CCB) dan angiotensin receptor blocker (ARB) pada pasien hipertensi: Literature review. <span class="italic">Medula</span>, 14(4). https://doi.org/10.53089/medula.v14i4.1047.</li>
            <li class="leading-relaxed">Zhang, Y., Chen, Y., Li, J., Zhang, Y., Ren, Y., & Zhang, M. (2020). Angiotensin-converting enzyme inhibitors/angiotensin receptor blockers and outcomes in diabetic hypertensive patients before the onset of obstructive coronary artery disease. <span class="italic">Journal of Translational Medicine</span>, 18, 171. https://doi.org/10.1186/s12967-020-02314-y.</li>
          </ul>
        </div>
      </div>
      ` : ''}

      <!-- CaraPenggunaanARBs" (Point 3) -->
      ${isCaraPenggunaanARBs ? `
        <section class="rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10 animate-fade-up">

        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div class="flex-1">
            <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/40 border border-white/50 text-slate-800 text-sm font-medium">
              Materi Edukasi • ARBs
            </span>

            <h1 class="mt-4 text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
              Cara Penggunaan ARBs
            </h1>

            <p class="mt-3 text-slate-800 text-lg leading-relaxed max-w-3xl opacity-90 p-1">
              Berikut panduan penggunaan ARBs yang umum. Ikuti anjuran dokter dan gunakan obat secara konsisten untuk hasil yang optimal.
            </p>
          </div>

          <div class="shrink-0">
            <div class="rounded-3xl bg-white/25 border border-white/40 px-8 py-7 w-full md:w-[190px] text-center shadow-inner">
              <p class="text-slate-700 text-lg font-medium">Materi</p>
              <p id="materiText" class="mt-1 text-3xl font-black text-slate-900">3 <span class="text-xl text-slate-500">/ 8</span></p>

              <div class="mt-4 h-3 w-full rounded-full bg-white/40 overflow-hidden border border-white/20">
                <div id="materiBar" class="h-full bg-sky-900 rounded-full shadow-md" style="width:37.5%"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div class="lg:col-span-2 space-y-5">
            <div class="rounded-3xl bg-white/30 border border-white/40 p-7 shadow-sm">
              <h2 class="text-2xl font-black text-slate-900 tracking-tight">
                Berikut Cara Penggunaan ARBs
              </h2>

              <ul class="mt-6 space-y-4">
                <li class="group rounded-2xl bg-blue-100/60 border border-blue-200 p-5 hover:bg-blue-200/70 transition duration-300 transform hover:scale-[1.01] shadow-sm hover:shadow-md cursor-default">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                      💊
                    </div>
                    <div>
                      <p class="font-bold text-blue-950 text-lg">Diberikan secara oral (diminum)</p>
                      <p class="text-blue-900/80 mt-0.5 font-medium">Dikonsumsi melalui mulut sesuai aturan pakai.</p>
                    </div>
                  </div>
                </li>

                <li class="group rounded-2xl bg-emerald-100/60 border border-emerald-200 p-5 hover:bg-emerald-200/70 transition duration-300 transform hover:scale-[1.01] shadow-sm hover:shadow-md cursor-default">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                      🗓️
                    </div>
                    <div>
                      <p class="font-bold text-emerald-950 text-lg">Umumnya 1 kali sehari</p>
                      <p class="text-emerald-900/80 mt-0.5 font-medium">Dosis dan jadwal bisa berbeda sesuai kondisi pasien.</p>
                    </div>
                  </div>
                </li>

                <li class="group rounded-2xl bg-purple-100/60 border border-purple-200 p-5 hover:bg-purple-200/70 transition duration-300 transform hover:scale-[1.01] shadow-sm hover:shadow-md cursor-default">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                      🌙
                    </div>
                    <div>
                      <p class="font-bold text-purple-950 text-lg">Sering diberikan malam hari (0-0-1)</p>
                      <p class="text-purple-900/80 mt-0.5 font-medium">Sering diminum malam untuk membantu kontrol tekanan darah.</p>
                    </div>
                  </div>
                </li>

                <li class="group rounded-2xl bg-amber-100/60 border border-amber-200 p-5 hover:bg-amber-200/70 transition duration-300 transform hover:scale-[1.01] shadow-sm hover:shadow-md cursor-default">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                      🍽️
                    </div>
                    <div>
                      <p class="font-bold text-amber-950 text-lg">Dapat diminum sebelum/sesudah makan</p>
                      <p class="text-amber-900/80 mt-0.5 font-medium">Ikuti instruksi dokter bila ada aturan khusus.</p>
                    </div>
                  </div>
                </li>

                <li class="group rounded-2xl bg-indigo-100/60 border border-indigo-200 p-5 hover:bg-indigo-200/70 transition duration-300 transform hover:scale-[1.01] shadow-sm hover:shadow-md cursor-default">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                      ⏰
                    </div>
                    <div>
                      <p class="font-bold text-indigo-950 text-lg">Harus diminum pada jam yang sama</p>
                      <p class="text-indigo-900/80 mt-0.5 font-medium">Membantu konsistensi kadar obat dalam darah.</p>
                    </div>
                  </div>
                </li>

                <li class="group rounded-2xl bg-rose-100/60 border border-rose-200 p-5 hover:bg-rose-200/70 transition duration-300 transform hover:scale-[1.01] shadow-sm hover:shadow-md cursor-default">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                      ⚠️
                    </div>
                    <div>
                      <p class="font-bold text-rose-950 text-lg">Jangan dihentikan tanpa izin dokter</p>
                      <p class="text-rose-900/80 mt-0.5 font-medium">Berhenti mendadak berisiko lonjakan tekanan darah.</p>
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <aside class="space-y-6">
            <div class="rounded-3xl bg-white/20 border border-white/40 p-5 shadow-inner self-stretch lg:self-start sticky top-8">
              <div class="rounded-2xl bg-white/30 border border-white/40 p-6 flex items-center justify-center shadow-inner">
                <img
                  src="materi 7.png"
                  alt="Ilustrasi dokter"
                  class="max-h-[220px] w-auto object-contain img-float drop-shadow-2xl"
                  loading="lazy"
                />
              </div>
            
              <div class="space-y-4 w-full mt-5">
                <div class="rounded-xl bg-white/40 border border-white/50 p-4 hover:bg-white/60 transition shadow-sm">
                  <div class="flex items-center gap-2 mb-2">
                    <span class="text-xl filter drop-shadow-sm">💡</span>
                    <p class="text-xl font-black text-slate-900 tracking-tight">Tips Praktis</p>
                  </div>
                  <ul class="text-slate-700 text-sm space-y-2 list-disc pl-5 font-medium">
                    <li>Pasang alarm minum obat harian.</li>
                    <li>Catat tekanan darah secara rutin.</li>
                  </ul>
                </div>

                <div class="rounded-xl bg-amber-100 border border-amber-200/70 p-5 shadow-sm hover:bg-amber-200/80 transition-colors">
                  <p class="font-black text-amber-900 text-lg tracking-tight uppercase tracking-widest text-xs">Reminder</p>
                  <p class="mt-2 text-amber-950 font-bold text-sm leading-relaxed p-1 bg-white/20 rounded-lg shadow-inner">
                    Jika ada pusing berat, bengkak, atau keluhan baru, segera konsultasi tenaga kesehatan.
                  </p>
                </div>

                <div class="rounded-xl bg-sky-950/10 border border-sky-950/10 p-5 shadow-sm hover:bg-sky-950/15 transition-colors">
                  <p class="font-black text-sky-950 text-lg tracking-tight uppercase tracking-widest text-xs">Intinya</p>
                  <p class="mt-2 text-sky-900 leading-relaxed text-sm font-medium p-1 bg-white/20 rounded-lg shadow-inner">
                    Gunakan ARBs rutin pada jam yang sama, dan jangan berhenti tanpa konsultasi dokter.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div class="mt-9 rounded-2xl bg-white/35 border border-white/40 p-7 shadow-sm relative overflow-hidden group border border-white/50 hover:border-white/80 transition-all duration-300">
          <div class="absolute -bottom-6 -right-4 text-8xl font-black text-sky-900/10 select-none group-hover:scale-110 transition duration-500 pointer-events-none">?</div>
          
          <h3 class="text-xl font-extrabold text-slate-900 tracking-tight relative z-10">Referensi Ilmiah</h3>
          <ul class="mt-4 text-sm text-slate-800 list-disc pl-5 space-y-2.5 relative z-10 font-medium italic opacity-95 group-hover:opacity-100 transition-opacity">
            <li class="leading-relaxed">Heroweti, J., & Rokhmawati, I. (2023). Analisis efektivitas biaya kombinasi CCB-ACEI dan CCB-ARB pada pasien hipertensi dengan penyerta DM tipe II. <span class="italic">Jurnal Mandala Pharmacon Indonesia</span>, 9(1), 94–99. https://doi.org/10.35311/jmpi.v9i1.311.</li>
          </ul>
        </div>

      </section>
      ` : ''}

      <!-- Efek Samping ARBs" (Point 4) -->
      ${isEfekSampingARBs ? `
        <section class="rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10 animate-fade-up">
        
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div class="flex-1">
            <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/40 border border-white/50 text-slate-800 text-sm font-medium">
              Materi Edukasi • ARBs
            </span>

            <h1 class="mt-4 text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
              Efek Samping ARBs
            </h1>

            <p class="mt-3 text-slate-800 text-lg leading-relaxed max-w-3xl font-medium opacity-90">
              Berikut beberapa efek samping yang mungkin terjadi. Jika keluhan berat atau menetap, segera konsultasi tenaga kesehatan.
            </p>
          </div>

          <div class="shrink-0">
            <div class="rounded-3xl bg-white/25 border border-white/40 px-8 py-7 w-full md:w-[190px] text-center shadow-inner">
              <p class="text-slate-700 text-lg font-medium">Materi</p>
              <p id="materiText" class="mt-1 text-3xl font-black text-slate-900">4 <span class="text-xl text-slate-500">/ 8</span></p>

              <div class="mt-4 h-3 w-full rounded-full bg-white/40 overflow-hidden border border-white/20">
                <div id="materiBar" class="h-full bg-sky-900 rounded-full shadow-md" style="width:50%"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div class="lg:col-span-2 space-y-6">

            <div class="rounded-3xl bg-white/30 border border-white/40 p-7 shadow-sm hover:shadow-md transition">
              <h2 class="text-2xl font-black text-slate-900 tracking-tight">
                Beberapa efek samping yang mungkin terjadi
              </h2>

              <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="rounded-2xl bg-orange-100/60 border border-orange-200 p-5 transform transition duration-300 hover:scale-[1.03] shadow-sm cursor-default group">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">🧂</div>
                    <div>
                      <p class="font-bold text-orange-950">Hiperkalemia</p>
                      <p class="text-orange-900/90 text-sm font-medium">Kadar kalium meningkat</p>
                    </div>
                  </div>
                </div>

                <div class="rounded-2xl bg-blue-100/60 border border-blue-200 p-5 transform transition duration-300 hover:scale-[1.03] shadow-sm cursor-default group">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">📉</div>
                    <div>
                      <p class="font-bold text-blue-950">Hipotensi</p>
                      <p class="text-blue-900/90 text-sm font-medium">Tekanan darah terlalu rendah</p>
                    </div>
                  </div>
                </div>

                <div class="rounded-2xl bg-emerald-100/60 border border-emerald-200 p-5 transform transition duration-300 hover:scale-[1.03] shadow-sm cursor-default group">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">🧍‍♂️</div>
                    <div>
                      <p class="font-bold text-emerald-950">Pusing Posisi</p>
                      <p class="text-emerald-900/90 text-sm font-medium">Hipotensi ortostatik</p>
                    </div>
                  </div>
                </div>

                <div class="rounded-2xl bg-rose-100/60 border border-rose-200 p-5 transform transition duration-300 hover:scale-[1.03] shadow-sm cursor-default group">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">🤕</div>
                    <div>
                      <p class="font-bold text-rose-950">Sakit Kepala</p>
                      <p class="text-rose-900/90 text-sm font-medium">Ringan–sedang di awal terapi</p>
                    </div>
                  </div>
                </div>

                <div class="rounded-2xl bg-purple-100/60 border border-purple-200 p-5 transform transition duration-300 hover:scale-[1.03] shadow-sm cursor-default group">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">😴</div>
                    <div>
                      <p class="font-bold text-purple-950">Kelelahan</p>
                      <p class="text-purple-900/90 text-sm font-medium">Biasa muncul di awal penggunaan</p>
                    </div>
                  </div>
                </div>

                <div class="rounded-2xl bg-amber-100/60 border border-amber-200 p-5 transform transition duration-300 hover:scale-[1.03] shadow-sm cursor-default group">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">🚽</div>
                    <div>
                      <p class="font-bold text-amber-950">Diare</p>
                      <p class="text-amber-900/90 text-sm font-medium">Jaga asupan cairan bila terjadi</p>
                    </div>
                  </div>
                </div>

                <div class="rounded-2xl bg-indigo-100/60 border border-indigo-200 p-5 md:col-span-2 transform transition duration-300 hover:scale-[1.01] shadow-sm cursor-default group">
                  <div class="flex gap-4 items-center">
                    <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">💧</div>
                    <div>
                      <p class="font-bold text-indigo-950 text-lg">Penurunan jumlah urine</p>
                      <p class="text-indigo-900/90 mt-0.5 font-medium">Segera evaluasi jika disertai bengkak atau sesak napas.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="rounded-3xl bg-white/35 border border-white/40 p-7 shadow-sm">
              <div class="flex items-center gap-3">
                <div class="h-12 w-12 rounded-2xl bg-amber-500/20 grid place-items-center text-2xl shadow-inner border border-amber-500/10 filter drop-shadow-sm">⚠️</div>
                <h2 class="text-2xl font-extrabold text-slate-900 tracking-tight">Risiko lebih tinggi pada</h2>
              </div>

              <div class="mt-6 flex flex-wrap gap-3">
                <span class="px-6 py-3 rounded-2xl bg-slate-100 text-slate-950 border border-slate-200 hover:bg-slate-200 transition font-bold shadow-sm italic hover:-translate-y-0.5 transform">👴 Lansia</span>
                <span class="px-6 py-3 rounded-2xl bg-slate-100 text-slate-950 border border-slate-200 hover:bg-slate-200 transition font-bold shadow-sm italic hover:-translate-y-0.5 transform">💊 Polifarmasi (Banyak Obat)</span>
              </div>
            </div>

          </div>

          <aside class="space-y-6 flex flex-col self-stretch lg:self-start sticky top-8">
            <div class="rounded-3xl bg-white/20 border border-white/40 p-5 shadow-inner">
              <div class="rounded-2xl bg-white/30 border border-white/40 p-6 flex items-center justify-center shadow-inner">
                <img
                  src="materi 7.png"
                  alt="Ilustrasi"
                  class="max-h-[180px] w-auto object-contain img-float drop-shadow-2xl"
                  loading="lazy"
                />
              </div>
            </div>

            <div class="rounded-3xl bg-sky-950/10 border border-sky-900/10 p-6 shadow-sm hover:bg-sky-950/15 transition-colors">
              <div class="flex items-center gap-2.5">
                <span class="text-xl filter drop-shadow-sm">🚶‍♂️</span>
                <p class="text-xl font-black text-sky-950 tracking-tight">Tips Praktis</p>
              </div>
              <ul class="mt-4 space-y-3 text-sky-900 p-1 bg-white/20 rounded-xl shadow-inner font-medium">
                <li class="flex items-start gap-3">
                  <span class="font-black text-xs mt-1 opacity-60">1.</span>
                  Bangun perlahan saat berdiri untuk mengurangi pusing.
                </li>
                <li class="flex items-start gap-3">
                  <span class="font-black text-xs mt-1 opacity-60">2.</span>
                  Periksa tekanan darah secara berkala di rumah.
                </li>
              </ul>
            </div>

            <div class="rounded-xl bg-amber-100 border border-amber-200/70 p-5 shadow-sm hover:bg-amber-200/80 transition-colors">
              <p class="font-black text-amber-900 text-lg tracking-tight uppercase tracking-widest text-xs">Reminder Penting</p>
              <p class="mt-2 text-amber-950 font-bold leading-relaxed p-1 bg-white/20 rounded-lg shadow-inner">
                Jika muncul pusing berat, lemas hebat, bengkak, atau urine berkurang, segera konsultasi tenaga kesehatan.
              </p>
            </div>
          </aside>
        </div>

        <div class="mt-9 rounded-2xl bg-white/35 border border-white/40 p-7 shadow-sm relative overflow-hidden group hover:border-white/50 transition-colors duration-300">
          <div class="absolute -bottom-6 -right-4 text-8xl font-black text-sky-900/10 select-none group-hover:scale-110 transition duration-500 pointer-events-none">?</div>
          
          <h3 class="text-xl font-extrabold text-slate-900 tracking-tight relative z-10">Referensi Ilmiah</h3>
          <ul class="mt-4 text-sm text-slate-800 list-disc pl-5 space-y-2.5 relative z-10 font-medium italic opacity-95 group-hover:opacity-100 transition-opacity">
            <li class="leading-relaxed">Momuat, A. G. F., & Annisaa’, E. (2023). Evaluasi rasionalitas penggunaan antihipertensi golongan angiotensin II receptor blocker (ARB) pada pasien penyakit ginjal kronis. <span class="italic">Generics: Journal of Research in Pharmacy</span>, 3(1), 55-64.</li>
            <li class="leading-relaxed">Utami, P. R., Pratiwi, E. D., & Tiyas, D. S. A. (2026). Pengaruh faktor risiko terhadap efek samping hipotensi ortostatik pada pasien hipertensi dengan komorbid diabetes mellitus. <span class="italic">Sinteza: Jurnal Farmasi Klinis dan Sains Bahan Alam</span>, 6(1), 17–28. https://doi.org/10.29408/sinteza.v6i1.31990.</li>
          </ul>
        </div>
      </section>
      ` : ''}

      <!-- Kontraindikasi ARBs" (Point 6) -->
      ${isKontraindikasiARBs ? `
       <section class="rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10 animate-fade-up">
        
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div class="flex-1">
            <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/40 border border-white/50 text-slate-800 text-sm font-medium">
              Materi Edukasi • ARBs
            </span>

            <h1 class="mt-4 text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
              ARBs Tidak Dianjurkan Pada...
            </h1>

            <p class="mt-3 text-slate-800 text-lg leading-relaxed max-w-3xl font-medium opacity-90">
              Beberapa kondisi memerlukan perhatian khusus. Pastikan Anda berkonsultasi dengan dokter sebelum menggunakan obat golongan ARBs.
            </p>
          </div>

          <div class="shrink-0">
            <div class="rounded-3xl bg-white/25 border border-white/40 px-8 py-7 w-full md:w-[190px] text-center shadow-inner">
              <p class="text-slate-700 text-lg font-medium">Materi</p>
              <p id="materiText" class="mt-1 text-3xl font-black text-slate-900">6 <span class="text-xl text-slate-500">/ 8</span></p>

              <div class="mt-4 h-3 w-full rounded-full bg-white/40 overflow-hidden border border-white/20">
                <div id="materiBar" class="h-full bg-sky-900 rounded-full shadow-md" style="width:75%"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div class="lg:col-span-2 space-y-6">
            <div class="rounded-3xl bg-white/30 border border-white/40 p-7 shadow-sm">
              <h2 class="text-2xl font-black text-slate-900 tracking-tight mb-6">
                Kondisi yang Perlu Dihindari / Perhatian Khusus
              </h2>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-5">
                <div class="group rounded-2xl bg-white/30 border border-white/40 p-4 text-center hover:bg-white/60 transition-all duration-300 transform hover:-translate-y-2 shadow-sm cursor-default">
                  <div class="aspect-square rounded-2xl bg-rose-50 border border-rose-100 overflow-hidden grid place-items-center shadow-inner p-3 group-hover:scale-105 transition duration-500">
                    <img src="ibu hamil.png" alt="Ibu hamil" class="w-full h-full object-contain filter drop-shadow-sm" />
                  </div>
                  <p class="mt-3 font-bold text-slate-900 text-sm">Ibu Hamil</p>
                </div>

                <div class="group rounded-2xl bg-white/30 border border-white/40 p-4 text-center hover:bg-white/60 transition-all duration-300 transform hover:-translate-y-2 shadow-sm cursor-default">
                  <div class="aspect-square rounded-2xl bg-sky-50 border border-sky-100 overflow-hidden grid place-items-center shadow-inner p-3 group-hover:scale-105 transition duration-500">
                    <img src="ibu menyusui.png" alt="Ibu menyusui" class="w-full h-full object-contain filter drop-shadow-sm" />
                  </div>
                  <p class="mt-3 font-bold text-slate-900 text-sm">Ibu Menyusui</p>
                </div>

                <div class="group rounded-2xl bg-white/30 border border-white/40 p-4 text-center hover:bg-white/60 transition-all duration-300 transform hover:-translate-y-2 shadow-sm cursor-default">
                  <div class="aspect-square rounded-2xl bg-amber-50 border border-amber-100 overflow-hidden grid place-items-center shadow-inner p-3 group-hover:scale-105 transition duration-500">
                    <img src="Hipersensitivitas terhadap obat.png" alt="Hipersensitivitas" class="w-full h-full object-contain filter drop-shadow-sm" />
                  </div>
                  <p class="mt-3 font-bold text-slate-900 leading-tight text-xs md:text-sm px-1">Alergi / Hipersensitivitas</p>
                </div>

                <div class="group rounded-2xl bg-white/30 border border-white/40 p-4 text-center hover:bg-white/60 transition-all duration-300 transform hover:-translate-y-2 shadow-sm cursor-default">
                  <div class="aspect-square rounded-2xl bg-emerald-50 border border-emerald-100 overflow-hidden grid place-items-center shadow-inner p-3 group-hover:scale-105 transition duration-500">
                    <img src="Gangguan hati berat.png" alt="Gangguan hati berat" class="w-full h-full object-contain filter drop-shadow-sm" />
                  </div>
                  <p class="mt-3 font-bold text-slate-900 text-sm">Ggn. Hati Berat</p>
                </div>

                <div class="group rounded-2xl bg-white/30 border border-white/40 p-4 text-center hover:bg-white/60 transition-all duration-300 transform hover:-translate-y-2 shadow-sm cursor-default">
                  <div class="aspect-square rounded-2xl bg-indigo-50 border border-indigo-100 overflow-hidden grid place-items-center shadow-inner p-3 group-hover:scale-105 transition duration-500">
                    <img src="gangguan ginjal.png" alt="Gangguan ginjal berat" class="w-full h-full object-contain filter drop-shadow-sm" />
                  </div>
                  <p class="mt-3 font-bold text-slate-900 text-sm">Ggn. Ginjal Berat</p>
                </div>

                <div class="group rounded-2xl bg-white/30 border border-white/40 p-4 text-center hover:bg-white/60 transition-all duration-300 transform hover:-translate-y-2 shadow-sm cursor-default">
                  <div class="aspect-square rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden grid place-items-center shadow-inner p-3 group-hover:scale-105 transition duration-500">
                    <img src="Riwayat stroke tertentu.png" alt="Riwayat stroke tertentu" class="w-full h-full object-contain filter drop-shadow-sm" />
                  </div>
                  <p class="mt-3 font-bold text-slate-900 text-sm">Riwayat Stroke</p>
                </div>
              </div>

              <div class="mt-8 rounded-2xl bg-amber-100/60 border border-amber-200 p-6 shadow-sm hover:bg-amber-100/80 transition-colors">
                <p class="font-black text-amber-900 flex items-center gap-3 text-lg">
                  <span class="bg-white/60 rounded-lg p-1 filter drop-shadow-sm">💡</span> Penting Diingat
                </p>
                <p class="mt-2 text-amber-950 leading-relaxed font-bold italic p-1 bg-white/20 rounded-lg shadow-inner">
                  Jika Anda memiliki salah satu kondisi di atas, penggunaan ARBs harus di bawah pengawasan ketat tenaga medis untuk menghindari risiko yang tidak diinginkan.
                </p>
              </div>
            </div>
          </div>

          <aside class="space-y-6 flex flex-col self-stretch lg:self-start sticky top-8">
            <div class="rounded-3xl bg-white/20 border border-white/40 p-5 shadow-inner">
              <div class="rounded-2xl bg-white/30 border border-white/40 p-6 flex items-center justify-center shadow-inner">
                <img
                  src="materi 7.png"
                  alt="Ilustrasi edukasi"
                  class="max-h-[160px] w-auto object-contain img-float drop-shadow-2xl"
                  loading="lazy"
                />
              </div>
            </div>

            <div class="rounded-3xl bg-sky-950/10 border border-sky-900/10 p-6 shadow-sm hover:bg-sky-950/15 transition-colors">
              <p class="text-xl font-black text-sky-950 tracking-tight tracking-widest uppercase text-xs">Ringkasan Cepat</p>
              <ul class="mt-4 space-y-3 text-sky-900 font-medium p-1 bg-white/20 rounded-xl shadow-inner">
                <li class="flex gap-3 items-center"><span class="bg-white/60 rounded-lg p-1 text-xs filter drop-shadow-sm">🚫</span> <b>Dilarang</b> saat kehamilan.</li>
                <li class="flex gap-3 items-center"><span class="bg-white/60 rounded-lg p-1 text-xs filter drop-shadow-sm">⚠️</span> <b>Waspada</b> gangguan organ berat.</li>
                <li class="flex gap-3 items-center"><span class="bg-white/60 rounded-lg p-1 text-xs filter drop-shadow-sm">🩺</span> <b>Lapor</b> riwayat alergi obat.</li>
              </ul>
            </div>

            <div class="rounded-3xl bg-white/30 border border-white/40 p-6 shadow-sm hover:bg-white/40 transition">
              <p class="text-xl font-black text-slate-900 tracking-tight">Tips Aman</p>
              <ul class="mt-4 space-y-3 text-slate-800 font-medium pl-1">
                <li class="flex items-center gap-3">
                  <span class="bg-sky-100 rounded-lg p-2 text-sm filter drop-shadow-sm">📢</span>
                  Beritahu dokter semua obat Anda.
                </li>
                <li class="flex items-center gap-3">
                  <span class="bg-orange-100 rounded-lg p-2 text-sm filter drop-shadow-sm">❌</span>
                  Jangan tukar obat dengan orang lain.
                </li>
                <li class="flex items-center gap-3">
                  <span class="bg-emerald-100 rounded-lg p-2 text-sm filter drop-shadow-sm">📝</span>
                  Catat jika muncul reaksi gatal/sesak.
                </li>
              </ul>
            </div>
          </aside>
        </div>

        <div class="mt-9 rounded-2xl bg-white/35 border border-white/40 p-7 shadow-sm relative overflow-hidden group hover:border-white/50 transition-colors duration-300">
          <div class="absolute -bottom-6 -right-4 text-8xl font-black text-sky-900/10 select-none group-hover:scale-110 transition duration-500 pointer-events-none">!</div>
          
          <h3 class="text-xl font-extrabold text-slate-900 tracking-tight relative z-10">Referensi Ilmiah</h3>
          <ul class="mt-4 text-sm text-slate-800 list-disc pl-5 space-y-2.5 relative z-10 font-medium italic opacity-95 group-hover:opacity-100 transition-opacity">
            <li class="leading-relaxed">Heroweti, J., & Rokhmawati, I. (2023). Analisis efektivitas biaya kombinasi CCB-ACEI dan CCB-ARB pada pasien hipertensi dengan penyerta DM tipe II. <span class="italic">Jurnal Mandala Pharmacon Indonesia</span>, 9(1), 94–99.</li>
          </ul>
        </div>
      </section>
      ` : ''}

      <!-- Hal yang Perlu Dihindari" (Point 7) -->
      ${isHalyangPerluDihindari ? `
        <section class="rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10 animate-fade-up">

        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div class="flex-1">
            <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/40 border border-white/50 text-slate-800 text-sm font-medium">
              Materi Edukasi • ARBs
            </span>

            <h1 class="mt-4 text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
              Hal yang Perlu Dihindari
            </h1>

            <p class="mt-3 text-slate-800 text-lg leading-relaxed max-w-3xl opacity-90">
              Berikut kebiasaan atau hal yang sebaiknya dihindari agar terapi ARBs Anda berjalan aman dan efektif.
            </p>
          </div>

          <div class="shrink-0">
            <div class="rounded-3xl bg-white/25 border border-white/40 px-8 py-7 w-full md:w-[190px] text-center shadow-inner">
              <p class="text-slate-700 text-lg font-medium">Materi</p>
              <p id="materiText" class="mt-1 text-3xl font-black text-slate-900">7 <span class="text-xl text-slate-500">/ 8</span></p>

              <div class="mt-4 h-3 w-full rounded-full bg-white/40 overflow-hidden border border-white/20">
                <div id="materiBar" class="h-full bg-sky-900 rounded-full shadow-md" style="width:87.5%"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8 lg:items-start">
          
          <div class="lg:col-span-2 flex flex-col gap-5">
            <div class="group rounded-2xl bg-amber-100/70 border border-amber-200 p-6 hover:bg-amber-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  ⚠️
                </div>
                <div>
                  <h3 class="font-bold text-amber-950 text-lg">Hindari konsumsi obat anti-nyeri sembarangan</h3>
                  <p class="mt-1 text-amber-900/90 leading-relaxed text-sm font-medium">Terutama jika berlebihan tanpa konsultasi, karena bisa memicu efek samping atau komplikasi pada ginjal.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-rose-100/70 border border-rose-200 p-6 hover:bg-rose-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  💊
                </div>
                <div>
                  <h3 class="font-bold text-rose-950 text-lg">Jangan gabungkan dengan obat antihipertensi lain tanpa anjuran dokter</h3>
                  <p class="mt-1 text-rose-900/90 leading-relaxed text-sm font-medium">Risiko interaksi meningkat secara signifikan jika kombinasi obat tidak dikontrol oleh tenaga medis.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-blue-100/70 border border-blue-200 p-6 hover:bg-blue-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm group-hover:drop-shadow">
                  🧾
                </div>
                <div>
                  <h3 class="font-bold text-blue-950 text-lg">Laporkan semua obat yang sedang dikonsumsi</h3>
                  <p class="mt-1 text-blue-900/90 leading-relaxed text-sm font-medium">Termasuk vitamin dan suplemen herbal, untuk mencegah terjadinya interaksi obat yang tidak diinginkan.</p>
                </div>
              </div>
            </div>

            <div class="mt-2 rounded-2xl bg-white/35 border border-white/40 p-6 shadow-sm relative overflow-hidden group hover:border-white/50 transition-all duration-300">
              <div class="absolute -bottom-6 -right-4 text-8xl font-black text-sky-900/10 select-none group-hover:scale-110 transition duration-500 pointer-events-none">?</div>
              <h3 class="text-xl font-extrabold text-slate-900 tracking-tight relative z-10">Referensi</h3>
              <ul class="mt-3 text-sm text-slate-800 list-disc pl-5 space-y-2 relative z-10 font-medium italic opacity-95 group-hover:opacity-100 transition-opacity">
                <li>Titami, A., & Dewi, N. A. (2024). Mekanisme Interaksi Obat Pada Pasien Lansia Hipertensi. <span class="italic">Jurnal Farmasi SYIFA</span>, 2(2), 51–55.</li>
                <li>Joshi, P., Rick, G., Mesineni, S., Bohara, S., Atif, S., Poonthottam, N., Azam, A., Mehmood, Y., Ali, R., Raquib, N., Sasikumar, A., Khalid, A., & Anyagwa, O. E. (2026). Antihypertensive therapy in diabetes mellitus: Efficacy, safety, and metabolic impacts in type 1 and type 2 diabetes. Cardiovascular Diabetology – Endocrinology Reports, 12, 4. https://doi.org/10.1186/s40842-025-00268-y.</li>
              </ul>
            </div>
          </div>

          <aside class="space-y-6 flex flex-col self-stretch lg:self-start sticky top-8">
            <div class="rounded-3xl bg-white/20 border border-white/40 p-5 shadow-inner">
              <div class="rounded-2xl bg-white/30 border border-white/40 p-6 flex items-center justify-center shadow-inner">
                <img src="materi 7.png" alt="Ilustrasi dokter" class="max-h-[180px] w-auto object-contain img-float drop-shadow-2xl" loading="lazy" />
              </div>
            </div>

            <div class="rounded-3xl bg-sky-950/10 border border-sky-900/10 p-6 shadow-sm hover:bg-sky-950/15 transition-colors group">
              <div class="flex items-center gap-2">
                <span class="text-lg filter drop-shadow-sm group-hover:rotate-12 transition-transform">📋</span>
                <p class="text-xl font-extrabold text-sky-950 tracking-tight">Ringkasan Cepat</p>
              </div>
              <div class="mt-3 space-y-2 p-1 bg-white/20 rounded-lg shadow-inner">
                <ul class="text-sky-900 text-sm font-bold space-y-2 p-1">
                  <li class="flex gap-2.5 items-center"><span class="text-amber-600">🚫</span> Jangan menambah obat sendiri.</li>
                  <li class="flex gap-2.5 items-center"><span class="text-rose-600">🚫</span> Hindari kombinasi tanpa dokter.</li>
                  <li class="flex gap-2.5 items-center"><span class="text-blue-600">✅</span> Catat semua obat/suplemen.</li>
                </ul>
              </div>
            </div>

            <div class="rounded-3xl bg-sky-950/10 border border-sky-900/10 p-6 shadow-sm hover:bg-sky-950/15 transition-colors group">
              <div class="flex items-center gap-2">
                <span class="text-lg filter drop-shadow-sm group-hover:rotate-12 transition-transform">💡</span>
                <p class="text-xl font-extrabold text-sky-950 tracking-tight">Tips Praktis</p>
              </div>
              <p class="mt-3 text-sky-900 leading-relaxed text-sm font-medium p-2 bg-white/20 rounded-lg shadow-inner opacity-90">
                Simpan daftar obat di HP agar mudah ditunjukkan saat kontrol ke dokter atau apoteker.
              </p>
            </div>
          </aside>
        </div>
      </section>
      ` : ''}

      <!-- Peran Perawat dalam Terapi ARBs" (Point 8) -->
      ${isPeranPerawatdalamTerapiARBs ? `
       <section class="rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10 animate-fade-up">

        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div class="flex-1">
            <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/40 border border-white/50 text-slate-800 text-sm font-medium">
              Materi Edukasi • ARBs
            </span>

            <h1 class="mt-4 text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
              Peran Perawat dalam Terapi ARBs
            </h1>

            <p class="mt-3 text-slate-800 text-lg leading-relaxed max-w-3xl opacity-90 p-1">
              Perawat memiliki peran krusial dalam memastikan keberhasilan terapi Anda melalui:
            </p>
          </div>

          <div class="shrink-0">
            <div class="rounded-3xl bg-white/25 border border-white/40 px-8 py-7 w-full md:w-[190px] text-center shadow-inner">
              <p class="text-slate-700 text-lg font-medium">Materi</p>
              <p id="materiText" class="mt-1 text-3xl font-black text-slate-900">8 <span class="text-xl text-slate-500">/ 8</span></p>

              <div class="mt-4 h-3 w-full rounded-full bg-white/40 overflow-hidden border border-white/20">
                <div id="materiBar" class="h-full bg-sky-900 rounded-full shadow-md" style="width:100%"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8 lg:items-start">
          
          <div class="lg:col-span-2 flex flex-col gap-4">
            <div class="group rounded-2xl bg-rose-100/70 border border-rose-200 p-6 hover:bg-rose-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm">🚨</div>
                <div>
                  <h3 class="font-bold text-rose-950 text-lg">Meningkatkan kepatuhan minum obat</h3>
                  <p class="mt-1 text-rose-900/90 leading-relaxed text-sm font-medium">Mengedukasi pasien tentang pentingnya minum obat sesuai anjuran untuk mencegah komplikasi.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-emerald-100/70 border border-emerald-200 p-6 hover:bg-emerald-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm">📚</div>
                <div>
                  <h3 class="font-bold text-emerald-950 text-lg">Memberikan edukasi tujuan terapi</h3>
                  <p class="mt-1 text-emerald-900/90 leading-relaxed text-sm font-medium">Menjelaskan kepada pasien tujuan dari terapi yang diberikan agar mereka memahami manfaatnya.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-amber-100/70 border border-amber-200 p-6 hover:bg-amber-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm">📄</div>
                <div>
                  <h3 class="font-bold text-amber-950 text-lg">Menjelaskan kemungkinan efek samping</h3>
                  <p class="mt-1 text-amber-900/90 leading-relaxed text-sm font-medium">Memberikan informasi tentang efek samping yang mungkin terjadi dan cara menghadapinya.</p>
                </div>
              </div>
            </div>

            <div class="group rounded-2xl bg-blue-100/70 border border-blue-200 p-6 hover:bg-blue-200/80 transition duration-300 transform hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
              <div class="flex gap-4 items-center">
                <div class="h-12 w-12 rounded-xl bg-white/60 grid place-items-center shrink-0 shadow-sm text-2xl filter drop-shadow-sm">🧠</div>
                <div>
                  <h3 class="font-bold text-blue-950 text-lg">Mengajarkan pencegahan hipotensi ortostatik</h3>
                  <p class="mt-1 text-blue-900/90 leading-relaxed text-sm font-medium">Edukasi cara mencegah pusing mendadak, seperti menghindari perubahan posisi tubuh secara tiba-tiba.</p>
                </div>
              </div>
            </div>

            <div class="mt-2 rounded-2xl bg-white/35 border border-white/40 p-6 shadow-sm relative overflow-hidden group hover:border-white/50 transition-colors duration-300">
              <div class="absolute -bottom-6 -right-4 text-8xl font-black text-sky-900/10 select-none group-hover:scale-110 transition duration-500 pointer-events-none">?</div>
              <h3 class="text-xl font-extrabold text-slate-900 tracking-tight relative z-10">Referensi</h3>
              <ul class="mt-3 text-sm text-slate-800 list-disc pl-5 space-y-2 font-medium italic relative z-10">
                <li>Utami, P. R., et al. (2026). Pengaruh faktor risiko terhadap efek samping hipotensi ortostatik pada pasien hipertensi dengan komorbid DM. <span class="italic">Sinteza</span>.</li>
              </ul>
            </div>
          </div>

          <aside class="space-y-6 flex flex-col self-stretch lg:self-start sticky top-8">
            <div class="rounded-3xl bg-white/20 border border-white/40 p-5 shadow-inner">
              <div class="rounded-2xl bg-white/30 border border-white/40 p-6 flex items-center justify-center shadow-inner">
                <img 
                  src="materi 7.png" 
                  alt="Ilustrasi Perawat" 
                  class="max-h-[160px] w-auto object-contain img-float drop-shadow-lg" 
                  loading="lazy" 
                />
              </div>
            </div>

            <div class="space-y-6">
              <div class="rounded-3xl bg-sky-950/10 border border-sky-900/10 p-6 shadow-sm hover:bg-sky-950/15 transition-colors group">
                <div class="flex items-center gap-2">
                  <span class="text-lg filter drop-shadow-sm group-hover:rotate-12 transition-transform">📋</span>
                  <p class="text-xl font-black text-sky-950 tracking-tight">Ringkasan Cepat</p>
                </div>
                <div class="mt-3 p-1 bg-white/20 rounded-lg shadow-inner">
                  <ul class="space-y-2.5 text-sky-900 text-sm font-bold p-1">
                    <li class="flex gap-2.5 items-center">🚨 Pantau TD berkala.</li>
                    <li class="flex gap-2.5 items-center">📚 Lapor efek samping.</li>
                    <li class="flex gap-2.5 items-center">📄 Ubah posisi bertahap.</li>
                    <li class="flex gap-2.5 items-center">🧠 Cek riwayat rutin.</li>
                  </ul>
                </div>
              </div>

              <div class="rounded-3xl bg-sky-950/10 border border-sky-900/10 p-6 shadow-sm hover:bg-sky-950/15 transition-colors group">
                <div class="flex items-center gap-2">
                  <span class="text-lg filter drop-shadow-sm group-hover:rotate-12 transition-transform">💡</span>
                  <p class="text-xl font-black text-sky-950 tracking-tight">Tips</p>
                </div>
                <p class="mt-3 text-sky-900 leading-relaxed text-sm font-medium p-2 bg-white/20 rounded-lg shadow-inner opacity-90">
                  Perawat adalah mitra Anda. Jangan ragu bertanya mengenai jadwal obat atau keluhan yang Anda rasakan selama terapi.
                </p>
              </div>
            </div>
          </aside>
        </div>

      </section>
      ` : ''}
  `);
}

function viewVideo() {
  return layout(`
    <div class="flex items-start justify-between gap-4">
      <div>
        <div class="text-xs text-slate-500">Video Edukasi</div>
        <div class="text-2xl font-black tracking-tight">Video Edukasi</div>
      </div>
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        ← Kembali
      </button>
    </div>
      
    <div class="mt-6 rounded-3xl border bg-white p-4 shadow-sm">
      <video class="w-full rounded-2xl" controls preload="metadata">
        <source src="${escapeHtml(state.videoUrl)}" type="video/mp4" />
        Browser kamu tidak mendukung pemutar video.
      </video>
    </div>
  `);
}

function viewAbout() {
  // --- KONFIGURASI DATA ---
  // Pastikan nama file sesuai dengan yang ada di folder 'img' Anda
  const students = [
    { name: "Salma Amelia", nim: "4620233011", photo: "Salma Amelia.jpeg" },
    { name: "Nazart Tri Sarwoko", nim: "462023017", photo: "Nazart Tri Sarwoko.jpeg" },
    { name: "Putri Silvanita", nim: "462023016", photo: "Putri Silvanita.jpeg" },
    { name: "Abigail Ankaa Putri Panuju", nim: "462023018", photo: "Abigail Ankaa Putri Panuju.jpeg" },
    { name: "Venty Salsa Anastasya Latupeirissa ", nim: "462023053", photo: "Venty Salsa Anastasya Latupeirissa.jpeg" },
    { name: "Riston Tasane", nim: "462022039", photo: "Riston Tasane .jpeg" },
    { name: "Maria Epifania A. Rahawarin", nim: "462022004", photo: "Maria Epifania A. Rahawarin.jpeg" },
    { name: "Renna T. Papising", nim: "462022024", photo: "Renna T. Papising .jpeg" },
    { name: "Tira Widiya W", nim: "462022015", photo: "Tira Widiya W.jpeg" },
  ];

  const mentor = { 
    name: "Ns. Catherine Natawirarindry, S.Kep., MSN.", 
    photo: "Ns. Catherine Natawirarindry, S.Kep., MSN..jpeg" 
  };

  // --- RENDER MAHASISWA ---
  const studentCards = students.map(m => `
    <div class="group flex flex-col items-center p-4 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 hover:border-blue-400/50 hover:bg-white/10 transition-all duration-500 hover:-translate-y-2">
      <div class="w-20 h-20 rounded-full overflow-hidden border-2 border-white/20 group-hover:border-blue-400 transition-all shadow-md">
        <img src="${m.photo}" alt="${m.name}" class="w-full h-full object-cover">
      </div>
      <div class="mt-3 text-center">
        <div class="font-bold text-white text-xs leading-tight group-hover:text-blue-300 transition-colors uppercase">${m.name}</div>
        <div class="mt-1 text-[10px] font-mono text-slate-400 tracking-tighter">${m.nim}</div>
      </div>
    </div>
  `).join('');

  return layout(`
    <div class="flex items-center justify-between gap-4 mb-8">
      <div>
        <div class="text-4xl font-black tracking-tighter text-white">Profil Tim</div>
        <div class="mt-1 h-1.5 w-16 bg-blue-500 rounded-full"></div>
      </div>
      <button class="rounded-full px-5 py-2 text-sm font-bold border border-white/20 text-white bg-white/10 hover:bg-white/20 transition-all active:scale-95" onclick="window.__nav('#/dashboard')">
        ← Kembali
      </button>
    </div>

    <div class="flex justify-center mb-10">
      <div class="group relative flex flex-col items-center p-8 bg-gradient-to-br from-blue-600/20 to-purple-600/20 backdrop-blur-xl rounded-3xl border-2 border-blue-400/30 hover:border-blue-400 transition-all duration-700 shadow-2xl">
        <div class="absolute -top-3 bg-blue-500 text-white text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-[0.2em] shadow-lg">Dosen Pembimbing</div>
        
        <div class="w-36 h-36 rounded-2xl overflow-hidden border-4 border-white/20 group-hover:border-white transition-all shadow-2xl">
           <img src="${mentor.photo}" alt="${mentor.name}" class="w-full h-full object-cover">
        </div>
        
        <div class="mt-5 text-center">
          <div class="font-black text-white text-2xl tracking-tight drop-shadow-md">${mentor.name}</div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-3 gap-6 mb-16">
      ${studentCards}
    </div>

    <div class="text-center opacity-40 text-white text-[10px] tracking-[0.4em] uppercase pb-10">
      Fakultas Ilmu Kesehatan • Universitas Kristen Satya Wacana • 2026
    </div>
  `);
}

function viewNotFound() {
  return layout(`
    <div class="rounded-3xl border bg-white p-6 shadow-sm">
      <div class="text-xl font-black">Halaman tidak ditemukan</div>
      <button class="mt-4 rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        Ke Dashboard
      </button>
    </div>
  `);
  
}

function render() {
  const [p0] = state.route.parts;

  // Jika pengguna belum login, tampilkan halaman login
  if (!state.user) {
    $app.innerHTML = viewLogin();
    return;
  }

  // Routing untuk halaman-halaman lainnya
  if (p0 === 'dashboard' || !p0) $app.innerHTML = viewDashboard();
  else if (p0 === 'materi') $app.innerHTML = viewMateri();
  else if (p0 === 'quiz') $app.innerHTML = viewQuiz();  // Halaman kuis
  else if (p0 === 'video') $app.innerHTML = viewVideo();
  else if (p0 === 'about') $app.innerHTML = viewAbout();
  else $app.innerHTML = viewNotFound();
}

render();

// Menghilangkan splash screen setelah 2 detik
const splashScreen = document.getElementById('splash');
if (splashScreen) {
  setTimeout(() => {
    splashScreen.classList.add('hide');
    setTimeout(() => splashScreen.classList.add('gone'), 500); 
  }, 1000); 
}



