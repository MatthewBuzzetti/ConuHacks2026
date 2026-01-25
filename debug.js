const debugPanel = document.getElementById('debug-content');

function log(message, type = 'info') {
    const colors = {
        info: 'lime',
        success: 'cyan',
        error: 'red',
        warning: 'yellow'
    };
    
    const timestamp = new Date().toLocaleTimeString();
    const entry = document.createElement('p');
    entry.style.color = colors[type] || 'white';
    entry.style.margin = '3px 0';
    entry.textContent = `[${timestamp}] ${message}`;
    
    debugPanel.appendChild(entry);
    
    // Keep only last 10 messages
    while (debugPanel.children.length > 10) {
        debugPanel.removeChild(debugPanel.firstChild);
    }
    
    console.log(message);
}

// Test if toggleSpyMode exists
window.addEventListener('DOMContentLoaded', () => {
    log('✓ DOM Loaded', 'success');
    
    if (typeof toggleSpyMode === 'function') {
        log('✓ toggleSpyMode function found', 'success');
    } else {
        log('✗ toggleSpyMode function NOT found!', 'error');
    }
    
    // Test spy mode manually
    setTimeout(() => {
        log('Testing spy mode toggle...', 'info');
        try {
            toggleSpyMode();
            log('✓ Spy mode toggle works!', 'success');
            setTimeout(() => toggleSpyMode(), 2000); // Toggle back
        } catch (e) {
            log('✗ Spy mode error: ' + e.message, 'error');
        }
    }, 2000);
});

// Check if Teachable Machine libraries loaded
if (typeof tmImage !== 'undefined') {
    log('✓ Teachable Machine library loaded', 'success');
} else {
    log('✗ Teachable Machine library NOT loaded!', 'error');
}

// Check if TensorFlow loaded
if (typeof tf !== 'undefined') {
    log('✓ TensorFlow.js loaded', 'success');
} else {
    log('✗ TensorFlow.js NOT loaded!', 'error');
}