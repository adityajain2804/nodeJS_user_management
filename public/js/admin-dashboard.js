// Global state
let currentUser = null;
let requestToReject = null;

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
        if (currentUser.role !== 'admin') {
            alert('Access denied. Admin only.');
            window.location.href = '/dashboard.html';
            return false;
        }
        return true;
    } catch (e) {
        redirectToLogin();
        return false;
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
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

// API calls
async function loadRequests() {
    const token = getToken();
    const tbody = document.getElementById('requestsTableBody');
    const emptyState = document.getElementById('emptyState');
    
    try {
        console.log('[ADMIN] Fetching change requests...');
        const res = await fetch('/api/admin/change-requests', {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('[ADMIN] Response status:', res.status);

        if (res.status === 401) {
            console.error('[ADMIN] Unauthorized - redirecting to login');
            redirectToLogin();
            return;
        }

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            console.error('[ADMIN] Error response:', errorData);
            throw new Error(errorData.error || 'Failed to fetch requests');
        }

        const requests = await res.json();
        console.log('[ADMIN] Received requests:', requests.length);

        if (requests.length === 0) {
            tbody.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        
        tbody.innerHTML = requests.map(req => {
            const changes = req.requestedChanges || {};
            const changesHtml = Object.entries(changes)
                .map(([key, value]) => `<strong>${key}:</strong> ${escapeHtml(String(value))}`)
                .join('<br>');
            
            return `
                <tr>
                    <td>${escapeHtml(req.userId?.name || 'Unknown')}</td>
                    <td>${escapeHtml(req.userId?.email || 'N/A')}</td>
                    <td class="hide-mobile">${changesHtml || 'No changes'}</td>
                    <td>
                        <span class="role-badge ${req.status === 'pending' ? 'user' : req.status === 'approved' ? 'admin' : ''}" style="${req.status === 'rejected' ? 'background: #fee2e2; color: #991b1b;' : ''}">
                            ${req.status.toUpperCase()}
                        </span>
                    </td>
                    <td class="hide-mobile">${formatDate(req.createdAt)}</td>
                    <td>
                        ${req.status === 'pending' ? `
                            <div class="action-btns">
                                <button class="btn-icon btn-edit" onclick="approveRequest('${req._id}')" title="Approve">
                                    ✓ Approve
                                </button>
                                <button class="btn-icon btn-delete" onclick="openRejectModal('${req._id}')" title="Reject">
                                    ✗ Reject
                                </button>
                            </div>
                        ` : `
                            <span style="color: var(--text-secondary); font-size: 0.875rem;">Processed</span>
                        `}
                    </td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading requests:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center" style="padding: 2rem; color: var(--danger-color);">
                    Error loading requests. Please try again.
                </td>
            </tr>
        `;
    }
}

async function approveRequest(requestId) {
    const token = getToken();
    
    if (!confirm('Are you sure you want to approve this change request?')) {
        return;
    }
    
    try {
        const res = await fetch(`/api/admin/change-requests/${requestId}/approve`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` }
        });

        if (res.status === 401) {
            redirectToLogin();
            return;
        }

        const data = await res.json();
        
        if (data.success) {
            alert('✓ Request approved successfully!');
            loadRequests();
        } else {
            alert(data.error || 'Failed to approve request');
        }
    } catch (error) {
        console.error('Error approving request:', error);
        alert('An error occurred. Please try again.');
    }
}

function openRejectModal(requestId) {
    requestToReject = requestId;
    document.getElementById('rejectComment').value = '';
    hideError('rejectErrorMsg');
    openModal('rejectModal');
}

async function rejectRequest(requestId, comment) {
    const token = getToken();
    
    try {
        const res = await fetch(`/api/admin/change-requests/${requestId}/reject`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}` 
            },
            body: JSON.stringify({ comment })
        });

        if (res.status === 401) {
            redirectToLogin();
            return;
        }

        const data = await res.json();
        
        if (data.success) {
            alert('✓ Request rejected');
            closeModal('rejectModal');
            loadRequests();
        } else {
            throw new Error(data.error || 'Failed to reject request');
        }
    } catch (error) {
        console.error('Error rejecting request:', error);
        throw error;
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    if (!checkAuthAndRedirect()) return;
    
    // Update user info
    const userInfoEl = document.getElementById('userInfo');
    if (userInfoEl && currentUser) {
        userInfoEl.textContent = `${currentUser.name} (Admin)`;
    }
    
    // Load requests
    await loadRequests();
    
    // Logout handler
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        redirectToLogin();
    });
    
    // Modal handlers
    document.getElementById('closeRejectModal')?.addEventListener('click', () => {
        closeModal('rejectModal');
    });
    
    document.getElementById('cancelRejectBtn')?.addEventListener('click', () => {
        closeModal('rejectModal');
    });
    
    // Reject form submit
    document.getElementById('rejectForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError('rejectErrorMsg');
        
        const comment = document.getElementById('rejectComment').value.trim();
        
        if (!comment) {
            showError('rejectErrorMsg', 'Please provide a reason for rejection');
            return;
        }
        
        if (!requestToReject) {
            showError('rejectErrorMsg', 'No request selected');
            return;
        }
        
        setLoading('confirmRejectBtn', true);
        
        try {
            await rejectRequest(requestToReject, comment);
            requestToReject = null;
        } catch (error) {
            showError('rejectErrorMsg', error.message);
        } finally {
            setLoading('confirmRejectBtn', false);
        }
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
});

// Make functions globally accessible
window.loadRequests = loadRequests;
window.approveRequest = approveRequest;
window.openRejectModal = openRejectModal;
