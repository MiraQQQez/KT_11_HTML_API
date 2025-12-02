/**
 * Главный файл приложения
 * Инициализирует все компоненты и связывает их вместе
 */

// Ждем полной загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Инициализация приложения...');
    
    try {
        // Инициализация History Manager
        const historyManager = initHistoryManager();
        console.log('✓ History Manager инициализирован');
        
        // Инициализация Canvas Animator
        const canvasAnimator = initCanvasAnimator();
        console.log('✓ Canvas Animator инициализирован');
        
        // Инициализация Worker Manager
        const workerManager = initWorkerManager();
        console.log('✓ Worker Manager инициализирован');
        
        console.log('✅ Приложение успешно запущено!');
        
        // Добавляем обработчик закрытия страницы
        window.addEventListener('beforeunload', () => {
            // Останавливаем анимацию
            if (canvasAnimator && canvasAnimator.isRunning()) {
                canvasAnimator.stop();
            }
            
            // Завершаем работу воркера
            if (workerManager) {
                workerManager.terminate();
            }
        });
        
    } catch (error) {
        console.error('❌ Ошибка инициализации приложения:', error);
        showGlobalError(error.message);
    }
});

/**
 * Инициализация History Manager
 * @returns {HistoryManager} Экземпляр менеджера истории
 */
function initHistoryManager() {
    const elements = {
        backButton: document.getElementById('btn-back'),
        forwardButton: document.getElementById('btn-forward'),
        pageButtons: document.querySelectorAll('.page-btn'),
        currentPage: document.getElementById('current-page'),
        status: document.getElementById('history-status')
    };
    
    // Проверяем наличие всех элементов
    validateElements(elements, 'History Manager');
    
    return new HistoryManager(elements);
}

/**
 * Инициализация Canvas Animator
 * @returns {CanvasAnimator} Экземпляр аниматора
 */
function initCanvasAnimator() {
    const canvas = document.getElementById('animation-canvas');
    
    if (!canvas) {
        throw new Error('Canvas элемент не найден');
    }
    
    const elements = {
        startButton: document.getElementById('btn-start-animation'),
        stopButton: document.getElementById('btn-stop-animation'),
        resetButton: document.getElementById('btn-reset-animation'),
        objectsSlider: document.getElementById('objects-slider'),
        objectsCount: document.getElementById('objects-count'),
        speedSlider: document.getElementById('speed-slider'),
        speedValue: document.getElementById('speed-value'),
        fpsCounter: document.getElementById('fps-counter'),
        status: document.getElementById('canvas-status')
    };
    
    // Проверяем наличие всех элементов
    validateElements(elements, 'Canvas Animator');
    
    return new CanvasAnimator(canvas, elements);
}

/**
 * Инициализация Worker Manager
 * @returns {WorkerManager} Экземпляр менеджера воркеров
 */
function initWorkerManager() {
    const elements = {
        calculateButton: document.getElementById('btn-calculate'),
        calculateMainButton: document.getElementById('btn-calculate-main'),
        input: document.getElementById('fibonacci-input'),
        result: document.getElementById('worker-result'),
        status: document.getElementById('worker-status'),
        progress: document.getElementById('worker-progress'),
        progressFill: document.getElementById('progress-fill')
    };
    
    // Проверяем наличие всех элементов
    validateElements(elements, 'Worker Manager');
    
    // Проверяем поддержку Web Workers
    if (!window.Worker) {
        throw new Error('Ваш браузер не поддерживает Web Workers');
    }
    
    return new WorkerManager(elements);
}

/**
 * Проверка наличия всех необходимых элементов
 * @param {Object} elements - Объект с элементами
 * @param {string} componentName - Название компонента
 */
function validateElements(elements, componentName) {
    const missingElements = [];
    
    for (const [key, element] of Object.entries(elements)) {
        if (!element || (element instanceof NodeList && element.length === 0)) {
            missingElements.push(key);
        }
    }
    
    if (missingElements.length > 0) {
        throw new Error(
            `${componentName}: Не найдены элементы: ${missingElements.join(', ')}`
        );
    }
}

/**
 * Отображение глобальной ошибки
 * @param {string} message - Сообщение об ошибке
 */
function showGlobalError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%);
        color: white;
        padding: 20px 30px;
        border-radius: 10px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        max-width: 500px;
        text-align: center;
        font-weight: 600;
    `;
    errorDiv.innerHTML = `
        <h3 style="margin: 0 0 10px 0;">⚠️ Ошибка инициализации</h3>
        <p style="margin: 0;">${message}</p>
    `;
    
    document.body.appendChild(errorDiv);
    
    // Автоматически удаляем через 5 секунд
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

/**
 * Утилита для логирования с временными метками
 * @param {string} message - Сообщение для логирования
 * @param {string} type - Тип сообщения (info, warn, error)
 */
function log(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString('ru-RU');
    const prefix = `[${timestamp}]`;
    
    switch (type) {
        case 'error':
            console.error(prefix, message);
            break;
        case 'warn':
            console.warn(prefix, message);
            break;
        default:
            console.log(prefix, message);
    }
}

/**
 * Проверка поддержки необходимых API
 */
function checkBrowserSupport() {
    const features = {
        'History API': 'history' in window && 'pushState' in window.history,
        'Canvas API': !!document.createElement('canvas').getContext,
        'Web Workers': !!window.Worker,
        'requestAnimationFrame': !!window.requestAnimationFrame
    };
    
    const unsupported = Object.entries(features)
        .filter(([name, supported]) => !supported)
        .map(([name]) => name);
    
    if (unsupported.length > 0) {
        console.warn('⚠️ Некоторые функции не поддерживаются:', unsupported.join(', '));
        return false;
    }
    
    console.log('✓ Все необходимые API поддерживаются');
    return true;
}

// Проверяем поддержку браузера при загрузке
checkBrowserSupport();
