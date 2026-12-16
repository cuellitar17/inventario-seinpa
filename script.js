// Elementos Pantalla 1
const vistaRevision = document.getElementById('vista-revision');
const form = document.getElementById('form-agregar');
const inputProducto = document.getElementById('input-producto');
const inputBuscar = document.getElementById('input-buscar');
const btnLimpiarBusqueda = document.getElementById('btn-limpiar-busqueda');
const listaUI = document.getElementById('lista-productos');
const badgeRondas = document.getElementById('badge-rondas');
const btnFinalizarRevision = document.getElementById('btn-finalizar-revision');

// Elementos Pantalla 2
const vistaResumen = document.getElementById('vista-resumen');
const btnVolver = document.getElementById('btn-volver');
const listaFaltantesUI = document.getElementById('lista-faltantes');
const contadorFaltantes = document.getElementById('contador-faltantes');
const mensajeTodoOk = document.getElementById('mensaje-todo-ok');
const btnCopiar = document.getElementById('btn-copiar');
const btnOtraRevision = document.getElementById('btn-otra-revision');
const btnFinalizarDia = document.getElementById('btn-finalizar-dia');

// Modal Día Terminado
const modalDiaTerminado = document.getElementById('modal-dia-terminado');
const btnCerrarModal = document.getElementById('btn-cerrar-modal');

// Datos guardados en el celular
let productos = JSON.parse(localStorage.getItem('inventario_vitrinas')) || [];
let rondasHoy = parseInt(localStorage.getItem('rondas_vitrinas')) || 0;
let filtroBusqueda = '';

function guardarYRenderizar() {
  localStorage.setItem('inventario_vitrinas', JSON.stringify(productos));
  localStorage.setItem('rondas_vitrinas', rondasHoy.toString());
  badgeRondas.textContent = `Revisiones hoy: ${rondasHoy}`;
  renderizarLista();
}

function renderizarLista() {
  listaUI.innerHTML = '';

  productos.forEach((prod, index) => {
    // Filtrar por el buscador si hay texto escrito
    if (filtroBusqueda && !prod.nombre.toLowerCase().includes(filtroBusqueda)) {
      return;
    }

    const li = document.createElement('li');
    li.className = `item-producto ${prod.estado}`;

    li.innerHTML = `
      <span class="nombre-producto">${prod.nombre}</span>
      <div class="acciones">
        <button class="btn-estado btn-ok ${prod.estado === 'ok' ? 'activo' : ''}" onclick="cambiarEstado(${index}, 'ok')">✓</button>
        <button class="btn-estado btn-falta ${prod.estado === 'falta' ? 'activo' : ''}" onclick="cambiarEstado(${index}, 'falta')">✕</button>
        <button class="btn-borrar" onclick="eliminarProducto(${index})">🗑</button>
      </div>
    `;
    listaUI.appendChild(li);
  });
}

// Buscador en tiempo real
inputBuscar.addEventListener('input', (e) => {
  filtroBusqueda = e.target.value.trim().toLowerCase();
  if (filtroBusqueda) {
    btnLimpiarBusqueda.classList.remove('oculto');
  } else {
    btnLimpiarBusqueda.classList.add('oculto');
  }
  renderizarLista();
});

btnLimpiarBusqueda.addEventListener('click', () => {
  inputBuscar.value = '';
  filtroBusqueda = '';
  btnLimpiarBusqueda.classList.add('oculto');
  renderizarLista();
});

// Agregar producto
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = inputProducto.value.trim();
  if (!nombre) return;

  productos.push({ nombre: nombre, estado: 'pendiente' });
  inputProducto.value = '';
  guardarYRenderizar();
});

window.cambiarEstado = (index, nuevoEstado) => {
  if (productos[index].estado === nuevoEstado) {
    productos[index].estado = 'pendiente';
  } else {
    productos[index].estado = nuevoEstado;
  }
  guardarYRenderizar();
};

window.eliminarProducto = (index) => {
  if (confirm('¿Eliminar este producto permanentemente de la lista?')) {
    productos.splice(index, 1);
    guardarYRenderizar();
  }
};

// Ir a Pantalla 2: Revisión Finalizada
btnFinalizarRevision.addEventListener('click', () => {
  rondasHoy += 1;
  guardarYRenderizar();

  const faltantes = productos.filter(p => p.estado === 'falta');
  contadorFaltantes.textContent = faltantes.length;
  listaFaltantesUI.innerHTML = '';

  if (faltantes.length === 0) {
    mensajeTodoOk.classList.remove('oculto');
    btnCopiar.classList.add('oculto');
  } else {
    mensajeTodoOk.classList.add('oculto');
    btnCopiar.classList.remove('oculto');
    faltantes.forEach(prod => {
      const li = document.createElement('li');
      li.textContent = prod.nombre;
      listaFaltantesUI.appendChild(li);
    });
  }

  vistaRevision.classList.add('oculto');
  vistaResumen.classList.remove('oculto');
  window.scrollTo(0, 0);
});

// Volver a corregir algo en la misma revisión
btnVolver.addEventListener('click', () => {
  if (rondasHoy > 0) rondasHoy -= 1;
  guardarYRenderizar();
  vistaResumen.classList.add('oculto');
  vistaRevision.classList.remove('oculto');
});

// Hacer otra revisión en el mismo día (mantiene lo que ya estaba marcado o permite seguir)
btnOtraRevision.addEventListener('click', () => {
  vistaResumen.classList.add('oculto');
  vistaRevision.classList.remove('oculto');
  window.scrollTo(0, 0);
});

// Copiar faltantes para WhatsApp
btnCopiar.addEventListener('click', () => {
  const faltantes = productos.filter(p => p.estado === 'falta').map(p => `- ${p.nombre}`);
  const texto = `📋 *Faltantes en Vitrina (Revisión #${rondasHoy}):*\n${faltantes.join('\n')}`;
  navigator.clipboard.writeText(texto).then(() => {
    alert('¡Lista copiada! Ya la puedes pegar en WhatsApp.');
  });
});

// Finalizar conteo del día (limpia chulos/equis, reinicia rondas y deja listo para mañana)
btnFinalizarDia.addEventListener('click', () => {
  if (confirm('¿Cerrar el conteo de hoy y dejar la lista limpia para mañana?')) {
    productos = productos.map(p => ({ ...p, estado: 'pendiente' }));
    rondasHoy = 0;
    guardarYRenderizar();

    vistaResumen.classList.add('oculto');
    vistaRevision.classList.remove('oculto');
    modalDiaTerminado.classList.remove('oculto');
  }
});

btnCerrarModal.addEventListener('click', () => {
  modalDiaTerminado.classList.add('oculto');
});

guardarYRenderizar();
