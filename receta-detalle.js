// Verificar si el usuario está logueado
document.addEventListener('DOMContentLoaded', function() {
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    if (!usuario) {
        window.location.href = 'index.html';
        return;
    }

    // Mostrar nombre de usuario
    document.getElementById('user-name').textContent = usuario.nombre;

    // Configurar cerrar sesión
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        localStorage.removeItem('usuario');
        window.location.href = 'index.html';
    });

    // Cargar los datos de la receta
    cargarReceta();
});

function cargarReceta() {
    console.log('Cargando receta...');
    
    // Obtener el índice de la receta de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const recetaIndex = parseInt(urlParams.get('id'));
    
    console.log('Índice de receta:', recetaIndex);
    
    if (isNaN(recetaIndex)) {
        mostrarError('Receta no encontrada - ID inválido');
        return;
    }

    // Obtener las recetas del localStorage (sin función por defecto)
    const recetas = JSON.parse(localStorage.getItem('recetas'));
    console.log('Total de recetas en localStorage:', recetas ? recetas.length : 0);
    console.log('Recetas encontradas:', recetas);
    
    if (!recetas || recetaIndex < 0 || recetaIndex >= recetas.length) {
        mostrarError('Receta no encontrada - Índice fuera de rango');
        return;
    }

    mostrarReceta(recetas[recetaIndex]);
}

function mostrarReceta(receta) {
    console.log('Mostrando receta:', receta);
    
    // Ocultar loading
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'none';
    }
    
    const container = document.querySelector('.recipe-detail-container');
    
    // Crear el HTML de la receta
    container.innerHTML = `
        <div class="recipe-detail">
            <div class="recipe-header">
                <button class="btn btn-outline" onclick="window.history.back()">
                    <i class="fas fa-arrow-left"></i>
                    Volver
                </button>
                <h1 id="recipe-title">${receta.nombre}</h1>
                <p class="recipe-description" id="recipe-description">${receta.descripcion}</p>
            </div>
            
            <div class="recipe-content">
                <div class="recipe-image-section">
                    <img id="recipe-image" src="${receta.imagen || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'}" 
                         alt="${receta.nombre}" 
                         onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">
                    
                    <div class="recipe-meta">
                        <div class="meta-item">
                            <i class="fas fa-dollar-sign"></i>
                            <span>Precio: $<span id="recipe-price">${receta.precio}</span></span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-clock"></i>
                            <span>Tiempo: <span id="recipe-time">${receta.tiempo || '15-20 min'}</span></span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-fire"></i>
                            <span>Calorías: <span id="recipe-calories">${receta.calorias || '350-450 cal'}</span></span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-users"></i>
                            <span>Porciones: <span id="recipe-servings">${receta.servings || '2 personas'}</span></span>
                        </div>
                    </div>
                    
                    <div class="recipe-actions">
                        <button class="btn btn-primary" onclick="agregarAlCarrito()">
                            <i class="fas fa-shopping-cart"></i>
                            Agregar al Carrito
                        </button>
                        <button class="btn btn-secondary" onclick="descargarPDFDesdeDetalle()">
                            <i class="fas fa-file-pdf"></i>
                            Descargar PDF
                        </button>
                    </div>
                </div>
                
                <div class="recipe-details">
                    <div class="ingredients-section">
                        <h2><i class="fas fa-list"></i> Ingredientes</h2>
                        <ul id="ingredients-list">
                            ${receta.ingredientes && receta.ingredientes.length > 0 ? 
                                receta.ingredientes.map(ingrediente => `<li>${ingrediente}</li>`).join('') : 
                                '<li>No hay ingredientes especificados</li>'}
                        </ul>
                    </div>
                    
                    <div class="steps-section">
                        <h2><i class="fas fa-list-ol"></i> Preparación</h2>
                        <ol id="steps-list">
                            ${receta.pasos && receta.pasos.length > 0 ? 
                                receta.pasos.map((paso, index) => `<li>${paso}</li>`).join('') : 
                                '<li>No hay pasos de preparación especificados</li>'}
                        </ol>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ELIMINAR COMPLETAMENTE la función obtenerRecetasPorDefecto de este archivo
// Ya no la necesitamos aquí porque usamos las recetas del localStorage

function mostrarError(mensaje) {
    console.error('Error:', mensaje);
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'none';
    }
    
    document.querySelector('.recipe-detail-container').innerHTML = `
        <div class="error-state">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>${mensaje}</h3>
            <p>La receta que buscas no está disponible.</p>
            <button class="btn btn-primary" onclick="window.location.href = 'principal.html#recetario';">
                <i class="fas fa-arrow-left"></i>
                VOLVER AL RECETARIO
            </button>
        </div>
    `;
}

function agregarAlCarrito() {
    const urlParams = new URLSearchParams(window.location.search);
    const recetaIndex = parseInt(urlParams.get('id'));
    const recetas = JSON.parse(localStorage.getItem('recetas'));
    
    if (recetas && recetaIndex >= 0 && recetaIndex < recetas.length) {
        const receta = recetas[recetaIndex];
        
        // Obtener carrito existente
        const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
        
        // Verificar si ya existe en el carrito
        const existe = carrito.find(item => item.nombre === receta.nombre);
        
        if (existe) {
            existe.cantidad += 1;
        } else {
            carrito.push({
                ...receta,
                cantidad: 1,
                id: Date.now() // ID único
            });
        }
        
        localStorage.setItem('carrito', JSON.stringify(carrito));
        mostrarMensaje(`"${receta.nombre}" agregado al carrito`, 'success');
    } else {
        mostrarMensaje('Error al agregar al carrito', 'error');
    }
}

function descargarPDFDesdeDetalle() {
    const urlParams = new URLSearchParams(window.location.search);
    const recetaIndex = parseInt(urlParams.get('id'));
    
    // Usar la función global descargarPDF del dashboard
    if (typeof descargarPDF === 'function') {
        descargarPDF(recetaIndex);
    } else {
        mostrarMensaje('Error: Función de PDF no disponible', 'error');
    }
}

function mostrarMensaje(mensaje, tipo) {
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = `mensaje-flotante ${tipo}`;
    mensajeDiv.innerHTML = `
        <i class="fas fa-${tipo === 'success' ? 'check' : 'exclamation-triangle'}"></i>
        <span>${mensaje}</span>
    `;

    // Estilos básicos para el mensaje
    mensajeDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: bold;
        z-index: 1000;
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 300px;
        background-color: ${tipo === 'success' ? '#4CAF50' : '#f44336'};
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
    `;

    document.body.appendChild(mensajeDiv);

    setTimeout(() => mensajeDiv.classList.add('show'), 100);
    setTimeout(() => {
        mensajeDiv.classList.remove('show');
        setTimeout(() => mensajeDiv.remove(), 300);
    }, 3000);
}