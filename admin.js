let users = JSON.parse(localStorage.getItem("users")) || [];

// guardar
function saveUsers() {
  localStorage.setItem("users", JSON.stringify(users));
}

// crear usuario
function createUser() {
  const usuario = document.getElementById("user").value.trim();
  const password = document.getElementById("pass").value.trim();
  const tipo = document.getElementById("role").value;

  if (!usuario || !password) {
    alert("Completa todos los campos");
    return;
  }

  users.push({
    usuario,
    password,
    tipo,
    saldo: 1000
  });

  saveUsers();
  render();

  document.getElementById("user").value = "";
  document.getElementById("pass").value = "";

  alert("Usuario creado");
}

// mostrar lista
function render() {
  const list = document.getElementById("list");
  if (!list) return;

  list.innerHTML = "";

  users.forEach((u, i) => {
    list.innerHTML += `
      <div style="padding:10px;border:1px solid #333;margin:5px;">
        <b>${u.usuario}</b> - ${u.tipo}
        <br>
        <button onclick="deleteUser(${i})">Eliminar</button>
      </div>
    `;
  });
}

// eliminar
function deleteUser(i) {
  users.splice(i, 1);
  saveUsers();
  render();
}

// panel
function togglePanel() {
  document.getElementById("panel").classList.toggle("hidden");
  render();
}

render();