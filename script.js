const form = document.getElementById('form-agregar');
const input = document.getElementById('input-producto');
const listaUI = document.getElementById('lista-productos');
const panelFaltantes = document.getElementById('panel-faltantes');
const listaFaltantesUI = document.getElementById('lista-faltantes');
const contadorFaltantes = document.getElementById('contador-faltantes');
const btnReiniciar = document.getElementById('btn-reiniciar');
const btnCopiar = document.getElementById('btn-copiar');

// Cargar datos guardados en el celular
let productos = JSON.parse(localStorage.getItem('inventario_vitrinas')) || [];

function guardarYRenderizar() {
  localStorage.setItem('inventario_vitrinas', JSON.stringify(productos));
  renderizar();
}

function renderizar() {
  listaUI.innerHTML = '';
  listaFaltantesUI.innerHTML = '';
  let faltantes = [];

  productos.forEach((prod, index) => {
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

    if (prod.estado === 'falta') {
      faltantes.push(prod.nombre);
    }
  });

  // Mostrar resumen si hay faltantes
  if (faltantes.length > 0) {
    panelFaltantes.classList.remove('oculto');
    contadorFaltantes.textContent = faltantes.length;
    faltantes.forEach(nombre => {
      const li = document.createElement('li');
      li.textContent = nombre;
      listaFaltantesUI.appendChild(li);
    });
  } else {
    panelFaltantes.classList.add('oculto');
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = input.value.trim();
  if (!nombre) return;

  productos.push({ nombre: nombre, estado: 'pendiente' });
  input.value = '';
  guardarYRenderizar();
});

window.cambiarEstado = (index, nuevoEstado) => {
  // Si toca el mismo botón, lo devuelve a pendiente
  if (productos[index].estado === nuevoEstado) {
    productos[index].estado = 'pendiente';
  } else {
    productos[index].estado = nuevoEstado;
  }
  guardarYRenderizar();
};

window.eliminarProducto = (index) => {
  if (confirm('¿Borrar este producto de la lista fija?')) {
    productos.splice(index, 1);
    guardarYRenderizar();
  }
};

// Limpia los chulos y equis para el chequeo del día siguiente sin borrar los productos
btnReiniciar.addEventListener('click', () => {
  if (confirm('¿Limpiar las marcas para empezar el chequeo de hoy?')) {
    productos = productos.map(p => ({ ...p, estado: 'pendiente' }));
    guardarYRenderizar();
  }
});

// Copia los faltantes para mandarlos por WhatsApp a bodega
btnCopiar.addEventListener('click', () => {
  const faltantes = productos.filter(p => p.estado === 'falta').map(p => `- ${p.nombre}`);
  const texto = `📋 *Faltantes en Vitrina:*\n${faltantes.join('\n')}`;
  navigator.clipboard.writeText(texto).then(() => {
    alert('¡Lista copiada! Ya la puedes pegar en WhatsApp.');
  });
});

renderizar();
