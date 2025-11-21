// Use a shared global API base to avoid duplicate `const` declarations
window.API_BASE = window.API_BASE || '/api';

// Utility functions
function showError(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = message;
        el.style.display = 'block';
    }
}

function hideError(elementId) {
    const el = document.getElementById(elementId);
    if (el) {
        el.style.display = 'none';
    }
}

function showSuccess(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = message;
        el.style.display = 'block';
    }
}

function setLoading(buttonId, isLoading) {
    const btn = document.getElementById(buttonId);
    if (!btn) return;
    
    const spinner = btn.querySelector('.spinner');
    const text = btn.querySelector('.btn-text');
    
    if (isLoading) {
        btn.disabled = true;
        if (spinner) spinner.style.display = 'inline-block';
        if (text) text.style.opacity = '0.7';
    } else {
        btn.disabled = false;
        if (spinner) spinner.style.display = 'none';
        if (text) text.style.opacity = '1';
    }
}

// Check if user is already logged in
function checkAuth() {
    const token = localStorage.getItem('token');
    if (token) {
        window.location.href = '/dashboard.html';
    }
}

// Login Handler
if (document.getElementById('loginForm')) {
    checkAuth();
    
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError('errorMsg');
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        
        setLoading('loginBtn', true);
        
        try {
            console.log('🔵 LOGIN: Calling API:', `${window.API_BASE}/auth/login`);
            console.log('🔵 LOGIN: Request body:', { email, password: '***' });
            
            const response = await fetch(`${window.API_BASE}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            console.log('🔵 LOGIN: Response status:', response.status);
            console.log('🔵 LOGIN: Response data:', data);
            
            if (response.ok) {
                // Store token and user info
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                // Redirect to dashboard
                window.location.href = '/dashboard.html';
            } else {
                showError('errorMsg', data.error || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            showError('errorMsg', 'Network error. Please try again.');
        } finally {
            setLoading('loginBtn', false);
        }
    });
}

// Register Handler
if (document.getElementById('registerForm')) {
    checkAuth();
    
    document.getElementById('registerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError('errorMsg');
        hideError('successMsg');
        
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        
        if (password.length < 6) {
            showError('errorMsg', 'Password must be at least 6 characters');
            return;
        }
        
        setLoading('registerBtn', true);
        
        try {
            console.log('🟢 REGISTER: Calling API:', `${window.API_BASE}/auth/register`);
            console.log('🟢 REGISTER: Request body:', { name, email, password: '***' });
            
            const response = await fetch(`${window.API_BASE}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            });
            
            const data = await response.json();
            
            console.log('🟢 REGISTER: Response status:', response.status);
            console.log('🟢 REGISTER: Response data:', data);
            
            if (response.ok) {
                showSuccess('successMsg', 'Registration successful! Redirecting to dashboard...');
                
                // Store token and user info
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                // Redirect after 1.5 seconds
                setTimeout(() => {
                    window.location.href = '/dashboard.html';
                }, 1500);
            } else {
                showError('errorMsg', data.error || 'Registration failed');
            }
        } catch (error) {
            console.error('Registration error:', error);
            showError('errorMsg', 'Network error. Please try again.');
        } finally {
            setLoading('registerBtn', false);
        }
    });
}
