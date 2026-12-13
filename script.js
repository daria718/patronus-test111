// 1. Настройка сцены, камеры и рендерера
const snitchContainer = document.getElementById('snitch-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 6; 

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); 
renderer.setSize(window.innerWidth, window.innerHeight);
snitchContainer.appendChild(renderer.domElement);

// 2. Освещение (чтобы золото блестело)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6); 
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffd700, 2, 10); 
pointLight.position.set(2, 3, 4);
scene.add(pointLight);

const pointLight2 = new THREE.PointLight(0xffffff, 1, 20); 
pointLight2.position.set(-2, -3, 2);
scene.add(pointLight2);

const snitch = new THREE.Group();

// 3. Золотой шарик
const goldMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xffd700, 
    metalness: 0.9, 
    roughness: 0.1 
});
const body = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), goldMaterial);
snitch.add(body);

// 4. Загружаем ваши крылья
const textureLoader = new THREE.TextureLoader();
const wingTexture = textureLoader.load('wings.png'); 

const wingMaterial = new THREE.MeshStandardMaterial({
    map: wingTexture,
    color: 0xffd700,       // <--- ДОБАВЛЕНО: Золотой оттенок для текстуры (делает её желтой)
    transparent: true, 
    alphaTest: 0.1,    
    side: THREE.DoubleSide, 
    metalness: 0.8,        // Увеличили металлический блеск
    roughness: 0.2,        // Уменьшили шероховатость (крылья стали глаже)
    emissive: 0xffaa00,    // <--- ИЗМЕНЕНО: Золотое свечение
    emissiveMap: wingTexture,
    emissiveIntensity: 0.5 // Увеличили яркость свечения
});

// 5. Левое крыло (берем левую половину картинки)
const leftWingPivot = new THREE.Group(); 
leftWingPivot.position.set(-0.6, 0, 0); // Чуть отодвинули от шарика

// УВЕЛИЧИЛИ РАЗМЕР КРЫЛА (было 2.5 на 1.2, стало 3.8 на 1.8)
const leftWingGeo = new THREE.PlaneGeometry(3.8, 1.8); 
const leftUvs = leftWingGeo.attributes.uv;
for (let i = 0; i < leftUvs.count; i++) {
    leftUvs.setX(i, leftUvs.getX(i) * 0.5); 
}
const leftWing = new THREE.Mesh(leftWingGeo, wingMaterial);
leftWing.position.x = -1.9; // Сдвинули, чтобы крыло крепилось к петле (половина от 3.8)
leftWingPivot.add(leftWing);
snitch.add(leftWingPivot);

// 6. Правое крыло (берем правую половину картинки)
const rightWingPivot = new THREE.Group();
rightWingPivot.position.set(0.6, 0, 0); 

// УВЕЛИЧИЛИ РАЗМЕР КРЫЛА
const rightWingGeo = new THREE.PlaneGeometry(3.8, 1.8);
const rightUvs = rightWingGeo.attributes.uv;
for (let i = 0; i < rightUvs.count; i++) {
    rightUvs.setX(i, rightUvs.getX(i) * 0.5 + 0.5); 
}
const rightWing = new THREE.Mesh(rightWingGeo, wingMaterial);
rightWing.position.x = 1.9; 
rightWingPivot.add(rightWing);
snitch.add(rightWingPivot);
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
    camera.position.x += (mouseX * 3 - camera.position.x) * 0.05;
    camera.position.y += (mouseY * 2 - camera.position.y) * 0.05;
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
