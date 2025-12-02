/**
 * Класс для создания и управления Canvas анимацией
 * Использует requestAnimationFrame для плавной анимации
 */
class CanvasAnimator {
    /**
     * Конструктор класса CanvasAnimator
     * @param {HTMLCanvasElement} canvas - Canvas элемент
     * @param {Object} elements - Объект с DOM элементами управления
     */
    constructor(canvas, elements) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.elements = elements;
        
        // Параметры анимации
        this.isAnimating = false;
        this.animationId = null;
        this.objects = [];
        this.objectCount = 10;
        this.speedMultiplier = 1;
        
        // FPS счетчик
        this.fps = 0;
        this.frameCount = 0;
        this.lastFpsUpdate = Date.now();
        
        this.init();
    }

    /**
     * Инициализация аниматора
     */
    init() {
        this.setupCanvas();
        this.createObjects();
        this.attachEventListeners();
        this.updateStatus('Готов к запуску', 'info');
    }

    /**
     * Настройка canvas
     */
    setupCanvas() {
        // Устанавливаем размеры с учетом DPI
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        
        this.ctx.scale(dpr, dpr);
        
        // Сохраняем логические размеры
        this.width = rect.width;
        this.height = rect.height;
    }

    /**
     * Создание анимированных объектов
     */
    createObjects() {
        this.objects = [];
        
        for (let i = 0; i < this.objectCount; i++) {
            this.objects.push(new AnimatedObject(this.width, this.height));
        }
    }

    /**
     * Привязка обработчиков событий
     */
    attachEventListeners() {
        // Кнопка запуска
        this.elements.startButton.addEventListener('click', () => {
            this.start();
        });

        // Кнопка остановки
        this.elements.stopButton.addEventListener('click', () => {
            this.stop();
        });

        // Кнопка сброса
        this.elements.resetButton.addEventListener('click', () => {
            this.reset();
        });

        // Слайдер количества объектов
        this.elements.objectsSlider.addEventListener('input', (e) => {
            this.objectCount = parseInt(e.target.value);
            this.elements.objectsCount.textContent = this.objectCount;
            this.createObjects();
            if (!this.isAnimating) {
                this.render();
            }
        });

        // Слайдер скорости
        this.elements.speedSlider.addEventListener('input', (e) => {
            this.speedMultiplier = parseFloat(e.target.value);
            this.elements.speedValue.textContent = this.speedMultiplier;
        });

        // Обработка изменения размера окна
        window.addEventListener('resize', () => {
            this.setupCanvas();
            this.createObjects();
            if (!this.isAnimating) {
                this.render();
            }
        });
    }

    /**
     * Запуск анимации
     */
    start() {
        if (this.isAnimating) return;

        this.isAnimating = true;
        this.elements.startButton.disabled = true;
        this.elements.stopButton.disabled = false;
        this.updateStatus('Анимация запущена', 'success');
        
        this.animate();
    }

    /**
     * Остановка анимации
     */
    stop() {
        if (!this.isAnimating) return;

        this.isAnimating = false;
        this.elements.startButton.disabled = false;
        this.elements.stopButton.disabled = true;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        this.updateStatus('Анимация остановлена', 'info');
    }

    /**
     * Сброс анимации
     */
    reset() {
        this.stop();
        this.createObjects();
        this.clear();
        this.render();
        this.fps = 0;
        this.frameCount = 0;
        this.updateFpsDisplay();
        this.updateStatus('Анимация сброшена', 'info');
    }

    /**
     * Основной цикл анимации
     */
    animate() {
        if (!this.isAnimating) return;

        // Обновляем и рисуем объекты
        this.update();
        this.render();
        
        // Обновляем FPS
        this.updateFps();
        
        // Запрашиваем следующий кадр
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    /**
     * Обновление состояния объектов
     */
    update() {
        this.objects.forEach(obj => {
            obj.update(this.width, this.height, this.speedMultiplier);
        });
    }

    /**
     * Отрисовка кадра
     */
    render() {
        // Очищаем canvas
        this.clear();
        
        // Рисуем все объекты
        this.objects.forEach(obj => {
            obj.draw(this.ctx);
        });
    }

    /**
     * Очистка canvas
     */
    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Рисуем фон с градиентом
        const gradient = this.ctx.createLinearGradient(0, 0, this.width, this.height);
        gradient.addColorStop(0, '#f8f9fa');
        gradient.addColorStop(1, '#e9ecef');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    /**
     * Обновление FPS счетчика
     */
    updateFps() {
        this.frameCount++;
        const now = Date.now();
        const elapsed = now - this.lastFpsUpdate;
        
        if (elapsed >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / elapsed);
            this.frameCount = 0;
            this.lastFpsUpdate = now;
            this.updateFpsDisplay();
        }
    }

    /**
     * Обновление отображения FPS
     */
    updateFpsDisplay() {
        this.elements.fpsCounter.textContent = this.fps;
    }

    /**
     * Отображение статусного сообщения
     * @param {string} message - Текст сообщения
     * @param {string} type - Тип сообщения
     */
    updateStatus(message, type = 'info') {
        const statusElement = this.elements.status;
        const fpsText = `FPS: ${this.fps}`;
        statusElement.innerHTML = `${fpsText} | ${message}`;
        statusElement.className = `status-message ${type}`;
    }

    /**
     * Получение текущего состояния анимации
     * @returns {boolean} Состояние анимации
     */
    isRunning() {
        return this.isAnimating;
    }
}

/**
 * Класс для отдельного анимированного объекта
 */
class AnimatedObject {
    /**
     * Конструктор анимированного объекта
     * @param {number} canvasWidth - Ширина canvas
     * @param {number} canvasHeight - Высота canvas
     */
    constructor(canvasWidth, canvasHeight) {
        // Случайная позиция
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * canvasHeight;
        
        // Случайная скорость
        this.vx = (Math.random() - 0.5) * 4;
        this.vy = (Math.random() - 0.5) * 4;
        
        // Случайный размер
        this.radius = Math.random() * 20 + 10;
        
        // Случайный цвет
        this.color = this.getRandomColor();
        
        // Эффект пульсации
        this.pulsePhase = Math.random() * Math.PI * 2;
        this.pulseSpeed = Math.random() * 0.05 + 0.02;
    }

    /**
     * Генерация случайного цвета
     * @returns {string} Цвет в формате rgba
     */
    getRandomColor() {
        const colors = [
            'rgba(102, 126, 234, 0.7)',
            'rgba(118, 75, 162, 0.7)',
            'rgba(17, 153, 142, 0.7)',
            'rgba(56, 239, 125, 0.7)',
            'rgba(235, 51, 73, 0.7)',
            'rgba(244, 92, 67, 0.7)',
            'rgba(79, 172, 254, 0.7)',
            'rgba(0, 242, 254, 0.7)'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    /**
     * Обновление позиции объекта
     * @param {number} canvasWidth - Ширина canvas
     * @param {number} canvasHeight - Высота canvas
     * @param {number} speedMultiplier - Множитель скорости
     */
    update(canvasWidth, canvasHeight, speedMultiplier) {
        // Обновляем позицию с учетом множителя скорости
        this.x += this.vx * speedMultiplier;
        this.y += this.vy * speedMultiplier;
        
        // Отскок от границ
        if (this.x - this.radius < 0 || this.x + this.radius > canvasWidth) {
            this.vx *= -1;
            this.x = Math.max(this.radius, Math.min(canvasWidth - this.radius, this.x));
        }
        
        if (this.y - this.radius < 0 || this.y + this.radius > canvasHeight) {
            this.vy *= -1;
            this.y = Math.max(this.radius, Math.min(canvasHeight - this.radius, this.y));
        }
        
        // Обновляем фазу пульсации
        this.pulsePhase += this.pulseSpeed;
    }

    /**
     * Отрисовка объекта
     * @param {CanvasRenderingContext2D} ctx - Контекст canvas
     */
    draw(ctx) {
        // Эффект пульсации
        const pulse = Math.sin(this.pulsePhase) * 0.2 + 1;
        const currentRadius = this.radius * pulse;
        
        // Рисуем тень
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        
        // Рисуем круг с градиентом
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, currentRadius
        );
        gradient.addColorStop(0, this.color.replace('0.7', '0.9'));
        gradient.addColorStop(1, this.color.replace('0.7', '0.3'));
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Сбрасываем тень
        ctx.shadowBlur = 0;
        
        // Рисуем обводку
        ctx.strokeStyle = this.color.replace('0.7', '1');
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}
