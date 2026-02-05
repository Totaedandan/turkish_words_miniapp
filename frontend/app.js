// Configuration
// Используем централизованную конфигурацию
const API_BASE_URL = window.APP_CONFIG ? window.APP_CONFIG.getApiUrl() : (() => {
    // Fallback если config.js не загрузился
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        return 'http://localhost:3000/api';
    }
    return window.location.origin + '/api';
})();

console.log('🌐 API URL:', API_BASE_URL);
console.log('🔧 Running in:', window.location.hostname);
console.log('📱 User Agent:', navigator.userAgent.includes('Telegram') ? 'Telegram' : 'Browser');

// State Management
const state = {
    user: null,
    language: 'ru',
    position: null,
    categories: [],
    phrases: [],
    favorites: new Set(),
    currentCategory: null,
    currentPhrase: null,
    searchQuery: ''
};

// Initialize Telegram WebApp
let tg = null;
if (typeof Telegram !== 'undefined' && Telegram.WebApp) {
    tg = Telegram.WebApp;
    tg.ready();
    tg.expand();

    // Set theme with better defaults for dark mode
    document.documentElement.style.setProperty('--primary-color', tg.themeParams.button_color || '#0088cc');
    document.documentElement.style.setProperty('--bg-color', tg.themeParams.bg_color || '#ffffff');
    document.documentElement.style.setProperty('--secondary-bg', tg.themeParams.secondary_bg_color || '#f5f5f5');
    document.documentElement.style.setProperty('--text-color', tg.themeParams.text_color || '#000000');
    document.documentElement.style.setProperty('--secondary-text', tg.themeParams.hint_color || '#666666');
    document.documentElement.style.setProperty('--border-color', tg.themeParams.section_bg_color || '#e0e0e0');
}

// Audio Player - Coqui TTS API (бесплатный)
// Audio Player - Улучшенный TTS с fallback
class AudioPlayer {
    constructor() {
        this.isPlaying = false;
        this.currentButton = null;
        this.audio = new Audio();
        this.abortController = null;
    }

    async play(text, button) {
        if (this.isPlaying && this.currentButton === button) {
            this.stop();
            return;
        }

        this.stop();

        try {
            button.classList.add('playing');
            button.querySelector('.btn-text').textContent = 'Воспроизведение...';
            this.currentButton = button;
            this.isPlaying = true;

            // Пробуем сначала VoiceRSS (бесплатный TTS сервис)
            const success = await this.tryVoiceRSSTTS(text);

            if (!success) {
                // fallback на Web Speech если VoiceRSS не работает
                this.fallbackToWebSpeech(text);
            }
        } catch (error) {
            console.error('TTS Error:', error);
            // fallback на Web Speech при любой ошибке
            this.fallbackToWebSpeech(text);
        }
    }

    async tryVoiceRSSTTS(text) {
        try {
            // VoiceRSS бесплатный TTS сервис (300 запросов в день)
            const apiKey = 'YOUR_API_KEY'; // Можно зарегистрироваться на voicerss.org

            // Если нет API ключа, сразу переходим к fallback
            if (apiKey === 'YOUR_API_KEY') {
                return false;
            }

            const ttsUrl = `https://api.voicerss.org/?key=${apiKey}&hl=tr-tr&src=${encodeURIComponent(text)}&r=0.8&c=mp3`;

            const response = await fetch(ttsUrl);

            if (response.ok && response.headers.get('content-type')?.includes('audio')) {
                const audioBlob = await response.blob();
                const audioUrl = URL.createObjectURL(audioBlob);
                this.audio.src = audioUrl;
                await this.audio.play();

                this.audio.onended = () => {
                    this.stop();
                };

                this.audio.onerror = () => {
                    this.stop();
                    this.fallbackToWebSpeech(text);
                };

                return true;
            } else {
                return false;
            }
        } catch (error) {
            console.error('VoiceRSS TTS Error:', error);
            return false;
        }
    }

    fallbackToWebSpeech(text) {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);

            // Оптимальные настройки для турецкого языка
            utterance.lang = 'tr-TR';
            utterance.rate = 0.85; // немного медленнее для лучшего понимания
            utterance.pitch = 1.0;
            utterance.volume = 1.0;

            // Поиск турецкого голоса
            const voices = speechSynthesis.getVoices();
            const turkishVoice = voices.find(voice =>
                voice.lang.includes('tr') ||
                voice.name.toLowerCase().includes('turkish') ||
                voice.lang === 'tr-TR'
            );

            if (turkishVoice) {
                utterance.voice = turkishVoice;
            }

            utterance.onend = () => {
                this.stop();
            };

            utterance.onerror = (event) => {
                console.error('Web Speech error:', event);
                this.stop();
                alert('Ошибка воспроизведения: ' + (event.error || 'Неизвестная ошибка'));
            };

            utterance.onstart = () => {
                console.log('Начало воспроизведения (fallback):', text);
            };

            speechSynthesis.speak(utterance);
        } else {
            this.stop();
            alert('Ваш браузер не поддерживает озвучку');
        }
    }

    stop() {
        if (this.currentButton) {
            this.currentButton.classList.remove('playing');
            const btnText = this.currentButton.querySelector('.btn-text');
            if (btnText) {
                btnText.textContent = 'Слушать';
            }
        }

        // Останавливаем аудио
        if (this.audio) {
            this.audio.pause();
            this.audio.currentTime = 0;
        }

        // Отменяем TTS запрос если активен
        if (this.abortController) {
            this.abortController.abort();
            this.abortController = null;
        }

        // Останавливаем Web Speech
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
        }

        this.isPlaying = false;
        this.currentButton = null;
    }
}


const audioPlayer = new AudioPlayer();

// API Functions
async function fetchAPI(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    console.log('🌐 API Request:', url);

    // Проверка на placeholder URL
    if (API_BASE_URL.includes('YOUR_BACKEND_URL')) {
        console.error('❌ API URL не настроен!');
        throw new Error('Пожалуйста, настройте API_BASE_URL в app.js');
    }

    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            mode: 'cors' // Важно для cross-origin запросов
        });

        console.log('✅ API Response:', response.status, response.statusText);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ API Error Response:', errorText);
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('📦 API Data received:', Array.isArray(data) ? `${data.length} items` : 'object');
        return data;
    } catch (error) {
        console.error('❌ API Error:', error.message);
        console.error('🔗 Failed URL:', url);
        
        // Более подробная информация об ошибке
        if (error.message.includes('Failed to fetch')) {
            console.error('💡 Возможные причины:');
            console.error('  1. Бэкенд сервер не запущен');
            console.error('  2. Неправильный URL бэкенда');
            console.error('  3. CORS не настроен на бэкенде');
            console.error('  4. Нет интернет-соединения');
        }
        
        throw error;
    }
}

// Screen Navigation
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');

    // Load categories when showing main screen
    if (screenId === 'main-screen') {
        // Find which tab is active
        const activeTab = document.querySelector('.tab-btn.active');
        const type = activeTab ? activeTab.dataset.type : 'life';
        loadCategories(type);
    }

    // Scroll to top
    window.scrollTo(0, 0);

    // Haptic feedback
    if (tg) tg.HapticFeedback.impactOccurred('light');
}

// Onboarding
function initOnboarding() {
    // Load saved preferences
    const savedLang = localStorage.getItem('language');
    const savedPosition = localStorage.getItem('position');

    if (savedLang && savedPosition) {
        state.language = savedLang;
        state.position = savedPosition;
        showScreen('main-screen');
        // loadCategories will be called when main-screen becomes active
        return;
    }

    showScreen('onboarding-screen');

    // Reset visibility
    const langSelection = document.getElementById('language-selection');
    const posSelection = document.getElementById('position-selection');

    if (savedLang) {
        // If language is saved but position is not
        state.language = savedLang;
        langSelection.classList.add('hidden');
        posSelection.classList.remove('hidden');
        loadPositions();
    } else {
        // Show language selection
        langSelection.classList.remove('hidden');
        posSelection.classList.add('hidden');
    }
}

// Initialize language buttons (call once on load)
function initLanguageButtons() {
    document.querySelectorAll('.language-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            console.log('Language selected:', this.dataset.lang);
            state.language = this.dataset.lang;
            localStorage.setItem('language', state.language);

            document.getElementById('language-selection').classList.add('hidden');
            document.getElementById('position-selection').classList.remove('hidden');

            loadPositions();
        });
    });
}

async function loadPositions() {
    console.log('📍 loadPositions called');
    const container = document.getElementById('positions-list');

    if (!container) {
        console.error('❌ positions-list container not found!');
        return;
    }

    console.log('✅ Container found:', container);
    container.innerHTML = '<div class="loading-skeleton" style="height: 80px; margin-bottom: 12px;"></div>'.repeat(4);

    try {
        console.log('🔄 Fetching positions from API...');
        const positions = await fetchAPI('/positions');
        console.log('✅ Positions loaded:', positions);

        container.innerHTML = '';
        positions.forEach(position => {
            const btn = document.createElement('button');
            btn.className = 'position-btn';
            btn.innerHTML = `
                <span class="position-icon">${position.icon}</span>
                <span class="position-name">${state.language === 'ru' ? position.nameRu : position.nameKz}</span>
            `;
            btn.addEventListener('click', () => {
                console.log('👆 Position clicked:', position.id);
                state.position = position.id;
                localStorage.setItem('position', state.position);
                showScreen('main-screen');
                // loadCategories will be called automatically by showScreen
            });
            container.appendChild(btn);
        });
        console.log('✅ Position buttons created:', positions.length);
    } catch (error) {
        console.error('❌ Error loading positions:', error);
        
        let errorMessage = 'Ошибка подключения к серверу';
        let errorDetails = '';
        
        if (API_BASE_URL.includes('YOUR_BACKEND_URL')) {
            errorMessage = 'API URL не настроен';
            errorDetails = 'Пожалуйста, измените YOUR_BACKEND_URL в app.js на реальный URL вашего бэкенда';
        } else if (error.message.includes('Failed to fetch')) {
            errorMessage = 'Не удается подключиться к серверу';
            errorDetails = `Проверьте: ${API_BASE_URL}`;
        } else {
            errorDetails = error.message;
        }
        
        container.innerHTML = `
            <div class="search-empty" style="text-align: center; padding: 20px;">
                <p style="font-size: 48px; margin-bottom: 20px;">❌</p>
                <p style="font-size: 18px; font-weight: bold; margin-bottom: 10px;">
                    ${errorMessage}
                </p>
                <p style="font-size: 14px; color: var(--secondary-text); margin-bottom: 20px;">
                    ${errorDetails}
                </p>
                <button onclick="location.reload();" style="
                    padding: 12px 24px;
                    background: var(--primary-color);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 16px;
                    cursor: pointer;
                    font-family: inherit;
                ">🔄 Попробовать снова</button>
            </div>
        `;
    }
}

// Main Screen
function initMainScreen() {
    const tabs = document.querySelectorAll('.tab-btn');
    const lifeCategoriesEl = document.getElementById('life-categories');
    const workCategoriesEl = document.getElementById('work-categories');

    if (!lifeCategoriesEl || !workCategoriesEl) {
        console.error('Category containers not found in DOM');
        return;
    }

    const sections = {
        life: lifeCategoriesEl,
        work: workCategoriesEl
    };

    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            const type = this.dataset.type;
            Object.keys(sections).forEach(key => {
                sections[key].classList.toggle('active', key === type);
            });

            loadCategories(type);
        });
    });

    // Search button
    const searchBtn = document.getElementById('search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            showScreen('search-screen');
            const searchInput = document.getElementById('search-input');
            if (searchInput) searchInput.focus();
        });
    }

    // Bottom navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const page = this.dataset.page;

            // Update active state
            navItems.forEach(n => n.classList.remove('active'));
            this.classList.add('active');

            // Navigate to page
            if (page === 'home') {
                showScreen('main-screen');
            } else if (page === 'favorites') {
                showFavorites();
            } else if (page === 'settings') {
                showScreen('settings-screen');
                loadSettings();
            }
        });
    });
}

async function loadCategories(type) {
    const container = document.getElementById(`${type}-categories`);

    if (!container) {
        console.warn(`Container for ${type}-categories not found`);
        return;
    }

    container.innerHTML = '<div class="loading-skeleton" style="height: 80px; margin-bottom: 12px;"></div>'.repeat(3);

    try {
        const categories = await fetchAPI(`/categories?type=${type}&positionId=${state.position || ''}`);
        state.categories = categories;

        container.innerHTML = '';
        categories.forEach(category => {
            const card = document.createElement('div');
            card.className = 'category-card';
            card.innerHTML = `
                <span class="category-icon">${category.icon}</span>
                <span class="category-name">${state.language === 'ru' ? category.name : category.nameKz}</span>
            `;
            card.addEventListener('click', () => loadPhrases(category));
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
        container.innerHTML = '<div class="search-empty"><p>Ошибка загрузки категорий</p></div>';
    }
}

async function loadPhrases(category) {
    state.currentCategory = category;
    showScreen('phrases-screen');

    document.getElementById('phrases-title').textContent = state.language === 'ru' ? category.name : category.nameKz;

    const list = document.getElementById('phrases-list');
    list.innerHTML = '<div class="loading-skeleton" style="height: 120px; margin-bottom: 12px;"></div>'.repeat(3);

    try {
        const response = await fetchAPI(`/entries?categoryId=${category.id}&positionId=${state.position || ''}`);
        state.phrases = response.data || response;
        renderPhrases(state.phrases, list);
    } catch (error) {
        console.error('Error loading phrases:', error);
        list.innerHTML = '<div class="search-empty"><p>Ошибка загрузки фраз</p></div>';
    }
}

function renderPhrases(phrases, container) {
    if (phrases.length === 0) {
        container.innerHTML = '<div class="search-empty"><span class="empty-icon">📭</span><p>Нет фраз в этой категории</p></div>';
        return;
    }

    container.innerHTML = '';
    phrases.forEach(phrase => {
        const translation = state.language === 'ru' ? phrase.ru : phrase.kz;
        const isFavorite = state.favorites.has(phrase.id);

        const card = document.createElement('div');
        card.className = 'phrase-card';
        card.innerHTML = `
            <div class="phrase-image">
                ${phrase.imageUrl ? `<img src="${phrase.imageUrl}" alt="" onerror="this.parentElement.innerHTML='🗣️'">` : '🗣️'}
            </div>
            <div class="phrase-content">
                <div class="phrase-turkish">${phrase.turkish}</div>
                <div class="phrase-transliteration">${phrase.transliteration}</div>
                <div class="phrase-translation">${translation}</div>
            </div>
            <button class="play-btn">
                <span>🔊</span>
                <span class="btn-text">Слушать</span>
            </button>
        `;

        const playBtn = card.querySelector('.play-btn');
        playBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            audioPlayer.play(phrase.turkish, playBtn);
        });

        // Card click
        card.addEventListener('click', () => {
            showPhraseDetail(phrase);
        });

        container.appendChild(card);
    });
}

function showPhraseDetail(phrase) {
    state.currentPhrase = phrase;
    showScreen('phrase-detail-screen');

    const container = document.getElementById('phrase-detail');
    const translation = state.language === 'ru' ? phrase.ru : phrase.kz;
    const isFavorite = state.favorites.has(phrase.id);

    container.innerHTML = `
        <div class="detail-card">
            <div class="detail-image">
                ${phrase.imageUrl ? `<img src="${phrase.imageUrl}" alt="" onerror="this.parentElement.innerHTML='🗣️'">` : '🗣️'}
            </div>
            <div class="detail-turkish">${phrase.turkish}</div>
            <div class="detail-transliteration">${phrase.transliteration}</div>
            <div class="detail-translation">${translation}</div>
            <div class="detail-actions">
                <button class="action-btn play-btn">
                    <span>🔊</span>
                    <span class="btn-text">Слушать</span>
                </button>
            </div>
            ${phrase.tags && phrase.tags.length > 0 ? `
                <div class="detail-tags">
                    ${phrase.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            ` : ''}
        </div>
    `;

    const playBtn = container.querySelector('.play-btn');
    playBtn.addEventListener('click', () => {
        audioPlayer.play(phrase.turkish, playBtn);
    });

    const favoriteBtn = document.getElementById('detail-favorite-btn');
    favoriteBtn.innerHTML = isFavorite ? '<span>⭐</span>' : '<span>☆</span>';
    favoriteBtn.onclick = () => toggleFavorite(phrase.id);
}

// Back buttons
function initBackButtons() {
    const phrasesBackBtn = document.getElementById('phrases-back-btn');
    if (phrasesBackBtn) {
        phrasesBackBtn.addEventListener('click', () => {
            showScreen('main-screen');
        });
    }

    const detailBackBtn = document.getElementById('detail-back-btn');
    if (detailBackBtn) {
        detailBackBtn.addEventListener('click', () => {
            showScreen('phrases-screen');
        });
    }

    const searchBackBtn = document.getElementById('search-back-btn');
    if (searchBackBtn) {
        searchBackBtn.addEventListener('click', () => {
            showScreen('main-screen');
        });
    }

    const settingsBackBtn = document.getElementById('settings-back-btn');
    if (settingsBackBtn) {
        settingsBackBtn.addEventListener('click', () => {
            showScreen('main-screen');
        });
    }
}

// Search
function initSearch() {
    const input = document.getElementById('search-input');
    const results = document.getElementById('search-results');

    if (!input || !results) {
        console.warn('Search elements not found in DOM');
        return;
    }

    let debounceTimer;
    input.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
            const query = input.value.trim();

            if (query.length < 2) {
                results.innerHTML = '<div class="search-empty"><span class="empty-icon">🔍</span><p>Введите запрос для поиска</p></div>';
                return;
            }

            results.innerHTML = '<div class="loading-skeleton" style="height: 120px; margin-bottom: 12px;"></div>'.repeat(2);

            try {
                const response = await fetchAPI(`/search?q=${encodeURIComponent(query)}&lang=${state.language}&positionId=${state.position || ''}`);
                const phrases = response.data || response;
                renderPhrases(phrases, results);
            } catch (error) {
                console.error('Search error:', error);
                results.innerHTML = '<div class="search-empty"><p>Ошибка поиска</p></div>';
            }
        }, 300);
    });
}

// Favorites
function toggleFavorite(phraseId) {
    if (state.favorites.has(phraseId)) {
        state.favorites.delete(phraseId);
    } else {
        state.favorites.add(phraseId);
    }

    localStorage.setItem('favorites', JSON.stringify([...state.favorites]));

    if (state.currentPhrase && state.currentPhrase.id === phraseId) {
        showPhraseDetail(state.currentPhrase);
    }

    if (tg) tg.HapticFeedback.impactOccurred('light');
}

function showFavorites() {
    showScreen('phrases-screen');
    document.getElementById('phrases-title').textContent = 'Избранное';

    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) {
        state.favorites = new Set(JSON.parse(savedFavorites));
    }

    const favoritePhrases = state.phrases.filter(p => state.favorites.has(p.id));
    const list = document.getElementById('phrases-list');

    if (favoritePhrases.length === 0) {
        list.innerHTML = '<div class="search-empty"><span class="empty-icon">⭐</span><p>Нет избранных фраз</p></div>';
    } else {
        renderPhrases(favoritePhrases, list);
    }
}

// Settings
async function loadSettings() {
    const langLabel = document.getElementById('current-language');
    if (langLabel) {
        langLabel.textContent = state.language === 'ru' ? 'Русский' : 'Қазақша';
    }

    const posLabel = document.getElementById('current-position');
    if (posLabel && state.position) {
        try {
            const positions = await fetchAPI('/positions');
            const position = positions.find(p => p.id === state.position);
            if (position) {
                posLabel.textContent = state.language === 'ru' ? position.nameRu : position.nameKz;
            }
        } catch (error) {
            console.error('Error loading position:', error);
        }
    }
}

function initSettings() {
    const changeLangBtn = document.getElementById('change-language-btn');
    if (changeLangBtn) {
        changeLangBtn.addEventListener('click', () => {
            localStorage.removeItem('language');
            localStorage.removeItem('position');
            state.language = null;
            state.position = null;
            initOnboarding();
        });
    }

    const changePosBtn = document.getElementById('change-position-btn');
    if (changePosBtn) {
        changePosBtn.addEventListener('click', () => {
            localStorage.removeItem('position');
            state.position = null;
            showScreen('onboarding-screen');
            const langSelection = document.getElementById('language-selection');
            const posSelection = document.getElementById('position-selection');
            if (langSelection) langSelection.classList.add('hidden');
            if (posSelection) posSelection.classList.remove('hidden');
            loadPositions();
        });
    }

    // Reset all settings button
    const resetAllBtn = document.getElementById('reset-all-btn');
    if (resetAllBtn) {
        resetAllBtn.addEventListener('click', () => {
            if (confirm('Вы уверены? Все настройки и избранное будут удалены.')) {
                localStorage.clear();
                location.reload();
            }
        });
    }
}

// Initialize App
async function init() {
    try {
        // Show loading
        showScreen('loading-screen');

        // Initialize components
        initLanguageButtons(); // Initialize language selection buttons
        initMainScreen();
        initBackButtons();
        initSearch();
        initSettings();

        // Load saved favorites
        const savedFavorites = localStorage.getItem('favorites');
        if (savedFavorites) {
            state.favorites = new Set(JSON.parse(savedFavorites));
        }

        // Wait a bit for loading animation
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Start onboarding or go to main
        initOnboarding();

    } catch (error) {
        console.error('Initialization error:', error);
        console.error('Error details:', error.message, error.stack);

        // Show more detailed error
        showScreen('loading-screen');
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.innerHTML = `
            <div style="padding: 20px; text-align: center;">
                <div style="font-size: 48px; margin-bottom: 20px;">❌</div>
                <h2 style="color: var(--text-color); margin-bottom: 10px;">Ошибка инициализации</h2>
                <p style="color: var(--text-color); opacity: 0.7; font-size: 14px; margin-bottom: 20px;">
                    ${error.message || 'Неизвестная ошибка'}
                </p>
                <button onclick="location.reload()" style="
                    background: var(--primary-color);
                    color: white;
                    border: none;
                    padding: 12px 24px;
                    border-radius: 12px;
                    font-size: 16px;
                    cursor: pointer;
                ">Перезагрузить</button>
            </div>
        `;
    }
}

// Start app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Handle Telegram back button
if (tg) {
    tg.BackButton.onClick(() => {
        const activeScreen = document.querySelector('.screen.active').id;

        if (activeScreen === 'main-screen') {
            tg.close();
        } else if (activeScreen === 'phrases-screen') {
            showScreen('main-screen');
        } else if (activeScreen === 'phrase-detail-screen') {
            showScreen('phrases-screen');
        } else if (activeScreen === 'search-screen' || activeScreen === 'settings-screen') {
            showScreen('main-screen');
        } else {
            tg.close();
        }
    });
}
