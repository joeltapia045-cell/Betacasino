const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let players = {};
let multiplier = 1;
let crashPoint = 0;
let running = false;
let roundId = 0;

// 🎲 crash más realista
function generateCrash() {
  let r = Math.random();
  return Math.max(1.2, (1 / (1 - r)));
}

// 🚀 iniciar ronda
function startRound() {
  roundId++;

  multiplier = 1;
  crashPoint = generateCrash();
  running = true;

  io.emit("round_start", { roundId });

  let interval = setInterval(() => {
    let t = 0;

let interval = setInterval(() => {
  t += 0.1;

  multiplier = Math.exp(0.02 * t);

  io.emit("tick", {
    roundId,
    multiplier,
    t,
    crash: crashPoint
  });

  if (multiplier >= crashPoint) {
    clearInterval(interval);
    running = false;

    io.emit("crash", {
      roundId,
      crash: crashPoint
    });

    setTimeout(startRound, 10000);
  }
}, 100);

    // 📊 enviar tick sincronizado
    io.emit("tick", {
      roundId,
      multiplier,
      crash: crashPoint
    });

    // 💥 crash global
    if (multiplier >= crashPoint) {
      clearInterval(interval);
      running = false;

      io.emit("crash", {
        roundId,
        crash: crashPoint
      });

      // ⏱ pausa entre rondas (10s tipo casino)
      setTimeout(startRound, 10000);
    }
  }, 100);
}

// 👤 conexión jugadores
io.on("connection", (socket) => {
  players[socket.id] = { cashed: false };

  socket.emit("balance", 1000);

  // 💰 cashout sincronizado
  socket.on("cashout", (data) => {
    if (!running) return;
    if (players[socket.id].cashed) return;

    players[socket.id].cashed = true;

    socket.emit("win", {
      multiplier,
      amount: data.bet * multiplier
    });
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
  });
});

// 🌐 iniciar server
server.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000");
  startRound();
});