if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Elementos Pantalla 1
const vistaRevision = document.getElementById('vista-revision');
const form = document.getElementById('form-agregar');
const inputProducto = document.getElementById('input-producto');
const btnSoloPendientes = document.getElementById('btn-solo-pendientes');
const inputBuscar = document.getElementById('input-buscar');
const btnLimpiarBusqueda = document.getElementById('btn-limpiar-busqueda');
const listaUI = document.getElementById('lista-productos');
const badgeRondas = document.getElementById('badge-rondas');
const badgeTotal = document.getElementById('badge-total');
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

// Cargar catálogo desde productos.js si aún no existe en memoria
function cargarProductosIniciales() {
  const guardados = localStorage.getItem('inventario_seinpa_v1');
  if (guardados) {
    return JSON.parse(guardados);
  }
  if (typeof CATALOGO_BASE === 'undefined') return [];

  return CATALOGO_BASE.trim().split('\n').map(linea => {
    const partes = linea.split('|');
    return {
      ref: partes[0] ? partes[0].trim() : '',
      nombre: partes[1] ? partes[1].trim() : linea.trim(),
      estado: 'pendiente'
    };
  });
}

let productos = cargarProductosIniciales();
let rondasHoy = parseInt(localStorage.getItem('rondas_seinpa')) || 0;
let filtroBusqueda = '';
let soloPendientes = false;

function guardarYRenderizar() {
  localStorage.setItem('inventario_seinpa_v1', JSON.stringify(productos));
  localStorage.setItem('rondas_seinpa', rondasHoy.toString());
  if (badgeRondas) badgeRondas.textContent = `Revisiones hoy: ${rondasHoy}`;
  if (badgeTotal) badgeTotal.textContent = `${productos.length} productos`;
  renderizarLista();
}

function renderizarLista() {
  listaUI.innerHTML = '';
  const fragment = document.createDocumentFragment();
  let mostrados = 0;

  for (let i = 0; i < productos.length; i++) {
    const prod = productos[i];

    if (soloPendientes && prod.estado !== 'pendiente') continue;

    if (filtroBusqueda) {
      const textoCompleto = `${prod.ref} ${prod.nombre}`.toLowerCase();
      if (!textoCompleto.includes(filtroBusqueda)) continue;
    }

    const li = document.createElement('li');
    li.className = `item-producto ${prod.estado}`;

    const refHtml = prod.ref ? `<span class="ref-producto">Ref: ${prod.ref}</span>` : '';

    li.innerHTML = `
      <div class="info-producto">
        ${refHtml}
        <span class="nombre-producto">${prod.nombre}</span>
      </div>
      <div class="acciones">
        <button class="btn-estado btn-ok ${prod.estado === 'ok' ? 'activo' : ''}" onclick="cambiarEstado(${i}, 'ok')">✓</button>
        <button class="btn-estado btn-falta ${prod.estado === 'falta' ? 'activo' : ''}" onclick="cambiarEstado(${i}, 'falta')">✕</button>
        <button class="btn-borrar" onclick="eliminarProducto(${i})">🗑</button>
      </div>
    `;
    fragment.appendChild(li);
    mostrados++;

    // Limita a 150 visibles si no hay búsqueda para que el celular vuele
    if (!filtroBusqueda && !soloPendientes && mostrados >= 150) {
      break;
    }
  }

  listaUI.appendChild(fragment);

  if (!filtroBusqueda && !soloPendientes && productos.length > 150) {
    const aviso = document.createElement('li');
    aviso.className = 'aviso-mas';
    aviso.textContent = `Mostrando 150 de ${productos.length} productos. Usa el buscador arriba para encontrar cualquiera al instante.`;
    listaUI.appendChild(aviso);
  }
}

btnSoloPendientes.addEventListener('click', () => {
  soloPendientes = !soloPendientes;
  btnSoloPendientes.classList.toggle('activo', soloPendientes);
  renderizarLista();
});

inputBuscar.addEventListener('input', (e) => {
  filtroBusqueda = e.target.value.trim().toLowerCase();
  btnLimpiarBusqueda.classList.toggle('oculto', !filtroBusqueda);
  renderizarLista();
});

btnLimpiarBusqueda.addEventListener('click', () => {
  inputBuscar.value = '';
  filtroBusqueda = '';
  btnLimpiarBusqueda.classList.add('oculto');
  renderizarLista();
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = inputProducto.value.trim();
  if (!texto) return;

  productos.unshift({
    ref: '',
    nombre: texto,
    estado: 'pendiente'
  });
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
  if (confirm(`¿Eliminar "${productos[index].nombre}" de la lista?`)) {
    productos.splice(index, 1);
    guardarYRenderizar();
  }
};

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
      const refTxt = prod.ref ? `[${prod.ref}] ` : '';
      li.textContent = `${refTxt}${prod.nombre}`;
      listaFaltantesUI.appendChild(li);
    });
  }

  vistaRevision.classList.add('oculto');
  vistaResumen.classList.remove('oculto');
  window.scrollTo(0, 0);
});

btnVolver.addEventListener('click', () => {
  if (rondasHoy > 0) rondasHoy -= 1;
  guardarYRenderizar();
  vistaResumen.classList.add('oculto');
  vistaRevision.classList.remove('oculto');
});

btnOtraRevision.addEventListener('click', () => {
  vistaResumen.classList.add('oculto');
  vistaRevision.classList.remove('oculto');
  window.scrollTo(0, 0);
});

btnCopiar.addEventListener('click', () => {
  const faltantes = productos.filter(p => p.estado === 'falta').map(p => {
    const refTxt = p.ref ? `[${p.ref}] ` : '';
    return `- ${refTxt}${p.nombre}`;
  });
  const texto = `📋 *Faltantes en Inventario (Revisión #${rondasHoy}):*\n${faltantes.join('\n')}`;
  navigator.clipboard.writeText(texto).then(() => {
    alert('¡Lista copiada! Ya la puedes pegar en WhatsApp.');
  });
});

btnFinalizarDia.addEventListener('click', () => {
  if (confirm('¿Cerrar el conteo de hoy y dejar la lista limpia para mañana?')) {
    productos = productos.map(p => ({ ...p, estado: 'pendiente' }));
    rondasHoy = 0;
    soloPendientes = false;
    btnSoloPendientes.classList.remove('activo');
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
