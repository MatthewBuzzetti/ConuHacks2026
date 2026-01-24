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