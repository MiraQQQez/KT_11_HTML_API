/**
 * Web Worker для вычисления чисел Фибоначчи
 * Выполняется в отдельном потоке, не блокируя основной поток
 */

// Обработчик сообщений от основного потока
self.onmessage = function(e) {
    const { type, n } = e.data;
    
    if (type === 'calculate') {
        try {
            calculateFibonacci(n);
        } catch (error) {
            // Отправляем ошибку обратно в основной поток
            self.postMessage({
                type: 'error',
                message: error.message
            });
        }
    }
};

/**
 * Вычисление последовательности Фибоначчи
 * @param {number} n - Количество чисел для вычисления
 */
function calculateFibonacci(n) {
    const results = [];
    
    // Вычисляем каждое число Фибоначчи
    for (let i = 1; i <= n; i++) {
        const fib = fibonacci(i);
        results.push({
            index: i,
            value: fib
        });
        
        // Отправляем прогресс в основной поток
        const progress = (i / n) * 100;
        self.postMessage({
            type: 'progress',
            progress: progress
        });
    }
    
    // Отправляем результаты в основной поток
    self.postMessage({
        type: 'result',
        results: results
    });
}

/**
 * Рекурсивное вычисление числа Фибоначчи
 * Используется рекурсия для демонстрации вычислительной нагрузки
 * @param {number} n - Номер числа Фибоначчи
 * @returns {number} Число Фибоначчи
 */
function fibonacci(n) {
    if (n <= 2) return 1;
    
    // Для больших чисел используем оптимизированный алгоритм
    if (n > 40) {
        return fibonacciIterative(n);
    }
    
    // Для малых чисел используем рекурсию (более медленно, для демонстрации)
    return fibonacci(n - 1) + fibonacci(n - 2);
}

/**
 * Итеративное вычисление числа Фибоначчи (оптимизированное)
 * @param {number} n - Номер числа Фибоначчи
 * @returns {number} Число Фибоначчи
 */
function fibonacciIterative(n) {
    if (n <= 2) return 1;
    
    let prev = 1;
    let current = 1;
    
    for (let i = 3; i <= n; i++) {
        const next = prev + current;
        prev = current;
        current = next;
    }
    
    return current;
}

/**
 * Мемоизированная версия Фибоначчи (альтернативный подход)
 * Кэширует результаты для ускорения повторных вычислений
 */
const fibonacciMemo = (function() {
    const cache = {};
    
    return function fib(n) {
        if (n in cache) {
            return cache[n];
        }
        
        if (n <= 2) {
            return 1;
        }
        
        cache[n] = fib(n - 1) + fib(n - 2);
        return cache[n];
    };
})();

// Обработчик ошибок воркера
self.onerror = function(error) {
    console.error('Worker error:', error);
    self.postMessage({
        type: 'error',
        message: error.message || 'Unknown worker error'
    });
};
