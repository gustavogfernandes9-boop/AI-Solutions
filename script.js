// DOM Elements
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const contactForm = document.getElementById('contactForm');
const header = document.querySelector('.header');

// Mobile Navigation Toggle
if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    });
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Header scroll effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Form validation and submission
if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(contactForm);
        const data = {
            name: formData.get('name'),
            phone: formData.get('phone'),
            email: formData.get('email'),
            message: formData.get('message')
        };
        
        console.log('Form data collected:', data);
        
        // Validate form
        if (!validateForm(data)) {
            return;
        }
        
        // Show loading state
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
        submitBtn.disabled = true;
        
        try {
            // Save directly to database first
            console.log('Saving to database...');
            const savedUser = database.saveUser(data);
            console.log('User saved successfully:', savedUser);
            
            // Show success message
            showMessage('Mensagem enviada com sucesso! Entraremos em contato em breve.', 'success');
            
            // Reset form
            contactForm.reset();
            
        } catch (error) {
            console.error('Error saving user:', error);
            // Show error message
            showMessage('Erro ao enviar mensagem. Tente novamente.', 'error');
        } finally {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
}

// Form validation function
function validateForm(data) {
    const errors = [];
    
    // Name validation
    if (!data.name || data.name.trim().length < 2) {
        errors.push('Nome deve ter pelo menos 2 caracteres');
    }
    
    // Phone validation
    if (!data.phone || !isValidPhone(data.phone)) {
        errors.push('Telefone deve ser válido (formato: (11) 99999-9999)');
    }
    
    // Email validation
    if (!data.email || !isValidEmail(data.email)) {
        errors.push('E-mail deve ser válido');
    }
    
    // Message validation
    if (!data.message || data.message.trim().length < 10) {
        errors.push('Mensagem deve ter pelo menos 10 caracteres');
    }
    
    if (errors.length > 0) {
        showMessage(errors.join('<br>'), 'error');
        return false;
    }
    
    return true;
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Phone validation
function isValidPhone(phone) {
    const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
    return phoneRegex.test(phone);
}

// Phone input formatting
document.getElementById('phone').addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length >= 2) {
        value = `(${value.substring(0, 2)}) ${value.substring(2)}`;
    }
    
    if (value.length >= 10) {
        value = value.substring(0, 10) + '-' + value.substring(10, 14);
    }
    
    e.target.value = value;
});

// Show message function
function showMessage(message, type) {
    // Remove existing messages
    const existingMessage = document.querySelector('.form-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `form-message ${type}`;
    messageDiv.innerHTML = message;
    
    // Insert before form
    contactForm.parentNode.insertBefore(messageDiv, contactForm);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

// Database Management System - Available globally
class Database {
    constructor() {
        this.storageKey = 'ai_solutions_database';
        this.init();
    }

    init() {
        if (!localStorage.getItem(this.storageKey)) {
            localStorage.setItem(this.storageKey, JSON.stringify([]));
        }
    }

    // Save user data
    saveUser(userData) {
        console.log('saveUser called with:', userData);
        const users = this.getAllUsers();
        console.log('Current users before save:', users);
        
        const newUser = {
            id: this.generateId(),
            ...userData,
            timestamp: new Date().toISOString(),
            status: 'new'
        };
        
        console.log('New user object:', newUser);
        
        users.push(newUser);
        console.log('Users after push:', users);
        
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(users));
            console.log('Data saved to localStorage successfully');
            
            // Verify the save
            const savedData = localStorage.getItem(this.storageKey);
            console.log('Data in localStorage:', savedData);
            
            return newUser;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            throw error;
        }
    }

    // Get all users
    getAllUsers() {
        return JSON.parse(localStorage.getItem(this.storageKey) || '[]');
    }

    // Get user by ID
    getUserById(id) {
        const users = this.getAllUsers();
        return users.find(user => user.id === id);
    }

    // Update user status
    updateUserStatus(id, status) {
        const users = this.getAllUsers();
        const userIndex = users.findIndex(user => user.id === id);
        if (userIndex !== -1) {
            users[userIndex].status = status;
            users[userIndex].updatedAt = new Date().toISOString();
            localStorage.setItem(this.storageKey, JSON.stringify(users));
            return true;
        }
        return false;
    }

    // Delete user
    deleteUser(id) {
        const users = this.getAllUsers();
        const filteredUsers = users.filter(user => user.id !== id);
        localStorage.setItem(this.storageKey, JSON.stringify(filteredUsers));
        return true;
    }

    // Search users
    searchUsers(query) {
        const users = this.getAllUsers();
        const searchTerm = query.toLowerCase();
        return users.filter(user => 
            user.name.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm) ||
            user.phone.includes(searchTerm) ||
            user.message.toLowerCase().includes(searchTerm)
        );
    }

    // Get statistics
    getStats() {
        const users = this.getAllUsers();
        return {
            total: users.length,
            new: users.filter(u => u.status === 'new').length,
            contacted: users.filter(u => u.status === 'contacted').length,
            converted: users.filter(u => u.status === 'converted').length,
            thisMonth: users.filter(u => {
                const userDate = new Date(u.timestamp);
                const now = new Date();
                return userDate.getMonth() === now.getMonth() && 
                       userDate.getFullYear() === now.getFullYear();
            }).length
        };
    }

    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Export data
    exportData() {
        const users = this.getAllUsers();
        const csvContent = this.convertToCSV(users);
        this.downloadCSV(csvContent, 'ai_solutions_contacts.csv');
    }

    convertToCSV(users) {
        const headers = ['ID', 'Nome', 'Email', 'Telefone', 'Mensagem', 'Status', 'Data de Cadastro'];
        const rows = users.map(user => [
            user.id,
            user.name,
            user.email,
            user.phone,
            user.message.replace(/\n/g, ' '),
            user.status,
            new Date(user.timestamp).toLocaleDateString('pt-BR')
        ]);
        
        return [headers, ...rows].map(row => 
            row.map(field => `"${field}"`).join(',')
        ).join('\n');
    }

    downloadCSV(content, filename) {
        const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Make Database available globally
window.Database = Database;

// Debug: Confirm Database is available
console.log('Database class defined and available globally:', typeof Database !== 'undefined');

// Initialize database immediately
let database;

// Initialize database right away
try {
    database = new Database();
    console.log('Database initialized immediately:', database);
    console.log('Current users in database:', database.getAllUsers());
} catch (error) {
    console.error('Database initialization failed:', error);
}

// Also initialize when DOM is ready as backup
document.addEventListener('DOMContentLoaded', function() {
    if (!database) {
        try {
            database = new Database();
            console.log('Database initialized on DOM ready:', database);
        } catch (error) {
            console.error('Database initialization failed on DOM ready:', error);
        }
    }
});

// Test function to add sample data
function addTestUser() {
    if (!database) {
        alert('Database não inicializada. Recarregue a página.');
        return;
    }
    
    const testUser = {
        name: 'Usuário Teste',
        email: 'teste@exemplo.com',
        phone: '(11) 99999-9999',
        message: 'Esta é uma mensagem de teste para verificar o banco de dados.'
    };
    
    try {
        const savedUser = database.saveUser(testUser);
        console.log('Test user added:', savedUser);
        alert('Usuário de teste adicionado com sucesso!');
        return savedUser;
    } catch (error) {
        console.error('Error adding test user:', error);
        alert('Erro ao adicionar usuário de teste: ' + error.message);
    }
}

// Make test function available globally
window.addTestUser = addTestUser;

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate');
        }
    });
}, observerOptions);

// Observe elements for animation
document.querySelectorAll('.about-card, .service-item').forEach(el => {
    observer.observe(el);
});

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    .about-card, .service-item {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s ease;
    }
    
    .about-card.animate, .service-item.animate {
        opacity: 1;
        transform: translateY(0);
    }
    
    .header.scrolled {
        background: rgba(255, 255, 255, 0.98);
        box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
    }
    
    .nav-menu.active {
        display: flex;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        flex-direction: column;
        padding: 1rem;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    }
    
    .nav-toggle.active span:nth-child(1) {
        transform: rotate(-45deg) translate(-5px, 6px);
    }
    
    .nav-toggle.active span:nth-child(2) {
        opacity: 0;
    }
    
    .nav-toggle.active span:nth-child(3) {
        transform: rotate(45deg) translate(-5px, -6px);
    }
    
    @media (max-width: 768px) {
        .nav-menu {
            display: none;
        }
        
        .nav-menu.active {
            display: flex;
        }
    }
`;
document.head.appendChild(style);

// Learn More Button Functionality
document.querySelectorAll('.btn-learn-more').forEach(button => {
    button.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('data-target');
        const targetSection = document.getElementById(targetId);
        
        if (targetSection) {
            targetSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            
            // Add highlight effect
            targetSection.style.animation = 'highlight 2s ease';
        }
    });
});

// Add loading animation for form
const loadingStyle = document.createElement('style');
loadingStyle.textContent = `
    .fa-spinner {
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    
    .form-message {
        margin-bottom: 1rem;
        padding: 1rem;
        border-radius: 10px;
        text-align: center;
        animation: slideDown 0.3s ease;
    }
    
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes highlight {
        0% { background-color: rgba(99, 102, 241, 0.1); }
        50% { background-color: rgba(99, 102, 241, 0.2); }
        100% { background-color: transparent; }
    }
`;
document.head.appendChild(loadingStyle);
