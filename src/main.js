import "./style.css";
import * as THREE from "three";

// --- THREE.JS SETUP ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector("#bg"),
  antialias: true,
  alpha: true,
});

renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
camera.position.setZ(30);

// --- LIGHTING ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xff4d6d, 100);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

// --- HEART GEOMETRY ---
const heartShape = new THREE.Shape();
heartShape.moveTo(25, 25);
heartShape.bezierCurveTo(25, 25, 20, 0, 0, 0);
heartShape.bezierCurveTo(-30, 0, -30, 35, -30, 35);
heartShape.bezierCurveTo(-30, 55, -10, 77, 25, 95);
heartShape.bezierCurveTo(60, 77, 80, 55, 80, 35);
heartShape.bezierCurveTo(80, 35, 80, 0, 50, 0);
heartShape.bezierCurveTo(35, 0, 25, 25, 25, 25);

const extrudeSettings = {
  depth: 8,
  bevelEnabled: true,
  bevelSegments: 2,
  steps: 2,
  bevelSize: 1,
  bevelThickness: 1,
};

const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
const material = new THREE.MeshStandardMaterial({
  color: 0xff4d6d,
  roughness: 0.3,
  metalness: 0.7,
  emissive: 0xff1e4d,
  emissiveIntensity: 0.2,
});

const heart = new THREE.Mesh(geometry, material);
// Center the heart and flip it (since shape coordinates are inverted in 3js Y-up)
heart.scale.set(0.15, 0.15, 0.15);
heart.rotation.set(Math.PI, 0, 0);
heart.position.set(0, 0, 0);
scene.add(heart);

// --- BACKGROUND PARTICLES ---
function addStar() {
  const geometry = new THREE.SphereGeometry(0.15, 24, 24);
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const star = new THREE.Mesh(geometry, material);

  const [x, y, z] = Array(3)
    .fill()
    .map(() => THREE.MathUtils.randFloatSpread(100));
  star.position.set(x, y, z);
  scene.add(star);
}
Array(200).fill().map(addStar);

// --- SMALL FLOATING HEARTS ---
const smallHearts = [];
function addSmallHeart() {
  const sHeart = new THREE.Mesh(
    new THREE.ExtrudeGeometry(heartShape, {
      ...extrudeSettings,
      depth: 2,
      bevelSize: 0.5,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xff8fa3,
      transparent: true,
      opacity: 0.6,
    })
  );
  sHeart.scale.set(0.03, 0.03, 0.03);
  sHeart.rotation.set(Math.PI, 0, 0);

  const [x, y, z] = Array(3)
    .fill()
    .map(() => THREE.MathUtils.randFloatSpread(80));
  sHeart.position.set(x, y, z);
  sHeart.userData = {
    rotationSpeed: Math.random() * 0.02,
    yFloat: Math.random() * 0.01,
  };

  scene.add(sHeart);
  smallHearts.push(sHeart);
}
Array(30).fill().map(addSmallHeart);

// --- FLOATING PHOTO FRAMES ---
const textureLoader = new THREE.TextureLoader();
const photoFrames = [];
const photoPaths = ["/images/art1.png", "/images/art2.png", "/images/art3.png"];

function addPhotoFrame(path, index) {
  const texture = textureLoader.load(path);
  const frameGeometry = new THREE.BoxGeometry(8, 6, 0.5);
  const frameMaterial = [
    new THREE.MeshStandardMaterial({ color: 0x333333 }), // sides
    new THREE.MeshStandardMaterial({ color: 0x333333 }),
    new THREE.MeshStandardMaterial({ color: 0x333333 }),
    new THREE.MeshStandardMaterial({ color: 0x333333 }),
    new THREE.MeshStandardMaterial({ map: texture }), // front
    new THREE.MeshStandardMaterial({ color: 0x333333 }), // back
  ];

  const frame = new THREE.Mesh(frameGeometry, frameMaterial);

  const angle = (index / photoPaths.length) * Math.PI * 2;
  const radius = 40;
  frame.position.set(
    Math.cos(angle) * radius,
    Math.sin(angle) * 10,
    Math.sin(angle) * radius - 20
  );

  frame.userData = {
    rotationSpeed: Math.random() * 0.01,
    floatOffset: Math.random() * Math.PI * 2,
  };

  scene.add(frame);
  photoFrames.push(frame);
}

photoPaths.forEach((path, i) => addPhotoFrame(path, i));

// --- MOUSE TRAIL HEARTS ---
const mouseHearts = [];
window.addEventListener("mousemove", (e) => {
  if (Math.random() > 0.8) {
    // Frequency of trail hearts
    const heartTrail = new THREE.Mesh(
      new THREE.ExtrudeGeometry(heartShape, {
        ...extrudeSettings,
        depth: 1,
        bevelSize: 0.2,
      }),
      new THREE.MeshStandardMaterial({
        color: 0xff4d6d,
        transparent: true,
        opacity: 0.8,
      })
    );

    // Convert mouse to 3D world coordinates
    const vector = new THREE.Vector3(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1,
      0.5
    );
    vector.unproject(camera);
    const dir = vector.sub(camera.position).normalize();
    const distance = -camera.position.z / dir.z;
    const pos = camera.position.clone().add(dir.multiplyScalar(distance));

    heartTrail.position.copy(pos);
    heartTrail.scale.set(0.005, 0.005, 0.005);
    heartTrail.rotation.set(Math.PI, 0, 0);

    scene.add(heartTrail);
    mouseHearts.push({
      mesh: heartTrail,
      life: 1.0,
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1 + 0.05,
        (Math.random() - 0.5) * 0.1
      ),
    });
  }
});

// --- ANIMATION LOOP ---
function animate() {
  requestAnimationFrame(animate);

  heart.rotation.y += 0.015;
  heart.rotation.z += 0.005;

  // Pulsing effect
  const pulseSpeed = 0.003;
  const scale = 0.15 + Math.sin(Date.now() * pulseSpeed) * 0.015;
  heart.scale.set(scale, scale, scale);

  // Color pulse
  heart.material.emissiveIntensity = 0.2 + Math.sin(Date.now() * 0.003) * 0.1;

  smallHearts.forEach((h) => {
    h.rotation.y += h.userData.rotationSpeed;
    h.position.y += Math.sin(Date.now() * 0.001 + h.position.x) * 0.01;
    h.rotation.x += 0.005;
  });

  photoFrames.forEach((frame) => {
    frame.rotation.y += frame.userData.rotationSpeed;
    frame.position.y +=
      Math.sin(Date.now() * 0.001 + frame.userData.floatOffset) * 0.02;
  });

  // Update mouse trail hearts
  for (let i = mouseHearts.length - 1; i >= 0; i--) {
    const h = mouseHearts[i];
    h.life -= 0.02;
    if (h.life <= 0) {
      scene.remove(h.mesh);
      mouseHearts.splice(i, 1);
    } else {
      h.mesh.position.add(h.velocity);
      h.mesh.material.opacity = h.life;
      h.mesh.scale.set(h.life * 0.01, h.life * 0.01, h.life * 0.01);
    }
  }

  renderer.render(scene, camera);
}

animate();

// --- WINDOW RESIZE ---
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- RAYCASTER FOR INTERACTION ---
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener("click", (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObject(heart);

  if (intersects.length > 0) {
    createHeartBurst(intersects[0].point);
  }
});

function createHeartBurst(position) {
  for (let i = 0; i < 20; i++) {
    const burstHeart = new THREE.Mesh(
      new THREE.ExtrudeGeometry(heartShape, {
        ...extrudeSettings,
        depth: 1,
        bevelSize: 0.2,
      }),
      new THREE.MeshStandardMaterial({ color: 0xff4d6d, transparent: true })
    );
    burstHeart.scale.set(0.02, 0.02, 0.02);
    burstHeart.rotation.set(Math.PI, 0, 0);
    burstHeart.position.copy(position);

    scene.add(burstHeart);
    mouseHearts.push({
      mesh: burstHeart,
      life: 1.0,
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 0.5
      ),
    });
  }
}

// --- UI INTERACTIONS ---
const callBtn = document.getElementById("call-btn");
const callOverlay = document.getElementById("call-overlay");
const endCallBtn = document.getElementById("end-call-btn");
const dynamicMsg = document.getElementById("dynamic-message");
const loveLetterBtn = document.getElementById("love-letter-btn");
const loveLetterSection = document.getElementById("love-letter-section");
const closeLetterBtn = document.getElementById("close-letter-btn");
const typewriterText = document.getElementById("typewriter-text");
const musicToggle = document.getElementById("music-toggle");
const bgMusic = document.getElementById("bg-music");

const loveLetters = [
  "My dearest Darshil, every moment with you feels like a dream I never want to wake up from.",
  "You are the rhythm to my heart and the spark in my eyes. I love you more than words can say. You make my life complete.",
  "Thinking of all our memories makes me smile. From our first date to every late-night talk, you're my favorite person.",
  "Darshil + Priya = Forever ❤️. I promise to always be by your side, supporting you and loving you with all my heart.",
  "You are my home, my peace, and my greatest adventure. Thank you for being the amazing man you are.",
  "In your eyes, I see my future. I can't wait to spend the rest of my life with you, Darshil.",
];

const loveMessages = [
  "Priya needs Darshil...",
  "Thinking of you, Darshil ❤️",
  "You are my favorite person!",
  "Forever together...",
  "Darshil, you are the best!",
  "Missing you every second...",
  "You're my sunshine ☀️",
  "Priya ❤️ Darshil",
  "Home is wherever you are...",
  "Love you to the moon and back 🌙",
];

let msgIndex = 0;
setInterval(() => {
  if (dynamicMsg) {
    dynamicMsg.style.opacity = 0;
    setTimeout(() => {
      msgIndex = (msgIndex + 1) % loveMessages.length;
      dynamicMsg.innerText = loveMessages[msgIndex];
      dynamicMsg.style.opacity = 1;
    }, 1000);
  }
}, 4000);

function typeWriter(text, i, fnCallback) {
  if (i < text.length) {
    typewriterText.innerHTML =
      text.substring(0, i + 1) +
      '<span aria-hidden="true" class="cursor">|</span>';
    setTimeout(() => {
      typeWriter(text, i + 1, fnCallback);
    }, 50);
  } else if (typeof fnCallback == "function") {
    setTimeout(fnCallback, 700);
  }
}

loveLetterBtn.addEventListener("click", () => {
  loveLetterSection.classList.remove("hidden");
  const msg = loveLetters[Math.floor(Math.random() * loveLetters.length)];
  typewriterText.innerHTML = "";
  typeWriter(msg, 0);
});

closeLetterBtn.addEventListener("click", () => {
  loveLetterSection.classList.add("hidden");
});

musicToggle.addEventListener("click", () => {
  if (bgMusic.paused) {
    bgMusic.play();
    musicToggle.innerText = "🔇";
  } else {
    bgMusic.pause();
    musicToggle.innerText = "🎵";
  }
});

callBtn.addEventListener("click", () => {
  // Trigger real phone call immediately
  window.location.href = "tel:+918128202663";

  // Show romantic overlay
  callOverlay.classList.remove("hidden");
  endCallBtn.classList.remove("hidden");
  document.querySelector(".call-status").innerText = "Connecting...";

  // Update status after 2 seconds to "Ringing"
  setTimeout(() => {
    document.querySelector(".call-status").innerText = "Ringing...";
  }, 2000);
});

endCallBtn.addEventListener("click", () => {
  callOverlay.classList.add("hidden");
});
