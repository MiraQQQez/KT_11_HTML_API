/**
 * Класс для управления Web Workers
 * Выполняет сложные вычисления в фоновом потоке
 */
class WorkerManager {
    /**
     * Конструктор класса WorkerManager
     * @param {Object} elements - Объект с DOM элементами
     */
    constructor(elements) {
        this.elements = elements;
        this.worker = null;
        this.isWorking = false;
        
        this.init();
    }

    /**
     * Инициализация менеджера воркеров
     */
    init() {
        this.createWorker();
        this.attachEventListeners();
        this.updateStatus('Готов к вычислениям', 'info');
    }

    /**
     * Создание Web Worker
     */
    createWorker() {
        try {
            // Создаем воркер из отдельного файла
            this.worker = new Worker('js/workers/fibonacci.worker.js');
            
            // Обработчик сообщений от воркера
            this.worker.onmessage = (e) => {
                this.handleWorkerMessage(e.data);
            };
            
            // Обработчик ошибок воркера
            this.worker.onerror = (error) => {
                this.handleWorkerError(error);
            };
        } catch (error) {
            this.updateStatus(`Ошибка создания воркера: ${error.message}`, 'error');
            console.error('Worker creation error:', error);
        }
    }

    /**
     * Привязка обработчиков событий
     */
    attachEventListeners() {
        // Кнопка вычисления в воркере
        this.elements.calculateButton.addEventListener('click', () => {
            this.calculateWithWorker();
        });

        // Кнопка вычисления в основном потоке
        this.elements.calculateMainButton.addEventListener('click', () => {
            this.calculateInMainThread();
        });
    }

    /**
     * Запуск вычислений в Web Worker
     */
    calculateWithWorker() {
        if (this.isWorking) {
            this.updateStatus('Воркер уже выполняет вычисления', 'error');
            return;
        }

        const n = parseInt(this.elements.input.value);
        
        if (isNaN(n) || n < 1 || n > 50) {
            this.updateStatus('Введите число от 1 до 50', 'error');
            return;
        }

        this.isWorking = true;
        this.elements.calculateButton.disabled = true;
        this.elements.calculateMainButton.disabled = true;
        this.showProgress(true);
        this.updateStatus('Вычисление в фоновом потоке...', 'info');
        
        const startTime = performance.now();
        
        // Отправляем задачу воркеру
        this.worker.postMessage({
            type: 'calculate',
            n: n
        });
        
        // Сохраняем время начала для подсчета длительности
        this.startTime = startTime;
    }

    /**
     * Вычисление в основном потоке (для сравнения)
     */
    calculateInMainThread() {
        if (this.isWorking) {
            this.updateStatus('Уже выполняются вычисления', 'error');
            return;
        }

        const n = parseInt(this.elements.input.value);
        
        if (isNaN(n) || n < 1 || n > 50) {
            this.updateStatus('Введите число от 1 до 50', 'error');
            return;
        }

        this.isWorking = true;
        this.elements.calculateButton.disabled = true;
        this.elements.calculateMainButton.disabled = true;
        this.updateStatus('⚠️ Вычисление в основном потоке (интерфейс заблокирован)...', 'info');
        
        const startTime = performance.now();
        
        // Используем setTimeout чтобы дать браузеру обновить UI
        setTimeout(() => {
            try {
                const results = [];
                
                // Вычисляем числа Фибоначчи
                for (let i = 1; i <= n; i++) {
                    const fib = this.fibonacci(i);
                    results.push({ index: i, value: fib });
                }
                
                const endTime = performance.now();
                const duration = (endTime - startTime).toFixed(2);
                
                this.displayResults(results, duration, 'основном потоке');
                this.updateStatus(`Вычисление завершено за ${duration}мс (основной поток)`, 'success');
            } catch (error) {
                this.updateStatus(`Ошибка: ${error.message}`, 'error');
            } finally {
                this.isWorking = false;
                this.elements.calculateButton.disabled = false;
                this.elements.calculateMainButton.disabled = false;
            }
        }, 100);
    }

    /**
     * Вычисление числа Фибоначчи (рекурсивно для демонстрации нагрузки)
     * @param {number} n - Номер числа Фибоначчи
     * @returns {number} Число Фибоначчи
     */
    fibonacci(n) {
        if (n <= 2) return 1;
        return this.fibonacci(n - 1) + this.fibonacci(n - 2);
    }

    /**
     * Обработка сообщения от воркера
     * @param {Object} data - Данные от воркера
     */
    handleWorkerMessage(data) {
        switch (data.type) {
            case 'progress':
                this.updateProgress(data.progress);
                break;
                
            case 'result':
                const endTime = performance.now();
                const duration = (endTime - this.startTime).toFixed(2);
                
                this.displayResults(data.results, duration, 'фоновом потоке (Web Worker)');
                this.updateStatus(`✓ Вычисление завершено за ${duration}мс (Web Worker)`, 'success');
                this.showProgress(false);
                this.isWorking = false;
                this.elements.calculateButton.disabled = false;
                this.elements.calculateMainButton.disabled = false;
                break;
                
            case 'error':
                this.updateStatus(`Ошибка воркера: ${data.message}`, 'error');
                this.showProgress(false);
                this.isWorking = false;
                this.elements.calculateButton.disabled = false;
                this.elements.calculateMainButton.disabled = false;
                break;
        }
    }

    /**
     * Обработка ошибки воркера
     * @param {ErrorEvent} error - Объект ошибки
     */
    handleWorkerError(error) {
        console.error('Worker error:', error);
        this.updateStatus(`Ошибка воркера: ${error.message}`, 'error');
        this.showProgress(false);
        this.isWorking = false;
        this.elements.calculateButton.disabled = false;
        this.elements.calculateMainButton.disabled = false;
    }

    /**
     * Отображение результатов вычислений
     * @param {Array} results - Массив результатов
     * @param {string} duration - Длительность вычислений
     * @param {string} method - Метод вычисления
     */
    displayResults(results, duration, method) {
        const resultBox = this.elements.result;
        
        let html = `
            <div style="margin-bottom: 15px;">
                <h4 style="color: #667eea; margin-bottom: 10px;">
                    Результаты вычислений (${method})
                </h4>
                <p><strong>Время выполнения:</strong> ${duration} мс</p>
                <p><strong>Количество чисел:</strong> ${results.length}</p>
            </div>
            <div style="max-height: 200px; overflow-y: auto;">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8f9fa; border-bottom: 2px solid #667eea;">
                            <th style="padding: 8px; text-align: left;">№</th>
                            <th style="padding: 8px; text-align: right;">Число Фибоначчи</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        results.forEach((result, index) => {
            const bgColor = index % 2 === 0 ? '#ffffff' : '#f8f9fa';
            html += `
                <tr style="background: ${bgColor}; border-bottom: 1px solid #dee2e6;">
                    <td style="padding: 6px;">${result.index}</td>
                    <td style="padding: 6px; text-align: right; font-family: monospace;">
                        ${this.formatNumber(result.value)}
                    </td>
                </tr>
            `;
        });
        
        html += `
                    </tbody>
                </table>
            </div>
        `;
        
        resultBox.innerHTML = html;
    }

    /**
     * Форматирование больших чисел
     * @param {number} num - Число для форматирования
     * @returns {string} Отформатированное число
     */
    formatNumber(num) {
        if (num > 1e15) {
            return num.toExponential(2);
        }
        return num.toLocaleString('ru-RU');
    }

    /**
     * Обновление прогресс-бара
     * @param {number} progress - Прогресс (0-100)
     */
    updateProgress(progress) {
        const progressBar = this.elements.progressFill;
        progressBar.style.width = `${progress}%`;
        progressBar.textContent = `${Math.round(progress)}%`;
    }

    /**
     * Показать/скрыть прогресс-бар
     * @param {boolean} show - Показать или скрыть
     */
    showProgress(show) {
        this.elements.progress.style.display = show ? 'block' : 'none';
        if (!show) {
            this.updateProgress(0);
        }
    }

    /**
     * Отображение статусного сообщения
     * @param {string} message - Текст сообщения
     * @param {string} type - Тип сообщения
     */
    updateStatus(message, type = 'info') {
        const statusElement = this.elements.status;
        statusElement.textContent = message;
        statusElement.className = `status-message ${type}`;
    }

    /**
     * Завершение работы воркера
     */
    terminate() {
        if (this.worker) {
            this.worker.terminate();
            this.worker = null;
        }
    }

    /**
     * Проверка состояния воркера
     * @returns {boolean} Работает ли воркер
     */
    isBusy() {
        return this.isWorking;
    }
}
