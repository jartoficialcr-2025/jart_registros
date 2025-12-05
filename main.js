(() => {
  console.log("✅ main.js cargado correctamente");

  /* =========================
     VALIDACIÓN DE LIBRERÍAS
  ========================== */
  if (typeof firebase === "undefined") return console.error("❌ Firebase no cargado");
  if (typeof html2canvas === "undefined") return console.error("❌ html2canvas no cargado");
  if (!window.jspdf) return console.error("❌ jsPDF no cargado");

  /* =========================
     CONFIGURACIÓN FIREBASE
  ========================== */
  const firebaseConfig = {
    apiKey: "AIzaSyAyY-J9eVQgNhWBiOvLeQm-frarkBR3xnY",
    authDomain: "registros-de-jart.firebaseapp.com",
    projectId: "registros-de-jart",
    messagingSenderId: "769144652952",
    appId: "1:769144652952:web:3e521c26fd4b116ecafced"
  };

  if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);

  const db = firebase.firestore();
  const auth = firebase.auth();

  /* =========================
     🔐 PROTECCIÓN POR LOGIN
  ========================== */
  auth.onAuthStateChanged(user => {
    if (!user) {
      console.warn("⛔ Acceso denegado, redirigiendo a login");
      window.location.href = "admin-login.html";
    } else {
      console.log("✅ Admin autenticado:", user.email);
    }
  });

  /* =========================
     CERRAR SESIÓN
  ========================== */
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.onclick = async () => {
      await auth.signOut();
      window.location.href = "admin-login.html";
    };
  }

  /* =========================
     HELPERS
  ========================== */
  const $ = (id) => document.getElementById(id);
  const money = (n) => Number(n || 0).toFixed(2);

  const logoHeader = document.querySelector(".brand img");
  if (logoHeader) {
    logoHeader.style.cursor = "pointer";
    logoHeader.onclick = () => {
      window.open("https://jart-official.vercel.app", "_blank");
    };
  }

  /* =========================
     ELEMENTOS DEL DOM
  ========================== */
  const obrasGrid = $("obras-grid");
  const totalObrasEl = $("total-obras");
  const btnPlus = $("btn-plus");
  const panel = $("panel");
  const closePanel = $("close-panel");
  const publicarObraBtn = $("publicar-obra");

  const obraIdInput = $("obra-id");
  const tituloInput = $("obra-titulo");
  const precioInput = $("obra-precio");
  const descInput = $("obra-desc");
  const fileInput = $("obra-file");
  const previewImgWrap = $("preview-img-wrap");

  const selectObra = $("select-obra");

  const nombreInput = $("cliente-nombre");
  const correoInput = $("cliente-correo");
  const fechaInput = $("factura-fecha");
  const idFacturaInput = $("factura-id");

  const btnEnviar = $("btn-enviar");
  const previewNode = $("preview");

  const redesInput = $("redes");
  const pvRedes = $("pv-redes");

  const pvNombre = $("pv-nombre");
  const pvCorreo = $("pv-correo");
  const pvFecha = $("pv-fecha");
  const pvId = $("pv-id");

  const pvObraId = $("pv-obra-id");
  const pvObraTitulo = $("pv-obra-titulo");
  const pvObraDesc = $("pv-obra-desc");
  const pvObraUnidad = $("pv-obra-unidad");
  const pvObraPrecio = $("pv-obra-precio");

  const pvTotalInicial = $("pv-total-inicial");
  const pvIva = $("pv-iva");
  const pvTotalFinal = $("pv-total-final");

  const pvImg = $("preview-logo");
  pvImg.src = "./assets/logo.png"; // ✅ SOLO LOGO
  

  const totalFacturasEl = $("total-facturas");

  let OBRAS_CACHE = [];

  /* =========================
     PANEL "+"
  ========================== */
  if (btnPlus && panel && closePanel) {
    btnPlus.onclick = () => panel.classList.add("activo");
    closePanel.onclick = () => panel.classList.remove("activo");
  }

  /* =========================
     FECHA AUTOMÁTICA
  ========================== */
  const hoy = new Date().toISOString().split("T")[0];
  fechaInput.value = hoy;
  pvFecha.textContent = hoy;

  /* =========================
     SINCRONIZAR CLIENTE → PREVIEW
  ========================== */
  function syncCliente() {
    pvNombre.textContent = nombreInput.value || "-";
    pvCorreo.textContent = correoInput.value || "-";
    pvFecha.textContent = fechaInput.value || "-";
    pvId.textContent = idFacturaInput.value || "-";
  }

  nombreInput.oninput = syncCliente;
  correoInput.oninput = syncCliente;
  fechaInput.oninput = syncCliente;
  idFacturaInput.oninput = syncCliente;

  /* =========================
     REDES SOCIALES
  ========================== */
  function actualizarRedes() {
    const texto = redesInput.value.trim();
    pvRedes.innerHTML = "";
    if (!texto) return;

    texto.split(",").forEach((item) => {
      const limpio = item.trim();
      const urlMatch = limpio.match(/https?:\/\/[^\s]+/);
      const li = document.createElement("li");

      if (urlMatch) {
        const url = urlMatch[0];
        const nombre = limpio.replace(url, "").replace(":", "").trim();
        li.innerHTML = `<strong>${nombre}:</strong> <a href="${url}" target="_blank">${url}</a>`;
      } else {
        li.textContent = limpio;
      }

      pvRedes.appendChild(li);
    });
  }
  redesInput.oninput = actualizarRedes;

  /* =========================
     PREVISUALIZAR IMAGEN OBRA
  ========================== */
  fileInput.onchange = () => {
    previewImgWrap.innerHTML = "";
    const file = fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = document.createElement("img");
      img.src = e.target.result;
      previewImgWrap.appendChild(img);
    };
    reader.readAsDataURL(file);
  };

  /* =========================
     PUBLICAR OBRA
  ========================== */
  publicarObraBtn.onclick = async () => {
    const obraId = obraIdInput.value.trim();
    const titulo = tituloInput.value.trim();
    const precio = parseFloat(precioInput.value) || 0;
    const descripcion = descInput.value.trim();
    const file = fileInput.files[0];

    if (!obraId || !titulo || !file) {
      return alert("❌ ID, título e imagen son obligatorios");
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      await db.collection("obras").doc(obraId).set({
        titulo,
        precio,
        descripcion,
        imageBase64: e.target.result,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      obraIdInput.value = "";
      tituloInput.value = "";
      precioInput.value = "";
      descInput.value = "";
      fileInput.value = "";
      previewImgWrap.innerHTML = "";

      panel.classList.remove("activo");
      cargarObras();
      alert("✅ Obra publicada correctamente");
    };

    reader.readAsDataURL(file);
  };

  /* =========================
     CARGAR OBRAS
  ========================== */
  async function cargarObras() {
    obrasGrid.innerHTML = "";
    selectObra.innerHTML = `<option value="">-- seleccionar obra --</option>`;
    OBRAS_CACHE = [];

    const snap = await db.collection("obras").orderBy("createdAt", "desc").get();
    totalObrasEl.textContent = snap.size;

    snap.forEach((doc) => {
      const obra = { id: doc.id, ...doc.data() };
      OBRAS_CACHE.push(obra);

      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <img src="${obra.imageBase64}">
        <h4>${obra.titulo}</h4>
        <div>₡ ${money(obra.precio)}</div>
        <button class="copy">Copiar</button>
        <button class="del">Eliminar</button>
      `;

      card.querySelector(".copy").onclick = () => copiarObraAFactura(obra);
      card.querySelector(".del").onclick = async () => {
        if (!confirm("¿Eliminar obra?")) return;
        await db.collection("obras").doc(obra.id).delete();
        cargarObras();
      };

      obrasGrid.appendChild(card);

      const opt = document.createElement("option");
      opt.value = obra.id;
      opt.textContent = `${obra.titulo} — ₡ ${money(obra.precio)}`;
      selectObra.appendChild(opt);
    });
  }

  function copiarObraAFactura(obra) {
    pvObraId.textContent = obra.id;
    pvObraTitulo.textContent = obra.titulo;
    pvObraDesc.textContent = obra.descripcion;
    pvObraUnidad.textContent = 1;
    pvObraPrecio.textContent = money(obra.precio);

    calcularTotales(obra.precio);
    insertarSello();
  }

  selectObra.onchange = () => {
    const obra = OBRAS_CACHE.find(o => o.id === selectObra.value);
    if (obra) copiarObraAFactura(obra);
  };

  function calcularTotales(precio) {
    const total = Number(precio);
    const iva = total * 0.13;
    pvTotalInicial.textContent = money(total);
    pvIva.textContent = money(iva);
    pvTotalFinal.textContent = money(total + iva);
  }

  function insertarSello() {
    const existente = document.getElementById("sello-img");
    if (!existente) {
      const sello = document.createElement("img");
      sello.id = "sello-img";
      sello.src = "./assets/Sello.png";
      previewNode.appendChild(sello);
    }
  }

  async function cargarTotalFacturas() {
    const snap = await db.collection("facturas").get();
    totalFacturasEl.textContent = snap.size;
  }

  async function generarYDescargar(node) {
    const canvas = await html2canvas(node, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "px", format: [canvas.width, canvas.height] });
    pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
    pdf.save(`FacturaJART-${Date.now()}.pdf`);
  }

  btnEnviar.onclick = async () => {
    syncCliente();

    if (!nombreInput.value || !correoInput.value || !pvObraId.textContent) {
      return alert("❌ Debes completar cliente y seleccionar una obra");
    }

    await db.collection("facturas").add({
      nombre: nombreInput.value,
      correo: correoInput.value,
      fecha: fechaInput.value,
      facturaId: idFacturaInput.value,
      obraId: pvObraId.textContent,
      totalFinal: pvTotalFinal.textContent,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    insertarSello();
    await cargarTotalFacturas();
    await generarYDescargar(previewNode);
    alert("✅ Factura creada correctamente");
  };

  cargarObras();
  cargarTotalFacturas();
  actualizarRedes();

})();