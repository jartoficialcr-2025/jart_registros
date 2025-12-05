// 🔥 CONFIG FIREBASE
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAyY-J9eVQgNhWBiOvLeQm-frarkBR3xnY",
  authDomain: "registros-de-jart.firebaseapp.com",
  projectId: "registros-de-jart",
  storageBucket: "registros-de-jart.appspot.com",
  messagingSenderId: "769144652952",
  appId: "1:769144652952:web:3e521c26fd4b116ecafced"
};

// ✅ INICIAR FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ✅ ELEMENTOS
const loginBtn = document.getElementById("loginBtn");
const msg = document.getElementById("msg");
const emailInput = document.getElementById("email");
const passInput = document.getElementById("password");

// ✅ LOGIN
loginBtn.addEventListener("click", () => {
  const email = emailInput.value.trim();
  const pass = passInput.value.trim();

  msg.textContent = "";

  if (!email || !pass) {
    msg.textContent = "Completa todos los campos";
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = "Ingresando...";

  signInWithEmailAndPassword(auth, email, pass)
    .then(() => {
      window.location.href = "index.html"; // ✅ Panel admin
    })
    .catch(() => {
      msg.textContent = "Correo o contraseña incorrectos";
      loginBtn.disabled = false;
      loginBtn.textContent = "Ingresar";
    });
});

// ✅ PRESIONAR ENTER PARA INGRESAR
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    loginBtn.click();
  }
});

// ✅ SESIÓN ACTIVA AUTOMÁTICA
onAuthStateChanged(auth, user => {
  if (user) {
    window.location.href = "index.html";
  }
});

/* ============================= */
/* ✅ ANIMACIÓN DEL FONDO        */
/* ============================= */

const fondo = document.getElementById("fondo");

document.addEventListener("mousemove", (e) => {
  if (!fondo) return;

  const x = (e.clientX / window.innerWidth) * 100;
  const y = (e.clientY / window.innerHeight) * 100;

  fondo.style.setProperty("--x", x + "%");
  fondo.style.setProperty("--y", y + "%");
});