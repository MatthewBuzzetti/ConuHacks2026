let checkingBalance = 1250;
let savingsBalance = 5000;

// 1. Selecting Elements
const checkingDisplay = document.getElementById('checking-balance');
const savingsDisplay = document.getElementById('savings-balance');
const goldInput = document.getElementById('gold-amount');

// 2. Core Banking Functions
function updateDisplay() {
    checkingDisplay.textContent = checkingBalance.toLocaleString();
    savingsDisplay.textContent = savingsBalance.toLocaleString();
}

document.getElementById('transfer-btn').addEventListener('click', () => {
    const amount = parseInt(goldInput.value);
    if (amount > 0 && checkingBalance >= amount) {
        checkingBalance -= amount;
        savingsBalance += amount;
        updateDisplay();
        goldInput.value = '';
        console.log("Captain, the loot has been moved!");
    } else {
        alert("Not enough gold in the checking chest, Captain!");
    }
});

document.getElementById('withdraw-btn').addEventListener('click', () => {
    const amount = parseInt(goldInput.value);
    if (amount > 0 && checkingBalance >= amount) {
        checkingBalance -= amount;
        updateDisplay();
        goldInput.value = '';
    } else {
        alert("You cannot withdraw what you do not have!");
    }
});

document.getElementById('deposit-btn').addEventListener('click', () => {
    const amount = parseInt(goldInput.value);
    if (amount > 0) {
        checkingBalance += amount;
        updateDisplay();
        goldInput.value = '';
    }
});

/* =========================================
   CAMERA SENSOR LOGIC (Brightness & Color)
   ========================================= */

let sensorInterval;
let isSensorActive = false;
let currentScreenBrightness = 1.0; // For smoothing

async function initAmbientSensor() {
    if (isSensorActive) return;

    // Create hidden elements if they don't exist yet
    if (!document.getElementById('ambient-video')) {
        const hiddenDiv = document.createElement('div');
        hiddenDiv.style.display = 'none';
        hiddenDiv.innerHTML = '<video id="ambient-video" autoplay playsinline></video><canvas id="sensor-canvas"></canvas>';
        document.body.appendChild(hiddenDiv);
    }

    const video = document.getElementById('ambient-video');

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'user' } 
        });
        
        video.srcObject = stream;
        
        console.log("Visual sensors engaged automatically.");
        // speak("Visual sensors online."); // Optional voice feedback
        
        if (sensorInterval) clearInterval(sensorInterval);
        sensorInterval = setInterval(scanEnvironment, 2000); // Scan every 2 seconds
        
        isSensorActive = true;
        
    } catch (err) {
        console.warn("Auto-start blocked. Waiting for interaction...");
    }
}

function scanEnvironment() {
    const video = document.getElementById('ambient-video');
    const canvas = document.getElementById('sensor-canvas');
    
    // Safety check: Is video ready?
    if (!video || video.readyState !== video.HAVE_ENOUGH_DATA) return;

    const ctx = canvas.getContext('2d');
    canvas.width = 100; 
    canvas.height = 100;

    // Draw current frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // 1. Calculate & Apply Brightness
    const brightness = calculateAverageBrightness(ctx, canvas.width, canvas.height);
    applyInverseBrightness(brightness);

    // 2. Calculate & Apply Color Theme
    const avgColor = calculateAverageColor(ctx, canvas.width, canvas.height);
    applyAmbientTheme(avgColor);
}

// --- Helper: Brightness Math ---
function calculateAverageBrightness(ctx, width, height) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    let colorSum = 0;

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const avg = Math.floor((r + g + b) / 3);
        colorSum += avg;
    }
    return Math.floor(colorSum / (width * height));
}

function applyInverseBrightness(cameraBrightness) {
    let normalizedLevel = cameraBrightness / 255;
    
    // Logic: Dark Room (0.0) -> Bright Screen / Bright Room (1.0) -> Dim Screen
    let targetBrightness = 1.8 - (normalizedLevel * 0.8);
    
    // Safety Floor: Never go below 80% brightness
    targetBrightness = Math.max(0.8, targetBrightness);

    // Smoothing (Weighted Average) to prevent flickering
    currentScreenBrightness = currentScreenBrightness + (targetBrightness - currentScreenBrightness) * 0.1;

    document.body.style.filter = `brightness(${currentScreenBrightness})`;
}

// --- Helper: Color Math ---
function calculateAverageColor(ctx, width, height) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    
    let rSum = 0, gSum = 0, bSum = 0;
    const pixelCount = width * height;

    for (let i = 0; i < data.length; i += 4) {
        rSum += data[i];
        gSum += data[i + 1];
        bSum += data[i + 2];
    }

    return {
        r: Math.floor(rSum / pixelCount),
        g: Math.floor(gSum / pixelCount),
        b: Math.floor(bSum / pixelCount)
    };
}

function applyAmbientTheme(color) {
    // We need to keep the background DARK so white text is readable.
    // Multiply the camera color by 0.2 (20% intensity)
    const darknessFactor = 0.2; 

    const r = Math.floor(color.r * darknessFactor);
    const g = Math.floor(color.g * darknessFactor);
    const b = Math.floor(color.b * darknessFactor);

    const newColor = `rgb(${r}, ${g}, ${b})`;
    
    // Apply to the CSS Variable
    document.documentElement.style.setProperty('--jungle-dark', newColor);
    
    // Optional: Adjust Gold Color based on tint
    // If it's very Blue, make gold 'Cyan-ish'. If Red, make gold 'Yellow'.
    if (color.b > color.r && color.b > color.g) {
        document.documentElement.style.setProperty('--gold', '#00ccff'); // Blue Tint
    } else {
        document.documentElement.style.setProperty('--gold', '#d4af37'); // Classic Gold
    }
}

/* =========================================
   AUTO-START TRIGGERS
   ========================================= */
// Try on load
window.addEventListener('load', initAmbientSensor);

// Try on first click (backup)
document.body.addEventListener('click', () => {
    if (!isSensorActive) initAmbientSensor();
}, { once: true });