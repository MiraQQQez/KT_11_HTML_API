/**
 * Класс для управления историей браузера
 * Использует History API для навигации между страницами
 */
class HistoryManager {
    /**
     * Конструктор класса HistoryManager
     * @param {Object} elements - Объект с DOM элементами
     */
    constructor(elements) {
        this.elements = elements;
        this.pages = {
            1: {
                title: 'Страница 1',
                content: 'Это первая страница. Здесь демонстрируется работа History API.'
            },
            2: {
                title: 'Страница 2',
                content: 'Вторая страница содержит информацию о навигации в браузере.'
            },
            3: {
                title: 'Страница 3',
                content: 'Третья страница показывает возможности кнопок "Назад" и "Вперед".'
            },
            4: {
                title: 'Страница 4',
                content: 'Четвертая страница - последняя в этой демонстрации.'
            }
        };
        
        this.currentPage = null;
        this.init();
    }

    /**
     * Инициализация менеджера истории
     */
    init() {
        this.attachEventListeners();
        this.handlePopState();
        this.updateNavigationButtons();
    }

    /**
     * Привязка обработчиков событий
     */
    attachEventListeners() {
        // Обработчик для кнопок страниц
        this.elements.pageButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const pageNum = parseInt(e.target.dataset.page);
                this.navigateToPage(pageNum);
            });
        });

        // Обработчик для кнопки "Назад"
        this.elements.backButton.addEventListener('click', () => {
            this.goBack();
        });

        // Обработчик для кнопки "Вперед"
        this.elements.forwardButton.addEventListener('click', () => {
            this.goForward();
        });

        // Обработчик события popstate (навигация через браузер)
        window.addEventListener('popstate', (e) => {
            this.handlePopState(e);
        });
    }

    /**
     * Навигация на указанную страницу
     * @param {number} pageNum - Номер страницы
     */
    navigateToPage(pageNum) {
        if (!this.pages[pageNum]) {
            this.showStatus('Страница не найдена!', 'error');
            return;
        }

        try {
            // Добавляем запись в историю браузера
            const state = { page: pageNum };
            const url = `?page=${pageNum}`;
            
            if (this.currentPage === pageNum) {
                // Если это текущая страница, просто обновляем состояние
                history.replaceState(state, '', url);
            } else {
                // Добавляем новую запись в историю
                history.pushState(state, '', url);
            }

            this.currentPage = pageNum;
            this.renderPage(pageNum);
            this.updateNavigationButtons();
            this.updateActivePageButton(pageNum);
            this.showStatus(`Переход на страницу ${pageNum}`, 'success');
        } catch (error) {
            this.showStatus(`Ошибка навигации: ${error.message}`, 'error');
            console.error('Navigation error:', error);
        }
    }

    /**
     * Отрисовка содержимого страницы
     * @param {number} pageNum - Номер страницы
     */
    renderPage(pageNum) {
        const page = this.pages[pageNum];
        if (!page) return;

        this.elements.currentPage.innerHTML = `
            <h3>${page.title}</h3>
            <p>${page.content}</p>
            <p class="page-meta">
                <small>Страница ${pageNum} из ${Object.keys(this.pages).length}</small>
            </p>
        `;
    }

    /**
     * Обработка события popstate (навигация через браузер)
     * @param {PopStateEvent} event - Событие popstate
     */
    handlePopState(event) {
        const urlParams = new URLSearchParams(window.location.search);
        const pageNum = parseInt(urlParams.get('page')) || null;

        if (pageNum && this.pages[pageNum]) {
            this.currentPage = pageNum;
            this.renderPage(pageNum);
            this.updateActivePageButton(pageNum);
        } else {
            // Если страница не указана, показываем приветствие
            this.elements.currentPage.innerHTML = `
                <h3>Добро пожаловать!</h3>
                <p>Выберите страницу для навигации</p>
            `;
            this.currentPage = null;
            this.updateActivePageButton(null);
        }

        this.updateNavigationButtons();
    }

    /**
     * Переход назад в истории
     */
    goBack() {
        try {
            window.history.back();
            this.showStatus('Переход назад', 'info');
        } catch (error) {
            this.showStatus(`Ошибка: ${error.message}`, 'error');
        }
    }

    /**
     * Переход вперед в истории
     */
    goForward() {
        try {
            window.history.forward();
            this.showStatus('Переход вперед', 'info');
        } catch (error) {
            this.showStatus(`Ошибка: ${error.message}`, 'error');
        }
    }

    /**
     * Обновление состояния кнопок навигации
     */
    updateNavigationButtons() {
        // Проверяем, можем ли мы идти назад
        const canGoBack = window.history.length > 1 && this.currentPage !== null;
        this.elements.backButton.disabled = !canGoBack;

        // Кнопка "Вперед" управляется браузером автоматически
        // Мы можем только визуально показать её доступность
        this.elements.forwardButton.disabled = false;
    }

    /**
     * Обновление активной кнопки страницы
     * @param {number|null} pageNum - Номер активной страницы
     */
    updateActivePageButton(pageNum) {
        this.elements.pageButtons.forEach(button => {
            const btnPageNum = parseInt(button.dataset.page);
            if (btnPageNum === pageNum) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
    }

    /**
     * Отображение статусного сообщения
     * @param {string} message - Текст сообщения
     * @param {string} type - Тип сообщения (success, error, info)
     */
    showStatus(message, type = 'info') {
        const statusElement = this.elements.status;
        statusElement.textContent = message;
        statusElement.className = `status-message ${type}`;
        
        // Автоматически скрываем сообщение через 3 секунды
        setTimeout(() => {
            statusElement.className = 'status-message';
            statusElement.textContent = '';
        }, 3000);
    }

    /**
     * Получение текущей страницы
     * @returns {number|null} Номер текущей страницы
     */
    getCurrentPage() {
        return this.currentPage;
    }

    /**
     * Получение общего количества страниц
     * @returns {number} Количество страниц
     */
    getTotalPages() {
        return Object.keys(this.pages).length;
    }
}
