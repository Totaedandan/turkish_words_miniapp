// Конфигурация приложения
window.APP_CONFIG = {
    // API URL будет определён автоматически
    getApiUrl: function() {
        // В production - используем тот же домен
        if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
            return window.location.origin + '/api';
        }
        // В development - localhost
        return 'http://localhost:3000/api';
    },
    
    // Версия приложения
    version: '1.0.1',
    
    // Telegram WebApp параметры
    telegram: {
        buttonColor: '#0088cc',
        backgroundColor: '#ffffff',
        textColor: '#000000'
    },
    
    // Настройки по умолчанию
    defaults: {
        language: 'ru',
        position: null
    },
    
    // Feature flags
    features: {
        offlineMode: false,
        analytics: false,
        errorReporting: true
    }
};

console.log('⚙️ Config loaded:', window.APP_CONFIG.getApiUrl());
