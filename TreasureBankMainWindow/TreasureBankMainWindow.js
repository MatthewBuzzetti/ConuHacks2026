// 1. Initialize Balances from Storage (or use defaults)
let checkingBalance = Math.round(parseFloat(localStorage.getItem('treasureBankBalance')), 2) || 1250;
let savingsBalance = Math.round(parseFloat(localStorage.getItem('treasureBankSavings')), 2) || 5000;
let coinsBalance = Math.round(parseFloat(localStorage.getItem('treasureBankCoins')), 2) || 100;

// 1. Selecting Elements
const checkingDisplay = document.getElementById('checking-balance');
const savingsDisplay = document.getElementById('savings-balance');
const coinsDisplay = document.getElementById('coins-balance');
const goldInput = document.getElementById('gold-amount');

/* ======================
   2. THE PIRATE'S VOICE
   ====================== */
function loadVoices() {
    const voices = window.speechSynthesis.getVoices();
    
    // Try to find Irish English voice, or fall back to first available
    adventurerVoice = voices.find(voice => voice.lang === 'en-IE') 
                     || voices.find(voice => voice.name.includes('Ireland'))
                     || voices.find(voice => voice.name.includes('Sean'))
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
        'deposit': `Huzzah! Added ${val} gold to the chest!`,
        'withdraw': `Taking ${val} gold from the chest, Captain!`,
        'spy_mode': `Dousing the lanterns... we're invisible now, ye scallywag.`,
        'standard_mode': `Returning to the clearing, landlubber.`,
        'treasure': `Treasure acquired! ${val} gold coins from the hunt added to your wallet, Captain!`,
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
    speech.pitch = 0.8;
    speech.rate = 0.9;
    speech.volume = 1.0;
    
    console.log("Speaking:", message);
    console.log("Using voice:", speech.voice ? speech.voice.name : "default");
    
    window.speechSynthesis.speak(speech);
}

/* =========================================
   3. CORE BANKING LOGIC
   ========================================= */

function updateDisplay() {
    // SAVE all balances to storage
    localStorage.setItem('treasureBankBalance', checkingBalance);
    localStorage.setItem('treasureBankSavings', savingsBalance);
    localStorage.setItem('treasureBankCoins', coinsBalance);
    
    // Update the screen text
    checkingDisplay.textContent = checkingBalance.toLocaleString();
    savingsDisplay.textContent = savingsBalance.toLocaleString();
    coinsDisplay.textContent = coinsBalance.toLocaleString();
    
    updateInvestmentBalance();
}

function updateInvestmentBalance() {
    try {
        // 1. Get the investment data from storage
        const investmentData = localStorage.getItem('investmentData');
        let totalInvested = 0;

        if (investmentData) {
            const investments = JSON.parse(investmentData);
            
            // 2. Sum up the dollar value of all metals
            // (Using || 0 ensures it doesn't break if a metal is missing)
            totalInvested = (investments['Gold'] || 0) + 
                          (investments['Silver'] || 0) + 
                          (investments['Bronze'] || 0);
        }

        // 3. Update the display text
        const investmentDisplay = document.getElementById('investment-balance');
        if (investmentDisplay) {
            // Formats with commas and 2 decimals (e.g., "1,250.00")
            investmentDisplay.textContent = totalInvested.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
    } catch (e) {
        console.error('Error updating investment balance:', e);
    }
}

function depositGold(amount) {
    if (amount < coinsBalance) {
        checkingBalance += amount;
        coinsBalance -= amount;
        updateDisplay();
        speak(pirateTranslate('deposit', amount));
    } else {
        speak(pirateTranslate('error'));
    }
}

function withdrawGold(amount) {
    if (amount > 0 && checkingBalance >= amount) {
        checkingBalance -= amount;
        coinsBalance += amount;
        updateDisplay();
        speak(pirateTranslate('withdraw', amount));
        goldInput.value = '';
    } else {
        speak(pirateTranslate('error'));
    }
}

window.addEventListener('DOMContentLoaded', () => {
    updateDisplay();
    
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
    
    initAmbientSensor();
    setupTreasureHuntIntegration(); // NEW: Start treasure hunt integration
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
    if (event.key.toLowerCase() === 's') {
        window.manualSpyModeOverride = true;
        toggleSpyMode();
        
        // Re-enable camera control after 5 seconds
        setTimeout(() => {
            window.manualSpyModeOverride = false;
        }, 60000);  // <-- Change this number
    }
});

/* =========================================
   5. THE EAR (Speech Recognition)
   ========================================= */
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const mic = new Recognition();
mic.continuous = true;

mic.lang = 'en-IE'; 
mic.interimResults = false;

function startSpyVoice() {
    window.speechSynthesis.cancel(); 
    
    isMicActive = true;
    mic.start();
    
    document.getElementById('status-text').textContent = "Mic: Listening...";
    
    speak("Captain. I'm listening.");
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
    console.log("Captain says:", text);

    // 1. Check for Balance
    if (text.includes('balance') || text.includes('gold')) {
        speak(pirateTranslate('balance'));
    }
    
    // 2. Check for Transfer (bidirectional with amounts)
    else if (text.includes('transfer') || text.includes('move')) {
        const numbers = text.match(/\d+/);
        const amount = numbers ? parseInt(numbers[0]) : 0;
        
        // Transfer FROM savings TO checking
        if (text.includes('from savings') || text.includes('from vault')) {
            if (amount > 0 && savingsBalance >= amount) {
                savingsBalance -= amount;
                checkingBalance += amount;
                updateDisplay();
                speak(`Arr! Moved ${amount} gold from the vault to the chest, Captain!`);
            } else if (amount > 0) {
                speak("Belay that! Not enough gold in the vault!");
            } else {
                speak("How much are we moving from the vault, Captain?");
            }
        }
        // Transfer TO savings (from checking)
        else if (text.includes('to savings') || text.includes('to vault')) {
            if (amount > 0 && checkingBalance >= amount) {
                checkingBalance -= amount;
                savingsBalance += amount;
                updateDisplay();
                speak(`Arr! Moved ${amount} gold to the deep vault!`);
            } else if (amount > 0) {
                speak(pirateTranslate('error'));
            } else {
                speak("How much are we stashing in the vault, Captain?");
            }
        }
        // Default transfer (to savings, all money if no amount)
        else {
            if (amount > 0 && checkingBalance >= amount) {
                checkingBalance -= amount;
                savingsBalance += amount;
                updateDisplay();
                speak(`Arr! Moved ${amount} gold to the vault!`);
            } else if (!amount && checkingBalance > 0) {
                savingsBalance += checkingBalance;
                checkingBalance = 0;
                updateDisplay();
                speak(pirateTranslate('transfer'));
            } else {
                speak(pirateTranslate('error'));
            }
        }
    }

    // 3. Check for Deposit + Amount
    else if (text.includes('deposit') || text.includes('add')) {
        const numbers = text.match(/\d+/); 
        if (numbers) {
            const amount = parseInt(numbers[0]);
            depositGold(amount);
        } else {
            speak("Ye forgot to tell me the amount, Captain!");
        }
    }

    // 4. Check for Withdraw + Amount
    else if (text.includes('withdraw') || text.includes('take')) {
        const numbers = text.match(/\d+/);
        if (numbers) {
            withdrawGold(parseInt(numbers[0]));
        } else {
            speak("How much loot are we taking, sir?");
        }
    }

    // 5. Check for Spy Mode Toggle
    else if (text.includes('spy') || text.includes('dark')) {
        window.manualSpyModeOverride = !window.manualSpyModeOverride;
        toggleSpyMode();
    }
}

/* =========================================
   6. TREASURE HUNT INTEGRATION
   ========================================= */

function receiveTreasureCoins(amount) {
    console.log(`Received ${amount} coins from treasure hunt!`);
    
    // Add directly to coins balance (wallet)
    coinsBalance += amount;
    updateDisplay();
    
    // Announce the treasure collection
    speak(pirateTranslate('treasure', amount));
    
    // Visual feedback - flash the coins chest
    const coinsChest = document.getElementById('coins-chest');
    if (coinsChest) {
        coinsChest.style.boxShadow = '0 0 30px rgba(255, 215, 0, 0.8)';
        setTimeout(() => {
            coinsChest.style.boxShadow = '';
        }, 2000);
    }
}

function setupTreasureHuntIntegration() {
    console.log('🏴‍☠️ Setting up treasure hunt integration...');
    
    // Simple polling to check for new coins
    let lastTotalCoins = 0;
    
    setInterval(async () => {
        try {
            // IMPORTANT: Replace with your actual ngrok URL
            const response = await fetch('https://cyclotomic-jenny-flameproof.ngrok-free.dev/get-collected-total', {
            headers: {
                'ngrok-skip-browser-warning': 'true'
         }
    });            const data = await response.json();
            
            console.log('Checking for treasure coins...', data);
            
            if (data.total > lastTotalCoins) {
                const newCoins = data.total - lastTotalCoins;
                console.log(`New treasure found! ${newCoins} coins`);
                receiveTreasureCoins(newCoins);
                lastTotalCoins = data.total;
            }
        } catch (error) {
            // Server not available - that's OK, just silently continue
            console.log('Treasure hunt server not connected');
        }
    }, 3000); // Check every 3 seconds
}

/* =========================================
   7. AUTOMATIC CAMERA SENSORS (Brightness & Color)
   ========================================= */
let sensorInterval;
let isSensorActive = false;
let currentScreenBrightness = 1.0; 

async function initAmbientSensor() {
    if (isSensorActive) return;

    const video = document.getElementById('ambient-video');

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'user' } 
        });
        
        video.srcObject = stream;
        
        if (sensorInterval) clearInterval(sensorInterval);
        sensorInterval = setInterval(scanEnvironment, 2000); 
        isSensorActive = true;
        
    } catch (err) {
        console.warn("Auto-start blocked. Waiting for user interaction.");
    }
}

document.body.addEventListener('click', () => {
    if (!isSensorActive) initAmbientSensor();
}, { once: true });

function scanEnvironment() {
    const video = document.getElementById('ambient-video');
    const canvas = document.getElementById('sensor-canvas');
    
    if (!video || video.readyState !== video.HAVE_ENOUGH_DATA) return;

    const ctx = canvas.getContext('2d');
    canvas.width = 100; 
    canvas.height = 100;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const brightness = calculateAverageBrightness(ctx, canvas.width, canvas.height);
    applyInverseBrightness(brightness);

    const avgColor = calculateAverageColor(ctx, canvas.width, canvas.height);
    applyAmbientTheme(avgColor);
}

function calculateAverageBrightness(ctx, width, height) {
    const data = ctx.getImageData(0, 0, width, height).data;
    let colorSum = 0;
    for (let i = 0; i < data.length; i += 4) {
        colorSum += Math.floor((data[i] + data[i + 1] + data[i + 2]) / 3);
    }
    return Math.floor(colorSum / (width * height));
}

function applyInverseBrightness(cameraBrightness) {
    let normalizedLevel = cameraBrightness / 255;
    let targetBrightness = 1.8 - (normalizedLevel * 0.8);
    targetBrightness = Math.max(0.8, targetBrightness);
    
    currentScreenBrightness = currentScreenBrightness + (targetBrightness - currentScreenBrightness) * 0.1;
    document.body.style.filter = `brightness(${currentScreenBrightness})`;
}

function calculateAverageColor(ctx, width, height) {
    const data = ctx.getImageData(0, 0, width, height).data;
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
    const darkFactor = 0.7;
    const lightFactor = 0.5;

    const r = Math.floor(color.r * darkFactor);
    const g = Math.floor(color.g * darkFactor);
    const b = Math.floor(color.b * darkFactor);
    
    document.documentElement.style.setProperty('--jungle-dark', `rgb(${r}, ${g}, ${b})`);

    const lr = Math.floor(color.r * lightFactor);
    const lg = Math.floor(color.g * lightFactor);
    const lb = Math.floor(color.b * lightFactor);

    document.documentElement.style.setProperty('--jungle-light', `rgb(${lr}, ${lg}, ${lb})`);
    document.documentElement.style.setProperty('--gold', '#d4af37');
}