import { useAuth } from "./auth.js";
import {
  faciles,
  medias,
  hardcore,
  catalogoMisiones,
  completarMisionActual,
  escucharPerfilUsuario,
  escucharPosts,
  escucharValidacionesUsuario,
  getNivelDesdeXp,
  obtenerMisionActual,
  obtenerVistaHardcore,
  validarPost
} from "./posts.js";

const appElement = document.getElementById("app");
const menuElement = document.getElementById("menu");
const menuBackdrop = document.getElementById("drawerBackdrop");
const menuAuthButton = document.getElementById("menuAuthButton");

let authState = { user: null, profile: null, loading: true };
let liveProfile = null;
let validatedPostIds = new Set();
let postsCache = [];
let currentView = "home";
let currentMissionView = "actual";
let currentHardcorePreview = null;
let fallbackMission = null;
let statusMessage = "Inicia sesion con Google para jugar, publicar y validar misiones.";
let unsubscribeProfile = null;
let unsubscribeValidations = null;

const misionesFaciles = faciles.length
  ? faciles
  : [
      { texto: "Salir a caminar 10 minutos", xp: 5 },
      { texto: "Ordenar una parte de tu pieza", xp: 5 }
    ];
const misionesMedias = medias.length
  ? medias
  : [
      { texto: "Hablar con alguien nuevo durante un minuto", xp: 10 },
      { texto: "Ir a un lugar sin usar el celular", xp: 10 }
    ];
const misionesHardcore = hardcore.length
  ? hardcore
  : [
      { texto: "Actuar como turista perdido en tu ciudad", xp: 20 },
      { texto: "Caminar en camara lenta en publico 20 segundos", xp: 20 }
    ];

console.log("Misiones:", misionesFaciles, misionesMedias, misionesHardcore);

function setUserMessage(message) {
  statusMessage = message;
  const inlineMessage = document.getElementById("userMessage");
  if (inlineMessage) {
    inlineMessage.textContent = message;
  }
}

function setMenuState(isOpen) {
  menuElement?.classList.toggle("open", Boolean(isOpen));
  menuBackdrop?.classList.toggle("open", Boolean(isOpen));
  document.body.classList.toggle("menu-open", Boolean(isOpen));
}

function toggleMenu(forceState) {
  const nextState = typeof forceState === "boolean"
    ? forceState
    : !menuElement?.classList.contains("open");
  setMenuState(nextState);
}

function setActiveMenu(view) {
  document.querySelectorAll(".menu-link[data-view]").forEach((button) => {
    button.classList.toggle("menu-link-active", button.dataset.view === view);
  });
}

function updateMenuAuthButton() {
  if (!menuAuthButton) {
    return;
  }

  if (authState.user) {
    menuAuthButton.textContent = "Logout";
    menuAuthButton.onclick = async () => {
      toggleMenu(false);
      await window.logout();
    };
    return;
  }

  menuAuthButton.textContent = "Login con Google";
  menuAuthButton.onclick = async () => {
    toggleMenu(false);
    await window.login();
  };
}

function getDifficultyLabel(difficulty) {
  if (difficulty === "hardcore") {
    return "Hardcore";
  }
  if (difficulty === "media") {
    return "Media";
  }
  return "Facil";
}

function getDifficultyClass(difficulty) {
  if (difficulty === "hardcore") {
    return "difficulty-hardcore";
  }
  if (difficulty === "media") {
    return "difficulty-medium";
  }
  return "difficulty-easy";
}

function getStatusLabel(profile) {
  if (!profile) {
    return "Sin sesion";
  }

  if (profile.pendingPostId) {
    return "Validacion pendiente";
  }

  return "Lista";
}

function obtenerMisionRandom() {
  const todas = [
    ...misionesFaciles.map((item) => ({ ...item, dificultad: "facil", requerido: 2 })),
    ...misionesMedias.map((item) => ({ ...item, dificultad: "media", requerido: 3 })),
    ...misionesHardcore.map((item) => ({ ...item, dificultad: "hardcore", requerido: 5 }))
  ];

  if (todas.length === 0) {
    console.error("No hay misiones");
    return null;
  }

  return todas[Math.floor(Math.random() * todas.length)];
}

function getDisplayedMission(profile) {
  if (currentMissionView === "chaos") {
    return currentHardcorePreview || obtenerVistaHardcore();
  }

  if (profile) {
    return obtenerMisionActual(profile);
  }

  fallbackMission = fallbackMission || obtenerMisionRandom();
  return fallbackMission;
}

function getProgressValues(profile) {
  const xp = Number(profile?.xp) || 0;
  const level = Number(profile?.nivel || profile?.level) || getNivelDesdeXp(xp);
  const missionIndex = Number(profile?.misionActualIndex) || 0;
  const completedCount = Math.min(missionIndex, catalogoMisiones.length);
  const percent = catalogoMisiones.length
    ? Math.min(100, (completedCount / catalogoMisiones.length) * 100)
    : 0;

  return { xp, level, missionIndex, completedCount, percent };
}

function getProfileStats() {
  const profile = liveProfile || authState.profile;
  const ownPosts = postsCache.filter((post) => post.uid === authState.user?.uid);
  const confirmedPosts = ownPosts.filter((post) => post.completada);

  return {
    profile,
    ownPosts,
    confirmedPosts
  };
}

function createPostCard(post) {
  const isOwnPost = post.uid === authState.user?.uid;
  const alreadyValidated = validatedPostIds.has(post.id);
  const completed = Boolean(post.completada);

  let buttonLabel = "Validar";
  let buttonDisabled = false;

  if (!authState.user) {
    buttonLabel = "Login para validar";
    buttonDisabled = true;
  } else if (completed) {
    buttonLabel = "Confirmada";
    buttonDisabled = true;
  } else if (isOwnPost) {
    buttonLabel = "Tu mision";
    buttonDisabled = true;
  } else if (alreadyValidated) {
    buttonLabel = "Ya validaste";
    buttonDisabled = true;
  }

  return `
    <article class="card social-post-card">
      <div class="social-post-header">
        <div>
          <strong>${post.user || "Usuario"}</strong>
          <div class="social-post-date">${
            post.fecha
              ? new Date(post.fecha).toLocaleString("es-AR", {
                  day: "2-digit",
                  month: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit"
                })
              : "Reciente"
          }</div>
        </div>
        <span class="difficulty-badge ${getDifficultyClass(post.dificultad || "facil")}">
          ${getDifficultyLabel(post.dificultad || "facil")}
        </span>
      </div>
      <p class="social-post-text">${post.texto || "Sin descripcion"}</p>
      <p class="social-post-extra">${
        post.detalle
          ? `Prueba social: ${post.detalle}`
          : post.pruebaObligatoria
            ? "Prueba obligatoria pendiente: foto, video o contexto creible."
            : "Sin comentario adicional."
      }</p>
      <div class="social-post-footer">
        <span class="vote-pill">${Number(post.validaciones) || 0} / ${Number(post.requerido) || 0} validaciones</span>
        <button
          class="btn btn-primary btn-small"
          type="button"
          onclick="handleValidatePost('${post.id}')"
          ${buttonDisabled ? "disabled" : ""}
        >
          ${buttonLabel}
        </button>
      </div>
    </article>
  `;
}

function renderPostsInto(containerId, posts = []) {
  const container = document.getElementById(containerId);
  if (!container) {
    return;
  }

  if (!Array.isArray(posts) || posts.length === 0) {
    container.innerHTML = `<div class="card social-empty">Todavia no hay misiones publicadas para validar.</div>`;
    return;
  }

  container.innerHTML = posts.map(createPostCard).join("");
}

function renderHome() {
  currentView = "home";
  currentMissionView = currentMissionView === "chaos" ? "chaos" : "actual";
  setActiveMenu("home");
  toggleMenu(false);

  appElement.innerHTML = `
    <section class="card user-strip">
      <div>
        <p class="section-label">Usuario</p>
        <strong class="user-name" id="currentUserName">${authState.user ? (window.userActual?.nombre || authState.user.displayName || "Usuario") : "Invitado"}</strong>
      </div>
      <p class="user-message" id="userMessage">${statusMessage}</p>
    </section>

    <section class="card hero-card">
      <div class="hero-copy-block">
        <span class="hero-pill">Mision del momento</span>
        <h2>Subi de nivel haciendo cosas que normalmente no harias.</h2>
        <p>Una sola mision activa. La completas, la publicas y la comunidad decide si realmente cuenta.</p>
      </div>
      <div class="hero-actions">
        <button class="btn btn-primary" type="button" onclick="login()">Login con Google</button>
        <button class="btn btn-ghost" type="button" onclick="logout()">Logout</button>
      </div>
    </section>

    <section class="stats-stack">
      <article class="card stat-card stat-card-xp">
        <span class="stat-label">XP acumulada</span>
        <div class="xp-chip">
          <span class="xp-chip-glow"></span>
          <strong class="stat-value" id="xp">XP: 0</strong>
        </div>
      </article>
      <article class="card stat-card">
        <span class="stat-label">Nivel actual</span>
        <strong class="stat-value" id="level">Nivel: 1</strong>
      </article>
      <article class="card stat-card">
        <span class="stat-label">Progreso</span>
        <strong class="stat-value" id="missionStep">Mision 1 / ${catalogoMisiones.length}</strong>
      </article>
    </section>

    <section class="card progress-panel">
      <div class="progress-copy">
        <span>Camino total</span>
        <span id="progressText">0 de ${catalogoMisiones.length} misiones desbloqueadas</span>
      </div>
      <div class="progress-track" aria-hidden="true">
        <div class="progress-bar" id="progressBar"></div>
      </div>
    </section>

    <section class="card status-card">
      <div class="status-row">
        <p class="mission-label">Estado actual</p>
        <span class="mission-xp" id="missionState">Lista</span>
      </div>
      <p class="status-copy" id="missionHint">Solo puedes hacer una mision a la vez y necesitas validacion social para ganar XP.</p>
    </section>

    <section class="card mission-box">
      <div class="mission-meta">
        <div>
          <p class="mission-label">Mision actual</p>
          <div class="mission-tags">
            <span class="mission-xp" id="missionXp">5 XP</span>
            <span class="difficulty-badge difficulty-easy" id="difficulty">Facil</span>
          </div>
        </div>
      </div>
      <div class="mission" id="mision">Cargando mision...</div>
      <textarea
        id="missionNoteInput"
        class="textarea mission-note"
        maxlength="180"
        placeholder="Conta la prueba: foto, video o contexto creible"
      ></textarea>
      <div class="xp-toast" id="xpToast" aria-live="polite">+10 XP</div>
    </section>

    <section class="actions">
      <button class="btn btn-ghost" type="button" onclick="mostrarMision()">Nueva mision</button>
      <button id="completeMissionBtn" class="btn btn-success" type="button" onclick="handleCompleteMission()">Completar mision</button>
      <button id="chaosMissionBtn" class="btn btn-danger" type="button" onclick="handleChaosPreview()">Arruiname el dia</button>
    </section>

    <section class="feed-section">
      <div class="section-header">
        <div>
          <p class="section-label">Feed social</p>
          <h2>Validaciones en tiempo real</h2>
        </div>
        <span class="badge badge-primary">Live</span>
      </div>
      <div id="homePosts" class="social-posts"></div>
    </section>
  `;

  renderHomeState();
  renderPostsInto("homePosts", postsCache.slice(0, 6));
}

function renderHomeState() {
  const profile = liveProfile || authState.profile;
  const mission = getDisplayedMission(profile);
  const progress = getProgressValues(profile);
  const currentUserNameElement = document.getElementById("currentUserName");
  const userMessageElement = document.getElementById("userMessage");
  const xpElement = document.getElementById("xp");
  const levelElement = document.getElementById("level");
  const missionStepElement = document.getElementById("missionStep");
  const progressTextElement = document.getElementById("progressText");
  const progressBarElement = document.getElementById("progressBar");
  const missionStateElement = document.getElementById("missionState");
  const missionHintElement = document.getElementById("missionHint");
  const difficultyElement = document.getElementById("difficulty");
  const missionXpElement = document.getElementById("missionXp");
  const missionElement = document.getElementById("mision");
  const completeMissionBtn = document.getElementById("completeMissionBtn");

  if (currentUserNameElement) {
    currentUserNameElement.textContent = authState.user
      ? window.userActual?.nombre || authState.user.displayName || "Usuario"
      : "Invitado";
  }

  if (userMessageElement) {
    userMessageElement.textContent = statusMessage;
  }

  if (xpElement) {
    xpElement.textContent = `XP: ${progress.xp}`;
  }

  if (levelElement) {
    levelElement.textContent = `Nivel: ${progress.level}`;
  }

  if (missionStepElement) {
    missionStepElement.textContent = `Mision ${Math.min(progress.missionIndex + 1, Math.max(catalogoMisiones.length, 1))} / ${catalogoMisiones.length}`;
  }

  if (progressTextElement) {
    progressTextElement.textContent = `${progress.completedCount} de ${catalogoMisiones.length} misiones desbloqueadas`;
  }

  if (progressBarElement) {
    progressBarElement.style.width = `${progress.percent}%`;
  }

  if (!missionElement || !difficultyElement || !missionXpElement || !missionHintElement || !missionStateElement) {
    return;
  }

  if (!mission) {
    missionElement.innerHTML = `
      <div class="mission-render-card">
        <p>Completaste todas las misiones actuales. La comunidad espera tu leyenda.</p>
        <span>MAX</span>
      </div>
    `;
    difficultyElement.textContent = "Max";
    difficultyElement.className = "difficulty-badge difficulty-easy";
    missionXpElement.textContent = "100%";
    missionHintElement.textContent = "No hay nuevas misiones por desbloquear.";
    missionStateElement.textContent = "Juego completado";
    if (completeMissionBtn) {
      completeMissionBtn.disabled = true;
    }
    return;
  }

  missionElement.classList.remove("fade", "chaos");
  void missionElement.offsetWidth;
  missionElement.classList.add(currentMissionView === "chaos" ? "chaos" : "fade");
  missionElement.innerHTML = `
    <div class="mission-render-card">
      <p>${mission.texto}</p>
      <span>XP: ${mission.xp}</span>
    </div>
  `;

  if (!profile && currentMissionView !== "chaos") {
    difficultyElement.textContent = "Bloqueada";
    difficultyElement.className = "difficulty-badge difficulty-medium";
    missionXpElement.textContent = `${mission.xp} XP`;
    missionHintElement.textContent = "Tu progreso y tus validaciones viven en Firebase. Inicia sesion para guardar avance.";
    missionStateElement.textContent = "Sin sesion";
    if (completeMissionBtn) {
      completeMissionBtn.disabled = true;
    }
    return;
  }

  difficultyElement.textContent = getDifficultyLabel(mission.dificultad);
  difficultyElement.className = `difficulty-badge ${getDifficultyClass(mission.dificultad)}`;
  missionXpElement.textContent = `${mission.xp} XP`;
  missionStateElement.textContent = getStatusLabel(profile);

  if (currentMissionView === "chaos") {
    missionHintElement.textContent = "Vista previa hardcore. Sigue avanzando para desbloquear estas locuras.";
    missionStateElement.textContent = "Preview bloqueada";
    if (completeMissionBtn) {
      completeMissionBtn.disabled = true;
    }
    return;
  }

  missionHintElement.textContent = profile?.pendingPostId
    ? "Ya publicaste esta mision. Espera a que la comunidad la confirme."
    : mission.pruebaObligatoria
      ? `Necesita ${mission.requerido} validaciones. Esta mision pide prueba obligatoria: foto, video o contexto creible.`
      : `Necesita ${mission.requerido} validaciones sociales para darte ${mission.xp} XP. Sube foto, video o contexto creible.`;

  if (completeMissionBtn) {
    completeMissionBtn.disabled = !authState.user || Boolean(profile?.pendingPostId);
  }
}

function renderFeed() {
  currentView = "feed";
  setActiveMenu("feed");
  toggleMenu(false);

  appElement.innerHTML = `
    <section class="card user-strip">
      <div>
        <p class="section-label">Feed</p>
        <strong class="user-name">${authState.user ? (window.userActual?.nombre || authState.user.displayName || "Usuario") : "Invitado"}</strong>
      </div>
      <p class="user-message">${statusMessage}</p>
    </section>

    <section class="feed-section">
      <div class="section-header">
        <div>
          <p class="section-label">Comunidad</p>
          <h2>Misiones publicadas</h2>
        </div>
        <span class="badge badge-primary">${postsCache.length} posts</span>
      </div>
      <div id="posts" class="social-posts"></div>
    </section>
  `;

  renderPostsInto("posts", postsCache);
}

function renderPerfil() {
  currentView = "profile";
  setActiveMenu("profile");
  toggleMenu(false);

  const { profile, ownPosts, confirmedPosts } = getProfileStats();
  const username = authState.user
    ? window.userActual?.nombre || authState.user.displayName || "Usuario"
    : "Invitado";

  appElement.innerHTML = `
    <section class="card user-strip">
      <div>
        <p class="section-label">Perfil</p>
        <strong class="user-name">${username}</strong>
      </div>
      <p class="user-message">${authState.user ? "Tu progreso se sincroniza con Firebase." : "Inicia sesion para guardar XP, nivel y validaciones."}</p>
    </section>

    <section class="stats-stack">
      <article class="card stat-card">
        <span class="stat-label">XP acumulada</span>
        <strong class="stat-value">XP: ${Number(profile?.xp) || 0}</strong>
      </article>
      <article class="card stat-card">
        <span class="stat-label">Nivel actual</span>
        <strong class="stat-value">Nivel: ${Number(profile?.nivel || profile?.level) || 1}</strong>
      </article>
      <article class="card stat-card">
        <span class="stat-label">Misiones confirmadas</span>
        <strong class="stat-value">${confirmedPosts.length}</strong>
      </article>
    </section>

    <section class="card">
      <p class="section-label">Resumen</p>
      <h2 class="section-title">Tu progreso real</h2>
      <p class="user-message">Posteaste ${ownPosts.length} misiones y llevas ${Number(profile?.misionActualIndex) || 0} pasos desbloqueados dentro del catalogo.</p>
    </section>

    <section class="feed-section">
      <div class="section-header">
        <div>
          <p class="section-label">Tus publicaciones</p>
          <h2>Misiones publicadas</h2>
        </div>
        <span class="badge badge-primary">${ownPosts.length}</span>
      </div>
      <div id="profilePosts" class="social-posts"></div>
    </section>
  `;

  renderPostsInto("profilePosts", ownPosts);
}

function renderMisiones() {
  currentView = "missions";
  setActiveMenu("missions");
  toggleMenu(false);

  const profile = liveProfile || authState.profile;
  const currentMission = obtenerMisionActual(profile);

  appElement.innerHTML = `
    <section class="card user-strip">
      <div>
        <p class="section-label">Misiones</p>
        <strong class="user-name">Catalogo activo</strong>
      </div>
      <p class="user-message">No puedes saltar pasos: una mision desbloquea la siguiente.</p>
    </section>

    <section class="card">
      <p class="section-label">Tu siguiente mision</p>
      <div class="mission-render-card">
        <p>${currentMission?.texto || "Ya completaste todas las misiones disponibles."}</p>
        <span>${currentMission ? `${currentMission.xp} XP` : "MAX"}</span>
      </div>
    </section>

    <section class="stats-stack">
      <article class="card stat-card">
        <span class="stat-label">Faciles</span>
        <strong class="stat-value">${faciles.length}</strong>
      </article>
      <article class="card stat-card">
        <span class="stat-label">Medias</span>
        <strong class="stat-value">${medias.length}</strong>
      </article>
      <article class="card stat-card">
        <span class="stat-label">Hardcore</span>
        <strong class="stat-value">${hardcore.length}</strong>
      </article>
    </section>

    <section class="feed-section">
      <div class="section-header">
        <div>
          <p class="section-label">Preview del catalogo</p>
          <h2>Lo que te espera</h2>
        </div>
      </div>
      <div class="mission-list">
        ${catalogoMisiones.slice(0, 12).map((mission) => `
          <article class="card mission-list-card">
            <div class="social-post-header">
              <strong>${mission.texto}</strong>
              <span class="difficulty-badge ${getDifficultyClass(mission.dificultad)}">${getDifficultyLabel(mission.dificultad)}</span>
            </div>
            <div class="social-post-footer">
              <span class="vote-pill">${mission.xp} XP</span>
              <span class="mini-note">${mission.requerido} validaciones</span>
            </div>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function renderCurrentView() {
  if (currentView === "feed") {
    renderFeed();
    return;
  }

  if (currentView === "profile") {
    renderPerfil();
    return;
  }

  if (currentView === "missions") {
    renderMisiones();
    return;
  }

  renderHome();
}

async function handleCompleteMission() {
  try {
    if (!authState.user || !liveProfile) {
      setUserMessage("Inicia sesion con Google para completar tu mision.");
      renderCurrentView();
      return;
    }

    const noteValue = document.getElementById("missionNoteInput")?.value || "";
    await completarMisionActual(window.userActual, liveProfile, noteValue);
    currentMissionView = "actual";
    setUserMessage("Mision publicada. Ahora necesitas validacion social para ganar XP.");
    renderCurrentView();
  } catch (error) {
    setUserMessage(error?.message || "No pudimos publicar tu mision.");
    renderCurrentView();
  }
}

async function handleValidatePost(postId) {
  try {
    await validarPost(postId, window.userActual);
    setUserMessage("Validacion enviada. La comunidad sigue empujando el progreso.");
    renderCurrentView();
  } catch (error) {
    setUserMessage(error?.message || "No pudimos validar la mision.");
    renderCurrentView();
  }
}

function mostrarMision() {
  if (authState.user && liveProfile) {
    currentMissionView = "actual";
    setUserMessage("Tu progreso solo permite una mision activa a la vez.");
    renderCurrentView();
    return;
  }

  fallbackMission = obtenerMisionRandom();
  currentMissionView = "actual";
  renderCurrentView();
}

function handleChaosPreview() {
  currentHardcorePreview = obtenerVistaHardcore();
  currentMissionView = currentMissionView === "chaos" ? "actual" : "chaos";
  renderCurrentView();
}

function bindLiveUser(user) {
  if (unsubscribeProfile) {
    unsubscribeProfile();
    unsubscribeProfile = null;
  }

  if (unsubscribeValidations) {
    unsubscribeValidations();
    unsubscribeValidations = null;
  }

  if (!user) {
    liveProfile = null;
    validatedPostIds = new Set();
    renderCurrentView();
    return;
  }

  unsubscribeProfile = escucharPerfilUsuario(window.userActual, (profile) => {
    liveProfile = profile;
    window.userActual = {
      ...window.userActual,
      ...profile,
      nombre: profile.nombre || window.userActual?.nombre
    };
    renderCurrentView();
  });

  unsubscribeValidations = escucharValidacionesUsuario(user.uid, (validatedSet) => {
    validatedPostIds = validatedSet;
    renderCurrentView();
  });
}

useAuth((nextAuthState) => {
  authState = nextAuthState;

  if (!authState.user) {
    setUserMessage("Inicia sesion con Google para jugar, publicar y validar misiones.");
  }

  updateMenuAuthButton();
  bindLiveUser(authState.user);
});

escucharPosts((posts) => {
  postsCache = posts;
  renderCurrentView();
});

window.toggleMenu = toggleMenu;
window.mostrarMision = mostrarMision;
window.renderHome = renderHome;
window.renderFeed = renderFeed;
window.renderPerfil = renderPerfil;
window.renderMisiones = renderMisiones;
window.handleCompleteMission = handleCompleteMission;
window.handleChaosPreview = handleChaosPreview;
window.handleValidatePost = handleValidatePost;

window.addEventListener("DOMContentLoaded", () => {
  renderHome();
  updateMenuAuthButton();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    toggleMenu(false);
  }
});
