// Global variables
let currentLanguage = 'pa'; // Default to Punjabi
let selectedCrop = null;
let selectedTimeSlot = null;
let selectedDate = null;
let voiceCache = { pa: null, en: null };
let voicesLoaded = false;
let lastSpeakTs = 0;

// LLM Pest Detection configuration (set these or override via window.LLM_CONFIG)
// Deprecated in favor of on-device model, kept for future use
const LLM_CONFIG = { url: '', apiKey: '' };

// Teachable Machine on-device model configuration
window.TM_MODEL_URL = window.TM_MODEL_URL || '';
let tmModel = null;
let tmMaxPredictions = 0;

// Language translations
const translations = {
    en: {
        'Kisan Saathi': 'Kisan Saathi',
        'English': 'English',
        'Welcome to Kisan Saathi': 'Welcome to Kisan Saathi',
        'Your farming companion for better crops': 'Your farming companion for better crops',
        'Select Crop': 'Select Crop',
        'Soil Test': 'Soil Test',
        'Reports': 'Reports',
        'Pest Check': 'Pest Check',
        'What crop do you want to grow?': 'What crop do you want to grow?',
        'Rice': 'Rice',
        'Wheat': 'Wheat',
        'Corn': 'Corn',
        'Cotton': 'Cotton',
        'Sugarcane': 'Sugarcane',
        'Potato': 'Potato',
        'Enter your location': 'Enter your location',
        'Next: Book Soil Test': 'Next: Book Soil Test',
        'Book Your Soil Test': 'Book Your Soil Test',
        'Select Date': 'Select Date',
        'Choose Time Slot': 'Choose Time Slot',
        'Contact Details': 'Contact Details',
        'Book Soil Test': 'Book Soil Test',
        'Your Soil Reports': 'Your Soil Reports',
        'Soil Test Report': 'Soil Test Report',
        'Good Soil Quality': 'Good Soil Quality',
        'Needs Attention': 'Needs Attention',
        'View Report': 'View Report',
        'Call Expert': 'Call Expert',
        'Check Your Crop for Pests': 'Check Your Crop for Pests',
        'Take Photo of Your Crop': 'Take Photo of Your Crop',
        'Click to upload or take a photo': 'Click to upload or take a photo',
        'Detection Result': 'Detection Result',
        'Aphids Detected': 'Aphids Detected',
        'Treatment Suggestions': 'Treatment Suggestions',
        'Call Expert for Help': 'Call Expert for Help',
        'Call Agricultural Expert': 'Call Agricultural Expert',
        'Dr. Rajinder Singh': 'Dr. Rajinder Singh',
        'Agricultural Specialist': 'Agricultural Specialist',
        'Call Now': 'Call Now',
        'WhatsApp': 'WhatsApp'
    },
    pa: {
        'Kisan Saathi': 'ਕਿਸਾਨ ਸਾਥੀ',
        'English': 'ਅੰਗਰੇਜ਼ੀ',
        'Welcome to Kisan Saathi': 'ਕਿਸਾਨ ਸਾਥੀ ਵਿੱਚ ਸਵਾਗਤ ਹੈ',
        'Your farming companion for better crops': 'ਬਿਹਤਰ ਫਸਲਾਂ ਲਈ ਤੁਹਾਡਾ ਖੇਤੀ ਸਾਥੀ',
        'Select Crop': 'ਫਸਲ ਚੁਣੋ',
        'Soil Test': 'ਮਿੱਟੀ ਟੈਸਟ',
        'Reports': 'ਰਿਪੋਰਟਸ',
        'Pest Check': 'ਕੀੜੇ ਚੈਕ',
        'What crop do you want to grow?': 'ਤੁਸੀਂ ਕਿਹੜੀ ਫਸਲ ਉਗਾਉਣਾ ਚਾਹੁੰਦੇ ਹੋ?',
        'Rice': 'ਚੌਲ',
        'Wheat': 'ਕਣਕ',
        'Corn': 'ਮੱਕੀ',
        'Cotton': 'ਕਪਾਹ',
        'Sugarcane': 'ਗੰਨਾ',
        'Potato': 'ਆਲੂ',
        'Enter your location': 'ਆਪਣਾ ਸਥਾਨ ਦਰਜ ਕਰੋ',
        'Next: Book Soil Test': 'ਅਗਲਾ: ਮਿੱਟੀ ਟੈਸਟ ਬੁਕ ਕਰੋ',
        'Book Your Soil Test': 'ਆਪਣਾ ਮਿੱਟੀ ਟੈਸਟ ਬੁਕ ਕਰੋ',
        'Select Date': 'ਤਾਰੀਖ ਚੁਣੋ',
        'Choose Time Slot': 'ਸਮਾਂ ਸਲਾਟ ਚੁਣੋ',
        'Contact Details': 'ਸੰਪਰਕ ਵੇਰਵੇ',
        'Book Soil Test': 'ਮਿੱਟੀ ਟੈਸਟ ਬੁਕ ਕਰੋ',
        'Your Soil Reports': 'ਤੁਹਾਡੀਆਂ ਮਿੱਟੀ ਰਿਪੋਰਟਸ',
        'Soil Test Report': 'ਮਿੱਟੀ ਟੈਸਟ ਰਿਪੋਰਟ',
        'Good Soil Quality': 'ਚੰਗੀ ਮਿੱਟੀ ਦੀ ਕੁਆਲਟੀ',
        'Needs Attention': 'ਧਿਆਨ ਦੀ ਲੋੜ',
        'View Report': 'ਰਿਪੋਰਟ ਦੇਖੋ',
        'Call Expert': 'ਵਿਸ਼ੇਸ਼ਜ ਨੂੰ ਕਾਲ ਕਰੋ',
        'Check Your Crop for Pests': 'ਆਪਣੀ ਫਸਲ ਵਿੱਚ ਕੀੜਿਆਂ ਦੀ ਜਾਂਚ ਕਰੋ',
        'Take Photo of Your Crop': 'ਆਪਣੀ ਫਸਲ ਦੀ ਫੋਟੋ ਲਓ',
        'Click to upload or take a photo': 'ਅਪਲੋਡ ਕਰਨ ਲਈ ਕਲਿੱਕ ਕਰੋ ਜਾਂ ਫੋਟੋ ਲਓ',
        'Detection Result': 'ਖੋਜ ਨਤੀਜਾ',
        'Aphids Detected': 'ਐਫਿਡਸ ਦਾ ਪਤਾ ਲੱਗਾ',
        'Treatment Suggestions': 'ਇਲਾਜ ਦੇ ਸੁਝਾਅ',
        'Call Expert for Help': 'ਮਦਦ ਲਈ ਵਿਸ਼ੇਸ਼ਜ ਨੂੰ ਕਾਲ ਕਰੋ',
        'Call Agricultural Expert': 'ਖੇਤੀ ਵਿਸ਼ੇਸ਼ਜ ਨੂੰ ਕਾਲ ਕਰੋ',
        'Dr. Rajinder Singh': 'ਡਾ. ਰਾਜਿੰਦਰ ਸਿੰਘ',
        'Agricultural Specialist': 'ਖੇਤੀ ਵਿਸ਼ੇਸ਼ਜ',
        'Call Now': 'ਹੁਣੇ ਕਾਲ ਕਰੋ',
        'WhatsApp': 'ਵ੍ਹਾਟਸਐਪ'
    }
};

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    setMinDate();
});

function initializeApp() {
    // Set initial language to Punjabi
    updateLanguage('pa');
    
    // Initialize crop selection
    initializeCropSelection();
    
    // Initialize time slot selection
    initializeTimeSlotSelection();
    
    // Initialize image upload
    initializeImageUpload();
    
    // Add automatic speech to all buttons
    addAutomaticSpeechToButtons();

    // Prepare voices to reduce first-time delay
    prepareVoices();

    // Load on-device pest detection model if configured
    loadTmModelIfConfigured();
}

function setupEventListeners() {
    // Language toggle
    document.getElementById('langToggle').addEventListener('click', toggleLanguage);
    
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            showTab(tabId);
        });
    });
    
    // Soil test booking
    document.querySelector('.book-btn').addEventListener('click', bookSoilTest);
    
    // Location input
    document.getElementById('locationInput').addEventListener('input', function() {
        // Auto-complete or validation can be added here
    });
}

function toggleLanguage() {
    currentLanguage = currentLanguage === 'en' ? 'pa' : 'en';
    updateLanguage(currentLanguage);
    // Make sure correct voice is ready after switching
    prepareVoices();
}

function updateLanguage(lang) {
    currentLanguage = lang;
    
    // Update all elements with data attributes
    document.querySelectorAll('[data-en]').forEach(element => {
        const text = element.getAttribute(`data-${lang}`);
        if (text) {
            element.textContent = text;
        }
    });
    
    // Update placeholders
    document.querySelectorAll('[data-en-placeholder]').forEach(element => {
        const placeholder = element.getAttribute(`data-${lang}-placeholder`);
        if (placeholder) {
            element.placeholder = placeholder;
        }
    });
    
    // Update language button text
    const langBtn = document.getElementById('langToggle');
    const langText = langBtn.querySelector('span');
    langText.textContent = translations[lang]['English'];
    
    // Update tab button states
    updateTabButtons();
}

function updateTabButtons() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        const span = btn.querySelector('span');
        const tabId = btn.getAttribute('data-tab');
        let text = '';
        
        switch(tabId) {
            case 'crop-selection':
                text = translations[currentLanguage]['Select Crop'];
                break;
            case 'soil-test':
                text = translations[currentLanguage]['Soil Test'];
                break;
            case 'reports':
                text = translations[currentLanguage]['Reports'];
                break;
            case 'pest-detection':
                text = translations[currentLanguage]['Pest Check'];
                break;
        }
        span.textContent = text;
    });
}

function showTab(tabId) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab content
    document.getElementById(tabId).classList.add('active');
    
    // Add active class to selected tab button
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
}

function initializeCropSelection() {
    document.querySelectorAll('.crop-card').forEach(card => {
        card.addEventListener('click', function() {
            // Remove selection from all cards
            document.querySelectorAll('.crop-card').forEach(c => c.classList.remove('selected'));
            
            // Add selection to clicked card
            this.classList.add('selected');
            
            // Store selected crop
            selectedCrop = this.getAttribute('data-crop');
            
            // Get crop name
            const cropName = this.querySelector('h3').textContent.trim();
            
            // Provide feedback in current language
            const selectedText = getTextForCurrentLanguage(
                `${cropName} selected`,
                `${getPunjabiText(cropName)} ਚੁਣਿਆ ਗਿਆ`
            );
            showNotification(selectedText, 'success');
            speakText(selectedText);
        });
    });
}

function initializeTimeSlotSelection() {
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.addEventListener('click', function() {
            // Remove selection from all slots
            document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
            
            // Add selection to clicked slot
            this.classList.add('selected');
            
            // Store selected time
            selectedTimeSlot = this.getAttribute('data-time');
            
            // Speak the selected time in current language
            const timeText = this.textContent.trim();
            const spoken = getTextForCurrentLanguage(
                `Time selected: ${timeText}`,
                `ਸਮਾਂ ਚੁਣਿਆ ਗਿਆ: ${timeText}`
            );
            speakText(spoken);
        });
    });
}

function initializeImageUpload() {
    const uploadBox = document.getElementById('uploadBox');
    const fileInput = document.getElementById('cropImage');
    
    uploadBox.addEventListener('click', function() {
        fileInput.click();
    });
    
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            handleImageUpload(file);
        }
    });
}

function handleImageUpload(file) {
    // Show loading state
    const uploadBox = document.getElementById('uploadBox');
    uploadBox.innerHTML = '<i class="fas fa-spinner fa-spin"></i><h3>Analyzing...</h3>';
    
    // Prefer on-device model if available
    if (tmModel) {
        detectPestWithTm(file)
            .then(renderDetectionResult)
            .catch(renderMockDetectionResult);
    } else {
        // Fallback to mock
        renderMockDetectionResult();
    }
}

function renderDetectionResult(result) {
    const uploadBox = document.getElementById('uploadBox');
    const resultDiv = document.getElementById('detectionResult');
    
    // Reset upload box
    uploadBox.innerHTML = `
        <i class="fas fa-camera"></i>
        <h3>${translations[currentLanguage]['Take Photo of Your Crop']}</h3>
        <p>${translations[currentLanguage]['Click to upload or take a photo']}</p>
    `;
    
    // Determine localized fields
    const pestName = currentLanguage === 'pa' ? (result.pestNamePa || result.pestName || result.pestNameEn) : (result.pestNameEn || result.pestName || result.pestNamePa);
    const confidencePct = Math.round(((result.confidence || 0) * 100));
    const suggestions = currentLanguage === 'pa' ? (result.suggestionsPa || []) : (result.suggestionsEn || []);
    
    // Build suggestions HTML
    const suggestionsHtml = suggestions.map(s => `<li>${s}</li>`).join('');
    
    // Inject into the detection section
    const causeLabel = currentLanguage === 'pa' ? 'ਕਾਰਨ' : 'Cause';
    const causeText = currentLanguage === 'pa' ? (result.causePa || '') : (result.causeEn || '');
    resultDiv.innerHTML = `
        <div class="result-header">
            <h3 data-en="Detection Result" data-pa="ਖੋਜ ਨਤੀਜਾ">${translations[currentLanguage]['Detection Result']}</h3>
        </div>
        <div class="pest-info">
            <div class="pest-icon">🐛</div>
            <div class="pest-details">
                <h4>${pestName || ''} ${currentLanguage === 'pa' ? 'ਦਾ ਪਤਾ ਲੱਗਾ' : 'Detected'}</h4>
                <p>${currentLanguage === 'pa' ? 'ਭਰੋਸਾ' : 'Confidence'}: ${confidencePct}%</p>
                ${causeText ? `<p><strong>${causeLabel}:</strong> ${causeText}</p>` : ''}
            </div>
        </div>
        <div class="treatment-suggestions">
            <h4 data-en="Treatment Suggestions" data-pa="ਇਲਾਜ ਦੇ ਸੁਝਾਅ">${translations[currentLanguage]['Treatment Suggestions']}</h4>
            <ul>${suggestionsHtml}</ul>
        </div>
        <button class="call-expert-btn" onclick="callExpert()">
            <i class="fas fa-phone"></i>
            <span data-en="Call Expert for Help" data-pa="ਮਦਦ ਲਈ ਵਿਸ਼ੇਸ਼ਜ ਨੂੰ ਕਾਲ ਕਰੋ">${translations[currentLanguage]['Call Expert for Help']}</span>
        </button>
    `;
    
    // Show detection result
    resultDiv.style.display = 'block';
    
    // Speak summary
    const summary = currentLanguage === 'pa'
        ? `${pestName} ਦਾ ਪਤਾ ਲੱਗਾ। ਭਰੋਸਾ ${confidencePct} ਪ੍ਰਤੀਸ਼ਤ।`
        : `${pestName} detected. Confidence ${confidencePct} percent.`;
    speakText(summary);
    
    // Scroll to result
    resultDiv.scrollIntoView({ behavior: 'smooth' });
}

// Load Teachable Machine model if window.TM_MODEL_URL is set
async function loadTmModelIfConfigured() {
    try {
        if (!window.TM_MODEL_URL || typeof tmImage === 'undefined') return;
        const modelURL = window.TM_MODEL_URL + 'model.json';
        const metadataURL = window.TM_MODEL_URL + 'metadata.json';
        tmModel = await tmImage.load(modelURL, metadataURL);
        tmMaxPredictions = tmModel.getTotalClasses();
    } catch (e) {
        tmModel = null;
        tmMaxPredictions = 0;
    }
}

async function detectPestWithTm(file) {
    if (!tmModel) throw new Error('Model not loaded');
    const img = await fileToImageElement(file);
    const predictions = await tmModel.predict(img, false);
    // Sort by probability
    predictions.sort((a, b) => b.probability - a.probability);
    const top = predictions[0];
    const pestNameEn = top.className || 'Unknown';
    const confidence = top.probability || 0;
    // Mapping for Punjabi/English names, causes, and remedies (extend as needed)
    const mapping = {
        'Aphids': {
            pa: 'ਐਫਿਡਸ',
            causeEn: 'Sap-sucking insects thriving in warm, dry conditions; ants may protect them.',
            causePa: 'ਰਸ ਚੁੱਸਣ ਵਾਲੇ ਕੀੜੇ ਜੋ ਗਰਮ ਤੇ ਸੁੱਕੀਆਂ ਹਾਲਤਾਂ ਵਿੱਚ ਵਧਦੇ ਹਨ; ਚਿਟੀਆਂ ਇਨ੍ਹਾਂ ਦੀ ਰੱਖਿਆ ਕਰ ਸਕਦੀਆਂ ਹਨ।',
            enSug: ['Use neem oil spray', 'Introduce ladybugs/lacewings', 'Remove affected shoots', 'Avoid excess nitrogen fertiliser'],
            paSug: ['ਨੀਮ ਦੇ ਤੇਲ ਦਾ ਸਪਰੇਅ ਕਰੋ', 'ਲੇਡੀਬੱਗ/ਲੇਸਵਿੰਗ ਛੱਡੋ', 'ਪ੍ਰਭਾਵਿਤ ਕੋਪਲਾਂ ਹਟਾਓ', 'ਨਾਈਟ੍ਰੋਜਨ ਖਾਦ ਜ਼ਿਆਦਾ ਨਾ ਦਿਓ']
        },
        'Caterpillar': {
            pa: 'ਸੁੰਡੀਆ',
            causeEn: 'Moth/butterfly larvae feeding on leaves; often rise in humid seasons.',
            causePa: 'ਤਿਤਲੀ/ਪਤੰਗੇ ਦੀਆਂ ਲਾਰਵਾ ਜੋ ਪੱਤਿਆਂ ਨੂੰ ਖਾਂਦੀਆਂ ਹਨ; ਨਮੀ ਵਾਲੇ ਮੌਸਮ ਵਿੱਚ ਵਾਧਾ।',
            enSug: ['Manual removal at dusk/dawn', 'Bacillus thuringiensis (Bt) spray', 'Use pheromone traps'],
            paSug: ['ਸਵੇਰ/ਸ਼ਾਮ ਹੱਥ ਨਾਲ ਹਟਾਓ', 'ਬੈਸੀਲਸ ਥਿਊਰਿੰਗੀਐਨਸਿਸ (Bt) ਸਪਰੇਅ', 'ਫੈਰੋਮੋਨ ਟ੍ਰੈਪ ਵਰਤੋਂ']
        },
        'Leaf Miner': {
            pa: 'ਲੀਫ ਮਾਈਨਰ',
            causeEn: 'Fly larvae tunnel inside leaves after eggs laid under the epidermis.',
            causePa: 'ਮੱਖੀ ਦੀਆਂ ਲਾਰਵਾ ਪੱਤਿਆਂ ਦੀ ਉੱਪਰੀ ਪਰਤ ਹੇਠਾਂ ਅੰਡੇ ਦੇਣ ਤੋਂ ਬਾਅਦ ਅੰਦਰ ਸੁੰਘੀਆਂ ਬਣਾਉਂਦੀਆਂ ਹਨ।',
            enSug: ['Prune and destroy mined leaves', 'Use yellow sticky traps', 'Encourage parasitoid wasps'],
            paSug: ['ਸੁੰਘੀਆਂ ਵਾਲੇ ਪੱਤੇ ਕੱਟ ਕੇ ਨਸ਼ਟ ਕਰੋ', 'ਪੀਲੇ ਸਟਿੱਕੀ ਟ੍ਰੈਪ ਲਗਾਓ', 'ਪਰਜੀਵੀ ਭੌਆਂ ਨੂੰ ਉਤਸ਼ਾਹਿਤ ਕਰੋ']
        },
        'Mealybugs': {
            pa: 'ਮੀਲੀਬੱਗਸ',
            causeEn: 'Sap feeders producing honeydew; outbreaks with over-fertilisation and poor airflow.',
            causePa: 'ਰਸ ਚੁੱਸਣ ਵਾਲੇ ਕੀੜੇ ਜੋ ਹਨੀਡਿਊ ਬਣਾਉਂਦੇ ਹਨ; ਵੱਧ ਖਾਦ ਅਤੇ ਘੱਟ ਹਵਾ ਨਾਲ ਵਾਧਾ।',
            enSug: ['Swab with isopropyl alcohol', 'Release ladybugs', 'Improve airflow; reduce excess fertiliser'],
            paSug: ['ਆਈਸੋਪ੍ਰੋਪਾਈਲ ਅਲਕੋਹਲ ਨਾਲ ਸਾਫ਼ ਕਰੋ', 'ਲੇਡੀਬੱਗਸ ਛੱਡੋ', 'ਹਵਾ ਗੁਜ਼ਾਰਾ ਸੁਧਾਰੋ; ਵੱਧ ਖਾਦ ਘਟਾਓ']
        }
    };
    const m = mapping[pestNameEn] || { pa: pestNameEn, causeEn: 'Unknown cause', causePa: 'ਅਣਪਛਾਤਾ ਕਾਰਨ', enSug: ['Consult expert'], paSug: ['ਵਿਸ਼ੇਸ਼ਜ ਨਾਲ ਸਲਾਹ ਕਰੋ'] };
    return {
        pestNameEn,
        pestNamePa: m.pa,
        confidence,
        causeEn: m.causeEn,
        causePa: m.causePa,
        suggestionsEn: m.enSug,
        suggestionsPa: m.paSug
    };
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result;
            const base64 = typeof result === 'string' ? result.split(',')[1] : '';
            resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function fileToImageElement(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = reader.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function renderMockDetectionResult() {
    const mock = {
        pestNameEn: 'Aphids',
        pestNamePa: 'ਐਫਿਡਸ',
        confidence: 0.85,
        suggestionsEn: [
            'Use neem oil spray',
            'Remove affected leaves',
            'Increase plant spacing'
        ],
        suggestionsPa: [
            'ਨੀਮ ਦੇ ਤੇਲ ਦਾ ਸਪਰੇਅ ਵਰਤੋਂ',
            'ਪ੍ਰਭਾਵਿਤ ਪੱਤੇ ਹਟਾਓ',
            'ਪੌਦਿਆਂ ਵਿਚਕਾਰ ਦੂਰੀ ਵਧਾਓ'
        ]
    };
    renderDetectionResult(mock);
}

function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                // Reverse geocoding would be implemented here
                document.getElementById('locationInput').value = `Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
                const successText = getTextForCurrentLanguage('Location detected!', 'ਸਥਾਨ ਦਾ ਪਤਾ ਲੱਗ ਗਿਆ!');
                showNotification(successText, 'success');
                speakText(successText);
            },
            function(error) {
                const errorText = getTextForCurrentLanguage('Unable to get location. Please enter manually.', 'ਸਥਾਨ ਦਾ ਪਤਾ ਨਹੀਂ ਲੱਗ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਆਪ ਦਰਜ ਕਰੋ।');
                showNotification(errorText, 'error');
                speakText(errorText);
            }
        );
    } else {
        const errorText = getTextForCurrentLanguage('Geolocation not supported. Please enter manually.', 'ਸਥਾਨ ਦਾ ਪਤਾ ਲੱਗਾਉਣਾ ਸਹਾਇਕ ਨਹੀਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਆਪ ਦਰਜ ਕਰੋ।');
        showNotification(errorText, 'error');
        speakText(errorText);
    }
}

function setMinDate() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const dateInput = document.getElementById('testDate');
    dateInput.min = tomorrow.toISOString().split('T')[0];
}

function bookSoilTest() {
    const date = document.getElementById('testDate').value;
    const name = document.querySelector('.contact-form input[type="text"]').value;
    const phone = document.querySelector('.contact-form input[type="tel"]').value;
    
    if (!date || !selectedTimeSlot || !name || !phone) {
        const errorText = getTextForCurrentLanguage('Please fill all fields!', 'ਕਿਰਪਾ ਕਰਕੇ ਸਾਰੇ ਖਾਲੀ ਥਾਵਾਂ ਭਰੋ!');
        showNotification(errorText, 'error');
        speakText(errorText);
        return;
    }
    
    // Simulate booking process
    const successText = getTextForCurrentLanguage('Soil test booked successfully!', 'ਮਿੱਟੀ ਟੈਸਟ ਸਫਲਤਾਪੂਰਵਕ ਬੁਕ ਹੋ ਗਿਆ!');
    showNotification(successText, 'success');
    speakText(successText);
    
    // Reset form
    document.getElementById('testDate').value = '';
    document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
    document.querySelector('.contact-form input[type="text"]').value = '';
    document.querySelector('.contact-form input[type="tel"]').value = '';
    
    // Show reports tab
    setTimeout(() => {
        showTab('reports');
    }, 1500);
}

function callExpert() {
    document.getElementById('expertModal').style.display = 'block';
}

function closeExpertModal() {
    document.getElementById('expertModal').style.display = 'none';
}

function makeCall() {
    // In a real app, this would initiate a phone call
    const callText = getTextForCurrentLanguage('Calling expert...', 'ਵਿਸ਼ੇਸ਼ਜ ਨੂੰ ਕਾਲ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ...');
    showNotification(callText, 'info');
    speakText(callText);
    closeExpertModal();
}

function openWhatsApp() {
    const phoneNumber = '919876543210'; // Expert's phone number
    const message = encodeURIComponent('Hello, I need help with my crops.');
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

function speakText(text) {
    if ('speechSynthesis' in window) {
        // Stop any current speech
        if (speechSynthesis.speaking) {
            speechSynthesis.cancel();
        }
        
        // Avoid back-to-back rapid calls causing delay
        const now = Date.now();
        if (now - lastSpeakTs < 120) {
            // small throttle window
            // continue, but ensures we don't stack multiple old utterances
        }
        lastSpeakTs = now;
        
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Use current language
        utterance.lang = currentLanguage === 'pa' ? 'pa-IN' : 'en-IN';
        
        // Try to use best available voice
        const voice = pickVoiceForLang(currentLanguage);
        if (voice) utterance.voice = voice;
        
        utterance.rate = 0.7;
        utterance.pitch = 1;
        utterance.volume = 1;
        
        // Some browsers require resume before speak if previously paused
        if (speechSynthesis.paused) {
            try { speechSynthesis.resume(); } catch (e) {}
        }

        speechSynthesis.speak(utterance);
    } else {
        const msg = getTextForCurrentLanguage('Text-to-speech not supported in this browser.', 'ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਟੈਕਸਟ-ਟੂ-ਸਪੀਚ ਸਹਾਇਕ ਨਹੀਂ ਹੈ।');
        showNotification(msg, 'error');
    }
}

// Helper: pick text based on current language
function getTextForCurrentLanguage(englishText, punjabiText) {
    return currentLanguage === 'pa' ? punjabiText : englishText;
}

// Preload and cache voices to reduce delay
function prepareVoices() {
    const assignVoices = () => {
        const voices = speechSynthesis.getVoices();
        if (!voices || voices.length === 0) return false;
        // Punjabi preference
        voiceCache.pa = voices.find(v => v.lang.toLowerCase().includes('pa') || v.name.toLowerCase().includes('punjabi'))
                     || voices.find(v => v.lang.toLowerCase().includes('hi') || v.name.toLowerCase().includes('hindi'))
                     || voiceCache.pa;
        // English (Indian) preference, fallback to any English
        voiceCache.en = voices.find(v => v.lang.toLowerCase().includes('en-in'))
                     || voices.find(v => v.lang.toLowerCase().startsWith('en'))
                     || voiceCache.en;
        voicesLoaded = true;

        // Warm up with silent utterances (volume 0) to reduce first-speak delay
        ['pa','en'].forEach(lang => {
            const u = new SpeechSynthesisUtterance('.');
            u.lang = lang === 'pa' ? 'pa-IN' : 'en-IN';
            if (voiceCache[lang]) u.voice = voiceCache[lang];
            u.volume = 0;
            u.rate = 1;
            try { speechSynthesis.speak(u); } catch (e) {}
        });
        return true;
    };

    // Try immediately
    if (assignVoices()) return;

    // If not ready, wait for voiceschanged
    if (typeof speechSynthesis !== 'undefined') {
        speechSynthesis.onvoiceschanged = () => {
            assignVoices();
            // Remove handler after assignment to avoid repeated work
            speechSynthesis.onvoiceschanged = null;
        };
    }
}

function pickVoiceForLang(lang) {
    if (voiceCache[lang]) return voiceCache[lang];
    const voices = speechSynthesis.getVoices() || [];
    if (lang === 'pa') {
        voiceCache.pa = voices.find(v => v.lang.toLowerCase().includes('pa') || v.name.toLowerCase().includes('punjabi'))
                      || voices.find(v => v.lang.toLowerCase().includes('hi') || v.name.toLowerCase().includes('hindi'))
                      || null;
        return voiceCache.pa;
    } else {
        voiceCache.en = voices.find(v => v.lang.toLowerCase().includes('en-in'))
                      || voices.find(v => v.lang.toLowerCase().startsWith('en'))
                      || null;
        return voiceCache.en;
    }
}

function addAutomaticSpeechToButtons() {
    // Add click listeners to all buttons for automatic speech
    document.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', function() {
            // Prefer inner span with data attributes for accurate text
            const span = this.querySelector('[data-en]');
            let text = null;
            if (span) {
                text = span.getAttribute(currentLanguage === 'pa' ? 'data-pa' : 'data-en');
            }
            if (!text) {
                // Fallback to button text
                text = this.textContent.trim();
                // If current language is Punjabi, try translation
                if (currentLanguage === 'pa') {
                    text = getPunjabiText(text);
                }
            }
            speakText(text);
        });
    });
    
    // Add click listeners to crop cards
    document.querySelectorAll('.crop-card').forEach(card => {
        card.addEventListener('click', function() {
            const cropName = this.querySelector('h3').textContent.trim();
            const text = currentLanguage === 'pa' ? getPunjabiText(cropName) : cropName;
            if (text) speakText(text);
        });
    });
    
    // Add click listeners to time slots
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.addEventListener('click', function() {
            const timeText = this.textContent.trim();
            const text = getTextForCurrentLanguage(`Time: ${timeText}`, `ਸਮਾਂ: ${timeText}`);
            speakText(text);
        });
    });
}

function getPunjabiText(englishText) {
    // Get Punjabi translation from translations object
    for (const [key, value] of Object.entries(translations.pa)) {
        if (translations.en[key] === englishText) {
            return value;
        }
    }
    return englishText; // Return original if no translation found
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        .notification-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
    `;
    document.head.appendChild(style);
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modal = document.getElementById('expertModal');
    if (event.target === modal) {
        closeExpertModal();
    }
});

// Handle form submissions
document.addEventListener('submit', function(e) {
    e.preventDefault();
});

// Add some interactive animations
document.addEventListener('DOMContentLoaded', function() {
    // Add hover effects to cards
    document.querySelectorAll('.crop-card, .report-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add click animations to buttons
    document.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });
});
