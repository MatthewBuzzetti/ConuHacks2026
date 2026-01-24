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

// This is the "Camouflage" Receiver
function activateCamouflage(detectedColor) {
    const root = document.querySelector(':root');
    const companionOutput = document.getElementById('voice-companion');
    
    // 1. Update the background variable
    root.style.setProperty('--jungle-dark', detectedColor);
    
    // 2. Logic to determine the "Atmosphere" message
    let message = "";
    if (detectedColor === '#4a0000') {
        message = "Captain, we've reached the Volcanic Ridge. Camouflage set to Crimson.";
        root.style.setProperty('--gold', '#ffcc00'); // Brighter gold for red background
    } else if (detectedColor === '#002b4a') {
        message = "Submerging into the Blue Grotto. Bioluminescence active.";
        root.style.setProperty('--gold', '#00e5ff'); // Cyan gold for blue background
    } else {
        message = "Back in the thick of it. Standard Jungle Green restored.";
        root.style.setProperty('--gold', '#d4af37'); // Original gold
    }

    // 3. Update the UI and speak
    companionOutput.innerHTML = `<p><em>“${message}”</em></p>`;
    speak(message);
}

// 📡 THE PI BRIDGE: WebSocket Connection
// Replace 'localhost' with your Raspberry Pi's IP address later
const socket = new WebSocket('ws://localhost:5000');

// When the connection to the Pi is established
socket.onopen = () => {
    console.log("Connected to the Raspberry Pi Brain!");
    speak("Bridge established. Sensors are online, Captain.");
};

// This is the "ISR" (Interrupt Service Routine) for incoming Pi data
socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    // 1. Handle Camouflage (Color Data)
    if (data.type === 'color') {
        activateCamouflage(data.value);
    }
    
    // 2. Handle Voice Commands (Speech-to-Text)
    if (data.type === 'voice_command') {
        handleVoiceCommand(data.value);
    }

    // 3. Handle Brightness
    if (data.type === 'brightness') {
        adjustBrightness(data.value);
    }
};

// Function to handle the specific logic for voice commands
function handleVoiceCommand(command) {
    const feedback = document.getElementById('voice-companion');

    // "My Balance" command
    if (command.includes('balance') || command.includes('gold')) {
        speak(`Captain, your chest contains ${checkingBalance} gold coins.`);
        feedback.innerHTML = `<p><em>“Checking the ledger... You have ${checkingBalance} gold.”</em></p>`;
    }

    // "Transfer" command
    if (command.includes('transfer')) {
        const amount = checkingBalance;
        savingsBalance += amount;
        checkingBalance = 0;
        updateDisplay();
        speak("All gold has been moved to the vault for safekeeping.");
    }

    // "Spy Mode" command
    if (command.includes('spy mode') || command.includes('invisible')) {
        document.body.classList.add('spy-mode');
        speak("Going dark. Invisible mode active.");
    }
}

socket.onopen = () => {
    document.getElementById('connection-status').style.background = '#2ecc71'; // Green
    document.getElementById('status-text').textContent = "Pi Online";
    speak("Connection established, Captain.");
};

// 1. Initialize the "Ear" (Speech Recognition)
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const mic = new Recognition();

mic.continuous = true; // Keep listening
mic.interimResults = false; // Only send final phrases
mic.lang = 'en-US';

// 2. Start the Mic
function startSpyVoice() {
    mic.start();
    console.log("Listening for your command, Captain...");
}

// 3. The "Interrupt" - What happens when it hears a word
mic.onresult = (event) => {
    const transcript = event.results[event.results.length - 1][0].transcript.trim().toLowerCase();
    console.log("Heard:", transcript);

    handleVoiceCommand(transcript);
};

// Error handling (e.g., if mic is blocked)
mic.onerror = (event) => {
    console.error("Speech Recognition Error:", event.error);
};

let isMicActive = false;

function startSpyVoice() {
    isMicActive = true;
    mic.start();
    document.getElementById('status-text').textContent = "Mic: Listening...";
    console.log("Spy Ear Online.");
}

function stopSpyVoice() {
    isMicActive = false; 
    mic.stop(); // This triggers the 'onend' event
    document.getElementById('status-text').textContent = "Mic: Dormant";
    speak("The ear is closed, Captain. Stealth protocols offline.");
}

// 🛡️ The Updated Watchdog Timer
mic.onend = () => {
    // Only restart if the user HASN'T manually stopped it
    if (isMicActive) {
        console.log("Watchdog: Restarting microphone due to timeout...");
        mic.start();
    } else {
        console.log("Mic successfully deactivated.");
    }
};