/* =========================================
   1. DATA & STATE (The Gold Reserves)
   ========================================= */
let checkingBalance = 1250;
let savingsBalance = 5000;
let isMicActive = false;
let adventurerVoice = null;

const checkingDisplay = document.getElementById('checking-balance');
const savingsDisplay = document.getElementById('savings-balance');
const goldInput = document.getElementById('gold-amount');

/* =========================================
   2. THE PIRATE'S VOICE (Microsoft David)
   ========================================= */
function loadVoices() {
    const voices = window.speechSynthesis.getVoices();
    
    // Try to find Irish English voice, or fall back to first available
    adventurerVoice = voices.find(voice => voice.lang === 'en-IE') 
                     || voices.find(voice => voice.name.includes('Ireland'))
                     || voices.find(voice => voice.name.includes('David'))
                     || voices[0];

    console.log("Available voices:", voices.map(v => `${v.name} (${v.lang})`));
    console.log("Active Pirate Voice:", adventurerVoice ? adventurerVoice.name : "None");
}

window.speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();

function pirateTranslate(key, val = 0) {
    const phrases = {
        'balance': `Avast! Ye have ${checkingBalance} gold coins in the hold, Captain.`,
        'transfer': `Arr! Moving the loot to the deep vault!`,
        'deposit': `Huzzah! Added ${val} gold to the chest. The haul grows!`,
        'withdraw': `Taking ${val} gold from the chest, Captain!`,
        'spy_mode': `Dousing the lanterns... we're invisible now, ye scallywag.`,
        'standard_mode': `Returning to the clearing, landlubber.`,
        'error': `Belay that! We haven't enough gold for such a venture!`
    };
    return phrases[key] || key;
}

function speak(message) {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(message);
    if (adventurerVoice) {
        speech.voice = adventurerVoice;
    }
    speech.pitch = 0.8;  // Adjusted for better sound
    speech.rate = 0.9;   // Adjusted for clarity
    speech.volume = 1.0; // Make sure volume is at max
    
    console.log("Speaking:", message);
    console.log("Using voice:", speech.voice ? speech.voice.name : "default");
    
    window.speechSynthesis.speak(speech);

}
/* =========================================
   3. CORE BANKING LOGIC
   ========================================= */

function updateDisplay() {
    checkingDisplay.textContent = checkingBalance.toLocaleString();
    savingsDisplay.textContent = savingsBalance.toLocaleString();
}
function depositGold(amount) {
    if (amount > 0) {
        checkingBalance += amount;
        updateDisplay();
        speak(pirateTranslate('deposit', amount));
    }
}

function withdrawGold(amount) {
    if (amount > 0 && checkingBalance >= amount) {
        checkingBalance -= amount;
        updateDisplay();
        speak(pirateTranslate('withdraw', amount));
    } else {
        speak(pirateTranslate('error'));
    }
}

// THIS IS THE KEY: Wait for the HTML to load before wiring the buttons
window.addEventListener('DOMContentLoaded', () => {
    
    // Wire the Deposit Button
    document.getElementById('deposit-btn').addEventListener('click', () => {
        const amount = parseInt(document.getElementById('gold-amount').value);
        depositGold(amount);
        document.getElementById('gold-amount').value = '';
    });

    // Wire the Withdraw Button
    document.getElementById('withdraw-btn').addEventListener('click', () => {
        const amount = parseInt(document.getElementById('gold-amount').value);
        withdrawGold(amount);
        document.getElementById('gold-amount').value = '';
    });

    // Wire the Transfer Button
    document.getElementById('transfer-btn').addEventListener('click', () => {
        const amount = parseInt(document.getElementById('gold-amount').value);
        if (amount > 0 && checkingBalance >= amount) {
            checkingBalance -= amount;
            savingsBalance += amount;
            updateDisplay();
            document.getElementById('gold-amount').value = '';
            speak(pirateTranslate('transfer'));
        } else {
            speak(pirateTranslate('error'));
        }
    });
});

// Spy Mode Toggle
function toggleSpyMode() {
    document.body.classList.toggle('spy-mode');
    const isSpy = document.body.classList.contains('spy-mode');
    const modeTag = document.getElementById('mode-tag');
    
    if (isSpy) {
        modeTag.textContent = "Mode: Spy (Invisible)";
        speak(pirateTranslate('spy_mode'));
    } else {
        modeTag.textContent = "Mode: Standard";
        speak(pirateTranslate('standard_mode'));
    }
}

document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === 's') toggleSpyMode();
});

/* =========================================
   4. ADAPTIVE UI (The Chameleon/Brightness)
   ========================================= */
function activateCamouflage(detectedColor) {
    const root = document.querySelector(':root');
    root.style.setProperty('--jungle-dark', detectedColor);
    console.log("Camouflage synced to:", detectedColor);
}

function adjustBrightness(val) {
    // 0 = Dark, 255 = Bright
    const root = document.querySelector(':root');
    const opacity = val < 50 ? 1.0 : 0.6; // Get brighter in the dark
    root.style.setProperty('--text-opacity', opacity);
}

/* =========================================
   5. THE EAR (Speech Recognition)
   ========================================= */
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const mic = new Recognition();
mic.continuous = true;

// This is set to English (Ireland)
mic.lang = 'en-IE'; 
mic.interimResults = false;

function startSpyVoice() {
    window.speechSynthesis.cancel(); 
    
    isMicActive = true;
    mic.start();
    
    document.getElementById('status-text').textContent = "Mic: Listening...";
    
    speak("The ear is open, Captain. I'm listening.");
}
function stopSpyVoice() {
    isMicActive = false;
    mic.stop();
    document.getElementById('status-text').textContent = "Mic: Dormant";
    speak("System Offline");
}

mic.onresult = (event) => {
    const transcript = event.results[event.results.length - 1][0].transcript.trim().toLowerCase();
    handleVoiceCommand(transcript);
};

mic.onend = () => { if (isMicActive) mic.start(); };

function handleVoiceCommand(text) {
    console.log("Captain says:", text); // Helpful for debugging

    // 1. Check for Balance
    if (text.includes('balance') || text.includes('gold')) {
        speak(pirateTranslate('balance'));
    }
    
    // 2. Check for Transfer
    if (text.includes('transfer') || text.includes('move')) {
        if (checkingBalance > 0) {
            savingsBalance += checkingBalance;
            checkingBalance = 0;
            updateDisplay();
            speak(pirateTranslate('transfer'));
        }
    }

    // 3. Check for Deposit + Amount
    if (text.includes('deposit') || text.includes('add')) {
        const numbers = text.match(/\d+/); 
        if (numbers) {
            const amount = parseInt(numbers[0]);
            depositGold(amount);
        } else {
            speak("Ye forgot to tell me the amount, Captain!");
        }
    }

    // 4. Check for Withdraw + Amount
    if (text.includes('withdraw') || text.includes('take')) {
        const numbers = text.match(/\d+/);
        if (numbers) {
            withdrawGold(parseInt(numbers[0]));
        } else {
            speak("How much loot are we taking, sir?");
        }
    }

    // 5. Check for Spy Mode Toggle
    if (text.includes('spy') || text.includes('dark')) {
        toggleSpyMode();
    }
}