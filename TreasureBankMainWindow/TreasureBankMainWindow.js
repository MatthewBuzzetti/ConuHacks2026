let checkingBalance = 1250;
let savingsBalance = 5000;

// 2. Selecting Elements (Connecting to the "Hardware")
const checkingDisplay = document.getElementById('checking-balance');
const savingsDisplay = document.getElementById('savings-balance');
const goldInput = document.getElementById('gold-amount');

// 3. The Core Functions
function updateDisplay() {
    // This updates the "UI" whenever the data changes
    checkingDisplay.textContent = checkingBalance.toLocaleString();
    savingsDisplay.textContent = savingsBalance.toLocaleString();
}

// Logic for the "Transfer to Vault" button
document.getElementById('transfer-btn').addEventListener('click', () => {
    const amount = parseInt(goldInput.value);

    // Basic Logic Gate: Can we afford this?
    if (amount > 0 && checkingBalance >= amount) {
        checkingBalance -= amount;
        savingsBalance += amount;
        
        updateDisplay();
        goldInput.value = ''; // Clear the input
        console.log("Captain, the loot has been moved!");
    } else {
        alert("Not enough gold in the checking chest, Captain!");
    }
});

// Logic for "Withdraw" (Taking gold out of checking)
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

// Logic for "Deposit" (Adding gold to checking)
document.getElementById('deposit-btn').addEventListener('click', () => {
    const amount = parseInt(goldInput.value);
    
    if (amount > 0) {
        checkingBalance += amount;
        updateDisplay();
        goldInput.value = '';
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === 's') {
        document.body.classList.toggle('spy-mode');
        
        const isSpy = document.body.classList.contains('spy-mode');
        const modeTag = document.getElementById('mode-tag');
        
        if (isSpy) {
            modeTag.textContent = "Mode: Spy (Invisible)";
            speak("Spy mode active. The jungle has gone dark, Captain.");
        } else {
            modeTag.textContent = "Mode: Standard";
            speak("Returning to the clearing.");
        }
    }
});

// The "Indiana Jones" Voice Synth
function speak(message) {
    const speech = new SpeechSynthesisUtterance(message);
    speech.pitch = 0.8; // Deeper voice
    speech.rate = 0.9;  // Slower, more deliberate
    window.speechSynthesis.speak(speech);
}

// This function will be triggered by the Raspberry Pi data
function adjustCamouflage(brightnessValue) {
    // brightnessValue would be 0 (dark) to 100 (bright)
    const root = document.querySelector(':root');
    
    if (brightnessValue < 30) {
        // Deep Cave Colors
        root.style.setProperty('--jungle-dark', '#050a05');
        root.style.setProperty('--gold', '#00ccff'); // Blue "bioluminescent" gold
        speak("Ambience detected: Dark cave. Adjusting optics.");
    } else {
        // Bright Jungle Colors
        root.style.setProperty('--jungle-dark', '#0d1a0d');
        root.style.setProperty('--gold', '#d4af37');
    }
}