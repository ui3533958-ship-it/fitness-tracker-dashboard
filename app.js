// ==========================================
// 1. STEP 1: LOAD SAVED DATA ON REFRESH
// ==========================================
// Check if the browser already has saved numbers, otherwise start at 0
// Keep track of our logged food items list array
let foodEntries = JSON.parse(localStorage.getItem('foodEntries')) || [];

// DOM Elements Selection
const foodNameInput = document.getElementById('food-name');
const caloriesInput = document.getElementById('calories-input');
const proteinInput = document.getElementById('protein-input');
const carbsInput = document.getElementById('carbs-input');
const fatsInput = document.getElementById('fats-input');
const addButton = document.getElementById('add-btn');
const clearButton = document.getElementById('clear-btn');
const totalCaloriesDisplay = document.getElementById('total-calories');
const totalProteinDisplay = document.getElementById('total-protein');
const totalCarbsDisplay = document.getElementById('total-carbs');
const totalFatsDisplay = document.getElementById('total-fats');
const foodList = document.getElementById('food-list');
// Target Goals Settings Selectors
const goalCalInput = document.getElementById('goal-calories-input');
const goalProInput = document.getElementById('goal-protein-input');
const goalCarbInput = document.getElementById('goal-carbs-input');
const goalFatInput = document.getElementById('goal-fats-input');
const saveGoalsBtn = document.getElementById('save-goals-btn');
const settingsPanel = document.querySelector('.settings-panel');
const toggleSettingsBtn = document.getElementById('toggle-settings-btn');

// Startup initialization configuration
const initialGoals = JSON.parse(localStorage.getItem('customGoals')) || {
    calories: 2700,
    protein: 160,
    carbs: 300,
    fats: 75
};
goalCalInput.value = initialGoals.calories;
goalProInput.value = initialGoals.protein;
goalCarbInput.value = initialGoals.carbs;
goalFatInput.value = initialGoals.fats;

// Re-render the entire app UI based on current storage array
function updateUI() {
    // 1. Reset totals
    let totalCal = 0;
    let totalPro = 0;
    let totalCarb = 0;
    let totalFat = 0;

    // Clear current visual list
    foodList.innerHTML = '';

    // 2. Loop through entries to calculate grand totals and build lists
    foodEntries.forEach((item, index) => {
        totalCal += item.calories;
        totalPro += item.protein;
        totalCarb += item.carbs;
        totalFat += item.fats;

        // Create sleek UI item wrapper
        const itemDiv = document.createElement('div');
        itemDiv.className = 'food-item';
        itemDiv.innerHTML = `
            <div>
                <strong>${item.name}</strong> 
                <span style="color: #64748b; font-size: 0.75rem; margin-left: 6px;">[${item.time || 'Logged'}]</span>
                <br>
                <span style="color: #9ca3af; font-size: 0.85rem;">
                    ${item.calories} kcal | ${item.protein}g P | ${item.carbs}g C | ${item.fats}g F
                </span>
            </div>
            <button class="delete-item-btn" onclick="deleteFoodItem(${index})">Delete</button>
        `;
        foodList.appendChild(itemDiv);
    });

   // 3. Update the main header counters (Just the raw numbers!)
totalCaloriesDisplay.textContent = totalCal;
totalProteinDisplay.textContent = totalPro;
totalCarbsDisplay.textContent = totalCarb;
totalFatsDisplay.textContent = totalFat;

    // === NEW: DYNAMIC USER TARGETS LOGIC ===
    // 1. Fetch saved user goals from localStorage, or fall back to defaults
    let userGoals = JSON.parse(localStorage.getItem('customGoals')) || {
        calories: 2700,
        protein: 160,
        carbs: 300,
        fats: 75
    };

    // 3. Update the text labels underneath your main big numbers
    document.getElementById('target-calories-display').textContent = `/ ${userGoals.calories} kcal`;
    document.getElementById('target-protein-display').textContent = `/ ${userGoals.protein}g`;
    document.getElementById('target-carbs-display').textContent = `/ ${userGoals.carbs}g`;
    document.getElementById('target-fats-display').textContent = `/ ${userGoals.fats}g`;

    // 4. Calculate dynamic percentage math relative to custom targets
    const calPercent = Math.min((totalCal / userGoals.calories) * 100, 100);
    const proPercent = Math.min((totalPro / userGoals.protein) * 100, 100);
    const carbPercent = Math.min((totalCarb / userGoals.carbs) * 100, 100);
    const fatPercent = Math.min((totalFat / userGoals.fats) * 100, 100);

    // 5. Update your progress bar widths instantly
    document.getElementById('bar-calories').style.width = calPercent + '%';
    document.getElementById('bar-protein').style.width = proPercent + '%';
    document.getElementById('bar-carbs').style.width = carbPercent + '%';
    document.getElementById('bar-fats').style.width = fatPercent + '%';

    // 4. Sync up global localStorage variables so they persist perfectly
    localStorage.setItem('foodEntries', JSON.stringify(foodEntries));
    localStorage.setItem('savedCalories', totalCal);
    localStorage.setItem('savedProtein', totalPro);
    localStorage.setItem('savedCarbs', totalCarb);
    localStorage.setItem('savedFats', totalFat);
}

// Global action to delete an individual item from the array index position
window.deleteFoodItem = function(index) {
    foodEntries.splice(index, 1); // Remove item from array
    updateUI(); // Re-render everything instantly
};

// Add Button Event Listener
addButton.addEventListener('click', () => {
    const name = foodNameInput.value.trim();
    const cal = Number(caloriesInput.value) || 0;
    const pro = Number(proteinInput.value) || 0;
    const carb = Number(carbsInput.value) || 0;
    const fat = Number(fatsInput.value) || 0;

    if (name === '') {
        alert('Please enter a food name!');
        return;
    }

    // Add new clean item object directly into our tracking database array
    foodEntries.push({ name: name, calories: cal, protein: pro, carbs: carb, fats: fat });
    
    // Reset UI Inputs
    foodNameInput.value = '';
    caloriesInput.value = '';
    proteinInput.value = '';
    carbsInput.value = '';
    fatsInput.value = '';

    updateUI();
});

// Clear Button Update
clearButton.addEventListener('click', () => {
    foodEntries = [];
    localStorage.clear();
    updateUI();
});

// Run automatically on startup initialization to pull saved state values
updateUI();
// === NEW: LIVE API NUTRITION SEARCH ===
const fetchButton = document.getElementById('fetch-btn');

const APP_ID = '045da858';
const APP_KEY = 'fab43cb4ed3bb96195180f35b3a8993e';

fetchButton.addEventListener('click', async () => {
    const foodName = foodNameInput.value.trim();
    
    if (foodName === '') {
        alert('Please type a food name first!');
        return;
    }

    // Change button text to show it's working
    fetchButton.textContent = 'Searching...';

    try {
        // 1. Send the request to Edamam's servers
        const response = await fetch(`https://api.edamam.com/api/food-database/v2/parser?app_id=${APP_ID}&app_key=${APP_KEY}&ingr=${encodeURIComponent(foodName)}`);
        
        if (!response.ok) {
            throw new Error('Food not found');
        }

        const data = await response.json();

        // 2. Parse out the food data
        if (data.parsed && data.parsed.length > 0) {
            const food = data.parsed[0].food;
            const nutrients = food.nutrients;

            // 3. Auto-fill the inputs with the API results (rounding to nearest whole numbers)
            caloriesInput.value = Math.round(nutrients.ENERC_KCAL || 0);
            proteinInput.value = Math.round(nutrients.PROCNT || 0);
            carbsInput.value = Math.round(nutrients.CHOCDF || 0);
            fatsInput.value = Math.round(nutrients.FAT || 0);
        } else {
            alert('Could not find macros for that food. Try typing something simple (e.g. "1 large egg" or "100g chicken breast")');
        }

    } catch (error) {
        console.error(error);
        alert('Error contacting the nutrition server. Check your console/keys!');
    } finally {
        // Reset button text
        fetchButton.textContent = 'Search AI';
    }
});
// Event Listener to save newly input macro goals
// Event Listener to save newly input macro goals with balance check & auto-close
saveGoalsBtn.addEventListener('click', () => {
    const calGoal = Number(goalCalInput.value) || 2700;
    const proGoal = Number(goalProInput.value) || 160;
    const carbGoal = Number(goalCarbsInput.value) || 300;
    const fatGoal = Number(goalFatsInput.value) || 75;

    // Calculate approximate macro calories (4 kcal/g for Protein/Carbs, 9 kcal/g for Fats)
    const macroCalories = (proGoal * 4) + (carbGoal * 4) + (fatGoal * 9);
    const difference = Math.abs(calGoal - macroCalories);

    // Discrepancy check: if off by more than 150 calories, throw a warning prompt
    if (difference > 150) {
        const proceed = confirm(
            `⚠️ Macro Distribution Notice:\n\n` +
            `Your input macros equal roughly ${macroCalories} kcal, which varies from your target of ${calGoal} kcal.\n` +
            `Would you like to save these targets anyway?`
        );
        if (!proceed) return; // Abort and let user fix the inputs
    }

    const updatedGoals = {
        calories: calGoal,
        protein: proGoal,
        carbs: carbGoal,
        fats: fatGoal
    };

    localStorage.setItem('customGoals', JSON.stringify(updatedGoals));
    updateUI();
    
    // Smoothly hide the panel immediately after saving successfully
    settingsPanel.classList.add('hidden');
    alert('Targets updated successfully! 🦾');
});
// Toggle Settings Panel View State
if (toggleSettingsBtn) {
    toggleSettingsBtn.addEventListener('click', () => {
        settingsPanel.classList.toggle('hidden');
    });
}