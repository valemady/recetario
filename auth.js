// Sistema de autenticación con localStorage
class AuthSystem {
    constructor() {
        this.usuarios = this.obtenerUsuarios();
        this.init();
    }

    init() {
        this.setupTabs();
        this.setupLogin();
        this.setupRegister();
        
        // Verificar si ya hay usuario logueado
        this.verificarSesion();
    }

    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const authForms = document.querySelectorAll('.auth-form');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTab = btn.getAttribute('data-tab');
                
                tabBtns.forEach(tab => tab.classList.remove('active'));
                authForms.forEach(form => form.classList.remove('active'));
                
                btn.classList.add('active');
                document.getElementById(targetTab).classList.add('active');
            });
        });
    }

    setupLogin() {
        const loginForm = document.getElementById('loginForm');
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            if (this.validarLogin(email, password)) {
                this.iniciarSesion(email);
                this.mostrarMensaje('Inicio de sesión exitoso', 'success');
                setTimeout(() => {
                    window.location.href = 'principal.html';
                }, 1000);
            } else {
                this.mostrarMensaje('Credenciales incorrectas', 'error');
            }
        });
    }

    setupRegister() {
        const registerForm = document.getElementById('registerForm');
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const nombre = document.getElementById('registerName').value;
            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;

            if (this.validarRegistro(nombre, email, password)) {
                this.registrarUsuario(nombre, email, password);
                this.mostrarMensaje('Cuenta creada exitosamente', 'success');
                
                // Cambiar a pestaña de login
                document.querySelector('.tab-btn[data-tab="login"]').click();
                document.getElementById('loginEmail').value = email;
                
                setTimeout(() => {
                    this.iniciarSesion(email);
                    window.location.href = 'principal.html';
                }, 1500);
            }
        });
    }

    validarRegistro(nombre, email, password) {
        if (!nombre || !email || !password) {
            this.mostrarMensaje('Por favor completa todos los campos', 'error');
            return false;
        }

        if (password.length < 6) {
            this.mostrarMensaje('La contraseña debe tener al menos 6 caracteres', 'error');
            return false;
        }

        if (!this.validarEmail(email)) {
            this.mostrarMensaje('Por favor ingresa un email válido', 'error');
            return false;
        }

        if (this.usuarioExiste(email)) {
            this.mostrarMensaje('El email ya está registrado', 'error');
            return false;
        }

        return true;
    }

    validarLogin(email, password) {
        const usuario = this.usuarios.find(u => u.email === email);
        if (!usuario) return false;
        
        // En un sistema real, aquí iría la verificación con hash
        return usuario.password === password;
    }

    usuarioExiste(email) {
        return this.usuarios.some(u => u.email === email);
    }

    validarEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    registrarUsuario(nombre, email, password) {
        const nuevoUsuario = {
            id: this.generarId(),
            nombre: nombre,
            email: email,
            password: password, // En sistema real, usar hash
            fechaRegistro: new Date().toISOString()
        };

        this.usuarios.push(nuevoUsuario);
        this.guardarUsuarios();
        return nuevoUsuario;
    }

    iniciarSesion(email) {
        const usuario = this.usuarios.find(u => u.email === email);
        if (usuario) {
            localStorage.setItem('usuario', JSON.stringify(usuario));
            return true;
        }
        return false;
    }

    verificarSesion() {
        const usuario = localStorage.getItem('usuario');
        if (usuario) {
            // Si ya está logueado, redirigir al dashboard
            window.location.href = 'principal.html';
        }
    }

    obtenerUsuarios() {
        const usuariosGuardados = localStorage.getItem('usuarios');
        if (usuariosGuardados) {
            return JSON.parse(usuariosGuardados);
        }
        
        // Usuario por defecto
        return [
            {
                id: '1',
                nombre: 'Administrador',
                email: 'admin@sabores.com',
                password: '123456',
                fechaRegistro: new Date().toISOString()
            }
        ];
    }

    guardarUsuarios() {
        localStorage.setItem('usuarios', JSON.stringify(this.usuarios));
    }

    generarId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    mostrarMensaje(mensaje, tipo) {
        // Remover mensaje anterior si existe
        const mensajeAnterior = document.querySelector('.mensaje-flotante');
        if (mensajeAnterior) {
            mensajeAnterior.remove();
        }

        const mensajeDiv = document.createElement('div');
        mensajeDiv.className = `mensaje-flotante ${tipo}`;
        mensajeDiv.innerHTML = `
            <i class="fas fa-${tipo === 'success' ? 'check' : 'exclamation-triangle'}"></i>
            <span>${mensaje}</span>
        `;

        document.body.appendChild(mensajeDiv);

        // Mostrar mensaje
        setTimeout(() => {
            mensajeDiv.classList.add('show');
        }, 100);

        // Ocultar después de 3 segundos
        setTimeout(() => {
            mensajeDiv.classList.remove('show');
            setTimeout(() => {
                mensajeDiv.remove();
            }, 300);
        }, 3000);
    }
}

// Inicializar el sistema cuando se cargue la página
document.addEventListener('DOMContentLoaded', () => {
    new AuthSystem();
});

// Agregar estilos para los mensajes
const estilos = document.createElement('style');
estilos.textContent = `
    .mensaje-flotante {
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 0.75rem;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        z-index: 10000;
        max-width: 400px;
    }
    
    .mensaje-flotante.show {
        transform: translateX(0);
    }
    
    .mensaje-flotante.success {
        border-left: 4px solid #27ae60;
    }
    
    .mensaje-flotante.error {
        border-left: 4px solid #e74c3c;
    }
    
    .mensaje-flotante i {
        font-size: 1.2rem;
    }
    
    .mensaje-flotante.success i {
        color: #27ae60;
    }
    
    .mensaje-flotante.error i {
        color: #e74c3c;
    }
    
    .mensaje-flotante span {
        font-weight: 500;
    }
`;
document.head.appendChild(estilos);