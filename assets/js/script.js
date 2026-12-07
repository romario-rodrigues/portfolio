/* ========== CONFIG ========== */
// Nome, bio, avatar e link do GitHub ficam fixos no index.html.
// A API do GitHub é só um "extra" para mostrar os números (limite: 60 req/hora por IP).
const usuarioGitHub = "romario-rodrigues";
const urlAPI = `https://api.github.com/users/${usuarioGitHub}`;
const reposURL = `https://api.github.com/users/${usuarioGitHub}/repos?per_page=100`;

const heroStats = document.querySelector(".hero-stats");

function mostrarStat(id, valor) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = valor;
  el.closest(".stat-item").hidden = false;
  heroStats.hidden = false; // a linha só aparece se ao menos um número chegou
}

/* ========== GITHUB API ========== */
async function carregarPerfil() {
  try {
    const res = await fetch(urlAPI);
    if (!res.ok) throw new Error(`Perfil: HTTP ${res.status}`);
    const dados = await res.json();
    mostrarStat("stat-repos", dados.public_repos);
    mostrarStat("stat-followers", dados.followers);
  } catch (err) {
    console.warn("Não foi possível carregar o perfil do GitHub:", err);
  }
}

async function carregarRepos() {
  try {
    const res = await fetch(reposURL);
    if (!res.ok) throw new Error(`Repos: HTTP ${res.status}`);
    const repos = await res.json();

    const totalStars = repos.reduce((acc, r) => acc + r.stargazers_count, 0);
    mostrarStat("star-total", totalStars);

    // Mapa nome-do-repo (minúsculo) -> estrelas
    const mapa = {};
    repos.forEach((r) => {
      mapa[r.name.toLowerCase()] = r.stargazers_count;
    });

    // Cada card descobre o repo pelo link "Repositório" (href)
    document.querySelectorAll(".projeto-card").forEach((card) => {
      const link = card.querySelector('.projeto-links a[href*="github.com/"]');
      const starEl = card.querySelector(".projeto-stars");
      if (!link || !starEl) return;
      const partes = new URL(link.href).pathname.split("/").filter(Boolean);
      const nomeRepo = (partes[1] || "").toLowerCase();
      const stars = mapa[nomeRepo];
      if (stars > 0) {
        starEl.querySelector(".stars-num").textContent = stars;
        starEl.hidden = false;
      }
    });
  } catch (err) {
    console.warn("Não foi possível carregar os repositórios do GitHub:", err);
  }
}

/* ========== THEME TOGGLE ========== */
const body = document.body;
const temaBtn = document.getElementById("botao-tema");

function aplicarTema(tema) {
  if (tema === "escuro") {
    body.classList.add("modo-escuro");
    temaBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    temaBtn.title = "Tema claro";
  } else {
    body.classList.remove("modo-escuro");
    temaBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    temaBtn.title = "Tema escuro";
  }
}

// Detecta a preferência do navegador
const temaSalvo = localStorage.getItem("preferencia-tema");
if (temaSalvo) {
  aplicarTema(temaSalvo);
} else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
  aplicarTema("escuro");
}

temaBtn.addEventListener("click", () => {
  const novoTema = body.classList.contains("modo-escuro") ? "claro" : "escuro";
  localStorage.setItem("preferencia-tema", novoTema);
  aplicarTema(novoTema);
});

/* ========== MOBILE MENU ========== */
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

if (navToggle) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  // Fecha menu ao clicar num link
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
    });
  });
}

/* ========== SCROLL REVEAL ========== */
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visivel");
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* ========== COPY EMAIL ========== */
const btnCopiar = document.querySelector(".botao-copiar");
const toast = document.getElementById("toast-aviso");

if (btnCopiar) {
  btnCopiar.addEventListener("click", async (e) => {
    e.preventDefault();
    const email = btnCopiar.getAttribute("data-email");
    try {
      await navigator.clipboard.writeText(email);
      mostrarToast();
    } catch (err) {
      // Sem acesso à área de transferência: abre o programa de e-mail
      console.warn("Erro ao copiar, abrindo mailto:", err);
      window.location.href = `mailto:${email}`;
    }
  });
}

function mostrarToast() {
  toast.classList.add("mostrar");
  setTimeout(() => toast.classList.remove("mostrar"), 3000);
}

/* ========== FOOTER YEAR ========== */
document.getElementById("ano-footer").textContent = new Date().getFullYear();

/* ========== BOOT ========== */
carregarPerfil();
carregarRepos();