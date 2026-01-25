
const URL = "https://teachablemachine.withgoogle.com/models/tVizjjPx1/";

let model, webcam, maxPredictions;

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
    try {
        const prediction = await model.predict(webcam.canvas);
        
        // Check for "2 people" class
        const twoPeopleClass = prediction.find(p => p.className === "2 people");

        if (twoPeopleClass && twoPeopleClass.probability > 0.50) {
            console.log('2 people detected:', twoPeopleClass.probability);

            if (!document.body.classList.contains('spy-mode')) {
                console.log('Activating spy mode');
                toggleSpyMode();
            }
        } else {
            if (document.body.classList.contains('spy-mode')) {
                console.log('Deactivating spy mode');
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
