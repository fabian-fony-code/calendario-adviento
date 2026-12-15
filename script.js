/* ============================================================================
   CONFIGURACIÓN GENERAL
   ============================================================================ */
const CONFIG = {
  year: 2026,
  month: 12, // Diciembre
  // Desfase horario respecto a UTC:
  // -5 para Perú/Colombia/Ecuador | -3 para Argentina/Chile
  // Poné null si querés usar la hora local del dispositivo que abre la página.
  utcOffsetHours: null,

  // ⚠️ MODO PRUEBA: Ponelo en true mientras editás para poder abrir TODOS los días.
  // Antes de compartir el link definitivo, cambialo a false.
  previewUnlockAll: false,
};

/* ============================================================================
   CONTENIDO DE CADA DÍA (13 AL 24 DE DICIEMBRE)
   Tipos disponibles:
   - "message" : Texto + opcional link externo
   - "image"   : Foto o dibujo (guardalo en carpeta assets/) + dedicatoria
   - "voucher" : Vale / cupón canjeable + descripción
   - "game_catch": Minijuego de atrapar regalos con Santa/Trineo
   - "quiz"    : Adivinanza o trivia interactiva con recompensa al acertar
   - "pdf"     : PDF Soporte
   ============================================================================ */
const ADVENT_DAYS = [
  {
    day: 13,
    icon: "✨",
    title: "¡Empieza el calendario, mi vida!",
    type: "image",
    imageUrl: "assets/imagendelosmiis.png",
    text: "Y empezaremos con un pequeño recordatorio de nuestros miis que creamos! ¿Como estaran esos dos? La ultima vez que los vi, estaban casados! Asi que abri el juego y... Bueno, estan columpiando de chill!",
  },
  {
    day: 14,
    icon: "🎨",
    title: "¿Empezamos el dia con una cancion?",
    type: "message",
    linkLabel: "¡Dale con todo! 🗣️",
    linkUrl: "https://www.youtube.com/watch?v=KHBi-luZMq4",
    text: "Esta cancion es algo que podria representar nuestro amor, y tambien acompañando lo que es este verano maldito... Pero que a tu lado es bonito",
  },
  {
    day: 15,
    icon: "🛷",
    title: "Un minijuego para que la pases lindote mi amor!",
    type: "game_catch",
    targetScore: 10,
    text: "Mové el trineo con el mouse, el dedo o las flechas y juntá 10 regalos antes de que caigan, dale con todo!",
    winMessage: "¡Bien hecho mi amor! ¡Esto desbloquea el siguiente dia, precioso!",
  },
  {
    day: 16,
    icon: "🎀",
    title: "Desde lejos se que te amo y te adoro!",
    type: "image",
    imageUrl: "assets/artehechoporkokomimi.png",
    text: "¿Llegaste esperando este dia? No me lo esperaba la verdad, aqui un arte... Jeje. Hecho por @kokogirly"
  },
  {
    day: 17,
    icon: "📸",
    title: "¿Recuerdas esto?",
    type: "image",
    imageUrl: "assets/fotominecraft.png",
    text: "Es una foto de donde estaba nuestro mundo de MC. ¿Que tal si le dices a mi yo que te de un paseito por alli?",
  },
  {
    day: 18,
    icon: "🧩",
    title: "Un quiz bastante sencillo...",
    type: "quiz",
    question: "Fonytakes tiene un gato blanco y naranja. ¿Cual es su nombre?",
    options: [
      "Leon",
      "Nimo",
      "Canserbero",
    ],
    correctIndex: 0,
    rewardText: "¡Correcto! De todas formas lo hubiese llamado Charlie Kirk...",
  },
  {
    day: 19,
    icon: "🎟️",
    title: "¿QUEEEE? ¿Un juego?",
    type: "voucher",
    voucherTitle: "VALE POR UN JUEGO EN STEAM",
    text: "(Esto dependera de mi economia, cabe decir) No asegurado!",
  },
  {
    day: 20,
    icon: "🖼️",
    title: "Que bonitos los gays!",
    type: "image",
    imageUrl: "https://placehold.co/600x400/143642/fbbf24?text=Arte+Dia+20",
    text: "Dia 20! Oye, ya queda poquito para llegar al dia 24, que onda? Quieres llegar antes? Pues espera 4 dias! Hecho por @",
  },
  {
    day: 21,
    icon: "🌟",
    title: "Otra cancion para empezar este dia!",
    type: "message",
    linkLabel: "Escuchala, mi amor! 💜",
    linkUrl: "https://www.youtube.com/watch?v=gaA7RAy5rYg",
    text: "Una cancion conocida, pero bastante linda de igual manera, mi corazon mio! Te adoro.",
  },
  {
    day: 22,
    icon: "🎄",
    title: "Otro recuerdito...",
    type: "image",
    imageUrl: "assets/capturalucayyo.png",
    text: "¿Recuerdas, amor? Cuando juntamos nuestras manos, para formar un corazoncito!"
  },
  {
    day: 23,
    icon: "🍪",
    title: "Otro vale!",
    type: "voucher",
    voucherTitle: "VALE PARA VERME COCINAR ALGO",
    text: "En enero o 31 muy seguramente este solo, asi que aprovecha...",
  },
  {
    day: 24,
    icon: "🎁",
    title: "Feliz navidad, mi vida!",
    type: "image",
    imageUrl: "assets/arte24dediciembre.png",
    text: "Espero que esta nochebuena sea la mas linda de toda tu vida, te dejo este arte que comisione hace tiempo, que sepas que te amo mucho, muchisimo mi amor."
  },
];

/* ============================================================================
   LÓGICA DE FECHAS, ESTADO Y RENDERIZADO
   ============================================================================ */
const STORAGE_KEY = "advent_opened_days_2026";
let openedDays = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
let activeGameCleanup = null;

function getCurrentCalendarDate() {
  const now = new Date();
  if (CONFIG.utcOffsetHours === null) {
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
    };
  }
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const target = new Date(utcMs + CONFIG.utcOffsetHours * 3600000);
  return {
    year: target.getUTCFullYear(),
    month: target.getUTCMonth() + 1,
    day: target.getUTCDate(),
  };
}

function getTargetDayMs(dayNumber) {
  if (CONFIG.utcOffsetHours === null) {
    return new Date(CONFIG.year, CONFIG.month - 1, dayNumber, 0, 0, 0).getTime();
  }
  return (
    Date.UTC(CONFIG.year, CONFIG.month - 1, dayNumber, 0, 0, 0) -
    CONFIG.utcOffsetHours * 3600000
  );
}

function isDayUnlocked(dayNumber) {
  if (CONFIG.previewUnlockAll) return true;
  return Date.now() >= getTargetDayMs(dayNumber);
}

function getCountdownText(dayNumber) {
  const diff = getTargetDayMs(dayNumber) - Date.now();
  if (diff <= 0) return null;

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  const pad = (n) => String(n).padStart(2, "0");

  if (days > 0) {
    return `${days}d ${pad(hours)}h ${pad(mins)}m`;
  }
  return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
}

function updateDoorCountdowns() {
  const doors = document.querySelectorAll(".door.locked");
  let anyJustUnlocked = false;

  doors.forEach((card) => {
    const dayNum = Number(card.dataset.day);
    const label = card.querySelector(".door-label");
    if (!dayNum || !label) return;

    const countdown = getCountdownText(dayNum);
    if (countdown) {
      label.textContent = `⏳ ${countdown}`;
    } else {
      anyJustUnlocked = true;
    }
  });

  if (anyJustUnlocked) {
    renderGrid();
    renderStatusBar();
  }
}

function saveOpenedDay(dayNumber) {
  openedDays.add(dayNumber);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...openedDays]));
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add("hidden"), 2800);
}

function renderStatusBar() {
  const bar = document.getElementById("status-bar");
  const today = getCurrentCalendarDate();
  if (CONFIG.previewUnlockAll) {
    bar.textContent = "🛠️ Modo vista previa activo (todas las casillas desbloqueadas)";
    return;
  }
  if (today.month === CONFIG.month && today.day >= 13 && today.day <= 24) {
    bar.textContent = `📅 Hoy es ${today.day} de diciembre · Casillas abiertas: ${openedDays.size}/12`;
  } else if (today.month === CONFIG.month && today.day < 13) {
    const diff = 13 - today.day;
    bar.textContent = `⏳ Falta${diff === 1 ? "" : "n"} ${diff} día${diff === 1 ? "" : "s"} para abrir la primera casilla`;
  } else {
    bar.textContent = `🎄 Casillas abiertas: ${openedDays.size}/12`;
  }
}

function renderGrid() {
  const grid = document.getElementById("calendar-grid");
  grid.innerHTML = "";

  ADVENT_DAYS.forEach((item) => {
    const unlocked = isDayUnlocked(item.day);
    const opened = openedDays.has(item.day);

    const card = document.createElement("button");
    card.type = "button";
    card.className = "door";
    card.dataset.day = item.day;
    if (item.day === 24) card.classList.add("special-24");
    if (!unlocked) card.classList.add("locked");
    if (opened) card.classList.add("opened");

    const countdown = !unlocked ? getCountdownText(item.day) : null;

    card.innerHTML = `
      <span class="door-number">${item.day}</span>
      <span class="door-icon">${unlocked ? item.icon : "🔒"}</span>
      <span class="door-label">${
        !unlocked ? `⏳ ${countdown || "Bloqueado"}` : opened ? "Abierto ✓" : "¡Abrir!"
      }</span>
    `;

    card.addEventListener("click", () => {
      if (!unlocked) {
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
        showToast(`🎅 ¡Todavía no! Volvé el ${item.day} de diciembre.`);
        return;
      }
      saveOpenedDay(item.day);
      renderGrid();
      renderStatusBar();
      openDayModal(item);
    });

    grid.appendChild(card);
  });
}

/* ============================================================================
   MODAL Y MINIJUEGOS
   ============================================================================ */
function openDayModal(item) {
  if (activeGameCleanup) {
    activeGameCleanup();
    activeGameCleanup = null;
  }

  const overlay = document.getElementById("modal-overlay");
  const badge = document.getElementById("modal-day-badge");
  const title = document.getElementById("modal-title");
  const body = document.getElementById("modal-body");

  badge.textContent = `${item.day} de Diciembre`;
  title.textContent = item.title;
  body.innerHTML = "";

  if (item.type === "image" && item.imageUrl) {
    const img = document.createElement("img");
    img.src = item.imageUrl;
    img.alt = item.title;
    body.appendChild(img);
  }

  if (item.type === "pdf" && item.pdfUrl) {
    const viewer = document.createElement("iframe");
    viewer.src = item.pdfUrl;
    viewer.title = item.title;
    viewer.className = "pdf-viewer";
    viewer.loading = "lazy";
    body.appendChild(viewer);
  }

  if (item.type === "voucher") {
    const box = document.createElement("div");
    box.className = "voucher-box";
    box.innerHTML = `<strong>${item.voucherTitle}</strong><span>${item.text}</span>`;
    body.appendChild(box);
  } else if (item.text) {
    const p = document.createElement("p");
    p.textContent = item.text;
    body.appendChild(p);
  }

  if (item.linkUrl) {
    const link = document.createElement("a");
    link.href = item.linkUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "action-btn";
    link.textContent = item.linkLabel || "Abrir enlace";
    body.appendChild(link);
  }

  if (item.type === "quiz") {
    renderQuiz(body, item);
  }

  if (item.type === "game_catch") {
    renderCatchGame(body, item);
  }
  
  const modalCard = overlay.querySelector(".modal") || overlay.firstElementChild;
  if (modalCard) {
    modalCard.classList.remove("gift-open-anim", "ribbon-unwrapping");
    void modalCard.offsetWidth;
    modalCard.classList.add("gift-open-anim", "ribbon-unwrapping");
  }
  overlay.classList.remove("hidden");

}

function closeModal() {
  if (activeGameCleanup) {
    activeGameCleanup();
    activeGameCleanup = null;
  }
  document.getElementById("modal-overlay").classList.add("hidden");
}

function renderQuiz(container, item) {
  const qEl = document.createElement("p");
  qEl.innerHTML = `<strong>${item.question}</strong>`;
  container.appendChild(qEl);

  const optsDiv = document.createElement("div");
  optsDiv.className = "quiz-options";

  const feedback = document.createElement("p");
  feedback.style.fontWeight = "700";

  item.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-opt";
    btn.textContent = optText;
    btn.addEventListener("click", () => {
      if (idx === item.correctIndex) {
        feedback.style.color = "#15803d";
        feedback.textContent = item.rewardText;
      } else {
        feedback.style.color = "#b91c1c";
        feedback.textContent = "¡Casi! Probá con otra opción 🎄";
      }
    });
    optsDiv.appendChild(btn);
  });

  container.appendChild(optsDiv);
  container.appendChild(feedback);
}

function renderCatchGame(container, item) {
  const box = document.createElement("div");
  box.className = "game-box";

  const scoreLabel = document.createElement("div");
  scoreLabel.textContent = `Regalos atrapados: 0 / ${item.targetScore}`;

  const canvas = document.createElement("canvas");
  canvas.width = 340;
  canvas.height = 240;
  canvas.className = "game-canvas";

  const resultMsg = document.createElement("div");
  resultMsg.style.marginTop = "0.4rem";
  resultMsg.style.color = "#fde68a";
  resultMsg.style.fontWeight = "700";

  box.appendChild(scoreLabel);
  box.appendChild(canvas);
  box.appendChild(resultMsg);
  container.appendChild(box);

  const ctx = canvas.getContext("2d");
  let sleighX = canvas.width / 2;
  let score = 0;
  let won = false;
  let gifts = [];
  let frameId;
  let spawnTimer = 0;

  const moveHandler = (clientX) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    sleighX = Math.max(25, Math.min(canvas.width - 25, (clientX - rect.left) * scaleX));
  };

  const onMouseMove = (e) => moveHandler(e.clientX);
  const onTouchMove = (e) => {
    if (e.touches[0]) moveHandler(e.touches[0].clientX);
  };

  canvas.addEventListener("mousemove", onMouseMove);
  canvas.addEventListener("touchmove", onTouchMove, { passive: true });

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    spawnTimer++;
    if (spawnTimer % 42 === 0 && !won) {
      gifts.push({
        x: 20 + Math.random() * (canvas.width - 40),
        y: -15,
        speed: 2.1 + Math.random() * 1.4,
        emoji: Math.random() > 0.3 ? "🎁" : "⭐",
      });
    }

    ctx.font = "26px serif";
    ctx.textAlign = "center";
    ctx.fillText("🛷", sleighX, canvas.height - 16);

    for (let i = gifts.length - 1; i >= 0; i--) {
      const g = gifts[i];
      g.y += g.speed;
      ctx.fillText(g.emoji, g.x, g.y);

      if (Math.abs(g.x - sleighX) < 30 && g.y > canvas.height - 42 && g.y < canvas.height - 8) {
        gifts.splice(i, 1);
        if (!won) {
          score++;
          scoreLabel.textContent = `Regalos atrapados: ${score} / ${item.targetScore}`;
          if (score >= item.targetScore) {
            won = true;
            resultMsg.textContent = item.winMessage;
          }
        }
      } else if (g.y > canvas.height + 20) {
        gifts.splice(i, 1);
      }
    }

    frameId = requestAnimationFrame(loop);
  }

  loop();

  activeGameCleanup = () => {
    cancelAnimationFrame(frameId);
    canvas.removeEventListener("mousemove", onMouseMove);
    canvas.removeEventListener("touchmove", onTouchMove);
  };
}

/* ============================================================================
   NIEVE DE FONDO
   ============================================================================ */
function initSnow() {
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const flakes = Array.from({ length: 65 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1.5 + Math.random() * 3,
    d: 0.5 + Math.random() * 1.2,
  }));

  function drawSnow() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.beginPath();
    flakes.forEach((f) => {
      ctx.moveTo(f.x, f.y);
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      f.y += f.d;
      f.x += Math.sin(f.y * 0.01) * 0.4;
      if (f.y > h) {
        f.y = -5;
        f.x = Math.random() * w;
      }
    });
    ctx.fill();
    requestAnimationFrame(drawSnow);
  }

  drawSnow();
}

/* ============================================================================
   INICIALIZACIÓN
   ============================================================================ */
document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("modal-overlay").addEventListener("click", (e) => {
  if (e.target.id === "modal-overlay") closeModal();
});

initSnow();
renderStatusBar();
renderGrid();
updateDoorCountdowns();
setInterval(updateDoorCountdowns, 1000);

/* ============================================================================
   ZOOM INTERACTIVO AL HACER CLICK EN IMÁGENES
   ============================================================================ */
(() => {
  const overlay = document.getElementById("img-zoom-overlay");
  const target = document.getElementById("img-zoom-target");
  const canvas = document.getElementById("img-zoom-canvas");
  const percentLabel = document.getElementById("zoom-percent");
  const btnIn = document.getElementById("zoom-in-btn");
  const btnOut = document.getElementById("zoom-out-btn");
  const btnReset = document.getElementById("zoom-reset-btn");
  const btnClose = document.getElementById("zoom-close-btn");

  if (!overlay || !target || !canvas) return;

  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let isDragging = false;
  let didDrag = false;
  let startX = 0;
  let startY = 0;

  const MIN_SCALE = 1;
  const MAX_SCALE = 4;

  const renderTransform = () => {
    target.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
    target.classList.toggle("zoomed", scale > 1);
    if (percentLabel) percentLabel.textContent = `${Math.round(scale * 100)}%`;
  };

  const resetZoom = () => {
    scale = 1;
    offsetX = 0;
    offsetY = 0;
    renderTransform();
  };

  const updateZoom = (newScale, clientX, clientY) => {
    const clamped = Math.min(MAX_SCALE, Math.max(MIN_SCALE, newScale));
    if (clamped === 1) {
      resetZoom();
      return;
    }

    if (typeof clientX === "number" && typeof clientY === "number") {
      const rect = target.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const factor = clamped / scale;
      offsetX = offsetX * factor - dx * (factor - 1);
      offsetY = offsetY * factor - dy * (factor - 1);
    }

    scale = clamped;
    renderTransform();
  };

  const openOverlay = (src, alt) => {
    target.src = src;
    target.alt = alt || "Imagen ampliada";
    resetZoom();
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
  };

  const closeOverlay = () => {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    isDragging = false;
    target.classList.remove("dragging");
  };

  // Detecta cualquier imagen clickeada fuera del visor de zoom (ej. dentro de un modal)
  document.addEventListener("click", (e) => {
    if (overlay.classList.contains("open")) return;
    if (e.target.closest("#img-zoom-overlay")) return;

    const img = e.target.closest("img");
    if (img && (img.currentSrc || img.src)) {
      e.preventDefault();
      e.stopPropagation();
      openOverlay(img.currentSrc || img.src, img.alt);
    }
  });

  btnIn?.addEventListener("click", () => updateZoom(scale + 0.5));
  btnOut?.addEventListener("click", () => updateZoom(scale - 0.5));
  btnReset?.addEventListener("click", resetZoom);
  btnClose?.addEventListener("click", closeOverlay);

  canvas.addEventListener("click", (e) => {
    if (e.target === canvas) closeOverlay();
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!overlay.classList.contains("open")) return;
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.35 : -0.35;
      updateZoom(scale + step, e.clientX, e.clientY);
    },
    { passive: false }
  );

  target.addEventListener("pointerdown", (e) => {
    if (scale <= 1) return;
    isDragging = true;
    didDrag = false;
    startX = e.clientX - offsetX;
    startY = e.clientY - offsetY;
    target.classList.add("dragging");
    target.setPointerCapture(e.pointerId);
  });

  target.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const nextX = e.clientX - startX;
    const nextY = e.clientY - startY;
    if (Math.abs(nextX - offsetX) > 3 || Math.abs(nextY - offsetY) > 3) {
      didDrag = true;
    }
    offsetX = nextX;
    offsetY = nextY;
    renderTransform();
  });

  const stopDragging = () => {
    if (!isDragging) return;
    isDragging = false;
    target.classList.remove("dragging");
  };

  target.addEventListener("pointerup", stopDragging);
  target.addEventListener("pointercancel", stopDragging);

  target.addEventListener("click", (e) => {
    e.stopPropagation();
    if (didDrag) {
      didDrag = false;
      return;
    }
    if (scale <= 1.05) {
      updateZoom(2, e.clientX, e.clientY);
    } else {
      resetZoom();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("open")) {
      closeOverlay();
    }
  });
})();

/* ============================================================================
   INTRO PARALLAX MULTICAPA Y ZOOM-IN
   ============================================================================ */
(() => {
  const splash = document.getElementById("intro-splash");
  const layers = document.querySelectorAll(".parallax-layer");
  const enterBtn = document.getElementById("intro-enter-btn");

  if (!splash || !layers.length) return;

  let isEntering = false;

  const triggerZoomEnter = () => {
    if (isEntering) return;
    isEntering = true;
    splash.classList.add("is-zooming");

    layers.forEach((layer) => {
      const targetZoom = parseFloat(layer.dataset.zoom || "1.5");
      layer.style.transform = `translate3d(0, 0, 0) scale(${targetZoom})`;
    });

    setTimeout(() => {
      splash.classList.add("is-leaving");
      splash.setAttribute("aria-hidden", "true");
    }, 520);
  };

  splash.addEventListener("mousemove", (e) => {
    if (isEntering) return;
    const normX = e.clientX / window.innerWidth - 0.5;
    const normY = e.clientY / window.innerHeight - 0.5;

    layers.forEach((layer) => {
      const depth = parseFloat(layer.dataset.depth || "20");
      const moveX = -normX * depth;
      const moveY = -normY * depth;
      layer.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) scale(1.02)`;
    });
  });

  splash.addEventListener("mouseleave", () => {
    if (isEntering) return;
    layers.forEach((layer) => {
      layer.style.transform = "translate3d(0, 0, 0) scale(1)";
    });
  });

  enterBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    triggerZoomEnter();
  });

  splash.addEventListener("click", triggerZoomEnter);
})();

/* ============================================================================
   MÚSICA DE FONDO EN LOOP
   ============================================================================ */
(() => {
  const bgMusic = document.getElementById("bg-music");
  const toggleBtn = document.getElementById("music-toggle-btn");

  if (!bgMusic || !toggleBtn) return;

  bgMusic.volume = 0.25;
  let started = false;

  const updateIcon = () => {
    toggleBtn.textContent = bgMusic.paused ? "🔇" : "🔊";
  };

  const startMusicOnFirstInteraction = () => {
    if (started) return;
    started = true;
    bgMusic.play().then(updateIcon).catch(() => {
      started = false;
    });
  };

  document.addEventListener("click", startMusicOnFirstInteraction, { once: true });

  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    started = true;
    if (bgMusic.paused) {
      bgMusic.play().then(updateIcon);
    } else {
      bgMusic.pause();
      updateIcon();
    }
  });
})();

/* ============================================================================
   SORPRESA SECRETA DEL 25 DE DICIEMBRE (CONECTADA A openDayModal + ZOOM)
   ============================================================================ */
(() => {
  const grid = document.getElementById("calendar-grid");
  if (!grid) return;

  const SECRET_25_DATA = {
    day: 25,
    icon: "✨",
    title: "25 de Diciembre — ¡Feliz Navidad!",
    type: "pdf",
    pdfUrl: "assets/carta25.pdf",
    text: "Una carta especial para cerrar este diciembre juntos.",
  };

  function isSecret25Available() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("test25") === "1") return true;

    const today = getCurrentCalendarDate();
    if (today.year > CONFIG.year) return true;
    if (today.year < CONFIG.year) return false;
    if (today.month > CONFIG.month) return true;
    if (today.month < CONFIG.month) return false;
    return today.day >= 25;
  }

  if (!isSecret25Available()) return;

  function ensureSecret25Button() {
    let btn = document.getElementById("secret-25-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "secret-25-btn";
      btn.className = "secret-25-btn";
      btn.innerHTML = `${SECRET_25_DATA.icon} 25<br /><span class="secret-25-sub">¡Feliz Navidad! 🎁</span>`;
      btn.addEventListener("click", () => {
        saveOpenedDay(25);
        renderStatusBar();
        openDayModal(SECRET_25_DATA);
      });
    }

    btn.hidden = false;
    if (grid.lastElementChild !== btn) {
      grid.appendChild(btn);
    }
  }

  ensureSecret25Button();

  const observer = new MutationObserver(() => {
    ensureSecret25Button();
  });
  observer.observe(grid, { childList: true });
})();