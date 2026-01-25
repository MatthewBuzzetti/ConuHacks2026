// Store investments
let investments = {
    'Gold': 0,
    'Silver': 0,
    'Bronze': 0
};

// Metal prices
const metalPrices = {
    'Gold': 1800,
    'Silver': 25,
    'Bronze': 5
};

// Track selected metal and balance
let selectedMetal = null;
// Load balance from the same storage key as the Main Window
let availableBalance = parseFloat(localStorage.getItem('treasureBankBalance')) || 1250.00;

// Load from localStorage if available
function loadInvestmentData() {
    const saved = localStorage.getItem('investmentData');
    if (saved) {
        try {
            investments = JSON.parse(saved);
        } catch (e) {
            console.error('Failed to load investment data:', e);
        }
    }
}

// Save to localStorage
function saveInvestmentData() {
    console.log('Saving investment data:', investments);
    localStorage.setItem('investmentData', JSON.stringify(investments));
    
    // NEW: Save the balance so the Main Window sees the changes
    localStorage.setItem('treasureBankBalance', availableBalance);
    
    console.log('Saved to localStorage');
}

// Function to handle metal selection
function investInMetal(metal) {
    // Remove previous selection
    document.querySelectorAll('.invest-btn').forEach(btn => btn.classList.remove('selected'));
    
    // Add selection to clicked button
    selectedMetal = metal;
    const button = event.target;
    button.classList.add('selected');
    button.style.transform = 'scale(0.95)';
    setTimeout(() => {
        button.style.transform = '';
        console.log(`Selected metal: ${metal}`);
    }, 150);
}

// Function to update balance display
function updateBalanceDisplay() {
    const balanceElement = document.querySelector('.funds-display .amount');
    if (balanceElement) {
        balanceElement.textContent = `$${availableBalance.toFixed(2)}`;
    }
}

// Function to update invested amounts display
function updateInvestedDisplay() {
    document.getElementById('gold-invested').textContent = investments['Gold'].toFixed(2);
    document.getElementById('silver-invested').textContent = investments['Silver'].toFixed(2);
    document.getElementById('bronze-invested').textContent = investments['Bronze'].toFixed(2);
}

// Function to process investment
function processInvestment() {
    const amountInput = document.getElementById('gold-amount');
    
    if (!amountInput) {
        console.error('Amount input field not found');
        return;
    }
    
    if (!selectedMetal) {
        alert('Please select a metal first!');
        return;
    }
    
    const inputValue = amountInput.value.trim();
    if (!inputValue) {
        alert('Please enter an amount!');
        return;
    }
    
    const amount = parseFloat(inputValue);
    
    if (isNaN(amount)) {
        alert('Please enter a valid number!');
        return;
    }
    
    if (amount <= 0) {
        alert('Amount must be greater than zero!');
        return;
    }
    
    if (amount > availableBalance) {
        alert(`Insufficient funds! You have $${availableBalance.toFixed(2)} available.`);
        return;
    }
    
    availableBalance -= amount;
    investments[selectedMetal] += amount;
    
    saveInvestmentData();
    updateBalanceDisplay();
    updateInvestedDisplay();
    
    // Remove selection highlight
    document.querySelectorAll('.invest-btn').forEach(btn => btn.classList.remove('selected'));
    
    amountInput.value = '';
    selectedMetal = null;
}

// Function to cash out investment
function cashOut(metal) {
    if (!investments.hasOwnProperty(metal)) {
        return;
    }
    
    const amount = investments[metal];
    
    if (amount <= 0) {
        return;
    }
    
    let returnAmount = amount;
    
    if (metal === 'Gold') {
        returnAmount = amount * (Math.random() * 2);
    } else if (metal === 'Silver') {
        returnAmount = amount * (Math.random() * 1.4 + 0.3);
    } else if (metal === 'Bronze') {
        returnAmount = amount * (Math.random() + 0.5);
    }
    
    returnAmount = Math.max(0, returnAmount);
    availableBalance += returnAmount;
    investments[metal] = 0;
    
    saveInvestmentData();
    updateBalanceDisplay();
    updateInvestedDisplay();

    if (returnAmount > amount) {
        alert(`You cashed out your ${metal} investment and won $${roundToDecimal(returnAmount - amount, 2)}!`);
    } else {
        alert(`You cashed out your ${metal} investment and lost $${roundToDecimal(amount - returnAmount, 2)}. Better luck next time!`);
    }
}

    
// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadInvestmentData();
    
    const amountInput = document.getElementById('gold-amount');
    if (amountInput) {
        amountInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                processInvestment();
            }
        });
    }
    
    updateBalanceDisplay();
    updateInvestedDisplay();
});
;

