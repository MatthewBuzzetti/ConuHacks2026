async function predict() {
    const prediction = await model.predict(webcam.canvas);
    
    console.log("All predictions:", prediction);
    
    // Display all predictions
    let html = "";
    for (let i = 0; i < prediction.length; i++) {
        html += prediction[i].className + ": " + prediction[i].probability.toFixed(2) + "<br>";
    }
    labelContainer.innerHTML = html;
    
    // Check if the "2 people" class has high confidence
    const twoPeopleClass = prediction.find(p => p.className === "2 people");
    
    console.log("2 people class:", twoPeopleClass);

    if (twoPeopleClass && twoPeopleClass.probability > 0.50) {
        console.log("ACTIVATING SPY MODE - 2 people detected with probability:", twoPeopleClass.probability);

        if (!document.body.classList.contains('spy-mode')) {
            toggleSpyMode();
        }
    } else {
        // Deactivate spy mode if it's currently active
        if (document.body.classList.contains('spy-mode')) {
            toggleSpyMode();
        }
    }
}