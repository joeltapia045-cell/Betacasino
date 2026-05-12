// ==========================================
// USUARIO
// ==========================================

const usuarioData =
localStorage.getItem("usuario");

if(!usuarioData){
  window.location.href = "login.html";
}

let usuario = JSON.parse(usuarioData);


// ==========================================
// BOTTOM BAR
// ==========================================

const bottomBalance =
document.getElementById("bottomBalance");

const bottomCenter =
document.getElementById("bottomCenter");

if(usuario){

  bottomCenter.innerText =
    usuario.username;

  bottomBalance.innerText =
    usuario.saldo + " ARG";

}else{

  bottomCenter.innerText =
    "Iniciar sesión";

}
// ==========================================
// ESTADO
// ==========================================

const PHASE = {
  BETTING: "betting",
  RUNNING: "running",
  CRASHED: "crashed"
};

let phase = PHASE.BETTING;

let roundStart = 0;
let crashPoint = 1.5;

let points = [];

let currentBet = 0;
let playing = false;
let cashedOut = false;
let playerResult = null;

// ==========================================
// ELEMENTOS
// ==========================================

const multiplierEl = document.getElementById("multiplier");
const statusEl = document.getElementById("status");
const betInput = document.getElementById("betInput");
const betButton = document.getElementById("betButton");

const totalBetsEl = document.getElementById("totalBets");
const totalMoneyBetEl = document.getElementById("totalMoneyBet");
const totalWinsEl = document.getElementById("totalWins");

const playersList = document.getElementById("playersList");

// ==========================================
// STATS
// ==========================================

let totalBets = 0;
let totalMoneyBet = 0;
let totalWins = 0;

// ==========================================
// FAKE PLAYERS
// ==========================================

let fakePlayers = [];
let fakeTotalBet = 0;
let fakeTotalWins = 0;





// ==========================================
// LIVE PLAYERS
// ==========================================

let livePlayers = [];

// ==========================================
// CANVAS
// ==========================================

let canvas, ctx;

// ==========================================
// CRASH POINT (FLUIDO REAL)
// ==========================================

function generateCrashPoint() {
  const r = Math.random();

  // curva estilo casino (más natural)
  let crash = 1 / (1 - r);

  // suavizado
  crash = Math.log(crash + 1) * 2.6;

  // ruido
  crash *= 0.9 + Math.random() * 0.25;

  // límites
  crash = Math.max(1.2, crash);
  crash = Math.min(25, crash);

  return +crash.toFixed(2);
}

// ==========================================
// MULTIPLIER (FIX CLAVE)
// ==========================================

function getMultiplier() {
  const t = (Date.now() - roundStart) / 1000;

  // 🔥 CRECIMIENTO REAL CRASH
  let m = Math.pow(1.0718, t * 10);

  return Math.min(m, crashPoint);
}

// ==========================================
// INIT
// ==========================================

window.addEventListener("load", () => {

  canvas = document.getElementById("chart");
  ctx = canvas.getContext("2d");

  resizeCanvas();

  window.addEventListener("resize", resizeCanvas);
  betButton.addEventListener("click", handleBet);

  startCountdown();
});

// ==========================================
// CANVAS
// ==========================================

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
}







// ==========================================
// RESET RONDA
// ==========================================

function resetRoundStats() {
  totalBets = 0;
  totalMoneyBet = 0;
  totalWins = 0;

  playerResult = null;
  currentBet = 0;
  playing = false;
  cashedOut = false;

  updateStats();
  renderPlayers();
}

// ==========================================
// COUNTDOWN
// ==========================================

function startCountdown() {
  
  resetRoundStats();

  phase = PHASE.BETTING;
  
  betButton.innerText = "APOSTAR";

  let countdown = 10;

  fakePlayers = [];
  fakeTotalBet = 0;
  fakeTotalWins = 0;

  const totalPlayers = Math.floor(Math.random() * 15) + 5;

  for (let i = 0; i < totalPlayers; i++) {

    const bet = Math.floor(Math.random() * 3000) + 50;
    const autoCashout = +(Math.random() * 4 + 1.3).toFixed(2);

    fakePlayers.push({
      username: "User " + (i + 1),
      bet,
      autoCashout,
      cashed: false
    });

    fakeTotalBet += bet;
  }

  const interval = setInterval(() => {

    multiplierEl.innerText = countdown + "s";

    countdown--;

    if (countdown <= 0) {
      clearInterval(interval);
      startRound();
    }

  }, 1000);
  
  renderPlayers();
updateStats();
}

// ==========================================
// ROUND
// ==========================================

function startRound() {

  phase = PHASE.RUNNING;
  
  multiplierEl.style.color = "#ffffff";

  roundStart = Date.now();
  crashPoint = generateCrashPoint();

  cashedOut = false;

  statusEl.innerText = "EN VUELO";

  points = [{ t: 0, m: 1 }];

  requestAnimationFrame(loop);
}

// ==========================================
// LOOP (FLUIDO FIX)
// ==========================================

function loop() {

  if (phase !== PHASE.RUNNING) return;

  const m = getMultiplier();
  const t = (Date.now() - roundStart) / 1000;

  // fake players
  fakePlayers.forEach(p => {

    if (!p.cashed && m >= p.autoCashout && m < crashPoint) {
      p.cashed = true;
      fakeTotalWins += p.bet * p.autoCashout;
      renderPlayers();
    }
  });

  multiplierEl.innerText = m.toFixed(2) + "x";

  points.push({ t, m });

  if (points.length > 800) points.splice(0, 200);

  draw();

  if (playing && !cashedOut) {

  const liveWin =
    currentBet * m;

  betButton.innerText =
    "RETIRAR " +
    liveWin.toFixed(0) +
    " ARG";
}

  if (m >= crashPoint) {
    crash();
    return;
  }

  requestAnimationFrame(loop);
}

// ==========================================
// BET
// ==========================================

function handleBet() {

  // ==========================================
  // HACER APUESTA
  // ==========================================

  if (phase === PHASE.BETTING && !playing) {

    const amount =
      parseFloat(betInput.value);

    // VALIDACIONES

    if (!amount || amount <= 0) return;

    if (usuario.saldo < amount) {

      alert("Saldo insuficiente");
      return;

    }

    // ==========================================
    // DESCONTAR SALDO
    // ==========================================

    usuario.saldo -= amount;

    // GUARDAR

    localStorage.setItem(
      "usuario",
      JSON.stringify(usuario)
    );

    // ACTUALIZAR BALANCE

    bottomBalance.innerText =
      usuario.saldo.toFixed(0) + " ARG";

    // ==========================================
    // GUARDAR APUESTA
    // ==========================================

    currentBet = amount;

    playerResult = {

      bet: amount,

      cashout: null,

      profit: -amount,

      won: false

    };

    // ==========================================
    // ESTADOS
    // ==========================================

    playing = true;

    cashedOut = false;

    // ==========================================
    // MOSTRAR EN VIVO
    // ==========================================

    renderPlayers();

    // ==========================================
    // UI
    // ==========================================

    betButton.innerText =
      "ESPERANDO...";

    // ==========================================
    // STATS
    // ==========================================

    totalBets++;

    totalMoneyBet += amount;

    updateStats();

    return;

  }

  // ==========================================
  // RETIRAR
  // ==========================================

  if (

    phase === PHASE.RUNNING &&
    playing &&
    !cashedOut

  ) {

    const multiplier =
      getMultiplier();

    const win =
      currentBet * multiplier;

    // ==========================================
    // RESULTADO
    // ==========================================

    playerResult.cashout =
      multiplier.toFixed(2);

    playerResult.profit =
      win.toFixed(0);

    playerResult.won = true;
    
    renderPlayers();
    updateStats();


    // ==========================================
    // ACTUALIZAR EN VIVO
    // ==========================================

    renderPlayers();

    // ==========================================
    // SUMAR GANANCIA
    // ==========================================

    usuario.saldo += win;

    // GUARDAR

    localStorage.setItem(
      "usuario",
      JSON.stringify(usuario)
    );

    // ACTUALIZAR BALANCE

    bottomBalance.innerText =
      usuario.saldo.toFixed(0) + " ARG";

    // ==========================================
    // STATS
    // ==========================================

    totalWins += win;

    // ==========================================
    // ESTADOS
    // ==========================================

    cashedOut = true;

    playing = false;

    // ==========================================
    // UI
    // ==========================================

    betButton.innerText =
      "COBRADO";

    // LIMPIAR

    betInput.value = "";

    updateStats();

  }

}





// ==========================================
// CRASH
// ==========================================

function crash() {

  phase = PHASE.CRASHED;

  multiplierEl.innerText =
    crashPoint.toFixed(2) + "x";

  multiplierEl.style.color = "#ff004c";

  statusEl.innerText = "💥 CRASHED";

  canvas.classList.add("shake");

  setTimeout(() => {
    canvas.classList.remove("shake");
  }, 500);

  playing = false;
  cashedOut = false;
  currentBet = 0;
  
  
  renderPlayers();
  setTimeout(startCountdown, 1800);
}

// ==========================================
// STATS
// ==========================================

function updateStats() {

  const realBet = playerResult?.bet || 0;
  const realWin = playerResult?.won ? Number(playerResult.profit) : 0;

  const realBets = playerResult ? 1 : 0;

  totalBetsEl.innerText =
    fakePlayers.length + realBets;

  totalMoneyBetEl.innerText =
    (fakeTotalBet + realBet).toFixed(0);

  totalWinsEl.innerText =
    (fakeTotalWins + realWin).toFixed(0);
}

// ==========================================
// DRAW (MEJORADO FLUIDO)
// ==========================================

function draw() {

  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  // =========================
  // FONDO PREMIUM
  // =========================

  const bg = ctx.createLinearGradient(0, 0, 0, h);

  bg.addColorStop(0, "#0f172a");
  bg.addColorStop(1, "#020617");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // grid
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1;

  for(let i=0;i<w;i+=80){
    ctx.beginPath();
    ctx.moveTo(i,0);
    ctx.lineTo(i,h);
    ctx.stroke();
  }

  for(let i=0;i<h;i+=60){
    ctx.beginPath();
    ctx.moveTo(0,i);
    ctx.lineTo(w,i);
    ctx.stroke();
  }

  if(points.length < 2) return;

  const padding = 70;
  const VIEW_TIME = 12;

  const nowT = points.at(-1).t;
  const minT = Math.max(0, nowT - VIEW_TIME);

  const maxY = Math.max(crashPoint + 2, 5);

  // =========================
  // LINEA CRASH
  // =========================

  ctx.beginPath();

  let started = false;

  for(const p of points){

    if(p.t < minT) continue;

    const x =
      padding +
      ((p.t - minT) / VIEW_TIME) *
      (w - padding * 2);

    const y =
      h -
      padding -
      (p.m / maxY) *
      (h - padding * 2);

    if(!started){
      ctx.moveTo(x,y);
      started = true;
    }else{
      ctx.lineTo(x,y);
    }
  }

  // glow
  ctx.shadowColor = "#ff004c";
  ctx.shadowBlur = 25;

  ctx.strokeStyle = "#ff004c";
  ctx.lineWidth = 5;
  ctx.stroke();

  // linea interna
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#ff6b8f";
  ctx.lineWidth = 2;

  ctx.stroke();

  // =========================
  // AREA BAJO CURVA
  // =========================

  const gradientFill =
    ctx.createLinearGradient(0,0,0,h);

  gradientFill.addColorStop(0,
    "rgba(255,0,76,0.35)");

  gradientFill.addColorStop(1,
    "rgba(255,0,76,0)");

  ctx.lineTo(w - padding, h - padding);
  ctx.lineTo(padding, h - padding);
  ctx.closePath();

  ctx.fillStyle = gradientFill;
  ctx.fill();

  // =========================
  // PUNTO FINAL
  // =========================

  const last = points.at(-1);

  const lastX =
    padding +
    ((last.t - minT) / VIEW_TIME) *
    (w - padding * 2);

  const lastY =
    h -
    padding -
    (last.m / maxY) *
    (h - padding * 2);

  ctx.beginPath();

  ctx.arc(lastX, lastY, 8, 0, Math.PI*2);

  ctx.fillStyle = "#ffffff";

  ctx.shadowColor = "#ff004c";
  ctx.shadowBlur = 20;

  ctx.fill();

  ctx.shadowBlur = 0;
}

// ==========================================
// PLAYERS
// ==========================================

// ==========================================
// PLAYERS
// ==========================================

// ==========================================
// PLAYERS
// ==========================================

// ==========================================
// PLAYERS
// ==========================================

// ==========================================
// PLAYERS
// ==========================================

// ==========================================
// PLAYERS
// ==========================================

function renderPlayers() {

  playersList.innerHTML = "";
  livePlayers = [];

  // ==========================================
  // JUGADOR REAL
  // ==========================================

  if(playerResult){

    livePlayers.push({
      username: usuario.username,
      bet: Number(playerResult.bet),
      won: playerResult.won,
      cashout: playerResult.cashout,
      profit: Number(playerResult.profit),
      isReal: true,
      time: playerResult.cashout ? 1 : 0 // prioridad visual
    });

  }

  // ==========================================
  // FAKE PLAYERS
  // ==========================================

  fakePlayers.forEach(p => {

    const profit = p.bet * p.autoCashout;

    livePlayers.push({
      username: p.username,
      bet: Number(p.bet),
      won: p.cashed,
      cashout: p.autoCashout,
      profit: Number(profit),
      isReal: false,
      time: p.cashed ? 1 : 0
    });

  });

  // ==========================================
  // ORDEN CASINO REAL:
  // 1. activos arriba
  // 2. luego apuesta mayor
  // ==========================================

  livePlayers.sort((a, b) => {

    // primero los que ya cobraron o están activos
    if (a.time !== b.time) return b.time - a.time;

    // luego por apuesta
    return b.bet - a.bet;
  });

  // ==========================================
  // RENDER
  // ==========================================

  livePlayers.forEach(p => {

    const isWin = p.won;

    const cashoutText =
      isWin
        ? p.cashout
        : (phase === PHASE.CRASHED ? crashPoint.toFixed(2) : "-");

    const profitText =
      isWin
        ? `+${p.profit.toFixed(0)} ARG`
        : (phase === PHASE.CRASHED ? `-${p.bet} ARG` : "-");

    const colorWin = "#22c55e";
    const colorLose = "#ff004c";

    const color =
      isWin
        ? colorWin
        : (phase === PHASE.CRASHED ? colorLose : "#facc15");

    const background =
      p.isReal
        ? "rgba(255,255,255,0.10)"
        : "transparent";

    const div = document.createElement("div");

    div.innerHTML = `
      <div style="
        display:flex;
        align-items:center;
        justify-content:space-between;
        padding:12px 14px;
        margin-bottom:8px;
        border-radius:12px;
        background:${background};
        width:100%;
      ">

        <span style="flex:2;color:#fff;font-weight:600;">
          ${p.username}
        </span>

        <span style="flex:1;text-align:center;color:#cbd5e1;">
          ${p.bet}$
        </span>

        <span style="flex:1;text-align:center;color:${color};font-weight:bold;">
          ${cashoutText}
        </span>

        <span style="flex:1.5;text-align:right;font-weight:bold;color:${color};">
          ${profitText}
        </span>

      </div>
    `;

    playersList.appendChild(div);
  });
}

// ==========================================
// LIMPIAR INPUT
// ==========================================

function clearBet(){

  betInput.value = "";

}


// ==========================================
// QUICK BETS
// ==========================================

function setBet(amount){

  let current =
    parseFloat(betInput.value) || 0;

  // MAX
  if(amount === 40000){

    betInput.value =
      usuario.saldo;

    return;
  }

  // SUMAR APUESTAS
  betInput.value =
    current + amount;

}