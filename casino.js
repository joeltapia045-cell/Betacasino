"use strict";

// ===================== SESSION =====================
const session = JSON.parse(localStorage.getItem("user")) || null;

// ===================== INIT =====================
document.addEventListener("DOMContentLoaded", () => {

  handleSessionUI();
  setupProfileEvents();
  initSliderSimple();

});

// ===================== SESSION UI =====================
function handleSessionUI() {

  const loginBtn = document.getElementById("loginBtn");
  const profileIcon = document.getElementById("profileIcon");
  const balanceBox = document.getElementById("balanceBox");
  const profileName = document.getElementById("profileName");
  const profileBalance = document.getElementById("profileBalance");

  if (!session) {
    if (loginBtn) loginBtn.style.display = "inline-block";
    if (profileIcon) profileIcon.style.display = "none";
    if (balanceBox) balanceBox.style.display = "none";
    return;
  }

  if (loginBtn) loginBtn.style.display = "none";

  if (profileIcon) {
    profileIcon.style.display = "block";
    const img = profileIcon.querySelector("img");
    if (img && session.avatar) img.src = session.avatar;
  }

  if (balanceBox) {
    balanceBox.style.display = "block";
    balanceBox.textContent = `$ ${session.saldo ?? 0}`;
  }

  if (profileName) profileName.textContent = session.username || "Usuario";
  if (profileBalance) profileBalance.textContent = `$ ${session.saldo ?? 0} ARG`;
}

// ===================== PROFILE =====================
function setupProfileEvents() {

  const profileBar = document.getElementById("profileBar");
  const profileIcon = document.getElementById("profileIcon");

  if (profileIcon && profileBar) {
    profileIcon.addEventListener("click", () => {
      profileBar.classList.add("active");
    });
  }

  const closeBtn = document.querySelector(".profile-close");
  if (closeBtn && profileBar) {
    closeBtn.addEventListener("click", () => {
      profileBar.classList.remove("active");
    });
  }
}

// ===================== OPEN GAME =====================
function openGame(page) {
  if (!session) {
    alert("Debes iniciar sesión 🎰");
    return;
  }
  window.location.href = page;
}

// ===================== SLIDER SIMPLE (SIN INFINITO) =====================
function initSliderSimple() {

  const track = document.querySelector(".quick-track");

  if (!track) return;

  let isDown = false;
  let startX;
  let scrollLeft;

  // MOUSE
  track.addEventListener("mousedown", (e) => {

    isDown = true;

    track.classList.add("dragging");

    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;

  });

  window.addEventListener("mouseup", () => {

    isDown = false;

    track.classList.remove("dragging");

  });

  track.addEventListener("mousemove", (e) => {

    if (!isDown) return;

    e.preventDefault();

    const x = e.pageX - track.offsetLeft;

    const walk = (x - startX) * 1.3;

    track.scrollLeft = scrollLeft - walk;

  });

  // TOUCH
  track.addEventListener("touchstart", (e) => {

    isDown = true;

    startX = e.touches[0].pageX;
    scrollLeft = track.scrollLeft;

  }, { passive:true });

  track.addEventListener("touchmove", (e) => {

    if (!isDown) return;

    const x = e.touches[0].pageX;

    const walk = (x - startX) * 1.3;

    track.scrollLeft = scrollLeft - walk;

  }, { passive:true });

  track.addEventListener("touchend", () => {

    isDown = false;

  });

}