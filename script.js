// --- ЛОГИКА ПЕРЕКЛЮЧЕНИЯ ---
let currentMode = 'patronus'; // 'patronus' или 'snitch'

function toggleEffect() {
    const patronusCont = document.getElementById('patronus-container');
    const snitchCont = document.getElementById('snitch-container');
    const btn = document.getElementById('toggle-btn');

    if (currentMode === 'patronus') {
        patronusCont.classList.remove('active');
        snitchCont.classList.add('active');
        btn.innerText = "Показать Патронуса";
        currentMode = 'snitch';
    } else {
        snitchCont.classList.remove('active');
        patronusCont.classList.add('active');
        btn.innerText = "Показать 3D Снитч";
        currentMode = 'patronus';
    }
}

// ==========================================
// 1. КОД ДЛЯ ПАТРОНУСА (Canvas 2D)
// ==========================================
const patronusCanvas = document.getElementById('patronus-canvas');
const patronusCtx = patronusCanvas.getContext('2d', { willReadFrequently: true });

let patronusWidth, patronusHeight;
let particles = [];
const particleCount = 5000; 
const mouse = { x: -1000, y: -1000, radius: 120 }; 
let time = 0; 

function resizePatronus() {
    patronusWidth = patronusCanvas.width = window.innerWidth;
    patronusHeight = patronusCanvas.height = window.innerHeight;
}

window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});
window.addEventListener('mouseout', () => {
    mouse.x = -1000;
    mouse.y = -1000;
});

class Particle {
    constructor(x, y) {
        this.baseX = x; 
        this.baseY = y;
        this.x = Math.random() * patronusWidth; 
        this.y = Math.random() * patronusHeight;
        this.size = Math.random() * 1.5 + 0.5;
        this.vx = 0;
        this.vy = 0;
        this.friction = 0.88;
        this.ease = 0.04 + Math.random() * 0.04; 
    }

    update(offsetX, offsetY) {
        let targetX = this.baseX + offsetX;
        let targetY = this.baseY + offsetY;

        let dx = targetX - this.x;
        let dy = targetY - this.y;

        this.vx += dx * this.ease;
        this.vy += dy * this.ease;

        let mdx = this.x - mouse.x;
        let mdy = this.y - mouse.y;
        let distance = Math.sqrt(mdx * mdx + mdy * mdy);

        if (distance < mouse.radius) {
            let force = (mouse.radius - distance) / mouse.radius;
            let directionX = mdx / distance;
            let directionY = mdy / distance;
            this.vx += directionX * force * 20;
            this.vy += directionY * force * 20;
        }

        this.vx *= this.friction;
        this.vy *= this.friction;
        this.x += this.vx;
        this.y += this.vy;
    }

    draw() {
        patronusCtx.fillStyle = 'rgba(180, 230, 255, 0.8)'; 
        patronusCtx.beginPath();
        patronusCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        patronusCtx.fill();
    }
}

function initPatronus() {
    const img = new Image();
    img.src = 'deer.png'; 

    img.onload = () => {
        const offCanvas = document.createElement('canvas');
        const offCtx = offCanvas.getContext('2d');
        
        offCanvas.width = patronusWidth;
        offCanvas.height = patronusHeight;

        const scale = Math.min(patronusWidth / img.width, patronusHeight / img.height) * 0.8; 
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;
        
        const offsetX = (patronusWidth - scaledWidth) / 2;
        const offsetY = (patronusHeight - scaledHeight) / 2;

        offCtx.drawImage(img, offsetX, offsetY, scaledWidth, scaledHeight);

        const imageData = offCtx.getImageData(0, 0, patronusWidth, patronusHeight).data;
        const coords = [];

        const step = 3; 
        for (let y = 0; y < patronusHeight; y += step) {
            for (let x = 0; x < patronusWidth; x += step) {
                const index = (y * patronusWidth + x) * 4;
                const alpha = imageData[index + 3]; 
                if (alpha > 128) { 
                    coords.push({ x: x - patronusWidth / 2, y: y - patronusHeight / 2 });
                }
            }
        }

        coords.sort(() => Math.random() - 0.5);
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            const target = coords[i % coords.length]; 
            if (target) {
                particles.push(new Particle(target.x + patronusWidth / 2, target.y + patronusHeight / 2));
            }
        }
        animatePatronus();
    };
}

function animatePatronus() {
    if (currentMode !== 'patronus') {
        requestAnimationFrame(animatePatronus);
        return;
    }

    patronusCtx.fillStyle = 'rgba(5, 10, 21, 0.2)'; 
    patronusCtx.fillRect(0, 0, patronusWidth, patronusHeight);

    time += 0.01; 
    const moveX = Math.sin(time) * (patronusWidth / 4); 
    const moveY = Math.cos(time * 0.5) * 50; 

    particles.forEach(p => {
        p.update(moveX, moveY); 
        p.draw();
    });

    requestAnimationFrame(animatePatronus);
}


// ==========================================
// 2. КОД ДЛЯ 3D СНИТЧА (Three.js)
// ==========================================
const snitchContainer = document.getElementById('snitch-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); // alpha: true для прозрачного фона
renderer.setSize(window.innerWidth, window.innerHeight);
snitchContainer.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.4); 
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffd700, 1.5, 20); 
pointLight.position.set(2, 3, 4);
scene.add(pointLight);

const pointLight2 = new THREE.PointLight(0xffffff, 1, 20); 
pointLight2.position.set(-2, -3, 2);
scene.add(pointLight2);

const snitch = new THREE.Group();

const goldMaterial = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.1 });
const body = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), goldMaterial);
snitch.add(body);

const wingMaterial = new THREE.MeshStandardMaterial({ color: 0xdaa520, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide });

const leftWing = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 16), wingMaterial);
leftWing.scale.set(0.1, 1, 2);
leftWing.position.x = -0.8;
snitch.add(leftWing);

const rightWing = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 16), wingMaterial);
rightWing.scale.set(0.1, 1, 2);
rightWing.position.x = 0.8;
snitch.add(rightWing);

scene.add(snitch);

let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (event) => {
    if (currentMode !== 'snitch') return;
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});

const clock = new THREE.Clock();

function animateSnitch() {
    requestAnimationFrame(animateSnitch);

    if (currentMode !== 'snitch') return; // Если снитч не активен, не тратим ресурсы на рендер

    const time = clock.getElapsedTime();

    body.rotation.y += 0.02;
    body.rotation.x += 0.01;

    leftWing.rotation.z = Math.sin(time * 15) * 0.5; 
    rightWing.rotation.z = -Math.sin(time * 15) * 0.5;

    snitch.position.y = Math.sin(time * 2) * 0.3;
    snitch.position.x = Math.cos(time * 1.5) * 0.2;

    camera.position.x += (mouseX * 2 - camera.position.x) * 0.05;
    camera.position.y += (mouseY * 2 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
}

// ==========================================
// 3. ЗАПУСК И ОБРАБОТКА РАЗМЕРА ОКНА
// ==========================================
window.addEventListener('resize', () => {
    // Ресайз для Патронуса
    resizePatronus();
    
    // Ресайз для Снитча
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Инициализация при загрузке
window.addEventListener('DOMContentLoaded', () => {
    resizePatronus();
    initPatronus(); // Запускаем Патронуса
    animateSnitch(); // Запускаем цикл Снитча (он будет ждать переключения)
});
