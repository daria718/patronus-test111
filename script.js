const canvas = document.getElementById('patronus-canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });

let width, height;
let particles = [];
const particleCount = 4000; // Количество частиц (чем больше, тем красивее, но тяжелее)
const mouse = { x: -1000, y: -1000, radius: 100 }; // Радиус влияния мышки

// Настройка размеров холста
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Отслеживание мышки
window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});
window.addEventListener('mouseout', () => {
    mouse.x = -1000;
    mouse.y = -1000;
});

// Класс частицы
class Particle {
    constructor(x, y) {
        this.x = Math.random() * width; // Начальная позиция (разбросаны)
        this.y = Math.random() * height;
        this.targetX = x; // Целевая позиция (силуэт оленя)
        this.targetY = y;
        this.size = Math.random() * 2 + 0.5;
        this.vx = 0;
        this.vy = 0;
        this.friction = 0.85; // Трение (чтобы частицы не улетали навсегда)
        this.ease = 0.05 + Math.random() * 0.05; // Скорость возвращения к цели
    }

    update() {
        // Вектор к цели
        let dx = this.targetX - this.x;
        let dy = this.targetY - this.y;

        // Притяжение к цели
        this.vx += dx * this.ease;
        this.vy += dy * this.ease;

        // Отталкивание от мышки
        let mdx = this.x - mouse.x;
        let mdy = this.y - mouse.y;
        let distance = Math.sqrt(mdx * mdx + mdy * mdy);

        if (distance < mouse.radius) {
            let force = (mouse.radius - distance) / mouse.radius;
            let directionX = mdx / distance;
            let directionY = mdy / distance;
            
            // Сила отталкивания
            this.vx += directionX * force * 15;
            this.vy += directionY * force * 15;
        }

        // Применяем скорость и трение
        this.vx *= this.friction;
        this.vy *= this.friction;
        
        this.x += this.vx;
        this.y += this.vy;
    }

    draw() {
        ctx.fillStyle = 'rgba(135, 206, 235, 0.8)'; // Голубой цвет Патронуса
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Функция для создания силуэта
function initPatronus() {
    // Создаем невидимый холст для отрисовки силуэта
    const offCanvas = document.createElement('canvas');
    const offCtx = offCanvas.getContext('2d');
    offCanvas.width = width;
    offCanvas.height = height;

    // Рисуем силуэт оленя (используем текстовый символ или базовую форму для простоты)
    // В идеале тут должен быть SVG путь оленя, но для теста сгодится стилизованная фигура
    offCtx.fillStyle = 'white';
    offCtx.font = `${Math.min(width, height) * 0.6}px Arial`; // Размер оленя
    offCtx.textAlign = 'center';
    offCtx.textBaseline = 'middle';
    
    // Рисуем символ оленя (🦌). Если шрифт не поддерживает эмодзи, он нарисует квадратик.
    // Для надежности нарисуем просто красивую геометрическую фигуру (голова оленя)
    offCtx.beginPath();
    const cx = width / 2;
    const cy = height / 2;
    const scale = Math.min(width, height) / 800; // Масштабируем под экран
    
    // Упрощенный контур головы оленя
    offCtx.moveTo(cx, cy - 200 * scale); // Нос
    offCtx.lineTo(cx + 50 * scale, cy - 150 * scale); // Глаз
    offCtx.lineTo(cx + 100 * scale, cy - 250 * scale); // Рог
    offCtx.lineTo(cx + 80 * scale, cy - 100 * scale); // Ухо
    offCtx.lineTo(cx + 150 * scale, cy); // Шея
    offCtx.lineTo(cx + 100 * scale, cy + 200 * scale); // Тело
    offCtx.lineTo(cx, cy + 200 * scale); // Живот
    offCtx.lineTo(cx - 100 * scale, cy + 200 * scale); // Тело
    offCtx.lineTo(cx - 150 * scale, cy); // Шея
    offCtx.lineTo(cx - 80 * scale, cy - 100 * scale); // Ухо
    offCtx.lineTo(cx - 100 * scale, cy - 250 * scale); // Рог
    offCtx.lineTo(cx - 50 * scale, cy - 150 * scale); // Глаз
    offCtx.closePath();
    
    // Если хотите попробовать эмодзи, раскомментируйте строку ниже и закомментируйте рисование фигуры выше:
    // offCtx.fillText('🦌', cx, cy);

    offCtx.fill();

    // Получаем данные пикселей
    const imageData = offCtx.getImageData(0, 0, width, height).data;
    const coords = [];

    // Проходим по пикселям с шагом (чтобы не брать каждый пиксель, иначе частиц будет слишком много)
    const step = 3; 
    for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
            const index = (y * width + x) * 4;
            const alpha = imageData[index + 3];
            if (alpha > 128) { // Если пиксель непрозрачный (часть силуэта)
                coords.push({ x, y });
            }
        }
    }

    // Перемешиваем координаты, чтобы частицы распределялись равномерно
    coords.sort(() => Math.random() - 0.5);

    // Создаем частицы
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        // Берем случайную точку из силуэта. Если точек меньше, чем частиц, берем по кругу.
        const target = coords[i % coords.length]; 
        if (target) {
            particles.push(new Particle(target.x, target.y));
        }
    }
}

// Анимационный цикл
function animate() {
    // Создаем эффект легкого шлейфа (заливка с прозрачностью)
    ctx.fillStyle = 'rgba(5, 10, 21, 0.2)'; 
    ctx.fillRect(0, 0, width, height);

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    requestAnimationFrame(animate);
}

// Запуск
initPatronus();
animate();
