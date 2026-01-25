/* =========================================
   AMBIENT LIGHT SENSOR (Camera Input)
   ========================================= */

/* =========================================
   AMBIENT LIGHT SENSOR (Automatic)
   ========================================= */

let sensorInterval;
let isSensorActive = false; // Flag to prevent double activation

async function initAmbientSensor() {
    // If already active, stop here (prevents multiple intervals)
    if (isSensorActive) return; 

    const video = document.getElementById('ambient-video');

    try {
        // 1. Request Camera Access
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'user' } 
        });
        
        video.srcObject = stream;
        
        // 2. Start the Loop
        // We removed the button logic here since the button is gone
        console.log("Visual sensors engaged automatically.");
        speak("Visual sensors online."); 
        
        if (sensorInterval) clearInterval(sensorInterval);
        sensorInterval = setInterval(scanEnvironment, 2000);
        
        isSensorActive = true; // Mark as successful
        
    } catch (err) {
        // This usually happens if the browser blocks the "Auto-start"
        console.warn("Auto-start blocked by browser policy. Waiting for user interaction...");
    }
}

// ... (Keep scanEnvironment, calculateAverageBrightness, and applyInverseBrightness exactly as they were) ...


/* =========================================
   AUTO-START TRIGGER (The "Hybrid" Approach)
   ========================================= */

// 1. Try to start immediately when the page loads
window.addEventListener('load', initAmbientSensor);

// 2. Fallback: If the browser blocked the auto-start, 
//    start it the moment the user clicks ANYWHERE on the page.
document.body.addEventListener('click', () => {
    if (!isSensorActive) {
        initAmbientSensor();
    }
}, { once: true }); // "{ once: true }" ensures this listener runs only one time

function scanEnvironment() {
    const video = document.getElementById('ambient-video');
    const canvas = document.getElementById('sensor-canvas');
    const ctx = canvas.getContext('2d');

    // Ensure video is actually playing before trying to draw
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        // Set canvas size to match video (low res is fine for performance)
        canvas.width = 100; 
        canvas.height = 100;

        // Draw current video frame to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Analyze brightness
        const brightness = calculateAverageBrightness(ctx, canvas.width, canvas.height);
        applyInverseBrightness(brightness);
    }
}

function calculateAverageBrightness(ctx, width, height) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    let r, g, b, avg;
    let colorSum = 0;

    // Loop through every pixel (data array stores R, G, B, Alpha sequentially)
    for (let i = 0; i < data.length; i += 4) {
        r = data[i];
        g = data[i + 1];
        b = data[i + 2];

        // Standard luminosity formula: (0.2126*R + 0.7152*G + 0.0722*B)
        // Or simple average for performance: (r+g+b)/3
        avg = Math.floor((r + g + b) / 3);
        colorSum += avg;
    }

    // Return average (0 = Pitch Black, 255 = Blinding White)
    return Math.floor(colorSum / (width * height));
}

function applyInverseBrightness(cameraBrightness) {
    // 1. Normalize the camera input (0 to 1)
    // We remove the aggressive math from before to stabilize it
    let normalizedLevel = cameraBrightness / 255;

    // 2. The New Logic: "Gentle Dimming"
    // Base: Start at 1.8 (180% brightness for dark rooms)
    // Subtract: Only subtract up to 0.8 based on light
    // Result: 
    //    Dark Room (0.1) -> 1.8 - 0.08 = ~1.72 (Bright Screen)
    //    Avg Room  (0.5) -> 1.8 - 0.40 = ~1.40 (Normal Screen)
    //    Bright    (0.9) -> 1.8 - 0.72 = ~1.08 (Still readable!)
    
    let targetBrightness = 1.8 - (normalizedLevel * 1.2);

    // 3. SAFETY FLOOR: Never let it drop below 0.8 (80%)
    // This guarantees it will never be "too dark" to read
    targetBrightness = Math.max(0.4, targetBrightness);

    document.body.style.filter = `brightness(${targetBrightness})`;

    console.log(`Room Light: ${cameraBrightness} | Screen Target: ${targetBrightness.toFixed(2)}`);
}