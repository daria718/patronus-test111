// 1. Настройка сцены, камеры и рендерера
const snitchContainer = document.getElementById('snitch-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 7; // Немного отодвинули камеру, так как снитч стал больше

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); 
renderer.setSize(window.innerWidth, window.innerHeight);
snitchContainer.appendChild(renderer.domElement);

// 2. Освещение (чтобы золото блестело)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6); 
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffd700, 2, 15); 
pointLight.position.set(3, 4, 5);
scene.add(pointLight);

const pointLight2 = new THREE.PointLight(0xffffff, 1.5, 20); 
pointLight2.position.set(-3, -4, 3);
scene.add(pointLight2);

const snitch = new THREE.Group();

// 3. Золотой шарик (сделан светлее и с легким свечением)
const goldMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xffea00,       // Более светлый, яркий золотой цвет (было 0xffd700)
    metalness: 0.9,        // Оставляем металлический блеск
    roughness: 0.1,        // Гладкая поверхность
    emissive: 0xaa7700,    // Добавляем легкое золотистое свечение
    emissiveIntensity: 0.3 // Яркость свечения (чтобы шарик не был тусклым)
});
const body = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), goldMaterial);
snitch.add(body);

// 4. Загружаем крылья и делаем их золотыми
const textureLoader = new THREE.TextureLoader();
const wingTexture = textureLoader.load('wings.png'); // Убедитесь, что файл лежит в корне

const wingMaterial = new THREE.MeshStandardMaterial({
    map: wingTexture,
    color: 0xffd700,       // Золотой оттенок для текстуры
    transparent: true, 
    alphaTest: 0.1,        // Убирает белый/прозрачный фон
    side: THREE.DoubleSide, 
    metalness: 0.8,        // Металлический блеск
    roughness: 0.2,        // Гладкая поверхность
    emissive: 0xffaa00,    // Золотое свечение
    emissiveMap: wingTexture,
    emissiveIntensity: 0.5 // Яркость свечения
});

// 5. Левое крыло (увеличенное)
const leftWingPivot = new THREE.Group(); 
leftWingPivot.position.set(-0.6, 0, 0); 

const leftWingGeo = new THREE.PlaneGeometry(3.8, 1.8); // Увеличенный размер
const leftUvs = leftWingGeo.attributes.uv;
for (let i = 0; i < leftUvs.count; i++) {
    leftUvs.setX(i, leftUvs.getX(i) * 0.5); // Обрезаем левую часть текстуры
}
const leftWing = new THREE.Mesh(leftWingGeo, wingMaterial);
leftWing.position.x = -1.9; // Сдвигаем к петле
leftWingPivot.add(leftWing);
snitch.add(leftWingPivot);

// 6. Правое крыло (увеличенное)
const rightWingPivot = new THREE.Group();
rightWingPivot.position.set(0.6, 0, 0); 

const rightWingGeo = new THREE.PlaneGeometry(3.8, 1.8);
const rightUvs = rightWingGeo.attributes.uv;
for (let i = 0; i < rightUvs.count; i++) {
    rightUvs.setX(i, rightUvs.getX(i) * 0.5 + 0.5); // Обрезаем правую часть текстуры
}
const rightWing = new THREE.Mesh(rightWingGeo, wingMaterial);
rightWing.position.x = 1.9; 
rightWingPivot.add(rightWing);
snitch.add(rightWingPivot);

scene.add(snitch);

// 7. Управление мышью
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});

// 8. Анимация
const clock = new THREE.Clock();

function animateSnitch() {
    requestAnimationFrame(animateSnitch);

    const time = clock.getElapsedTime();

    // Вращение шарика
    body.rotation.y += 0.03;
    body.rotation.x += 0.02;

    // Взмахи крыльев
    leftWingPivot.rotation.y = Math.sin(time * 25) * 0.8; 
    rightWingPivot.rotation.y = -Math.sin(time * 25) * 0.8;

    // Хаотичное движение (патрулирование)
    snitch.position.x = Math.sin(time * 1.2) * 2 + Math.cos(time * 3.1) * 0.5;
    snitch.position.y = Math.cos(time * 1.7) * 1.5 + Math.sin(time * 4.2) * 0.5;
    snitch.position.z = Math.sin(time * 0.8) * 1;

    // Камера следит за мышкой
    camera.position.x += (mouseX * 4 - camera.position.x) * 0.05;
    camera.position.y += (mouseY * 3 - camera.position.y) * 0.05;
    camera.lookAt(snitch.position);

    renderer.render(scene, camera);
}

// Обработка изменения размера окна
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Запуск
animateSnitch();
