// Colores disponibles
const COLORS = {
    rojo: 0xff0000,
    magenta: 0xff00ff,
    cian: 0x00ffff,
    amarillo: 0xffff00,
    menta: 0x00ff80
};

// Variables globales
let scene, camera, renderer, letters = [];
let rotationSpeed = 0.005;
let autoRotate = true;

// Inicializar la escena
function init() {
    // Crear escena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    // Crear cámara
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 15;

    // Crear renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    // Añadir luces
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    // Cargar fuente y crear texto 3D
    const fontLoader = new THREE.FontLoader();
    fontLoader.load('https://threejs.org/examples/fonts/helvetiker_bold.typeface.json', function(font) {
        createLetters(font);
        animate();
    });

    // Manejar eventos de redimensionamiento
    window.addEventListener('resize', onWindowResize);
    
    // Manejar eventos de clic
    window.addEventListener('click', onMouseClick);
}

// Crear letras individuales
function createLetters(font) {
    const letterMaterials = [
        new THREE.MeshPhongMaterial({ color: COLORS.rojo, shininess: 100 }),
        new THREE.MeshPhongMaterial({ color: COLORS.magenta, shininess: 100 }),
        new THREE.MeshPhongMaterial({ color: COLORS.cian, shininess: 100 }),
        new THREE.MeshPhongMaterial({ color: COLORS.amarillo, shininess: 100 })
    ];
    
    const letterChars = ['L', 'O', 'V', 'E'];
    const letterGroup = new THREE.Group();
    
    let totalWidth = 0;
    const letterGeometries = [];
    
    // Primero, crear todas las geometrías para calcular el ancho total
    for (let i = 0; i < letterChars.length; i++) {
        const textGeometry = new THREE.TextGeometry(letterChars[i], {
            font: font,
            size: 3,
            height: 1,
            curveSegments: 12,
            bevelEnabled: true,
            bevelThickness: 0.1,
            bevelSize: 0.05,
            bevelSegments: 5
        });
        
        textGeometry.computeBoundingBox();
        const letterWidth = textGeometry.boundingBox.max.x - textGeometry.boundingBox.min.x;
        letterGeometries.push({ geometry: textGeometry, width: letterWidth });
        totalWidth += letterWidth + 0.5; // Añadir espacio entre letras
    }
    
    // Posicionar cada letra
    let xOffset = -totalWidth / 2;
    
    for (let i = 0; i < letterGeometries.length; i++) {
        const { geometry, width } = letterGeometries[i];
        const letter = new THREE.Mesh(geometry, letterMaterials[i]);
        
        // Centrar cada letra en su propio espacio
        letter.position.x = xOffset + width / 2;
        xOffset += width + 0.5; // Añadir espacio entre letras
        
        // Guardar referencia a la letra y su material
        letter.userData = { 
            letterIndex: i,
            originalColor: letterMaterials[i].color.getHex()
        };
        
        letterGroup.add(letter);
        letters.push(letter);
    }
    
    scene.add(letterGroup);
}

// Manejar clic del ratón
function onMouseClick(event) {
    // Calcular posición del ratón en coordenadas normalizadas (-1 a +1)
    const mouse = new THREE.Vector2();
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    // Raycaster para detectar intersecciones
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    
    // Comprobar intersecciones con las letras
    const intersects = raycaster.intersectObjects(letters);
    
    if (intersects.length > 0) {
        const object = intersects[0].object;
        changeLetterColor(object);
    }
}

// Cambiar color de la letra
function changeLetterColor(letter) {
    // Obtener el material de la letra
    const material = letter.material;
    
    // Obtener colores disponibles (excluyendo el color actual)
    const availableColors = Object.values(COLORS).filter(color => color !== material.color.getHex());
    
    // Seleccionar un color aleatorio de los disponibles
    const newColor = availableColors[Math.floor(Math.random() * availableColors.length)];
    
    // Animar transición de color
    animateColorChange(material, material.color.getHex(), newColor);
}

// Animar cambio de color
function animateColorChange(material, startColor, endColor) {
    const startColorObj = new THREE.Color(startColor);
    const endColorObj = new THREE.Color(endColor);
    const duration = 1000; // duración en ms
    const startTime = Date.now();
    
    function updateColor() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Interpolación de color
        const currentColor = new THREE.Color();
        currentColor.r = startColorObj.r + (endColorObj.r - startColorObj.r) * progress;
        currentColor.g = startColorObj.g + (endColorObj.g - startColorObj.g) * progress;
        currentColor.b = startColorObj.b + (endColorObj.b - startColorObj.b) * progress;
        
        material.color.set(currentColor);
        
        if (progress < 1) {
            requestAnimationFrame(updateColor);
        }
    }
    
    updateColor();
}

// Manejar redimensionamiento de ventana
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Animar la escena
function animate() {
    requestAnimationFrame(animate);
    
    // Rotar el grupo de letras
    if (autoRotate && letters.length > 0) {
        scene.rotation.y += rotationSpeed;
    }
    
    renderer.render(scene, camera);
}

// Iniciar la aplicación
init();