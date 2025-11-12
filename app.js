// app.js - KinderFiesta (versión sin login)
// -------------------------------------------
// 0️⃣ Variables globales
let salones = [];
let currentSalon = null;
let currentImages = [];
let currentIndex = 0;

let isAdmin = false; // 🔹 controlará si mostrar botón "Eliminar"


// -------------------------------------------
// 1️⃣ Función para actualizar DOM con usuario
// -------------------------------------------
function actualizarUsuarioDOM() {
    const userNameSpan = document.getElementById('userName');
    const editNameInput = document.getElementById('editName');
    const commentInput = document.getElementById('commentInput');

    if (usuarioActual) {
        if (userNameSpan) userNameSpan.textContent = usuarioActual.nombre;
        if (editNameInput) editNameInput.value = usuarioActual.nombre;
        if (commentInput) {
            commentInput.value = usuarioActual.nombre + ": ";
            commentInput.addEventListener('keydown', () => {
                const prefix = usuarioActual.nombre + ": ";
                if (!commentInput.value.startsWith(prefix)) {
                    commentInput.value = prefix;
                }
            });
        }
    } else {
        if (userNameSpan) userNameSpan.textContent = "Invitado";
        if (editNameInput) editNameInput.value = "Invitado";
        if (commentInput) commentInput.placeholder = "Escribe un comentario...";
    }
}

// -------------------------------------------
// 2️⃣ Al cargar la página
// -------------------------------------------
window.addEventListener('DOMContentLoaded', () => {
    actualizarUsuarioDOM();
    loadSalones();
});

// --- Cambio de vistas ---
const gestionSalones = document.getElementById('gestionSalones');
const vistaPrincipal = document.getElementById('vistaPrincipal');
const btnNuevoSalon = document.getElementById('btnNuevoSalon');
const formNuevoSalon = document.getElementById('formNuevoSalon');
const btnGuardarSalon = document.getElementById('btnGuardarSalon');

// Mostrar formulario para crear salón nuevo
if (btnNuevoSalon) {
    btnNuevoSalon.addEventListener('click', () => {
        // 🔹 Abre el panel admin en una nueva ventana
        window.open("admin.html", "_blank", "width=900,height=600");
    });
}

// Volver a la vista principal después de guardar
if (btnGuardarSalon) {
    btnGuardarSalon.addEventListener('click', async () => {
        const nuevoSalon = {
            id: salones.length + 1,
            nombre: document.getElementById('nombreSalon').value,
            telefono: document.getElementById('telefonoSalon').value,
            imagen: document.getElementById('imagenSalon').value,
            maps: document.getElementById('mapsSalon').value,
            direccion: document.getElementById('direccionSalon').value,
            rating: 0,
            comments: [],
            imagenes: []
        };

        salones.push(nuevoSalon);
        renderList(salones);

        // 🔹 Guardar en salones.json
        await fetch('guardar_salon.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(nuevoSalon)
        });

        // volver al inicio
        gestionSalones.classList.add('hidden');
        vistaPrincipal.classList.remove('hidden');
    });
}


// -------------------------------------------
// ⚙️ Aquí continuarías con tu galería, lightbox,
// comentarios, valoración, etc.
// -------------------------------------------

// Ejemplo simple (puedes mantener tus otras funciones)
function abrirLightbox(index) {
    currentIndex = index;
    const modal = document.getElementById('detalleModal');
    if (modal) modal.classList.remove('hidden');
}

function cerrarLightbox() {
    const modal = document.getElementById('detalleModal');
    if (modal) modal.classList.add('hidden');
}



// -------------------------
// 5️⃣ Variables y modales
// -------------------------
const listEl = document.getElementById('salonesList');
const detalleModal = document.getElementById('detalleModal');
const detalleDiv = document.getElementById('detalle');
const closeModal = document.getElementById('closeModal');
const searchInput = document.getElementById('searchInput');
const galleryModal = document.getElementById('galleryModal');
const galleryContainer = document.getElementById('galleryContainer');
const closeGalleryModal = document.getElementById('closeGalleryModal');
const addGalleryBtn = document.getElementById('addGalleryBtn');

closeModal.addEventListener('click', () => detalleModal.classList.add('hidden'));
closeGalleryModal.addEventListener('click', () => galleryModal.classList.add('hidden'));

const uploadGallery = document.createElement('input');
uploadGallery.type = 'file';
uploadGallery.accept = 'image/*,video/*';
uploadGallery.multiple = true;
uploadGallery.style.display = 'none';
document.body.appendChild(uploadGallery);

addGalleryBtn.addEventListener('click', () => uploadGallery.click());

uploadGallery.addEventListener('change', () => {
    const files = Array.from(uploadGallery.files);
    if (files.length === 0) return;

    const formData = new FormData();
    formData.append('salonId', currentSalon.id);
    files.forEach(f => formData.append('files[]', f));

    fetch('upload.php', { method: 'POST', body: formData })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                currentSalon.imagenes = data.imagenes;
                currentImages = data.imagenes;
                openGalleryModal();
            } else {
                alert(data.message || 'Error al subir archivos');
            }
        })
        .catch(err => console.error(err));
});



// -------------------------
// 6️⃣ Funciones auxiliares
// -------------------------
function quitarAcentos(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// -------------------------
// 7️⃣ Cargar salones
// -------------------------
async function loadSalones() {
    try {
        const response = await fetch("salones.json?_=" + Date.now());
        const data = await response.json();
        salones = data.map((s, i) => ({
            id: i + 1,
            nombre: s.nombre,
            telefono: s.telefono,
            imagen: s.imagen,
            maps: s.maps,
            direccion: s.direccion,
            rating: s.rating || 0,
            comments: s.comments || [],
            imagenes: s.imagenes || [s.imagen]
        }));
        renderList(salones);
    } catch (err) {
        console.error(err);
        listEl.innerHTML = "<p>Error cargando los salones.</p>";
    }
}

function renderList(salonesToRender) {
    listEl.innerHTML = "";
    salonesToRender.forEach(s => {
        const card = document.createElement('article');
        card.className = "card";
        card.innerHTML = `
            <img src="${s.imagen}" alt="${s.nombre}">
            <h3>${s.nombre}</h3>
            <div class="meta">Tel: <a href="tel:${s.telefono}">${s.telefono}</a></div>
            <button class="btn" data-id="${s.id}">Ver detalles</button>
        `;
        card.querySelector('.btn').addEventListener('click', () => openDetalle(s));
        listEl.appendChild(card);
    });
}

// -------------------------
// 8️⃣ Abrir detalle salón con comentarios y autocompletado
// -------------------------
function openDetalle(s) {
  currentSalon = s;

  detalleDiv.innerHTML = `
    <div style="max-height: 85vh; overflow-y: auto; padding-right: 10px;">
      <h2>${s.nombre}</h2>
      <div class="main-photo" style="width:100%; height:300px; margin-bottom:10px;">
        <img src="${s.imagen}" alt="${s.nombre}" style="width:100%; height:100%; object-fit:cover; border-radius:12px;">
      </div>
      <div class="info">
        <p>${s.direccion} • <a target="_blank" href="${s.maps}">Ver en Google Maps</a></p>
        <p>Tel: <a href="tel:${s.telefono}">${s.telefono}</a></p>
      </div>
      <button id="viewGalleryBtn" class="btn">Ver Fotos</button>

      <div class="rating-section" style="margin-top:15px;">
        <h3>Calificación</h3>
        <div class="stars" id="starContainer" style="font-size:28px; cursor:pointer;">
          ${[1,2,3,4,5].map(i => `<span class="star" data-value="${i}" style="color:#ccc;">★</span>`).join('')}
        </div>
        <p>Promedio: <span id="avgRating">0</span></p>
      </div>

      <div class="comments-section" style="margin-top:20px;">
        <h3>Comentarios</h3>
        <input id="nameInput" type="text" placeholder="Tu nombre" 
          style="width:100%; margin-bottom:5px; font-size:17px; border:2px solid black; padding:5px;">
        <textarea id="commentInput" rows="3" placeholder="Escribe un comentario..." 
          style="width:100%; resize:none; font-size:17px; border:2px solid black; padding:5px;"></textarea>
        <p id="warningMsg" style="color:red; font-size:12px; margin:5px 0 0 0; font-weight:bold;"></p>
        <button id="addCommentBtn" style="opacity:0.5; pointer-events:none;">Agregar comentario</button>
        <ul id="commentsList" style="list-style:none; padding-left:0; margin-top:15px;"></ul>
      </div>
    </div>
  `;
  detalleModal.classList.remove('hidden');

  const viewGalleryBtn = detalleDiv.querySelector('#viewGalleryBtn');
  const stars = detalleDiv.querySelectorAll('.star');
  const avgRatingEl = detalleDiv.querySelector('#avgRating');
  const addCommentBtn = detalleDiv.querySelector('#addCommentBtn');
  const commentInput = detalleDiv.querySelector('#commentInput');
  const commentsList = detalleDiv.querySelector('#commentsList');
  const warningMsg = detalleDiv.querySelector('#warningMsg');
  const nameInput = detalleDiv.querySelector('#nameInput');

  let ratingSeleccionado = 0; // ⭐ rating que selecciona el usuario

  const malasPalabras = ["mierda","puta","puto","carajo","gilipollas","joder","coño","culero","maldito",
    "estúpido","idiota","pendejo","imbécil","hijo de puta","chinga","maricón","zorra","tonto"];

  // ---------------------
  // RESET ESTRELLAS y PROMEDIO al abrir modal
  function resetRating() {
    ratingSeleccionado = 0;
    avgRatingEl.textContent = 0; // promedio temporal
    stars.forEach(st => st.style.color = '#ccc');
  }
  resetRating();

  // galería
  viewGalleryBtn.addEventListener('click', () => {
    currentImages = currentSalon.imagenes;
    openGalleryModal();
  });

  // ---------------------
  // renderizar comentarios
function renderComments() {
    commentsList.innerHTML = currentSalon.comments.map(c => {
        const estrellasColoreadas = Array.from({ length: 5 }, (_, i) => {
            const filled = i < c.estrellas;
            return `<span style="
                color:${filled ? 'gold' : '#ccc'};
                -webkit-text-stroke: 1px black;
                font-size: 20px; 
                display: inline-block;
                margin-right: 2px;
            ">★</span>`;
        }).join('');

        return `
        <li class="comment-item" style="background:#f8f9fa; padding:10px; border-radius:8px; margin-bottom:10px;">
            <!-- Nombre y fecha -->
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <strong style="color:#0a58ca; font-size:20px; font-weight:bold; line-height:1.2;">
                    ${c.nombre}
                </strong>
                <small style="color:black; font-weight:bold; font-size:17px;">${c.fecha}</small>
            </div>
            
            <!-- Estrellas debajo -->
            <div style="margin-bottom:10px; text-align:left;">
                ${estrellasColoreadas}
            </div>

            <!-- Comentario más grande -->
            <p style="margin:0 0 6px 0; font-size:20px; line-height:1.5; text-align:left;">
                ${c.texto}
            </p>

            <!-- Botón eliminar si es admin -->
            ${isAdmin ? `<div style="display:flex; justify-content:flex-end;">
                            <button class="deleteCommentBtn" data-id="${c.id}" style="padding:4px 8px; cursor:pointer;">Eliminar</button>
                         </div>` : ''}
        </li>
        `;
    }).join('');

    // 🔹 Asignar evento eliminar solo si admin
    if (isAdmin) {
        const deleteBtns = commentsList.querySelectorAll('.deleteCommentBtn');
        deleteBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                if (confirm("¿Seguro que quieres eliminar este comentario?")) {
                    const formData = new FormData();
                    formData.append('id', id);
                    fetch('/KinderFiesta/eliminar_comentario.php', { method: 'POST', body: formData })
                        .then(res => res.json())
                        .then(data => {
                            if (data.success) {
                                currentSalon.comments = currentSalon.comments.filter(c => Number(c.id) !== id);
                                renderComments();
                            } else {
                                alert("No se pudo eliminar el comentario");
                            }
                        })
                        .catch(err => console.error("Error al eliminar:", err));
                }
            });
        });
    }
}




  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // ---------------------
  // ESTRELLAS INTERACTIVAS
  stars.forEach(star => {
    star.addEventListener('click', () => {
      ratingSeleccionado = parseInt(star.dataset.value, 10);
      avgRatingEl.textContent = ratingSeleccionado; // promedio temporal
      stars.forEach(st => st.style.color = st.dataset.value <= ratingSeleccionado ? 'gold' : '#ccc');
      validarBoton();
    });
  });

  // validar botón agregar comentario
  function validarBoton() {
    if (ratingSeleccionado > 0 && commentInput.value.trim() !== "" && nameInput.value.trim() !== "") {
      addCommentBtn.style.opacity = "1";
      addCommentBtn.style.pointerEvents = "auto";
    } else {
      addCommentBtn.style.opacity = "0.5";
      addCommentBtn.style.pointerEvents = "none";
    }
  }
  commentInput.addEventListener('input', validarBoton);
  nameInput.addEventListener('input', validarBoton);

  // ---------------------
  // cargar comentarios existentes
  fetch('/KinderFiesta/obtener_comentarios.php?salon_id=' + currentSalon.id)
    .then(res => res.json())
    .then(data => {
      currentSalon.comments = data.map(c => ({
    id: Number(c.id),       // 🔹 importante para borrar
    nombre: c.nombre,
    texto: c.texto,
    estrellas: Number(c.estrellas),
    fecha: c.fecha
}));
renderComments();

      resetRating(); // también reset promedio al cargar comentarios
    })
    .catch(err => {
      console.error("Error al cargar comentarios:", err);
      currentSalon.comments = [];
      renderComments();
      resetRating();
    });

  // ---------------------
  // agregar comentario
  addCommentBtn.addEventListener('click', () => {
    const texto = commentInput.value.trim();
    const nombre = nameInput.value.trim();

    if (!nombre) { warningMsg.textContent = 'Debes ingresar tu nombre'; return; }
    if (!texto) return;
    if (currentSalon.comments.some(c => c.nombre.toLowerCase() === nombre.toLowerCase())) {
  warningMsg.textContent = 'Ya has comentado con este nombre';
  nameInput.style.border = '2px solid red'; // 🔴 borde rojo al mismo tiempo
  return;
} else {
  nameInput.style.border = '2px solid black'; // 🔹 volver a negro si está bien
}

    const contieneMala = malasPalabras.some(p => texto.toLowerCase().includes(p));
    if (contieneMala) { warningMsg.textContent = 'Comentario no permitido'; commentInput.style.borderColor = 'red'; return; }
    if (ratingSeleccionado === 0) { warningMsg.textContent = 'Selecciona una calificación (★)'; return; }

    const formData = new FormData();
    formData.append('salon_id', currentSalon.id);
    formData.append('nombre', nombre);
    formData.append('texto', texto);
    formData.append('estrellas', ratingSeleccionado);

    fetch('/KinderFiesta/guardar_comentario.php', { method: 'POST', body: formData })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          nameInput.value = '';
          commentInput.value = '';
          commentInput.style.borderColor = '';
          warningMsg.textContent = '';

          // 🔹 RESET TOTAL después de enviar comentario
          resetRating();

          // recargar comentarios
          fetch('/KinderFiesta/obtener_comentarios.php?salon_id=' + currentSalon.id)
    .then(res => res.json())
    .then(data => {
        // 🔹 Aquí reemplazas currentSalon.comments
        currentSalon.comments = data.map(c => ({
            id: Number(c.id),   // 🔹 convierte a número
            nombre: c.nombre,
            texto: c.texto,
            estrellas: Number(c.estrellas),
            fecha: c.fecha
        }));

        renderComments(); // 🔹 luego dibuja los comentarios
    });

        } else {
          warningMsg.textContent = 'Error al guardar comentario';
        }
      })
      .catch(err => {
        warningMsg.textContent = 'Error al conectar con el servidor';
        console.error(err);
      });
  });
}


// -------------------------
// 9️⃣ Galería y lightbox
// -------------------------
function openGalleryModal() {
    const galleryContainer = document.getElementById('galleryContainer');

    // 🔹 Configurar el contenedor como grilla
    galleryContainer.style.display = 'grid';
    galleryContainer.style.gridTemplateColumns = 'repeat(auto-fill, minmax(120px, 1fr))';
    galleryContainer.style.gap = '10px';
    galleryContainer.style.maxHeight = '70vh';
    galleryContainer.style.overflowY = 'auto';
    galleryContainer.style.padding = '5px';

    // 🔹 Limpiar contenedor antes de añadir imágenes
    galleryContainer.innerHTML = "";

    // 🔹 Agregar imágenes
    currentImages.forEach((src, index) => {
        const el = document.createElement('img');
        el.src = src;
        el.className = 'gallery-img';
        el.style.width = '100%';
        el.style.height = '120px';
        el.style.objectFit = 'cover';
        el.style.borderRadius = '4px';
        el.onclick = () => openLightbox(index);
        galleryContainer.appendChild(el);
    });

    galleryModal.classList.remove('hidden');
}

const lightbox = document.createElement('div');
lightbox.id = "lightbox";
lightbox.innerHTML = `
    <button id="prevBtn" class="nav-btn">❮</button>
    <img id="lightboxImg" />
    <button id="nextBtn" class="nav-btn">❯</button>
    <button id="closeLightbox">✕</button>
`;
document.body.appendChild(lightbox);

const lightboxImg = document.getElementById("lightboxImg");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const closeLightbox = document.getElementById("closeLightbox");

function openLightbox(index) {
    currentIndex = index;
    updateLightbox();
    lightbox.classList.add("show");
}

function updateLightbox() {
    lightboxImg.src = currentImages[currentIndex];
}

prevBtn.onclick = () => {
    currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
    updateLightbox();
};
nextBtn.onclick = () => {
    currentIndex = (currentIndex + 1) % currentImages.length;
    updateLightbox();
};
closeLightbox.onclick = () => lightbox.classList.remove("show");

// -------------------------
// 🔟 Filtro búsqueda
// -------------------------
searchInput.addEventListener('input', () => {
    const query = quitarAcentos(searchInput.value.toLowerCase());
    const filteredSalones = salones.filter(s =>
        quitarAcentos(s.nombre.toLowerCase()).includes(query) ||
        quitarAcentos(s.direccion.toLowerCase()).includes(query)
    );
    renderList(filteredSalones);
});

// =======================================
// 🧱 PANEL ADMINISTRADOR - GESTIÓN SALONES
// =======================================
function mostrarPanelAdmin() {
  const adminPanel = document.getElementById('adminPanel');
  const tablaBody = document.querySelector('#tablaSalones tbody');
  const btnAddSalon = document.getElementById('btnAddSalon');
  const modalSalon = document.getElementById('modalSalon');
  const closeModalSalon = document.getElementById('closeModalSalon');
  const formSalon = document.getElementById('formSalon');
  const modalTitulo = document.getElementById('modalSalonTitulo');

  adminPanel.classList.remove('hidden'); // 🔹 muestra la tabla y botones

  // Cargar salones desde salones.json o arreglo global
  tablaBody.innerHTML = '';
  salones.forEach((s) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${s.id}</td>
      <td>${s.nombre}</td>
      <td>${s.telefono}</td>
      <td>
        <button class="btn" onclick="editarSalon(${s.id})">✏️ Editar</button>
        <button class="btn" onclick="eliminarSalon(${s.id})">🗑️ Eliminar</button>
      </td>
    `;
    tablaBody.appendChild(tr);
  });

  // ➕ Botón para abrir modal de nuevo salón
  btnAddSalon.onclick = () => {
    formSalon.reset();
    document.getElementById('salonId').value = '';
    modalTitulo.textContent = 'Agregar Salón';
    modalSalon.classList.remove('hidden');
  };

  // ❌ Cerrar modal
  closeModalSalon.onclick = () => modalSalon.classList.add('hidden');

  // 💾 Guardar salón (nuevo o editado)
  formSalon.onsubmit = async (e) => {
  e.preventDefault();
  const id = document.getElementById('salonId').value;
  const nuevoSalon = {
    id: id ? parseInt(id) : undefined,
    nombre: document.getElementById('salonNombre').value,
    telefono: document.getElementById('salonTelefono').value,
    imagen: document.getElementById('salonImagen').value,
    maps: document.getElementById('salonMaps').value
  };

  const resp = await fetch("guardar_salon.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(nuevoSalon)
  });

  const result = await resp.json();
  alert(result.mensaje);

  modalSalon.classList.add("hidden");

  // recargar salones desde el JSON
  loadSalones();
};
}

// ✏️ Editar salón
function editarSalon(id) {
  const s = salones.find(x => x.id === id);
  if (!s) return alert('❌ No se encontró el salón.');

  document.getElementById('salonId').value = s.id;
  document.getElementById('salonNombre').value = s.nombre;
  document.getElementById('salonTelefono').value = s.telefono;
  document.getElementById('salonImagen').value = s.imagen;
  document.getElementById('salonMaps').value = s.maps;

  document.getElementById('modalSalonTitulo').textContent = 'Editar Salón';
  document.getElementById('modalSalon').classList.remove('hidden');
}

// 🗑️ Eliminar salón
function eliminarSalon(id) {
  if (confirm('¿Seguro que quieres eliminar este salón?')) {
    const index = salones.findIndex(s => s.id === id);
    if (index !== -1) {
      salones.splice(index, 1);
      alert('🗑️ Salón eliminado correctamente.');
      mostrarPanelAdmin(); // recarga
    }
  }
}



// -------------------------
// 1️⃣1️⃣ Inicializar
// -------------------------
loadSalones();
