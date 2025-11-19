const API_URL = 'http://localhost:5000/api';

document.getElementById('forgotPasswordForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const submitBtn = document.getElementById('submitBtn');
    const messageBox = document.getElementById('messageBox');
    const previewLinkBox = document.getElementById('previewLinkBox');
    
    // Reset displays
    messageBox.style.display = 'none';
    previewLinkBox.style.display = 'none';
    
    // Disable button
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    
    try {
        const response = await fetch(`${API_URL}/auth/forgot-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Show success with preview link
            if (data.previewUrl) {
                previewLinkBox.style.display = 'block';
                document.getElementById('previewLink').href = data.previewUrl;
            } else {
                showMessage('Reset code sent to your email!', 'success');
                setTimeout(() => {
                    window.location.href = 'reset-password.html';
                }, 2000);
            }
        } else {
            showMessage(data.error || 'Failed to send reset code', 'error');
        }
    } catch (error) {
        console.error('Forgot password error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Reset Code';
    }
});

function showMessage(message, type) {
    const messageBox = document.getElementById('messageBox');
    messageBox.textContent = message;
    messageBox.className = `message-box ${type}`;
    messageBox.style.display = 'block';
}
