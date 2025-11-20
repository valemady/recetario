// Verificar si el usuario está logueado
document.addEventListener('DOMContentLoaded', function() {
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    if (!usuario) {
        window.location.href = 'index.html';
        return;
    }

    // Mostrar nombre de usuario
    document.getElementById('user-name').textContent = usuario.nombre;

    // Mostrar estadísticas solo si es administrador
    if (usuario.email === 'admin@sabores.com') {
        document.getElementById('admin-stats').style.display = 'block';
        document.getElementById('agregar-receta').style.display = 'flex';
        cargarRecetasPopulares();
        actualizarEstadisticasRecetario();
        
        // Agregar botón de reset para admin
        const header = document.querySelector('.header-title');
        if (header) {
            const resetBtn = document.createElement('button');
            resetBtn.className = 'btn btn-warning';
            resetBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Resetear Recetas';
            resetBtn.onclick = resetearRecetas;
            resetBtn.style.marginLeft = '10px';
            header.appendChild(resetBtn);
        }
    }

    // Configurar cerrar sesión
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        localStorage.removeItem('usuario');
        window.location.href = 'index.html';
    });

    // Inicializar el sistema
    inicializarNavegacion();
    inicializarModales();
    actualizarEstadisticasRecetario();
    
    // Cargar datos iniciales
    cargarRecetario();
    
    // Inicializar sistema de búsqueda
    inicializarBusqueda();
    inicializarBusquedaHero();
    
    // Inicializar sistema de libro de recetas
    inicializarLibroRecetas();
    
    // Agregar debug después de 1 segundo
    setTimeout(debugRecetas, 1000);
});

// FUNCIÓN PARA RESETEAR RECETAS
function resetearRecetas() {
    if (confirm('¿Estás seguro de que quieres resetear todas las recetas a las versiones actuales del código?')) {
        localStorage.removeItem('recetas');
        mostrarMensaje('Recetas reseteadas correctamente', 'success');
        setTimeout(() => {
            location.reload();
        }, 1000);
    }
}

// NUEVA FUNCIÓN: Cargar recetas populares (solo admin)
function cargarRecetasPopulares() {
    const recetas = JSON.parse(localStorage.getItem('recetas')) || [];
    const recetasPopularesGrid = document.getElementById('recetas-populares');
    
    // Ordenar recetas por visitas (simulado)
    const recetasOrdenadas = [...recetas].sort((a, b) => {
        const visitasA = a.visitas || 0;
        const visitasB = b.visitas || 0;
        return visitasB - visitasA;
    }).slice(0, 6); // Top 6 recetas

    if (recetasOrdenadas.length === 0) {
        recetasPopularesGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-line"></i>
                <h3>No hay datos de visitas</h3>
                <p>Las recetas aparecerán aquí según su popularidad</p>
            </div>
        `;
        return;
    }

    recetasPopularesGrid.innerHTML = recetasOrdenadas.map((receta, index) => {
        // Encontrar el índice real en el array original
        const realIndex = recetas.findIndex(r => r.nombre === receta.nombre);
        
        return `
        <div class="recipe-card">
            <div class="recipe-image">
                <img src="${receta.imagen}" alt="${receta.nombre}" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80'">
                <div class="recipe-popularity">
                    <i class="fas fa-fire"></i>
                    ${receta.visitas || 0} visitas
                </div>
                <div class="recipe-status ${receta.activa ? 'active' : 'inactive'}">
                    ${receta.activa ? 'ACTIVA' : 'OCULTA'}
                </div>
            </div>
            <div class="recipe-content">
                <h3 onclick="verRecetaCompleta(${realIndex})" style="cursor: pointer; color: var(--primary-color); text-decoration: underline;">
                    ${receta.nombre}
                </h3>
                <p class="recipe-description">${receta.descripcion}</p>
                
                <div class="recipe-meta">
                    <span><i class="fas fa-eye"></i> ${receta.visitas || 0} visitas</span>
                    <span><i class="fas fa-download"></i> ${receta.descargas || 0} descargas</span>
                </div>

                <div class="recipe-actions">
                    <button class="btn btn-sm btn-info" onclick="descargarPDF(${realIndex})">
                        <i class="fas fa-file-pdf"></i> DESCARGAR PDF
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="verRecetaCompleta(${realIndex})">
                        <i class="fas fa-eye"></i> VER COMPLETA
                    </button>
                </div>
            </div>
        </div>
        `;
    }).join('');
}

// NUEVA FUNCIÓN: Actualizar estadísticas del recetario
function actualizarEstadisticasRecetario() {
    const recetas = JSON.parse(localStorage.getItem('recetas')) || [];
    
    // Calcular métricas
    const totalRecetas = recetas.length;
    const totalVisitas = recetas.reduce((sum, receta) => sum + (receta.visitas || 0), 0);
    const totalDescargas = recetas.reduce((sum, receta) => sum + (receta.descargas || 0), 0);
    
    // Actualizar UI
    const totalRecetasElem = document.getElementById('total-recetas');
    const recetasVisitadasElem = document.getElementById('recetas-visitadas');
    const descargasPdfElem = document.getElementById('descargas-pdf');
    
    if (totalRecetasElem) totalRecetasElem.textContent = totalRecetas;
    if (recetasVisitadasElem) recetasVisitadasElem.textContent = totalVisitas;
    if (descargasPdfElem) descargasPdfElem.textContent = totalDescargas;
}

// SISTEMA DE BÚSQUEDA
function inicializarBusqueda() {
    const searchInput = document.getElementById('search-recipes');
    const clearSearchBtn = document.getElementById('clear-search');

    if (!searchInput) return;

    // Búsqueda en tiempo real
    searchInput.addEventListener('input', (e) => {
        realizarBusqueda(e.target.value);
    });

    // Limpiar búsqueda
    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', () => {
            searchInput.value = '';
            searchInput.focus();
            realizarBusqueda('');
        });
    }

    // Tecla Escape para limpiar
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            searchInput.value = '';
            realizarBusqueda('');
            searchInput.blur();
        }
    });
}

// NUEVA FUNCIÓN: Inicializar búsqueda del hero
function inicializarBusquedaHero() {
    const heroSearchInput = document.getElementById('hero-search');
    const heroSearchBtn = document.querySelector('.hero-search-btn');

    if (heroSearchInput && heroSearchBtn) {
        // Buscar al hacer click en el botón
        heroSearchBtn.addEventListener('click', function() {
            const searchTerm = heroSearchInput.value.trim();
            if (searchTerm) {
                // Cambiar a sección recetario y realizar búsqueda
                cambiarSeccion('recetario');
                setTimeout(() => {
                    const searchInput = document.getElementById('search-recipes');
                    if (searchInput) {
                        searchInput.value = searchTerm;
                        realizarBusqueda(searchTerm);
                        searchInput.focus();
                    }
                }, 500);
            }
        });

        // Buscar al presionar Enter
        heroSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                heroSearchBtn.click();
            }
        });
    }
}

function realizarBusqueda(searchTerm) {
    const clearSearchBtn = document.getElementById('clear-search');
    const recetas = JSON.parse(localStorage.getItem('recetas')) || [];

    // Mostrar/ocultar botón de limpiar
    if (clearSearchBtn) {
        clearSearchBtn.style.display = searchTerm.trim() ? 'flex' : 'none';
    }

    // Filtrar recetas
    let filteredRecipes = filtrarRecetas(recetas, searchTerm);
    
    // Mostrar resultados
    mostrarResultadosBusqueda(filteredRecipes, searchTerm);
}

function filtrarRecetas(recipes, searchTerm) {
    if (!searchTerm.trim()) {
        return recipes;
    }

    const searchLower = searchTerm.toLowerCase().trim();
    
    return recipes.filter(recipe => {
        // Búsqueda en nombre
        if (recipe.nombre.toLowerCase().includes(searchLower)) {
            return true;
        }

        // Búsqueda en descripción
        if (recipe.descripcion.toLowerCase().includes(searchLower)) {
            return true;
        }

        // Búsqueda en ingredientes
        if (recipe.ingredientes && recipe.ingredientes.some(ingrediente => 
            ingrediente.toLowerCase().includes(searchLower))) {
            return true;
        }

        return false;
    });
}

function mostrarResultadosBusqueda(recipes, searchTerm) {
    const recipesGrid = document.getElementById('recipes-grid');

    if (recipes.length === 0 && searchTerm.trim()) {
        mostrarSinResultados(searchTerm);
        return;
    }

    // Renderizar recetas filtradas
    renderizarRecetasFiltradas(recipes, searchTerm);
    
    // Mostrar contador de resultados si hay búsqueda
    if (searchTerm.trim()) {
        mostrarContadorResultados(recipes.length, searchTerm);
    }
}

function renderizarRecetasFiltradas(recipes, searchTerm) {
    const recipesGrid = document.getElementById('recipes-grid');
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const esAdmin = usuario && usuario.email === 'admin@sabores.com';
    const allRecipes = JSON.parse(localStorage.getItem('recetas')) || [];

    // Si no hay búsqueda, cargar recetario normal
    if (!searchTerm.trim()) {
        cargarRecetario();
        return;
    }

    recipesGrid.innerHTML = recipes.map((receta) => {
        // Encontrar el índice real en el array original
        const realIndex = allRecipes.findIndex(r => r.nombre === receta.nombre);
        
        return `
        <div class="recipe-card ${searchTerm.trim() ? 'search-highlight' : ''}">
            <div class="recipe-image">
                <img src="${receta.imagen}" alt="${receta.nombre}" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80'">
                <div class="recipe-status ${receta.activa ? 'active' : 'inactive'}">
                    ${receta.activa ? 'ACTIVA' : 'OCULTA'}
                </div>
            </div>
            <div class="recipe-content">
                <h3 onclick="verRecetaCompleta(${realIndex})" style="cursor: pointer; color: var(--primary-color); text-decoration: underline;">
                    ${receta.nombre}
                </h3>
                <p class="recipe-description">${receta.descripcion}</p>
                <div class="recipe-price">$${receta.precio}</div>
                
                <div class="recipe-details-preview">
                    <div class="ingredients-preview">
                        <h4>Ingredientes Principales</h4>
                        <ul>
                            ${receta.ingredientes.slice(0, 3).map(ing => `<li>${ing}</li>`).join('')}
                            ${receta.ingredientes.length > 3 ? `<li>... y ${receta.ingredientes.length - 3} más</li>` : ''}
                        </ul>
                    </div>
                </div>

                ${esAdmin ? `
                <div class="recipe-actions">
                    <button class="btn btn-sm ${receta.activa ? 'btn-warning' : 'btn-success'}" onclick="toggleReceta(${realIndex})">
                        <i class="fas fa-toggle-${receta.activa ? 'on' : 'off'}"></i>
                        ${receta.activa ? 'OCULTAR' : 'MOSTRAR'}
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="editarReceta(${realIndex})">
                        <i class="fas fa-edit"></i> EDITAR
                    </button>
                    <button class="btn btn-sm btn-info" onclick="descargarPDF(${realIndex})">
                        <i class="fas fa-file-pdf"></i> PDF
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarReceta(${realIndex})">
                        <i class="fas fa-trash"></i> ELIMINAR
                    </button>
                </div>
                ` : `
                <div class="recipe-actions">
                    <button class="btn btn-sm btn-info" onclick="descargarPDF(${realIndex})">
                        <i class="fas fa-file-pdf"></i> DESCARGAR PDF
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="verRecetaCompleta(${realIndex})">
                        <i class="fas fa-eye"></i> VER COMPLETA
                    </button>
                </div>
                `}
            </div>
        </div>
        `;
    }).join('');
}

function mostrarSinResultados(searchTerm) {
    const recipesGrid = document.getElementById('recipes-grid');
    recipesGrid.innerHTML = `
        <div class="empty-state search-empty">
            <i class="fas fa-search"></i>
            <h3>No se encontraron recetas</h3>
            <p>No hay resultados para "<strong>${searchTerm}</strong>"</p>
            <button class="btn btn-primary" onclick="document.getElementById('search-recipes').value = ''; realizarBusqueda('');">
                <i class="fas fa-times"></i>
                Limpiar búsqueda
            </button>
        </div>
    `;
}

function mostrarContadorResultados(count, searchTerm) {
    // Remover contador anterior si existe
    const existingCounter = document.querySelector('.search-results-count');
    if (existingCounter) {
        existingCounter.remove();
    }

    const counter = document.createElement('div');
    counter.className = 'search-results-count';
    counter.innerHTML = `
        <span>${count} receta${count !== 1 ? 's' : ''} encontrada${count !== 1 ? 's' : ''} para "<strong>${searchTerm}</strong>"</span>
    `;
    
    // Insertar después del search-container
    const searchContainer = document.querySelector('.search-container');
    if (searchContainer) {
        searchContainer.parentNode.insertBefore(counter, searchContainer.nextSibling);
    }
}

// Función global para cambiar sección
window.cambiarSeccion = function(seccion) {
    const menuItems = document.querySelectorAll('.menu-item');
    const contentSections = document.querySelectorAll('.content-section');

    menuItems.forEach(menu => menu.classList.remove('active'));
    contentSections.forEach(section => section.classList.remove('active'));

    document.querySelector(`.menu-item[data-section="${seccion}"]`).classList.add('active');
    document.getElementById(seccion).classList.add('active');

    // Solo cargar recetario cuando se cambie a esa sección
    if (seccion === 'recetario') {
        cargarRecetario();
    }
};

// Sistema de Navegación
function inicializarNavegacion() {
    const menuItems = document.querySelectorAll('.menu-item');

    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const targetSection = this.getAttribute('data-section');
            window.cambiarSeccion(targetSection);
        });
    });
}

// Cargar Recetario
function cargarRecetario() {
    const searchInput = document.getElementById('search-recipes');
    // Si hay una búsqueda activa, no recargar todo
    if (searchInput && searchInput.value.trim() !== '') {
        return;
    }

    const recipesGrid = document.getElementById('recipes-grid');
    const recetas = JSON.parse(localStorage.getItem('recetas')) || obtenerRecetasPorDefecto();
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const esAdmin = usuario && usuario.email === 'admin@sabores.com';

    console.log('=== CARGANDO RECETARIO ===');
    console.log('Total recetas:', recetas.length);
    console.log('Recetas:', recetas);

    if (recetas.length === 0) {
        recipesGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <h3>No hay recetas</h3>
                <p>${esAdmin ? 'Agrega la primera receta' : 'Próximamente más recetas'}</p>
            </div>
        `;
        return;
    }

    recipesGrid.innerHTML = recetas.map((receta, index) => {
        console.log(`Generando receta ${index}: ${receta.nombre}`);
        
        return `
        <div class="recipe-card">
            <div class="recipe-image">
                <img src="${receta.imagen}" alt="${receta.nombre}" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80'">
                <div class="recipe-status ${receta.activa ? 'active' : 'inactive'}">
                    ${receta.activa ? 'ACTIVA' : 'OCULTA'}
                </div>
            </div>
            <div class="recipe-content">
                <h3 onclick="verRecetaCompleta(${index})" style="cursor: pointer; color: var(--primary-color); text-decoration: underline;">
                    ${receta.nombre}
                </h3>
                <p class="recipe-description">${receta.descripcion}</p>
                <div class="recipe-price">$${receta.precio}</div>
                
                <div class="recipe-details-preview">
                    <div class="ingredients-preview">
                        <h4>Ingredientes Principales</h4>
                        <ul>
                            ${receta.ingredientes.slice(0, 3).map(ing => `<li>${ing}</li>`).join('')}
                            ${receta.ingredientes.length > 3 ? `<li>... y ${receta.ingredientes.length - 3} más</li>` : ''}
                        </ul>
                    </div>
                </div>

                ${esAdmin ? `
                <div class="recipe-actions">
                    <button class="btn btn-sm ${receta.activa ? 'btn-warning' : 'btn-success'}" onclick="toggleReceta(${index})">
                        <i class="fas fa-toggle-${receta.activa ? 'on' : 'off'}"></i>
                        ${receta.activa ? 'OCULTAR' : 'MOSTRAR'}
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="editarReceta(${index})">
                        <i class="fas fa-edit"></i> EDITAR
                    </button>
                    <button class="btn btn-sm btn-info" onclick="descargarPDF(${index})">
                        <i class="fas fa-file-pdf"></i> PDF
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarReceta(${index})">
                        <i class="fas fa-trash"></i> ELIMINAR
                    </button>
                </div>
                ` : `
                <div class="recipe-actions">
                    <button class="btn btn-sm btn-info" onclick="descargarPDF(${index})">
                        <i class="fas fa-file-pdf"></i> DESCARGAR PDF
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="verRecetaCompleta(${index})">
                        <i class="fas fa-eye"></i> VER COMPLETA
                    </button>
                </div>
                `}
            </div>
        </div>
        `;
    }).join('');
}

// FUNCIÓN MEJORADA PARA DESCARGAR PDF REAL CON IMAGEN
window.descargarPDF = async function(index) {
    const recetas = JSON.parse(localStorage.getItem('recetas')) || obtenerRecetasPorDefecto();
    const receta = recetas[index];
    
    if (!receta) {
        mostrarMensaje('Error: Receta no encontrada', 'error');
        return;
    }

    // Incrementar contador de descargas
    receta.descargas = (receta.descargas || 0) + 1;
    localStorage.setItem('recetas', JSON.stringify(recetas));
    
    // Actualizar estadísticas si es admin
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    if (usuario.email === 'admin@sabores.com') {
        actualizarEstadisticasRecetario();
    }

    try {
        // Mostrar mensaje de carga
        mostrarMensaje('Generando PDF...', 'info');
        
        // Crear contenido HTML para el PDF
        const pdfContent = document.createElement('div');
        pdfContent.style.cssText = `
            position: fixed;
            left: -9999px;
            top: -9999px;
            width: 800px;
            padding: 40px;
            background: white;
            color: #2c3e50;
            font-family: 'Inter', Arial, sans-serif;
            line-height: 1.6;
        `;

        pdfContent.innerHTML = `
            <div style="text-align: center; margin-bottom: 30px; border-bottom: 3px solid #2c5530; padding-bottom: 20px;">
                <h1 style="color: #2c5530; font-size: 32px; margin-bottom: 10px; font-weight: 700;">${receta.nombre}</h1>
                <p style="color: #7f8c8d; font-size: 18px;">Receta de SABORES Restaurant</p>
            </div>
            
            <div style="display: flex; gap: 30px; margin-bottom: 30px; align-items: flex-start;">
                <div style="flex: 1;">
                    <img src="${receta.imagen}" alt="${receta.nombre}" 
                         style="width: 100%; max-width: 300px; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);"
                         onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">
                </div>
                <div style="flex: 2;">
                    <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
                        <strong style="color: #2c5530;">Descripción:</strong> ${receta.descripcion}
                    </p>
                    
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 20px;">
                        <div style="background: #f8f9fa; padding: 12px; border-radius: 8px; text-align: center; border-left: 4px solid #e74c3c;">
                            <strong style="color: #2c5530; display: block; margin-bottom: 5px;">Precio</strong>
                            <span style="font-size: 18px; font-weight: 700; color: #e74c3c;">$${receta.precio}</span>
                        </div>
                        <div style="background: #f8f9fa; padding: 12px; border-radius: 8px; text-align: center; border-left: 4px solid #3498db;">
                            <strong style="color: #2c5530; display: block; margin-bottom: 5px;">Tiempo</strong>
                            <span>${receta.tiempo || '15-20min'}</span>
                        </div>
                        <div style="background: #f8f9fa; padding: 12px; border-radius: 8px; text-align: center; border-left: 4px solid #27ae60;">
                            <strong style="color: #2c5530; display: block; margin-bottom: 5px;">Calorías</strong>
                            <span>${receta.calorias || '350-450cal'}</span>
                        </div>
                        <div style="background: #f8f9fa; padding: 12px; border-radius: 8px; text-align: center; border-left: 4px solid #e67e22;">
                            <strong style="color: #2c5530; display: block; margin-bottom: 5px;">Porciones</strong>
                            <span>${receta.servings || '2 personas'}</span>
                        </div>
                    </div>
                    
                    <div style="background: ${receta.activa ? '#27ae60' : '#e74c3c'}; color: white; padding: 10px 20px; border-radius: 25px; display: inline-block; font-weight: 700; font-size: 14px;">
                        ${receta.activa ? '✓ ACTIVA' : '✗ OCULTA'}
                    </div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px;">
                <div>
                    <h2 style="color: #4a7c59; border-bottom: 2px solid #4a7c59; padding-bottom: 8px; margin-bottom: 20px; font-size: 22px;">
                        📋 Ingredientes
                    </h2>
                    <ul style="padding-left: 20px; margin: 0;">
                        ${receta.ingredientes.map(ing => `
                            <li style="margin-bottom: 12px; padding: 8px 12px; background: #f8f9fa; border-radius: 6px; border-left: 3px solid #4a7c59;">
                                ${ing}
                            </li>
                        `).join('')}
                    </ul>
                </div>
                
                <div>
                    <h2 style="color: #4a7c59; border-bottom: 2px solid #4a7c59; padding-bottom: 8px; margin-bottom: 20px; font-size: 22px;">
                        👨‍🍳 Preparación
                    </h2>
                    <ol style="padding-left: 20px; margin: 0;">
                        ${receta.pasos.map((paso, i) => `
                            <li style="margin-bottom: 16px; padding: 12px; background: #f8f9fa; border-radius: 6px; border-left: 3px solid #e74c3c;">
                                <strong style="color: #2c5530; display: block; margin-bottom: 5px;">Paso ${i + 1}</strong>
                                ${paso}
                            </li>
                        `).join('')}
                    </ol>
                </div>
            </div>
            
            <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px dashed #ddd;">
                <p style="color: #7f8c8d; font-style: italic; font-size: 14px;">
                    Receta generada desde <strong style="color: #2c5530;">SABORES Restaurant</strong><br>
                    ${new Date().toLocaleDateString('es-ES', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}<br>
                    <em>Descargas: ${receta.descargas || 1}</em>
                </p>
            </div>
        `;

        // Agregar el contenido al documento
        document.body.appendChild(pdfContent);

        // Esperar a que la imagen se cargue
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Convertir a canvas y luego a PDF
        const canvas = await html2canvas(pdfContent, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });

        // Crear PDF
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgData = canvas.toDataURL('image/jpeg', 1.0);
        
        // Calcular dimensiones para que quepa en A4
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = pdfWidth - 20; // Margen de 10mm cada lado
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        // Agregar imagen al PDF
        pdf.addImage(imgData, 'JPEG', 10, 10, imgWidth, imgHeight);
        
        // Descargar el PDF
        pdf.save(`receta_${receta.nombre.toLowerCase().replace(/[^a-z0-9]/g, '_')}.pdf`);
        
        // Limpiar
        document.body.removeChild(pdfContent);
        
        mostrarMensaje(`PDF de "${receta.nombre}" descargado correctamente`, 'success');
        
    } catch (error) {
        console.error('Error al generar PDF:', error);
        mostrarMensaje('Error al generar el PDF. Intenta nuevamente.', 'error');
        
        // Limpiar en caso de error
        const pdfContent = document.querySelector('[style*="left: -9999px"]');
        if (pdfContent) {
            document.body.removeChild(pdfContent);
        }
    }
};

// FUNCIÓN TEMPORAL - Mostrar receta completa en modal
window.verRecetaCompleta = function(index) {
    console.log('=== VER RECETA COMPLETA EN MODAL ===');
    console.log('Índice recibido:', index);
    
    const recetaIndex = parseInt(index);
    const recetas = JSON.parse(localStorage.getItem('recetas')) || obtenerRecetasPorDefecto();
    
    // Validar el índice
    if (isNaN(recetaIndex) || recetaIndex < 0 || recetaIndex >= recetas.length) {
        mostrarMensaje('Error: Receta no encontrada', 'error');
        return;
    }
    
    const receta = recetas[recetaIndex];
    
    // Incrementar contador de visitas
    if (receta) {
        receta.visitas = (receta.visitas || 0) + 1;
        localStorage.setItem('recetas', JSON.stringify(recetas));
        
        // Actualizar estadísticas si es admin
        const usuario = JSON.parse(localStorage.getItem('usuario'));
        if (usuario.email === 'admin@sabores.com') {
            actualizarEstadisticasRecetario();
            cargarRecetasPopulares();
        }
    }
    
    // Crear modal de detalles
    const modalHTML = `
        <div id="modal-detalle" style="
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            padding: 20px;
        ">
            <div style="
                background: white;
                border-radius: 15px;
                max-width: 900px;
                width: 100%;
                max-height: 90vh;
                overflow-y: auto;
                position: relative;
            ">
                <button onclick="cerrarModalDetalle()" style="
                    position: absolute;
                    top: 15px;
                    right: 15px;
                    background: #ff4757;
                    color: white;
                    border: none;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    font-size: 20px;
                    cursor: pointer;
                    z-index: 10001;
                ">×</button>
                
                <div style="position: relative;">
                    <img src="${receta.imagen}" alt="${receta.nombre}" 
                        style="width: 100%; height: 300px; object-fit: cover;"
                        onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">
                    <div style="
                        position: absolute;
                        top: 20px;
                        right: 20px;
                        background: #4a7c59;
                        color: white;
                        padding: 10px 20px;
                        border-radius: 20px;
                        font-size: 20px;
                        font-weight: bold;
                    ">$${receta.precio}</div>
                </div>
                
                <div style="padding: 30px;">
                    <h2 style="color: #2c5530; margin-bottom: 10px; font-size: 2em;">${receta.nombre}</h2>
                    <p style="color: #666; font-size: 1.2em; margin-bottom: 20px;">${receta.descripcion}</p>
                    
                    <div style="display: flex; gap: 20px; margin-bottom: 30px; flex-wrap: wrap;">
                        <div style="display: flex; align-items: center; gap: 8px; color: #4a7c59;">
                            <i class="fas fa-clock"></i>
                            <span>${receta.tiempo || '15-20min'}</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px; color: #4a7c59;">
                            <i class="fas fa-fire"></i>
                            <span>${receta.calorias || '350-450cal'}</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px; color: #4a7c59;">
                            <i class="fas fa-users"></i>
                            <span>${receta.servings || '2 personas'}</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px; color: #4a7c59;">
                            <i class="fas fa-eye"></i>
                            <span>${receta.visitas || 1} visitas</span>
                        </div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px;">
                        <div>
                            <h3 style="color: #2c5530; margin-bottom: 15px; border-bottom: 2px solid #4a7c59; padding-bottom: 5px;">
                                <i class="fas fa-shopping-basket"></i> Ingredientes
                            </h3>
                            <ul style="list-style: none; padding: 0;">
                                ${receta.ingredientes.map(ing => `
                                    <li style="padding: 8px 0; border-bottom: 1px solid #eee; display: flex; align-items: center; gap: 10px;">
                                        <span style="color: #4a7c59;">•</span> ${ing}
                                    </li>
                                `).join('')}
                            </ul>
                        </div>
                        
                        <div>
                            <h3 style="color: #2c5530; margin-bottom: 15px; border-bottom: 2px solid #4a7c59; padding-bottom: 5px;">
                                <i class="fas fa-list-ol"></i> Preparación
                            </h3>
                            <ol style="padding-left: 20px;">
                                ${receta.pasos.map((paso, i) => `
                                    <li style="padding: 10px 0; border-bottom: 1px solid #eee; line-height: 1.5;">${paso}</li>
                                `).join('')}
                            </ol>
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: 15px; justify-content: center;">
                        <button class="btn btn-primary" onclick="descargarPDF(${recetaIndex})">
                            <i class="fas fa-file-pdf"></i> Descargar PDF
                        </button>
                        <button class="btn btn-secondary" onclick="cerrarModalDetalle()">
                            <i class="fas fa-times"></i> Cerrar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Agregar el modal al documento
    document.body.insertAdjacentHTML('beforeend', modalHTML);
};

// Función para cerrar el modal
window.cerrarModalDetalle = function() {
    const modal = document.getElementById('modal-detalle');
    if (modal) {
        modal.remove();
    }
};

// Cerrar modal con ESC
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        cerrarModalDetalle();
    }
});

// Recetas por defecto
function obtenerRecetasPorDefecto() {
    console.log('=== VERIFICANDO RECETAS ===');
    
    // PRIMERO verificar si ya existen recetas en localStorage
    const recetasExistentes = JSON.parse(localStorage.getItem('recetas'));
    
    if (recetasExistentes && recetasExistentes.length > 0) {
        console.log('✅ Usando recetas existentes del localStorage');
        console.log('Recetas encontradas:', recetasExistentes.map(r => r.nombre));
        return recetasExistentes;
    }
    
    console.log('⚠️ No hay recetas, cargando recetas por defecto');
    
    const recetasPorDefecto = [
        {
            nombre: 'Crepas',
            descripcion: 'Deliciosas Crepas con cobertura de Hershey s y chocolate',
            precio: 65,
            imagen: 'imagen/crepas.jpeg',
            ingredientes: [
                '2 Taza de Harina',
                '3 huevos grandes',
                '2 Taza de Leche',
                '1 taza de agua',
                '1 cucharada de azucar',
                '2 cucharadas de mantequilla o aceite',
                'Una pisca de sal',
                '½ cucharadita de vainilla'
            ],
            pasos: [
                'Mezcla todos los ingredientes hasta obtener una masa líquida sin grumos',
                'Deja reposar la mezcla 15–30 minutos (opcional).',
                'Calienta una sartén con un poco de mantequilla o aceite.',
                'Vierte un poco de mezcla y extiéndela cubriendo el fondo.',
                'Cocina por ambos lados hasta que se doren ligeramente.',
                'Rellena con ingredientes dulces o salados y sirve caliente.'
            ],
            activa: true,
            tiempo: '20 min',
            calorias: '120-150 cal',
            servings: '2 personas',
            visitas: 15,
            descargas: 8
        },
        {
            nombre: 'Risotto de Medallón de pollo en salsa cremosa con julianas de papa frita',
            descripcion: 'Medallones en salsa cremosa al estilo gourmet',
            precio: 14.20,
            imagen: 'imagen/risotto.jpeg',
            ingredientes: [
                '2 pechugas de pollo (cortadas en medallones o fajitas gruesas)',
                'Sal y pimienta al gusto',
                '1 cucharadita de ajo en polvo (opcional)',
                '1 cucharada de mantequilla',
                '1 cucharada de aceite',
                'Salsa cremosa:',
                '1 taza de crema',
                '1 taza de leche o caldo de pollo', 
                '1 cucharadita de mostaza (opcional)',
                '½ cucharadita de pimienta molida',
                '½ cucharadita de paprika o chile en polvo suave',
                'Sal al gusto',
                '1 cucharada de harina (para espesar, opcional)',
                'Papas fritas (julianas):',
                '2 papas medianas',
                'Aceite para freír',
                'Sal al gusto',
                'Guarnición y decoración:',
                'Col morada rallada',
                'Col blanca rallada',
                'Polvo de perejil o cilantro (o perejil seco triturado)'
            ],
            pasos: [
                'Preparar las papas (julianas crujientes):',
                'Pela las papas y córtalas en tiras muy delgadas',
                'Sécalas bien con servilletas',
                'Fríe en aceite caliente hasta que estén doradas y crujientes',
                'Escurre y agrega un poquito de sal',
                'Reserva para decorar.',
                'Cocinar el pollo:',
                'Sazona los medallones con sal, pimienta y ajo en polvo',
                'En una sartén, calienta aceite y mantequilla',
                'Dora el pollo por ambos lados hasta que esté bien cocido',
                'Retira el pollo y déjalo reposar en un plato',
                'Preparar la salsa cremosa:',
                'En la misma sartén donde cocinaste el pollo, baja el fuego',
                'Agrega la crema y la leche (o caldo)',
                'Añade la paprika, pimienta, sal y mostaza',
                'Si quieres que espese más, agrega 1 cucharada de harina disuelta en un poco de agua o leche',
                'Mezcla y deja hervir a fuego bajo hasta que espese',
                'Regresa el pollo a la salsa y cocina 3–5 minutos más',
                'Decoración y emplatado:',
                'En un plato, coloca una línea de perejil seco (puedes usar un cuchillo o regla para que quede recta)',
                'Pon un pequeño montoncito de col morada y otro de col blanca',
                'En el centro, coloca el pollo con su salsa',
                'Encima agrega un puñito de las papas juliana crujientes.'
            ],
            activa: false,
            tiempo: '35 min',
            calorias: '400-430 cal',
            servings: '3 personas',
            visitas: 8,
            descargas: 3
        },
        {
            nombre: 'Waffles',
            descripcion: 'Deliciosos Waffles con Helado y fruta picada',
            precio: 9.80,
            imagen: 'imagen/waffle.jpeg',
            ingredientes: [
                '2 tazas de Harina',
                '2 cucharadas de azúcar',
                '2 cucharaditas de polvo para hornear',
                '1 pizca de sal',
                '2 huevos',
                '1 ½ tazas de leche',
                '4 cucharadas de mantequilla derretida',
                '1 cucharadita de vainilla'
            ],
            pasos: [
                'Mezcla los ingredientes secos: harina, azúcar, polvo para hornear y sal',
                'Bate los líquidos: huevos, leche, mantequilla derretida y vainilla',
                'Vierte los líquidos sobre los secos y mezcla hasta integrar (sin batir de más)',
                'Calienta la wafflera y úntala con un poco de mantequilla o aceite',
                'Vierte la mezcla y cierra la wafflera',
                'Cocina de 3 a 5 minutos, hasta que estén dorados y crujientes',
                'Sirve con miel, fruta, crema batida, chocolate o lo que más te guste'
            ],
            activa: true,
            tiempo: '25 min',
            calorias: '220 a 290 cal.',
            servings: '2 personas',
            visitas: 22,
            descargas: 12
        },
        {
            nombre:'Carne en su Jugo',
            descripcion:'Deliciosa Carne con su propio jugo, acompañado de pan artesanal',
            precio:'70',
            imagen:'imagen/carne.jpeg',
            ingredientes:[
                '500 g de carne de res en trozos (aguja, pulpa, o bistec en cubos)',
                '½ cebolla picada',
                '2–3 dientes de ajo picados',
                '1 cucharada de aceite',
                '1 taza de caldo de res o agua',
                'Sal y pimienta al gusto',
                '½ cucharadita de orégano o laurel (opcional)',
                'Perejil para decorar',
                'Pan para acompañar'
            ],
            pasos:[
                'Sellar la carne:',
                'Calienta una sartén con un poco de aceite',
                'Agrega los trozos de carne y séllalos hasta dorar por fuera',
                'Cocinar el guiso',
                'Agrega la cebolla y el ajo picados; sofríe hasta que suelten aroma',
                'Añade sal, pimienta y las especias',
                'Vierte el caldo de res o agua',
                'Tapa y cocina a fuego medio-bajo durante 20–30 min hasta que la carne quede suave',
                'Servir:',
                'Sirve la carne en un plato',
                'Decora con perejil',
                'Acompaña con rebanadas de pan',
            ],
            activa: false,
            tiempo: '25 min',
            calorias: '430 a 470 kcal por plato',
            servings: '2 personas',
            visitas: 5,
            descargas: 2
        },
        {
            nombre: 'Sopa de Chícharo',
            descripcion: 'Rica Y Cremosa sopa de Chícharo acompañada de bizcocho',
            precio: 9.80,
            imagen: 'imagen/schicharo.jpeg',
            ingredientes: [
                '1 taza de chícharo partido (verde o amarillo)',
                '1 litro de agua o caldo de pollo/verduras',
                '½ cebolla picada',
                '2 dientes de ajo',
                '1 zanahoria picada(opcional)',
                '1 rama de apio (opcional)',
                '1 cucharada de aceite o mantequilla',
                'Sal al gusto',
                'Pimienta al gusto'
            ],
            pasos: [
                'Sofreír aromáticos:',
                'En una olla, calienta el aceite o mantequilla',
                'Agrega la cebolla y el ajo. Sofríe hasta que estén transparentes',
                'Añade la zanahoria y apio (si los usarás) y cocina 3 minutos más',
                'Cocer los chícharos:',
                'Agrega los chícharos (partidos o frescos)',
                'Vierte el litro de agua o caldo',
                'Añade sal y pimienta',
                'Tapa y deja cocinar:',
                'Chícharo partido: 35–45 minutos (hasta que se suavice totalmente)',
                'Chícharo fresco: 10–15 minutos.',
                'Licuar (opcional)',
                'Si quieres una sopa cremosa, licúa todo hasta que quede suave.',
                'Regresa a la olla y ajusta la consistencia con más agua o caldo si hace falta.',
                'Servir:',
                'Sirve caliente y decora con:',
                'Crutones',
                'Tocino picado',
                'Crema',
                'Perejil'
            ],
            activa: true,
            tiempo: '25 min',
            calorias: '160-180 kcal.',
            servings: '2 personas',
            visitas: 18,
            descargas: 9
        },
        {
            nombre:'Cremosa Natilla',
            descripcion:'Deliciosa Natilla cremosa, acompañada con ladyfingers espolvoreadas con azúcar glass.',
            precio:'70',
            imagen:'imagen/natilla.jpeg',
            ingredientes:[
                '2 tazas de leche',
                '4 yemas de huevo',
                '½ taza de azúcar',
                '3 cucharadas de fécula de maíz (maicena)',
                '1 cucharadita de esencia de vainilla',
                '1 cucharada de mantequilla (opcional, para más brillo)',
                'Fresas o fruta al gusto',
                'Azúcar glass (para las soletas)',
                '4–6 galletas soletas (ladyfingers)'
            ],
            pasos:[
                'En un bowl, mezcla las yemas, el azúcar y la maicena, mezcla hasta que su consistencia sea cremosa',
                'En una olla, calienta la leche hasta que esté a punto de hervir, posterior a eso retira del fuego',
                'Agrega un chorrito de la leche caliente a la mezcla de yemas mientras bates (para evitar que se cuajen)',
                'Luego vacía todo a la olla con leche',
                'Cocina a fuego medio, moviendo constantemente, hasta que espese',
                'Apaga el fuego y agrega la vainilla y la mantequilla mezclando bien',
                'Pasa a moldes o ramequines',
                'Deja enfriar en refrigeración por mínimo 1 hora',
                'Decora con frutas fresca'
                        ],
            activa: false,
            tiempo: '25 min',
            calorias: '470 a 500 kcal',
            servings: '2 personas',
            visitas: 7,
            descargas: 4
        },
    ];
    
    // SOLO guardar si no existen recetas
    localStorage.setItem('recetas', JSON.stringify(recetasPorDefecto));
    console.log('✅ Recetas por defecto guardadas en localStorage');
    console.log('Recetas guardadas:', recetasPorDefecto.map(r => r.nombre));
    
    return recetasPorDefecto;
}

// Sistema de Modales
function inicializarModales() {
    const modal = document.getElementById('modal-receta');
    const closeBtn = document.querySelector('.close');
    const agregarRecetaBtn = document.getElementById('agregar-receta');
    const formReceta = document.getElementById('form-receta');

    // Botón agregar receta (solo admin)
    if (agregarRecetaBtn) {
        agregarRecetaBtn.addEventListener('click', function() {
            formReceta.reset();
            document.querySelector('input[name="activa"]').checked = true;
            modal.removeAttribute('data-editing-index'); // Limpiar índice de edición
            modal.style.display = 'block';
        });
    }

    // Cerrar modal
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            modal.style.display = 'none';
            modal.removeAttribute('data-editing-index');
        });
    }

    // Cerrar modal al hacer click fuera
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
            modal.removeAttribute('data-editing-index');
        }
    });

    // Formulario de receta
    if (formReceta) {
        // Remover cualquier event listener previo
        formReceta.onsubmit = null;
        
        formReceta.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('Formulario enviado');
            
            const formData = new FormData(this);
            const editingIndex = modal.getAttribute('data-editing-index');
            
            const receta = {
                nombre: formData.get('nombre') || '',
                descripcion: formData.get('descripcion') || '',
                precio: parseFloat(formData.get('precio')) || 0,
                imagen: formData.get('imagen') || '',
                ingredientes: formData.get('ingredientes') ? 
                    formData.get('ingredientes').split(',').map(i => i.trim()).filter(i => i) : [],
                pasos: formData.get('pasos') ? 
                    formData.get('pasos').split('\n').map(p => p.trim()).filter(p => p) : [],
                activa: formData.get('activa') === 'on',
                tiempo: '15-20min',
                calorias: '350-450cal',
                servings: '2 personas',
                visitas: 0,
                descargas: 0
            };
            
            console.log('Datos del formulario:', receta);
            console.log('Modo:', editingIndex !== null ? 'edición' : 'nueva');
            
            // Validación básica
            if (!receta.nombre.trim()) {
                mostrarMensaje('El nombre de la receta es requerido', 'error');
                return;
            }
            
            if (!receta.descripcion.trim()) {
                mostrarMensaje('La descripción es requerida', 'error');
                return;
            }
            
            if (receta.precio <= 0) {
                mostrarMensaje('El precio debe ser mayor a 0', 'error');
                return;
            }
            
            // Guardar la receta
            guardarReceta(receta, editingIndex !== null ? parseInt(editingIndex) : null);
            modal.style.display = 'none';
            modal.removeAttribute('data-editing-index');
            this.reset();
        });
    }
}

// FUNCIÓN GUARDAR RECETA
function guardarReceta(receta, editingIndex = null) {
    try {
        // ✅ SOLUCIÓN: Solo obtener recetas existentes, NO llamar a obtenerRecetasPorDefecto()
        const recetasExistentes = JSON.parse(localStorage.getItem('recetas'));
        const recetas = recetasExistentes || [];
        
        console.log('Guardando receta, modo:', editingIndex !== null ? 'edición' : 'nueva');
        console.log('Índice de edición:', editingIndex);
        console.log('Receta a guardar:', receta);
        console.log('Recetas antes de guardar:', recetas.length);

        if (editingIndex !== null && editingIndex >= 0 && editingIndex < recetas.length) {
            // Modo edición - reemplazar la receta existente
            recetas[editingIndex] = {
                ...recetas[editingIndex], // Mantener propiedades existentes
                ...receta // Actualizar con nuevos valores
            };
            console.log('Receta actualizada en índice:', editingIndex);
        } else {
            // Modo nueva receta
            recetas.push(receta);
            console.log('Nueva receta agregada. Total ahora:', recetas.length);
        }

        localStorage.setItem('recetas', JSON.stringify(recetas));
        console.log('✅ Recetas guardadas en localStorage:', recetas.length);
        console.log('Nombres de recetas:', recetas.map(r => r.nombre));

        // Recargar las vistas
        cargarRecetario();
        actualizarEstadisticasRecetario();
        
        // Recargar búsqueda si está activa
        const searchInput = document.getElementById('search-recipes');
        if (searchInput && searchInput.value.trim() !== '') {
            realizarBusqueda(searchInput.value);
        }
        
        // Recargar recetas populares si es admin
        const usuario = JSON.parse(localStorage.getItem('usuario'));
        if (usuario.email === 'admin@sabores.com') {
            cargarRecetasPopulares();
        }
        
        mostrarMensaje(`Receta ${editingIndex !== null ? 'actualizada' : 'agregada'} correctamente`, 'success');
        
    } catch (error) {
        console.error('Error al guardar receta:', error);
        mostrarMensaje('Error al guardar la receta', 'error');
    }
}

// Funciones de administración (solo admin)
window.toggleReceta = function(index) {
    const recetasExistentes = JSON.parse(localStorage.getItem('recetas'));
    const recetas = recetasExistentes || [];
    
    if (index >= 0 && index < recetas.length) {
        recetas[index].activa = !recetas[index].activa;
        localStorage.setItem('recetas', JSON.stringify(recetas));
        cargarRecetario();
        actualizarEstadisticasRecetario();
        
        // Recargar búsqueda si está activa
        const searchInput = document.getElementById('search-recipes');
        if (searchInput && searchInput.value.trim() !== '') {
            realizarBusqueda(searchInput.value);
        }
        
        // Recargar recetas populares
        cargarRecetasPopulares();
        
        mostrarMensaje(`Receta ${recetas[index].activa ? 'activada' : 'desactivada'}`, 'success');
    }
};

// FUNCIÓN EDITAR RECETA
window.editarReceta = function(index) {
    console.log('Editando receta índice:', index);
    
    const recetasExistentes = JSON.parse(localStorage.getItem('recetas'));
    const recetas = recetasExistentes || [];
    
    if (index < 0 || index >= recetas.length) {
        mostrarMensaje('Error: Índice de receta inválido', 'error');
        return;
    }
    
    const receta = recetas[index];
    console.log('Receta a editar:', receta);

    // Llenar el formulario con los datos actuales
    document.querySelector('input[name="nombre"]').value = receta.nombre || '';
    document.querySelector('textarea[name="descripcion"]').value = receta.descripcion || '';
    document.querySelector('input[name="precio"]').value = receta.precio || '';
    document.querySelector('input[name="imagen"]').value = receta.imagen || '';
    document.querySelector('textarea[name="ingredientes"]').value = receta.ingredientes ? receta.ingredientes.join(', ') : '';
    document.querySelector('textarea[name="pasos"]').value = receta.pasos ? receta.pasos.join('\n') : '';
    document.querySelector('input[name="activa"]').checked = receta.activa !== false;
    
    // Mostrar el modal
    const modal = document.getElementById('modal-receta');
    modal.style.display = 'block';

    // Guardar el índice actual para saber qué receta estamos editando
    modal.setAttribute('data-editing-index', index);
};

window.eliminarReceta = function(index) {
    if (confirm('¿Estás seguro de que quieres eliminar esta receta?')) {
        const recetasExistentes = JSON.parse(localStorage.getItem('recetas'));
        const recetas = recetasExistentes || [];
        
        if (index >= 0 && index < recetas.length) {
            recetas.splice(index, 1);
            localStorage.setItem('recetas', JSON.stringify(recetas));
            cargarRecetario();
            actualizarEstadisticasRecetario();
            
            // Recargar búsqueda si está activa
            const searchInput = document.getElementById('search-recipes');
            if (searchInput && searchInput.value.trim() !== '') {
                realizarBusqueda(searchInput.value);
            }
            
            // Recargar recetas populares
            cargarRecetasPopulares();
            
            mostrarMensaje('Receta eliminada correctamente', 'success');
        }
    }
};

// Función para mostrar mensajes
function mostrarMensaje(mensaje, tipo = 'info') {
    // Crear elemento de mensaje
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = `mensaje-flotante ${tipo}`;
    mensajeDiv.innerHTML = `
        <span>${mensaje}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Estilos para el mensaje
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
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
    `;
    
    // Colores según el tipo
    const colores = {
        success: '#4CAF50',
        error: '#f44336',
        warning: '#ff9800',
        info: '#2196F3'
    };
    
    mensajeDiv.style.backgroundColor = colores[tipo] || colores.info;
    
    // Botón de cerrar
    mensajeDiv.querySelector('button').style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 18px;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    // Agregar al documento
    document.body.appendChild(mensajeDiv);
    
    // Auto-eliminar después de 5 segundos
    setTimeout(() => {
        if (mensajeDiv.parentElement) {
            mensajeDiv.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => mensajeDiv.remove(), 300);
        }
    }, 5000);
}

// FUNCIÓN TEMPORAL PARA DEBUG
function debugRecetas() {
    console.log('=== DEBUG RECETAS ===');
    const recetas = JSON.parse(localStorage.getItem('recetas')) || obtenerRecetasPorDefecto();
    console.log('Recetas en localStorage:', recetas);
    console.log('Número de recetas:', recetas.length);
    
    recetas.forEach((receta, index) => {
        console.log(`Receta ${index}: ${receta.nombre}`);
        console.log(`  - Imagen: ${receta.imagen}`);
        console.log(`  - Activa: ${receta.activa}`);
        console.log(`  - Visitas: ${receta.visitas || 0}`);
        console.log(`  - Descargas: ${receta.descargas || 0}`);
    });
}

// ===== SISTEMA DE LIBRO DE RECETAS =====

// Sistema de Libro de Recetas
function inicializarLibroRecetas() {
    const formLibro = document.getElementById('form-libro-recetas');
    const solicitarBtn = document.getElementById('solicitarLibroBtn');

    // Scroll al formulario al hacer clic en el botón
    if (solicitarBtn) {
        solicitarBtn.addEventListener('click', () => {
            document.getElementById('form-libro-recetas').scrollIntoView({ 
                behavior: 'smooth' 
            });
        });
    }

    // Enviar formulario
    if (formLibro) {
        formLibro.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const nombre = document.getElementById('libro-nombre').value;
            const email = document.getElementById('libro-email').value;
            const terminos = document.getElementById('libro-terminos').checked;

            if (!terminos) {
                mostrarMensaje('Debes aceptar los términos para continuar', 'error');
                return;
            }

            // Mostrar estado de carga
            const submitBtn = formLibro.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ENVIANDO...';
            submitBtn.disabled = true;

            try {
                // Simular envío (en producción conectar con servicio de email)
                await enviarLibroPorEmail(nombre, email);
                
                mostrarMensaje('¡Libro enviado! Revisa tu correo electrónico', 'success');
                formLibro.reset();
                
                // Guardar en localStorage
                guardarSolicitudLibro(nombre, email);
                
            } catch (error) {
                mostrarMensaje('Error al enviar el libro. Intenta nuevamente.', 'error');
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
}

// Función para enviar libro por email (simulación)
async function enviarLibroPorEmail(nombre, email) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // En un entorno real, aquí iría la integración con:
            // - EmailJS, SendGrid, AWS SES, o servicio SMTP propio
            
            console.log(`📧 Libro enviado a: ${nombre} <${email}>`);
            
            // Simular éxito (90%) o error (10%)
            if (Math.random() > 0.1) {
                resolve();
            } else {
                reject(new Error('Error de servidor de email'));
            }
        }, 2000);
    });
}

// Guardar solicitud en localStorage
function guardarSolicitudLibro(nombre, email) {
    const solicitudes = JSON.parse(localStorage.getItem('solicitudesLibro')) || [];
    solicitudes.push({
        nombre,
        email,
        fecha: new Date().toISOString(),
        enviado: true
    });
    localStorage.setItem('solicitudesLibro', JSON.stringify(solicitudes));
}

// Generar libro de recetas en PDF
function generarLibroRecetas() {
    const recetas = JSON.parse(localStorage.getItem('recetas')) || [];
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();
    
    let yPosition = 20;
    
    // Portada
    pdf.setFillColor(231, 76, 60);
    pdf.rect(0, 0, 210, 297, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(28);
    pdf.text('LIBRO DE RECETAS', 105, 100, { align: 'center' });
    pdf.setFontSize(16);
    pdf.text('SABORES Restaurant', 105, 120, { align: 'center' });
    pdf.text(new Date().toLocaleDateString(), 105, 140, { align: 'center' });
    
    // Agregar nueva página
    pdf.addPage();
    yPosition = 20;
    
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(20);
    pdf.text('Índice de Recetas', 20, yPosition);
    yPosition += 20;
    
    // Lista de recetas
    pdf.setFontSize(12);
    recetas.forEach((receta, index) => {
        if (yPosition > 270) {
            pdf.addPage();
            yPosition = 20;
        }
        pdf.text(`${index + 1}. ${receta.nombre}`, 30, yPosition);
        yPosition += 10;
    });
    
    // Agregar recetas completas
    recetas.forEach((receta, index) => {
        pdf.addPage();
        yPosition = 20;
        
        // Título
        pdf.setFontSize(18);
        pdf.setTextColor(44, 85, 48);
        pdf.text(receta.nombre, 20, yPosition);
        yPosition += 15;
        
        // Descripción
        pdf.setFontSize(10);
        pdf.setTextColor(127, 140, 141);
        pdf.text(receta.descripcion, 20, yPosition, { maxWidth: 170 });
        yPosition += 20;
        
        // Precio
        pdf.setFontSize(12);
        pdf.setTextColor(231, 76, 60);
        pdf.text(`Precio: $${receta.precio}`, 20, yPosition);
        yPosition += 15;
        
        // Ingredientes
        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(14);
        pdf.text('Ingredientes:', 20, yPosition);
        yPosition += 10;
        
        pdf.setFontSize(10);
        receta.ingredientes.forEach(ingrediente => {
            if (yPosition > 270) {
                pdf.addPage();
                yPosition = 20;
            }
            pdf.text(`• ${ingrediente}`, 30, yPosition);
            yPosition += 8;
        });
        
        yPosition += 10;
        
        // Pasos
        pdf.setFontSize(14);
        pdf.text('Preparación:', 20, yPosition);
        yPosition += 10;
        
        pdf.setFontSize(10);
        receta.pasos.forEach((paso, pasoIndex) => {
            if (yPosition > 270) {
                pdf.addPage();
                yPosition = 20;
            }
            pdf.text(`${pasoIndex + 1}. ${paso}`, 30, yPosition, { maxWidth: 160 });
            yPosition += 12;
        });
    });
    
    return pdf;
}

// Agregar estilos CSS para las animaciones
if (!document.querySelector('#estilos-mensajes')) {
    const estilos = document.createElement('style');
    estilos.id = 'estilos-mensajes';
    estilos.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(estilos);
}