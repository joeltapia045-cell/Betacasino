"use strict";

// =============================
// ELEMENTOS
// =============================
const form = document.getElementById("loginForm");
const errorText = document.getElementById("error");
const button = document.getElementById("loginBtn");

// =============================
// USUARIOS PRIVADOS
// =============================
// Más adelante admin panel creará esto
// Ahora es manual
// =============================
if(!localStorage.getItem("users")){

  const privateUsers = [

    {
      id: generateId(),
      username: "admin",
      password: "admin123",
      role: "admin",
      saldo: 10000,
      avatar: "avatar-admin.png"
    },

    {
      id: generateId(),
      username: "mod",
      password: "mod123",
      role: "moderator",
      saldo: 5000,
      avatar: "avatar-mod.png"
    },

    {
      id: generateId(),
      username: "p",
      password: "1",
      role: "user",
      saldo: 0,
      avatar: "avatar.png"
    }

  ];

  localStorage.setItem(
    "users",
    JSON.stringify(privateUsers)
  );

}

// =============================
// MENSAJES
// =============================
const roleMessages = {

  user: "Bienvenido jugador",

  moderator: "Bienvenido moderador",

  admin: "Bienvenido administrador"

};

// =============================
// LOGIN
// =============================
form.addEventListener("submit", handleLogin);

function handleLogin(e){

  e.preventDefault();

  clearError();

  const username =
    getValue("user")
      .trim()
      .toLowerCase();

  const password =
    getValue("pass")
      .trim();

  // VALIDACIÓN
  if(!username || !password){
    return showError(
      "Completa todos los campos"
    );
  }

  setLoading(true);

  setTimeout(() => {

    // LEER USUARIOS
    const users =
      JSON.parse(
        localStorage.getItem("users")
      ) || [];

    // BUSCAR USER
    const userData = users.find(
      user =>
        user.username === username
    );

    // USER NO EXISTE
    if(!userData){
      return fail(
        "Usuario no autorizado"
      );
    }

    // PASSWORD INCORRECTA
    if(userData.password !== password){
      return fail(
        "Contraseña incorrecta"
      );
    }

    // LOGIN OK
    createSession(userData);

  }, 700);

}

// =============================
// CREAR SESIÓN
// =============================
function createSession(userData){

  const session = {

    id: userData.id,

    username: userData.username,

    role: userData.role,

    saldo: Number(userData.saldo) || 0,

    avatar:
      userData.avatar || "avatar.png",

    createdAt: Date.now(),

    isLogged: true

  };

  // GUARDAR SESIÓN
  localStorage.setItem(
  "usuario",
  JSON.stringify(session)
);

  // MENSAJE
  const message =
    roleMessages[userData.role]
      || "Bienvenido";

  alert(
    `${message} ${userData.username} 🎰`
  );

  // REDIRECT
  window.location.href = "casino.html";
  

}

// =============================
// HELPERS
// =============================
function getValue(id){

  return document
    .getElementById(id)
    .value;

}

function showError(msg){

  errorText.textContent = msg;

}

function clearError(){

  errorText.textContent = "";

}

function setLoading(state){

  button.disabled = state;

  button.textContent =
    state
      ? "VALIDANDO..."
      : "INGRESAR";

}

function fail(msg){

  showError(msg);

  setLoading(false);

}

// =============================
// GENERAR ID
// =============================
function generateId(){

  return Math.random()
    .toString(36)
    .substring(2, 10);

}