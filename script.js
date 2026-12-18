const STORAGE_KEY = "dg_confeccoes_preview_v1";

// ==========================================
// 1. CARROSSEL (3 SLIDES)
// ==========================================
const track = document.getElementById("carouselTrack");
const slides = Array.from(track.children);
const dots = Array.from(document.querySelectorAll("#carouselDots .dot"));
let currentSlide = 0;

/**
 * Move o trilho do carrossel para o índice informado (com loop circular)
 * e atualiza o estado ativo das bolinhas indicadoras.
 */
function goToSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  track.style.transform = `translateX(-${currentSlide * 100}%)`;
  dots.forEach((dot, i) => dot.classList.toggle("is-active", i === currentSlide));
}

document.getElementById("prevSlide").addEventListener("click", () => goToSlide(currentSlide - 1));
document.getElementById("nextSlide").addEventListener("click", () => goToSlide(currentSlide + 1));
dots.forEach((dot) => {
  dot.addEventListener("click", () => goToSlide(Number(dot.dataset.slide)));
});

// Troca automática a cada 5s, pausando ao passar o mouse sobre o carrossel.
let autoplay = setInterval(() => goToSlide(currentSlide + 1), 5000);
const carouselEl = document.querySelector("[data-carousel]");
carouselEl.addEventListener("mouseenter", () => clearInterval(autoplay));
carouselEl.addEventListener("mouseleave", () => {
  autoplay = setInterval(() => goToSlide(currentSlide + 1), 5000);
});

// ==========================================
// 2. PRÉVIA EDITÁVEL + PERSISTÊNCIA LOCAL
// ==========================================
const editables = Array.from(document.querySelectorAll("[data-editable]"));
const toggleEditBtn = document.getElementById("toggleEditBtn");
const resetBtn = document.getElementById("resetBtn");
const statusBadge = document.getElementById("editStatusBadge");
const toast = document.getElementById("toast");

// Guarda o HTML original de cada bloco editável para permitir o Reset.
const defaults = Object.fromEntries(
  editables.map((el) => [el.dataset.editable, el.innerHTML])
);

/**
 * Exibe uma mensagem temporária de feedback no rodapé.
 */
function showToast(msg) {
  toast.textContent = msg;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => (toast.textContent = ""), 2500);
}

/**
 * Carrega alterações salvas anteriormente no localStorage do navegador.
 */
function loadSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    editables.forEach((el) => {
      const key = el.dataset.editable;
      if (saved[key] !== undefined) el.innerHTML = saved[key];
    });
  } catch (_) {}
}

/**
 * Salva o conteúdo atual de todos os elementos [data-editable] no localStorage.
 */
function saveCurrent() {
  const data = Object.fromEntries(
    editables.map((el) => [el.dataset.editable, el.innerHTML])
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let isEditing = false;

// Alterna entre modo visualização e modo edição inline.
toggleEditBtn.addEventListener("click", () => {
  isEditing = !isEditing;
  document.body.classList.toggle("is-editing", isEditing);
  toggleEditBtn.setAttribute("aria-pressed", String(isEditing));
  toggleEditBtn.textContent = isEditing ? "Concluir edição" : "Editar prévia";
  statusBadge.textContent = isEditing ? "Modo edição ativo" : "Modo visualização";

  editables.forEach((el) => {
    el.contentEditable = String(isEditing);
  });

  if (!isEditing) {
    saveCurrent();
    showToast("Prévia salva localmente.");
  }
});

// Limpa o localStorage e restaura os textos originais do esqueleto.
resetBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  editables.forEach((el) => {
    el.innerHTML = defaults[el.dataset.editable];
  });
  showToast("Textos restaurados.");
});

loadSaved();
