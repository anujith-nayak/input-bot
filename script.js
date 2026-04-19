const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const profileDetails = document.getElementById('profileDetails');

// Chatbot State
let currentState = "ASK_AGE";
const userData = {
    age: null,
    heightWeight: null,
    bloodPressure: null,
    bloodSugar: null,
    allergies: null,
    diet: null
};

// Start Chat
window.addEventListener('load', () => {
    addBotMessage("Hi there! I'm your Personal Food Health Assistant. To give you the best food advice, I need to know a little bit about your health.");
    setTimeout(() => {
        addBotMessage("First, what is your age? (Please enter a number)");
    }, 1000);
});

// Handle Form Submission
chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text) return;

    addUserMessage(text);
    userInput.value = '';
    
    // Simulate thinking delay
    showTyping();
    setTimeout(() => {
        removeTyping();
        processInput(text);
    }, 800);
});

function addBotMessage(text, isHtml = false) {
    const div = document.createElement('div');
    div.className = 'message bot';
    if(isHtml) {
        div.innerHTML = text;
    } else {
        div.textContent = text;
    }
    chatMessages.appendChild(div);
    scrollToBottom();
}

function addUserMessage(text) {
    const div = document.createElement('div');
    div.className = 'message user';
    div.textContent = text;
    chatMessages.appendChild(div);
    scrollToBottom();
}

function showTyping() {
    const div = document.createElement('div');
    div.className = 'typing-indicator';
    div.id = 'typingIndicator';
    div.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';
    chatMessages.appendChild(div);
    scrollToBottom();
}

function removeTyping() {
    const typing = document.getElementById('typingIndicator');
    if (typing) typing.remove();
}

function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function updateProfileUI() {
    profileDetails.innerHTML = '';
    const labels = {
        age: "Age",
        heightWeight: "Height & Weight",
        bloodPressure: "Blood Pressure",
        bloodSugar: "Blood Sugar",
        allergies: "Allergies",
        diet: "Dietary Prefs"
    };

    for (const [key, value] of Object.entries(userData)) {
        if(value) {
            const item = document.createElement('div');
            item.className = 'profile-item';
            item.innerHTML = `<span class="label">${labels[key]}</span><span class="value">${value}</span>`;
            profileDetails.appendChild(item);
        }
    }
}

// Logic flow
function processInput(text) {
    const lowerText = text.toLowerCase();

    switch (currentState) {
        case "ASK_AGE":
            const ageNum = parseInt(text);
            if (isNaN(ageNum) || ageNum <= 0 || ageNum > 120) {
                addBotMessage("That doesn't look like a valid age. Could you please enter your age as a number? (e.g. 25)");
            } else {
                userData.age = ageNum;
                updateProfileUI();
                currentState = "ASK_HW";
                addBotMessage("Great. Next, what is your Height and Weight? (e.g., 5'9\" and 70kg)");
            }
            break;

        case "ASK_HW":
            if(text.length < 3) {
                 addBotMessage("Please provide a bit more detail for your height and weight.");
            } else {
                userData.heightWeight = text;
                updateProfileUI();
                currentState = "ASK_BP";
                addBotMessage("Got it. What is your Blood Pressure? You can say Normal, High, Low, or numbers like 120/80.");
            }
            break;

        case "ASK_BP":
            userData.bloodPressure = text;
            updateProfileUI();
            currentState = "ASK_SUGAR";
            addBotMessage("Thanks. What about your Blood Sugar levels? (Are you Diabetic, Pre-diabetic, or Normal?)");
            break;

        case "ASK_SUGAR":
            userData.bloodSugar = text;
            updateProfileUI();
            currentState = "ASK_ALLERGIES";
            addBotMessage("Any food allergies I should know about? (e.g., Peanuts, Dairy, Gluten. Type 'None' if you don't have any).");
            break;
            
        case "ASK_ALLERGIES":
            userData.allergies = text;
            updateProfileUI();
            currentState = "ASK_DIET";
            addBotMessage("Almost done! Do you have any specific dietary preferences? (e.g., Vegetarian, Vegan, Keto, None).");
            break;

        case "ASK_DIET":
            userData.diet = text;
            updateProfileUI();
            currentState = "GENERAL_CHAT";
            addBotMessage(`Perfect! Your profile is set up. You can now ask me about specific foods. 
            For example: "Is pizza healthy?", "Can I eat a chocolate cake?", or "What should I avoid?"`);
            break;

        case "GENERAL_CHAT":
            handleFoodQuery(lowerText);
            break;
    }
}

// Simulated backend logic
function handleFoodQuery(query) {
    let responseHtml = "";
    
    // Check for Pizza
    if (query.includes("pizza")) {
        responseHtml += `<p><strong>Food Analysis: Pizza</strong></p>`;
        responseHtml += `<p>Generally high in calories, sodium (salt), and saturated fats depending on the cheese and toppings.</p>`;
        
        let warnings = [];
        
        if (userData.bloodPressure.toLowerCase().includes("high") || userData.bloodPressure.includes("130") || userData.bloodPressure.includes("140")) {
            warnings.push(`<div class="msg-box warning"><strong>Caution (Blood Pressure):</strong> Pizza can be very high in sodium. This may spike your blood pressure. Look for low-sodium cheese options.</div>`);
        }
        if (userData.allergies.toLowerCase().includes("dairy") || userData.allergies.toLowerCase().includes("milk")) {
            warnings.push(`<div class="msg-box danger"><strong>DANGER (Allergy):</strong> Most pizzas contain dairy (cheese). Consuming this could trigger a severe allergic reaction!</div>`);
        }
        if (userData.allergies.toLowerCase().includes("gluten") || userData.allergies.toLowerCase().includes("wheat")) {
            warnings.push(`<div class="msg-box danger"><strong>DANGER (Allergy):</strong> Standard pizza crusts contain gluten.</div>`);
        }
        if (userData.bloodSugar.toLowerCase().includes("diabet")) {
             warnings.push(`<div class="msg-box warning"><strong>Caution (Diabetes):</strong> The refined flour crust can cause a rapid spike in blood sugar.</div>`);
        }
        
        if (warnings.length > 0) {
            responseHtml += warnings.join("");
            responseHtml += `<p style="margin-top:8px"><strong>Recommendation:</strong> Based on your profile, it's best to avoid standard pizza or choose specific allergy-free, whole-wheat crusts. For severe conditions, please consult your doctor.</p>`;
        } else {
            responseHtml += `<div class="msg-box success">It looks generally safe for your profile in moderation.</div>`;
        }
    } 
    // Check for Sugar / Cake / Chocolate
    else if (query.includes("cake") || query.includes("chocolate") || query.includes("sugar") || query.includes("sweet")) {
        responseHtml += `<p><strong>Food Analysis: Sweets/Cake</strong></p>`;
        responseHtml += `<p>High in refined sugars, simple carbohydrates, and fats. Scanned ingredients often list high fructose corn syrup.</p>`;
        
        let warnings = [];
        if (userData.bloodSugar.toLowerCase().includes("diabet") || userData.bloodSugar.toLowerCase().includes("high")) {
            warnings.push(`<div class="msg-box danger"><strong>DANGER (Diabetes):</strong> This food format presents extremely high sugar levels that will rapidly spike your blood sugar. Avoid this!</div>`);
        }
        if (userData.allergies.toLowerCase().includes("dairy")) {
             warnings.push(`<div class="msg-box danger"><strong>DANGER (Allergy):</strong> Baked goods and chocolates often contain milk or butter.</div>`);
        }

        if (warnings.length > 0) {
            responseHtml += warnings.join("");
            responseHtml += `<p style="margin-top:8px"><strong>Recommendation:</strong> Look for sugar-free alternatives if you have a sweet tooth, but standard sweets are not recommended for you.</p>`;
        } else {
            responseHtml += `<div class="msg-box warning">Fine as an occasional treat, but keep an eye on portion sizes to maintain healthy sugar levels.</div>`;
        }
    }
    // Check for Apple / Banana / Fruits
    else if (query.includes("apple") || query.includes("fruit") || query.includes("banana")) {
        responseHtml += `<p><strong>Food Analysis: Fresh Fruit</strong></p>`;
        responseHtml += `<p>High in essential vitamins, minerals, and dietary fiber.</p>`;
        
        if (userData.bloodSugar.toLowerCase().includes("diabet")) {
            responseHtml += `<div class="msg-box warning"><strong>Notice (Diabetes):</strong> Fruits contain natural sugars. While healthier than added sugar, monitor portions to avoid spikes. Apples are a better choice than straight bananas.</div>`;
        } else {
            responseHtml += `<div class="msg-box success"><strong>Excellent Choice!</strong> Very healthy and safe based on your profile.</div>`;
        }
    }
    else if (query.includes("avoid") && query.includes("diabet")) {
        responseHtml += `<p><strong>General Advice: Diabetes</strong></p>`;
        responseHtml += `<ul>
            <li>Avoid sugary drinks and sodas.</li>
            <li>Limit refined carbs (white bread, pasta, pastries).</li>
            <li>Avoid highly processed packaged snacks (our OCR scanner often flags high trans-fats here).</li>
        </ul>
        <p><em>Remember, I am an AI assistant. Please consult your doctor or dietitian for a medical diagnosis or strict meal plan!</em></p>`;
    }
    else {
         responseHtml += `<p>I don't have specific data for that item right now. Our CNN Live Scanner or OCR Package DB might have more info in the full system.</p>
         <p>Generally, compare the ingredients against your profile: watch out for high sodium if you have blood pressure issues, and sugar if you are monitoring blood sugar!</p>`;
    }

    addBotMessage(responseHtml, true);
}
