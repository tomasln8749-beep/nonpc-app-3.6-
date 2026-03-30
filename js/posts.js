import { app } from "./firebase-config.js";
import {
  collection,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  where
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

const db = getFirestore(app);

export const faciles = [
  { texto: "Dejar el celular 30 minutos y no tocarlo", xp: 5, validable: true },
  { texto: "Saludar primero a alguien hoy", xp: 5, validable: true },
  { texto: "Tomar agua y quedarte 5 min sin estimulos", xp: 5, validable: true },
  { texto: "Ordenar un lugar que venias evitando", xp: 5, validable: true },
  { texto: "Salir 5 minutos afuera sin musica", xp: 5, validable: true },
  { texto: "Decir 'gracias' de forma consciente a alguien", xp: 5, validable: true },
  { texto: "Cambiar algo minimo de tu rutina hoy", xp: 5, validable: true },
  { texto: "Escuchar una cancion sin hacer nada mas", xp: 5, validable: true },
  { texto: "Caminar 5 cuadras prestando atencion a todo", xp: 5, validable: true },
  { texto: "Escribir 3 cosas que hiciste hoy", xp: 5, validable: true },
  { texto: "No usar redes por 1 hora", xp: 5, validable: true },
  { texto: "Mirar el cielo 3 minutos sin distracciones", xp: 5, validable: true },
  { texto: "Aprender a hacer un nudo de corbata aunque no uses nunca", xp: 5, validable: true },
  { texto: "Aprender a silbar con los dedos", xp: 5, validable: true, pruebaObligatoria: true },
  { texto: "Plantar algo y lograr que no se muera en 48 horas", xp: 5, validable: true, pruebaObligatoria: true },
  { texto: "Escribirle una carta a tu yo de dentro de cinco anos", xp: 5, validable: true },
  { texto: "Ver el amanecer sin haber pasado de largo de fiesta", xp: 5, validable: true, pruebaObligatoria: true }
];

export const medias = [
  { texto: "Iniciar una conversacion con alguien nuevo", xp: 10, validable: true },
  { texto: "Ir a comprar algo y hablar mas de lo necesario", xp: 10, validable: true },
  { texto: "Caminar 20 minutos sin auriculares", xp: 10, validable: true },
  { texto: "Decirle algo positivo a alguien cara a cara", xp: 10, validable: true },
  { texto: "Probar una comida que nunca elegirias", xp: 10, validable: true },
  { texto: "Sentarte en un lugar distinto al habitual", xp: 10, validable: true },
  { texto: "Hacer algo que venis posponiendo hace dias", xp: 10, validable: true },
  { texto: "Preguntarle algo simple a un desconocido", xp: 10, validable: true },
  { texto: "Pasar 2 horas sin redes sociales", xp: 10, validable: true },
  { texto: "Entrar a una tienda solo a mirar sin apuro", xp: 10, validable: true },
  { texto: "Salir sin musica ni celular por 15 min", xp: 10, validable: true },
  { texto: "Escribir una pagina de lo que pensas", xp: 10, validable: true },
  { texto: "Comer en un lugar donde no entendes el menu", xp: 10, validable: true, pruebaObligatoria: true },
  { texto: "Aprender a insultar en un idioma que no tenga nada que ver con el tuyo", xp: 10, validable: true },
  { texto: "Caminar 10 cuadras hacia una direccion que nunca eliges", xp: 10, validable: true },
  { texto: "Comprar un objeto totalmente inutil en una feria de usados", xp: 10, validable: true, pruebaObligatoria: true },
  { texto: "Hacerle una pregunta existencial a un desconocido en la parada del bondi", xp: 10, validable: true },
  { texto: "Cocinar algo que lleve mas de tres horas de preparacion", xp: 10, validable: true, pruebaObligatoria: true },
  { texto: "Leer un libro de un genero que odias", xp: 10, validable: true },
  { texto: "Ir a un museo y quedarte 10 minutos mirando un cuadro aburrido", xp: 10, validable: true, pruebaObligatoria: true },
  { texto: "Hacer un ayuno de dopamina de 12 horas sin mirar una sola pantalla", xp: 10, validable: true },
  { texto: "Aprender a abrir una botella con cualquier cosa que no sea un abridor", xp: 10, validable: true, pruebaObligatoria: true }
];

export const hardcore = [
  { texto: "Gritar 'SANDIA' en un supermercado y seguir normal", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Entrar a un local y decir 'esto cambia todo' y salir", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Caminar en camara lenta 20 segundos en publico", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Aplaudir solo despues de algo normal", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Saludar a alguien como si lo conocieras de toda la vida", xp: 20, validable: true },
  { texto: "Preguntar la hora teniendo el celular en la mano", xp: 20, validable: true },
  { texto: "Hacer contacto visual y asentir como si supieras algo", xp: 20, validable: true },
  { texto: "Decir 'esto es cine' en una situacion random", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Entrar a una tienda, mirar todo y decir 'ok' y salir", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Actuar como turista perdido en tu propia ciudad", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Hablar en voz baja como narrador por 1 minuto", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Quedarte quieto 1 minuto mirando un punto fijo en publico", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Caminar como modelo por 15 segundos", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Hacer una mini reverencia al bajar del transporte", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Ir al cine solo y sentarte en el medio como si fueras el dueno", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Entrar a una inmobiliaria y preguntar por una mansion que no puedes pagar", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Sacar una foto analogica y esperar una semana para ver si salio bien", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Subirse a un colectivo al azar y bajarse cuando el paisaje te guste", xp: 20, validable: true, pruebaObligatoria: true },
  { texto: "Ayudar a alguien a cruzar la calle sin que te lo pida y que no sea un abuelo", xp: 20, validable: true, pruebaObligatoria: true }
];

function buildMissionItems(items, dificultad, requerido) {
  return items.map((mission, index) => ({
    id: `${dificultad}-${index}`,
    texto: mission.texto,
    xp: mission.xp,
    dificultad,
    requerido,
    validable: Boolean(mission.validable),
    pruebaObligatoria: Boolean(mission.pruebaObligatoria)
  }));
}

export const catalogoMisiones = [
  ...buildMissionItems(faciles, "facil", 2),
  ...buildMissionItems(medias, "media", 3),
  ...buildMissionItems(hardcore, "hardcore", 5)
];

export function getNivelDesdeXp(xp) {
  return Math.floor((Number(xp) || 0) / 100) + 1;
}

function getNombreUsuario(user, profile = {}) {
  return (
    profile.nombre ||
    profile.username ||
    user?.nombre ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Usuario"
  );
}

function normalizeUserProfile(user, data = {}) {
  const xp = Number(data.xp) || 0;
  return {
    uid: data.uid || user?.uid || "",
    nombre: getNombreUsuario(user, data),
    xp,
    nivel: Number(data.nivel || data.level) || getNivelDesdeXp(xp),
    misionActualIndex: Number(data.misionActualIndex) || 0,
    pendingPostId: data.pendingPostId || "",
    email: data.email || user?.email || "",
    photoURL: data.photoURL || user?.photoURL || ""
  };
}

export function obtenerMisionActual(userProfile) {
  const currentIndex = Number(userProfile?.misionActualIndex) || 0;
  return catalogoMisiones[currentIndex] || null;
}

export function obtenerVistaHardcore() {
  return hardcore[Math.floor(Math.random() * hardcore.length)] || null;
}

export function escucharPerfilUsuario(user, callback) {
  const userRef = doc(db, "users", user.uid);
  return onSnapshot(
    userRef,
    async (snapshot) => {
      if (!snapshot.exists()) {
        const profile = normalizeUserProfile(user, {
          uid: user.uid,
          nombre: getNombreUsuario(user),
          xp: 0,
          nivel: 1,
          misionActualIndex: 0,
          pendingPostId: ""
        });

        await setDoc(
          userRef,
          {
            ...profile,
            createdAt: Date.now()
          },
          { merge: true }
        );
        callback(profile);
        return;
      }

      callback(normalizeUserProfile(user, snapshot.data()));
    },
    () => {
      callback(normalizeUserProfile(user));
    }
  );
}

export async function completarMisionActual(user, profile, detalle = "") {
  const userRef = doc(db, "users", user.uid);
  const postsRef = collection(db, "posts");
  const cleanDetail = String(detalle || "").trim();

  return runTransaction(db, async (transaction) => {
    const userSnapshot = await transaction.get(userRef);
    const currentProfile = normalizeUserProfile(user, userSnapshot.exists() ? userSnapshot.data() : profile);
    const currentMission = obtenerMisionActual(currentProfile);

    if (!currentMission) {
      throw new Error("Ya completaste todas las misiones disponibles.");
    }

    if (currentProfile.pendingPostId) {
      throw new Error("Ya tienes una mision esperando validacion social.");
    }

    const postRef = doc(postsRef);
    transaction.set(postRef, {
      id: postRef.id,
      texto: currentMission.texto,
      detalle: cleanDetail,
      user: currentProfile.nombre,
      uid: user.uid,
      dificultad: currentMission.dificultad,
      xp: currentMission.xp,
      validable: Boolean(currentMission.validable),
      pruebaObligatoria: Boolean(currentMission.pruebaObligatoria),
      validaciones: 0,
      requerido: currentMission.requerido,
      fecha: Date.now(),
      misionActualIndex: currentProfile.misionActualIndex,
      completada: false,
      recompensaEntregada: false
    });

    transaction.set(
      userRef,
      {
        uid: user.uid,
        nombre: currentProfile.nombre,
        email: currentProfile.email || user.email || "",
        photoURL: currentProfile.photoURL || user.photoURL || "",
        xp: currentProfile.xp,
        nivel: currentProfile.nivel,
        misionActualIndex: currentProfile.misionActualIndex,
        pendingPostId: postRef.id
      },
      { merge: true }
    );

    return { id: postRef.id, ...currentMission };
  });
}

export function escucharPosts(callback) {
  const postsQuery = query(collection(db, "posts"), orderBy("fecha", "desc"));
  return onSnapshot(
    postsQuery,
    (snapshot) => {
      callback(
        snapshot.docs.map((postDoc) => ({
          id: postDoc.id,
          ...postDoc.data()
        }))
      );
    },
    () => callback([])
  );
}

export function escucharValidacionesUsuario(userId, callback) {
  if (!userId) {
    callback(new Set());
    return () => {};
  }

  const validationsQuery = query(collection(db, "validaciones"), where("userId", "==", userId));
  return onSnapshot(
    validationsQuery,
    (snapshot) => {
      const validated = new Set(
        snapshot.docs.map((validationDoc) => validationDoc.data().postId).filter(Boolean)
      );
      callback(validated);
    },
    () => callback(new Set())
  );
}

export async function validarPost(postId, user) {
  if (!user?.uid) {
    throw new Error("Necesitas iniciar sesion para validar.");
  }

  const postRef = doc(db, "posts", postId);
  const validationRef = doc(db, "validaciones", `${postId}_${user.uid}`);

  return runTransaction(db, async (transaction) => {
    const postSnapshot = await transaction.get(postRef);
    const validationSnapshot = await transaction.get(validationRef);

    if (!postSnapshot.exists()) {
      throw new Error("La publicacion ya no existe.");
    }

    const post = postSnapshot.data();
    if (post.uid === user.uid) {
      throw new Error("No puedes validar tu propia mision.");
    }

    if (validationSnapshot.exists()) {
      throw new Error("Ya validaste esta mision.");
    }

    const authorRef = doc(db, "users", post.uid);
    const authorSnapshot = await transaction.get(authorRef);
    const authorProfile = normalizeUserProfile(
      { uid: post.uid, displayName: post.user },
      authorSnapshot.exists() ? authorSnapshot.data() : { uid: post.uid, nombre: post.user }
    );

    const nextValidations = (Number(post.validaciones) || 0) + 1;
    const requiredCount = Number(post.requerido) || 3;
    const postUpdates = {
      validaciones: nextValidations
    };

    transaction.set(validationRef, {
      postId,
      userId: user.uid,
      nombre: user.nombre || user.displayName || "Usuario",
      fecha: Date.now()
    });

    if (nextValidations >= requiredCount && !post.recompensaEntregada) {
      const nextXp = authorProfile.xp + (Number(post.xp) || 0);
      const nextMissionIndex = Math.max(authorProfile.misionActualIndex, Number(post.misionActualIndex || 0) + 1);

      transaction.set(
        authorRef,
        {
          uid: post.uid,
          nombre: authorProfile.nombre,
          email: authorProfile.email,
          photoURL: authorProfile.photoURL,
          xp: nextXp,
          nivel: getNivelDesdeXp(nextXp),
          level: getNivelDesdeXp(nextXp),
          misionActualIndex: nextMissionIndex,
          pendingPostId: authorProfile.pendingPostId === postId ? "" : authorProfile.pendingPostId
        },
        { merge: true }
      );

      postUpdates.completada = true;
      postUpdates.recompensaEntregada = true;
      postUpdates.completadaFecha = Date.now();
    }

    transaction.update(postRef, postUpdates);
  });
}
