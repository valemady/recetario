// Navegación entre secciones
document.addEventListener('DOMContentLoaded', function() {
    const navItems = document.querySelectorAll('.nav-item');
    const contentSections = document.querySelectorAll('.content-section');

    // Configurar navegación
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            if (this.href && !this.getAttribute('data-section')) {
                return; // Permitir navegación normal para links sin data-section
            }
            
            e.preventDefault();
            
            const targetSection = this.getAttribute('data-section');
            if (!targetSection) return;
            
            // Remover clase activa
            navItems.forEach(nav => nav.classList.remove('active'));
            contentSections.forEach(section => section.classList.remove('active'));
            
            // Activar elemento actual
            this.classList.add('active');
            document.getElementById(targetSection).classList.add('active');
        });
    });

    // Efectos sutiles de hover
    const interactiveElements = document.querySelectorAll('.nav-item, .btn-minimal');
    interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', function() {
            this.style.transition = 'all 0.2s ease';
        });
    });

    console.log('Sistema SABORES inicializado');
});

// Simular datos en tiempo real
function updateLiveData() {
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length > 0) {
        // Simular cambios pequeños en las estadísticas
        setInterval(() => {
            const randomVariation = Math.floor(Math.random() * 3) - 1;
            const currentValue = parseInt(statNumbers[0].textContent);
            statNumbers[0].textContent = Math.max(40, currentValue + randomVariation);
        }, 10000);
    }
}

// Inicializar cuando la página cargue
window.addEventListener('load', updateLiveData);