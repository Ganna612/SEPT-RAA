import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

// ============================================
// SEPTÉRA — THE SEVENFOLD NEXUS
// ============================================

// 1. HTML ELEMENTS
const elements = {
    landing: document.getElementById("landing"),
    enterBtn: document.getElementById("enterBtn"),
    universe: document.getElementById("universe"),
    universeCanvas: document.getElementById("universeCanvas"),
    characterWorld: document.getElementById("characterWorld"),
    worldSymbol: document.getElementById("worldSymbol"),
    worldName: document.getElementById("worldName"),
    worldDescription: document.getElementById("worldDescription"),
    chatMessages: document.getElementById("chatMessages"),
    chatForm: document.getElementById("chatForm"),
    chatInput: document.getElementById("chatInput"),
    sendBtn: document.getElementById("sendBtn"),
    backBtn: document.getElementById("backBtn"),
    connectionStatus: document.getElementById("connectionStatus")
};

for (const [name, element] of Object.entries(elements)) {
    if (!element) {
        throw new Error(`SEPTÉRA: Missing HTML element: ${name}`);
    }
}

// 2. CONFIGURATION
const API_URL = "http://localhost:3000/api/chat";

const COLORS = {
    purple: 0xB78AFF,
    cyan: 0x54DCEB,
    gold: 0xE8BD78,
    white: 0xF1EDFF
};

const characters = [
    {
        name: "VÉLORA",
        role: "The Curious Explorer",
        description: "A mind driven by curiosity, discovery, and endless possibilities.",
        color: 0x54DCEB,
        position: [-7, 2.2, 0]
    },
    {
        name: "SYLÉRA",
        role: "The Strategic Mind",
        description: "A logical strategist who transforms complexity into clear direction.",
        color: 0xB78AFF,
        position: [-4.8, -2.3, 0]
    },
    {
        name: "AURÉN",
        role: "The Charismatic Adventurer",
        description: "An imaginative spirit that sees opportunity in every possibility.",
        color: 0xE8BD78,
        position: [-2.4, 3.1, 0]
    },
    {
        name: "ÉLORIA",
        role: "The Empathic Diplomat",
        description: "A thoughtful perspective built around understanding and connection.",
        color: 0xFF91C8,
        position: [0, -3.1, 0]
    },
    {
        name: "NYSSÉRA",
        role: "The Emotional Observer",
        description: "An observant mind that explores the meaning behind human emotions.",
        color: 0x8C9BFF,
        position: [2.4, 3.1, 0]
    },
    {
        name: "PSYVÉRA",
        role: "The Behavioral Scientist",
        description: "A scientific perspective focused on behavior, patterns, and reasoning.",
        color: 0x70E0B5,
        position: [4.8, -2.3, 0]
    },
    {
        name: "NOÉTHRA",
        role: "The Depth Explorer",
        description: "A deep thinker who searches beyond the surface of every question.",
        color: 0xE7A0FF,
        position: [7, 2.2, 0]
    }
];

// 3. APPLICATION STATE
let selectedCharacter = null;
let isChatOpen = false;
let isUniverseActive = false;
let isSending = false;

// Separate temporary conversation history for each character.
// This history remains in memory until the page is reloaded.
const conversationMemory = new Map();

function getCharacterHistory(characterName) {
    return conversationMemory.get(characterName) || [];
}

// 4. THREE.JS SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070813);
scene.fog = new THREE.FogExp2(0x070813, 0.018);

// 5. CAMERA
const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 0, 17);

// 6. RENDERER
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

elements.universeCanvas.appendChild(renderer.domElement);

// 7. LIGHTING
scene.add(new THREE.AmbientLight(0xffffff, 1.1));

const centralLight = new THREE.PointLight(COLORS.purple, 100, 35);
centralLight.position.set(0, 0, 3);
scene.add(centralLight);

const cyanLight = new THREE.PointLight(COLORS.cyan, 55, 30);
cyanLight.position.set(-7, 4, 2);
scene.add(cyanLight);

const goldLight = new THREE.PointLight(COLORS.gold, 45, 30);
goldLight.position.set(7, -3, 2);
scene.add(goldLight);

// 8. CENTRAL CORE
const coreGroup = new THREE.Group();
scene.add(coreGroup);

const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.85, 2),
    new THREE.MeshStandardMaterial({
        color: 0xB78AFF,
        emissive: 0x542B9B,
        emissiveIntensity: 1.5,
        metalness: 0.55,
        roughness: 0.22
    })
);

coreGroup.add(core);

const coreGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 32, 32),
    new THREE.MeshBasicMaterial({
        color: 0x9E6BFF,
        transparent: true,
        opacity: 0.08,
        side: THREE.BackSide
    })
);

coreGroup.add(coreGlow);

// 9. CENTRAL ORBITS
const orbitGroup = new THREE.Group();
scene.add(orbitGroup);

function createOrbit(radius, color, rotationX, rotationY) {
    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.012, 8, 150),
        new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.55
        })
    );

    ring.rotation.x = rotationX;
    ring.rotation.y = rotationY;
    orbitGroup.add(ring);

    return ring;
}

const orbitOne = createOrbit(1.65, COLORS.purple, Math.PI / 2.4, 0);
const orbitTwo = createOrbit(1.95, COLORS.cyan, Math.PI / 2, Math.PI / 3);
const orbitThree = createOrbit(2.2, COLORS.gold, Math.PI / 3, Math.PI / 2);

// 10. STAR FIELD
const starCount = 1800;
const starPositions = new Float32Array(starCount * 3);

for (let i = 0; i < starCount; i++) {
    const index = i * 3;

    starPositions[index] = (Math.random() - 0.5) * 45;
    starPositions[index + 1] = (Math.random() - 0.5) * 30;
    starPositions[index + 2] = (Math.random() - 0.5) * 25;
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
        color: 0xD8C9FF,
        size: 0.035,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: true
    })
);

scene.add(stars);

// 11. FLOATING PARTICLES
const particles = [];
const particleGeometry = new THREE.SphereGeometry(0.025, 8, 8);

for (let i = 0; i < 100; i++) {
    const particle = new THREE.Mesh(
        particleGeometry,
        new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? COLORS.purple : COLORS.cyan,
            transparent: true,
            opacity: 0.65
        })
    );

    particle.position.set(
        (Math.random() - 0.5) * 25,
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 10
    );

    particle.userData.speed = 0.002 + Math.random() * 0.006;
    particle.userData.offset = Math.random() * Math.PI * 2;

    scene.add(particle);
    particles.push(particle);
}

// 12. CHARACTER PORTALS
const portalGroup = new THREE.Group();
scene.add(portalGroup);

const clickableObjects = [];
const portalObjects = [];

function createPortal(character, index) {
    const group = new THREE.Group();

    group.position.set(...character.position);
    group.userData.character = character;
    group.userData.baseY = character.position[1];
    group.userData.offset = index * 0.9;

    // Main ring
    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.62, 0.035, 16, 100),
        new THREE.MeshStandardMaterial({
            color: character.color,
            emissive: character.color,
            emissiveIntensity: 1.8,
            metalness: 0.7,
            roughness: 0.25
        })
    );

    group.add(ring);

    // Inner energy sphere
    const sphere = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.36, 2),
        new THREE.MeshStandardMaterial({
            color: character.color,
            emissive: character.color,
            emissiveIntensity: 1.1,
            metalness: 0.3,
            roughness: 0.2,
            transparent: true,
            opacity: 0.85
        })
    );

    group.add(sphere);

    // Outer glow
    const glow = new THREE.Mesh(
        new THREE.SphereGeometry(0.78, 24, 24),
        new THREE.MeshBasicMaterial({
            color: character.color,
            transparent: true,
            opacity: 0.07,
            side: THREE.BackSide
        })
    );

    group.add(glow);

    // Floating orbit
    const smallOrbit = new THREE.Mesh(
        new THREE.TorusGeometry(0.86, 0.009, 6, 80),
        new THREE.MeshBasicMaterial({
            color: character.color,
            transparent: true,
            opacity: 0.55
        })
    );

    smallOrbit.rotation.x = Math.PI / 2.5;
    smallOrbit.rotation.y = index * 0.4;

    group.add(smallOrbit);

    // Invisible clickable area
    const hitArea = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 16, 16),
        new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            depthWrite: false
        })
    );

    hitArea.userData.character = character;
    group.add(hitArea);
    clickableObjects.push(hitArea);

    group.userData.ring = ring;
    group.userData.sphere = sphere;
    group.userData.orbit = smallOrbit;
    group.userData.glow = glow;

    portalGroup.add(group);
    portalObjects.push(group);
}

characters.forEach(createPortal);

console.log("Expected portals:", characters.length);
console.log("Created portals:", portalObjects.length);

// 13. CONNECTION LINES
const connectionMaterial = new THREE.LineBasicMaterial({
    color: 0x8F6BCE,
    transparent: true,
    opacity: 0.18
});

function createConnection(start, end) {
    const geometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(...start),
        new THREE.Vector3(...end)
    ]);

    const line = new THREE.Line(geometry, connectionMaterial);
    scene.add(line);

    return line;
}

const connections = [];

for (let i = 0; i < characters.length; i++) {
    const current = characters[i];
    const next = characters[(i + 1) % characters.length];

    connections.push(createConnection(current.position, next.position));
    connections.push(createConnection(current.position, [0, 0, 0]));
}

// 14. RAYCASTER AND POINTER INTERACTION
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function updatePointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function handlePortalClick(event) {
    if (!isUniverseActive || isChatOpen) return;

    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);

    const intersections = raycaster.intersectObjects(
        clickableObjects,
        false
    );

    if (intersections.length === 0) return;

    const character = intersections[0].object.userData.character;

    if (character) openCharacter(character);
}

renderer.domElement.addEventListener("click", handlePortalClick);

renderer.domElement.addEventListener("pointermove", (event) => {
    if (!isUniverseActive || isChatOpen) {
        renderer.domElement.style.cursor = "default";
        return;
    }

    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);

    const intersections = raycaster.intersectObjects(
        clickableObjects,
        false
    );

    renderer.domElement.style.cursor =
        intersections.length > 0 ? "pointer" : "default";
});

// 15. CHAT MESSAGE HELPERS
function addMessage(message, sender) {
    const messageElement = document.createElement("div");

    messageElement.className =
        sender === "user" ? "user-message" : "ai-message";

    messageElement.textContent = message;
    elements.chatMessages.appendChild(messageElement);

    elements.chatMessages.scrollTop =
        elements.chatMessages.scrollHeight;

    return messageElement;
}

function showTyping() {
    const typing = document.createElement("div");

    typing.className = "ai-message typing-message";
    typing.textContent = "Thinking...";

    elements.chatMessages.appendChild(typing);

    elements.chatMessages.scrollTop =
        elements.chatMessages.scrollHeight;

    return typing;
}

// 16. OPEN CHARACTER
function openCharacter(character) {
    selectedCharacter = character;
    isChatOpen = true;

    elements.worldName.textContent = character.name;
    elements.worldDescription.textContent = character.description;

    const color = `#${character.color.toString(16).padStart(6, "0")}`;

    elements.worldSymbol.style.setProperty("--character-color", color);
    elements.worldSymbol.style.setProperty("--character-glow", `${color}55`);

    document.documentElement.style.setProperty("--character-color", color);
    document.documentElement.style.setProperty("--character-glow", `${color}55`);

    // Clear messages before restoring this character's history.
    elements.chatMessages.innerHTML = "";

    const history = getCharacterHistory(character.name);

    if (history.length > 0) {
        history.forEach((item) => {
            addMessage(
                item.content,
                item.role === "user" ? "user" : "ai"
            );
        });
    } else {
        // Show the welcome message exactly once.
        addMessage(
            `You have entered the world of ${character.name}. What would you like to explore?`,
            "ai"
        );
    }

    elements.connectionStatus.textContent = "READY TO CONNECT";

    elements.characterWorld.classList.add("active");
    elements.characterWorld.setAttribute("aria-hidden", "false");

    elements.chatInput.focus();
}

// 17. CLOSE CHARACTER
function closeCharacter() {
    isChatOpen = false;
    selectedCharacter = null;

    elements.characterWorld.classList.remove("active");
    elements.characterWorld.setAttribute("aria-hidden", "true");
}

elements.backBtn.addEventListener("click", closeCharacter);

// 18. ENTER THE UNIVERSE
function enterUniverse() {
    elements.landing.classList.add("hide");
    elements.universe.classList.add("active");

    isUniverseActive = true;
}

elements.enterBtn.addEventListener("click", enterUniverse);

// 19. SEND MESSAGE — SINGLE FUNCTION, SINGLE LISTENER
async function sendMessage(event) {
    event.preventDefault();

    if (isSending || !selectedCharacter) return;

    const message = elements.chatInput.value.trim();

    if (!message) return;

    const characterName = selectedCharacter.name;
    const history = getCharacterHistory(characterName);

    addMessage(message, "user");
    elements.chatInput.value = "";

    isSending = true;
    elements.sendBtn.disabled = true;
    elements.connectionStatus.textContent = "THINKING...";

    const typingElement = showTyping();

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                character: characterName,
                message,
                history: history.slice(-12)
            })
        });

        let data;

        try {
            data = await response.json();
        } catch {
            throw new Error(
                `The server returned an invalid response (${response.status}).`
            );
        }

        if (!response.ok) {
            throw new Error(
                data.error || `Server error: ${response.status}`
            );
        }

        if (!data.reply) {
            throw new Error("The server returned an empty response.");
        }

        // Save only completed exchanges.
        const updatedHistory = [
            ...history,
            { role: "user", content: message },
            { role: "assistant", content: data.reply }
        ];

        conversationMemory.set(
            characterName,
            updatedHistory.slice(-12)
        );

        typingElement.remove();

        addMessage(data.reply, "ai");
        elements.connectionStatus.textContent = "CONNECTED";

    } catch (error) {
        typingElement.remove();

        console.error("SEPTÉRA CHAT ERROR:", error);

        addMessage(
            `SEPTÉRA ERROR: ${error.message}`,
            "ai"
        );

        elements.connectionStatus.textContent = "CONNECTION ERROR";

    } finally {
        isSending = false;
        elements.sendBtn.disabled = false;

        if (isChatOpen) {
            elements.chatInput.focus();
        }
    }
}

// IMPORTANT: Register the submit listener only once.
elements.chatForm.addEventListener("submit", sendMessage);

// 20. CAMERA MOVEMENT
let cameraTargetX = 0;
let cameraTargetY = 0;

window.addEventListener("pointermove", (event) => {
    if (!isUniverseActive || isChatOpen) return;

    cameraTargetX =
        (event.clientX / window.innerWidth - 0.5) * 0.7;

    cameraTargetY =
        (event.clientY / window.innerHeight - 0.5) * 0.5;
});

// 21. ANIMATION LOOP
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    // Central core
    core.rotation.x += 0.002;
    core.rotation.y += 0.004;

    coreGroup.position.y = Math.sin(elapsed * 0.7) * 0.08;

    // Orbit rings
    orbitOne.rotation.z += 0.0015;
    orbitTwo.rotation.z -= 0.0012;
    orbitThree.rotation.x += 0.001;

    // Stars
    stars.rotation.y += 0.00012;

    // Floating particles
    particles.forEach((particle) => {
        particle.position.y += particle.userData.speed;

        particle.position.x +=
            Math.sin(elapsed + particle.userData.offset) * 0.0008;

        if (particle.position.y > 9) {
            particle.position.y = -9;
        }
    });

    // Portals
    portalObjects.forEach((portal) => {
        const offset = portal.userData.offset;

        portal.position.y =
            portal.userData.baseY +
            Math.sin(elapsed * 0.8 + offset) * 0.12;

        portal.rotation.y += 0.002;
        portal.userData.ring.rotation.z += 0.003;
        portal.userData.sphere.rotation.x += 0.004;
        portal.userData.sphere.rotation.y += 0.005;
        portal.userData.orbit.rotation.z += 0.006;

        portal.userData.glow.material.opacity =
            0.05 + Math.sin(elapsed * 1.5 + offset) * 0.025;
    });

    // Camera movement
    camera.position.x +=
        (cameraTargetX * 2 - camera.position.x) * 0.025;

    camera.position.y +=
        (cameraTargetY * 2 - camera.position.y) * 0.025;

    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
}

animate();

// 22. WINDOW RESIZE
function handleResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

window.addEventListener("resize", handleResize);

// 23. CLEANUP
window.addEventListener("beforeunload", () => {
    renderer.dispose();

    scene.traverse((object) => {
        if (object.geometry) {
            object.geometry.dispose();
        }

        if (object.material) {
            if (Array.isArray(object.material)) {
                object.material.forEach((material) => material.dispose());
            } else {
                object.material.dispose();
            }
        }
    });
});

// 24. INITIALIZATION
console.log("--------------------------------");
console.log("SEPTÉRA — THE SEVENFOLD NEXUS");
console.log("--------------------------------");
console.log("Three.js:", THREE.REVISION);
console.log("Characters:", characters.length);
console.log("Renderer: ONLINE");
console.log("Universe: READY");
console.log("--------------------------------");