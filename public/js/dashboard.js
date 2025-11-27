// Use a shared global API base to avoid duplicate `const` declarations
window.API_BASE = window.API_BASE || '/api';

// Global state
let currentUser = null;
let allUsers = [];
let editingUserId = null;
let userToDelete = null;

// Utility functions
function getToken() {
    return localStorage.getItem('token');
}

function redirectToLogin() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/index.html';
}

function checkAuthAndRedirect() {
    const token = getToken();
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
        redirectToLogin();
        return false;
    }
    
    try {
        currentUser = JSON.parse(userStr);
        return true;
    } catch (e) {
        redirectToLogin();
        return false;
    }
}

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

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// API calls
async function fetchUsers() {
    try {
        const response = await fetch(`${window.API_BASE}/users`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        
        if (response.status === 401) {
            redirectToLogin();
            return [];
        }
        
        if (response.ok) {
            const users = await response.json();
            return users;
        } else {
            console.error('Failed to fetch users');
            return [];
        }
    } catch (error) {
        console.error('Fetch users error:', error);
        return [];
    }
}

async function createUser(userData) {
    const response = await fetch(`${window.API_BASE}/add`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(userData)
    });
    
    if (response.status === 401) {
        redirectToLogin();
        throw new Error('Unauthorized');
    }
    
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.error || 'Failed to create user');
    }
    
    return data;
}

async function updateUser(userId, userData) {
    const response = await fetch(`${window.API_BASE}/update/${userId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(userData)
    });
    
    if (response.status === 401) {
        redirectToLogin();
        throw new Error('Unauthorized');
    }
    
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.error || 'Failed to update user');
    }
    
    return data;
}

async function deleteUser(userId) {
    const response = await fetch(`${window.API_BASE}/delete/${userId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${getToken()}`
        }
    });
    
    if (response.status === 401) {
        redirectToLogin();
        throw new Error('Unauthorized');
    }
    
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.error || 'Failed to delete user');
    }
    
    return data;
}

// UI functions
function updateUserInfo() {
    const userInfoEl = document.getElementById('userInfo');
    if (userInfoEl && currentUser) {
        userInfoEl.textContent = `${currentUser.name} (${currentUser.email})`;
    }
}

// Fetch latest user info from server
async function refreshUserInfo() {
    try {
        const response = await fetch(`${window.API_BASE}/me`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        
        if (response.ok) {
            const userData = await response.json();
            // Update current user object
            currentUser.name = userData.name;
            currentUser.email = userData.email;
            // Update localStorage
            localStorage.setItem('user', JSON.stringify(currentUser));
            // Update display
            updateUserInfo();
        }
    } catch (error) {
        console.error('Error refreshing user info:', error);
    }
}

function updateStats() {
    const totalEl = document.getElementById('totalUsers');
    const adminEl = document.getElementById('adminUsers');
    const regularEl = document.getElementById('regularUsers');
    
    if (totalEl) totalEl.textContent = allUsers.length;
    if (adminEl) adminEl.textContent = allUsers.filter(u => u.role === 'admin').length;
    if (regularEl) regularEl.textContent = allUsers.filter(u => u.role === 'user').length;
}

function renderUserTable() {
    const tbody = document.getElementById('userTableBody');
    if (!tbody) return;
    
    if (allUsers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center" style="padding: 3rem 1rem; color: var(--text-secondary);">
                    No users found
                </td>
            </tr>
        `;
        return;
    }
    
    const isAdmin = currentUser && currentUser.role === 'admin';
    
    tbody.innerHTML = allUsers.map(user => `
        <tr>
            <td>${escapeHtml(user.name)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>
                <span class="role-badge ${user.role}">
                    ${user.role.toUpperCase()}
                </span>
            </td>
            <td class="hide-mobile">${user.createdAt ? formatDate(user.createdAt) : 'N/A'}</td>
            ${isAdmin ? `
                <td>
                    <div class="action-btns">
                        <button class="btn-icon btn-edit" onclick="openEditModal('${user._id}')" title="Edit">
                            Edit
                        </button>
                        <button class="btn-icon btn-delete" onclick="openDeleteModal('${user._id}')" title="Delete">
                            Delete
                        </button>
                    </div>
                </td>
            ` : ''}
        </tr>
    `).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showAdminFeatures(isAdmin) {
    const addBtn = document.getElementById('addUserBtn');
    const actionsHeader = document.getElementById('actionsHeader');
    const adminDashboardBtn = document.getElementById('adminDashboardBtn');
    
    if (isAdmin) {
        if (addBtn) addBtn.style.display = 'block';
        if (actionsHeader) actionsHeader.style.display = 'table-cell';
        if (adminDashboardBtn) adminDashboardBtn.style.display = 'block';
    } else {
        if (addBtn) addBtn.style.display = 'none';
        if (actionsHeader) actionsHeader.style.display = 'none';
        if (adminDashboardBtn) adminDashboardBtn.style.display = 'none';
    }
}

async function loadUsers() {
    allUsers = await fetchUsers();
    updateStats();
    renderUserTable();
}

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

function showAddUserModal() {
    editingUserId = null;
    document.getElementById('modalTitle').textContent = 'Add User';
    document.getElementById('userForm').reset();
    document.getElementById('userId').value = '';
    const passwordGroup = document.getElementById('userPassword').parentElement;
    passwordGroup.style.display = 'block';
    document.getElementById('userPassword').required = true;
    hideError('modalErrorMsg');
    openModal('userModal');
}

function openEditModal(userId) {
    const user = allUsers.find(u => u._id === userId);
    if (!user) return;
    
    editingUserId = userId;
    document.getElementById('modalTitle').textContent = 'Edit User';
    document.getElementById('userId').value = userId;
    document.getElementById('userName').value = user.name;
    document.getElementById('userEmail').value = user.email;
    document.getElementById('userPassword').value = '';
    const passwordGroup = document.getElementById('userPassword').parentElement;
    passwordGroup.style.display = 'none';
    document.getElementById('userPassword').required = false;
    document.getElementById('userRole').value = user.role || 'user';
    hideError('modalErrorMsg');
    openModal('userModal');
}

function openDeleteModal(userId) {
    userToDelete = userId;
    openModal('deleteModal');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    if (!checkAuthAndRedirect()) return;
    
    updateUserInfo();
    
    // Refresh user info from server to get latest changes
    await refreshUserInfo();
    
    const isAdmin = currentUser.role === 'admin';
    showAdminFeatures(isAdmin);
    
    // Don't load users on initial page load - only when Dashboard Stats is clicked
    // await loadUsers();
    
    // Logout handler
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        redirectToLogin();
    });
    
    // Add user button - now uses onclick in HTML
    
    // Close modal buttons
    document.getElementById('closeModal')?.addEventListener('click', () => {
        closeModal('userModal');
    });
    
    document.getElementById('cancelBtn')?.addEventListener('click', () => {
        closeModal('userModal');
    });
    
    document.getElementById('closeDeleteModal')?.addEventListener('click', () => {
        closeModal('deleteModal');
    });
    
    document.getElementById('cancelDeleteBtn')?.addEventListener('click', () => {
        closeModal('deleteModal');
    });

    // Profile modal handlers
    document.getElementById('closeProfileModal')?.addEventListener('click', () => {
        closeModal('profileModal');
    });
    
    document.getElementById('cancelProfileBtn')?.addEventListener('click', () => {
        closeModal('profileModal');
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
    
    // User form submit
    document.getElementById('userForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError('modalErrorMsg');
        
        const name = document.getElementById('userName').value.trim();
        const email = document.getElementById('userEmail').value.trim();
        const password = document.getElementById('userPassword').value;
        const role = document.getElementById('userRole').value;
        
        const userData = { name, email, role };
        if (password) {
            if (password.length < 6) {
                showError('modalErrorMsg', 'Password must be at least 6 characters');
                return;
            }
            userData.password = password;
        }
        
        setLoading('saveUserBtn', true);
        
        try {
            if (editingUserId) {
                await updateUser(editingUserId, userData);
            } else {
                await createUser(userData);
            }
            
            closeModal('userModal');
            await loadUsers();
        } catch (error) {
            showError('modalErrorMsg', error.message);
        } finally {
            setLoading('saveUserBtn', false);
        }
    });
    
    // Profile form submit
    document.getElementById('profileForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError('profileErrorMsg');
        document.getElementById('profileSuccessMsg').style.display = 'none';
        
        const name = document.getElementById('profileName').value.trim();
        const email = document.getElementById('profileEmail').value.trim();
        
        if (!name || !email) {
            showError('profileErrorMsg', 'Please fill in all fields');
            return;
        }
        
        setLoading('submitProfileBtn', true);
        
        try {
            const res = await fetch('/api/user/request-change', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${getToken()}`,
                },
                body: JSON.stringify({ name, email }),
            });

            if (res.status === 401) {
                redirectToLogin();
                return;
            }

            const data = await res.json();
            
            if (data.success) {
                const successMsg = document.getElementById('profileSuccessMsg');
                successMsg.textContent = '✓ Request sent for admin approval! You will be notified once processed.';
                successMsg.style.display = 'block';
                
                // Clear form
                document.getElementById('profileForm').reset();
                
                // Close modal after 2 seconds
                setTimeout(() => {
                    closeModal('profileModal');
                    successMsg.style.display = 'none';
                }, 2500);
            } else {
                showError('profileErrorMsg', data.error || 'Failed to submit request');
            }
        } catch (error) {
            console.error('Error submitting profile update:', error);
            showError('profileErrorMsg', 'An error occurred. Please try again.');
        } finally {
            setLoading('submitProfileBtn', false);
        }
    });
    
    // Delete confirmation
    document.getElementById('confirmDeleteBtn')?.addEventListener('click', async () => {
        if (!userToDelete) return;
        
        setLoading('confirmDeleteBtn', true);
        
        try {
            await deleteUser(userToDelete);
            closeModal('deleteModal');
            userToDelete = null;
            await loadUsers();
        } catch (error) {
            alert(error.message);
        } finally {
            setLoading('confirmDeleteBtn', false);
        }
    });
});

// Function to show profile modal
function showProfileModal() {
    if (!currentUser) return;
    
    // Pre-fill with current user data
    document.getElementById('profileName').value = currentUser.name || '';
    document.getElementById('profileEmail').value = currentUser.email || '';
    
    hideError('profileErrorMsg');
    document.getElementById('profileSuccessMsg').style.display = 'none';
    
    openModal('profileModal');
}

// Make functions globally accessible for onclick handlers
window.openEditModal = openEditModal;
window.openDeleteModal = openDeleteModal;
window.showAddUserModal = showAddUserModal;
window.showProfileModal = showProfileModal;
