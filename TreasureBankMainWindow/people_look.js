
const URL = "https://teachablemachine.withgoogle.com/models/tVizjjPx1/";

window.manualSpyModeOverride = false;
let model, webcam, maxPredictions;
window.consecutiveTwoPeopleCount = 0;
window.consecutiveNotTwoPeopleCount = 0;
const THRESHOLD_COUNT = 5; // Must detect consistently for 5 frames before toggling

async function init() {
    try {
        const modelURL = URL + "model.json";
        const metadataURL = URL + "metadata.json";

        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();
        console.log('Model loaded! Classes:', maxPredictions);

        // Setup webcam (hidden)
        const flip = true;
        webcam = new tmImage.Webcam(200, 200, flip);
        await webcam.setup();
        await webcam.play();
        console.log('Webcam started');

        // Start prediction loop
        window.requestAnimationFrame(loop);
        
    } catch (error) {
        console.error('Init error:', error);
    }
}

async function loop() {
    webcam.update();
    await predict();
    window.requestAnimationFrame(loop);
}

async function predict() {

    if (window.manualSpyModeOverride) {
        return;
    }

    try {
        const prediction = await model.predict(webcam.canvas);
        
        // Check for "2 people" class
        const twoPeopleClass = prediction.find(p => p.className === "2 people");

        if (twoPeopleClass && twoPeopleClass.probability > 0.50) {
            // Increment "2 people" counter, reset the other
            window.consecutiveTwoPeopleCount++;
            window.consecutiveNotTwoPeopleCount = 0;
            
            // Only activate spy mode after consistent detection
            if (window.consecutiveTwoPeopleCount >= THRESHOLD_COUNT && !document.body.classList.contains('spy-mode')) {
                console.log('Activating spy mode - 2 people detected consistently');
                toggleSpyMode();
            }
        } else {
            // Increment "not 2 people" counter, reset the other
            window.consecutiveNotTwoPeopleCount++;
            window.consecutiveTwoPeopleCount = 0;
            
            // Only deactivate spy mode after consistent detection
            if (window.consecutiveNotTwoPeopleCount >= THRESHOLD_COUNT && document.body.classList.contains('spy-mode')) {
                console.log('👤 Deactivating spy mode - less than 2 people');
                toggleSpyMode();
            }
        }
    } catch (error) {
        console.error('Prediction error:', error);
    }
}

// Start when page loads
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        init();
    }, 500);
});
