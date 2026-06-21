import * as THREE from "https://unpkg.com/three@0.165.0/build/three.module.js";

const canvas = document.querySelector("#game-canvas");
const menu = document.querySelector("#menu");
const message = document.querySelector("#message");
const startButton = document.querySelector("#start-button");
const tournamentButton = document.querySelector("#tournament-button");
const duelButton = document.querySelector("#duel-button");
const buyButton = document.querySelector("#buy-button");
const buyAccessoryButton = document.querySelector("#buy-accessory-button");
const trackSelect = document.querySelector("#track-select");
const difficultySelect = document.querySelector("#difficulty-select");
const carSelect = document.querySelector("#car-select");
const accessorySelect = document.querySelector("#accessory-select");
const rivalSelect = document.querySelector("#rival-select");
const rivalDifficultySelect = document.querySelector("#rival-difficulty-select");
const timeLabel = document.querySelector("#time-label");
const recordLabel = document.querySelector("#record-label");
const coinsLabel = document.querySelector("#coins-label");
const speedLabel = document.querySelector("#speed-label");
const healthLabel = document.querySelector("#health-label");
const modeLabel = document.querySelector("#mode-label");
const shopInfo = document.querySelector("#shop-info");
const accessoryInfo = document.querySelector("#accessory-info");
const tournamentInfo = document.querySelector("#tournament-info");

const TRACKS = {
  rookie: {
    name: "Rookie Ring",
    reward: 10,
    roadWidth: 18,
    botBaseTime: 34,
    points: [
      [0, 0, 56],
      [48, 0, 36],
      [58, 0, -14],
      [18, 0, -54],
      [-42, 0, -42],
      [-58, 0, 24],
    ],
    pit: 0.11,
  },
  speedway: {
    name: "Sharp Speedway",
    reward: 20,
    roadWidth: 17,
    botBaseTime: 46,
    points: [
      [0, 0, 68],
      [52, 0, 48],
      [34, 0, 14],
      [70, 0, -28],
      [14, 0, -70],
      [-42, 0, -44],
      [-70, 0, 18],
      [-28, 0, 56],
    ],
    pit: 0.08,
  },
  grandprix: {
    name: "Grand Prix Spiral",
    reward: 30,
    roadWidth: 16,
    botBaseTime: 66,
    points: [
      [0, 0, 82],
      [58, 0, 58],
      [34, 0, 22],
      [82, 0, -12],
      [52, 0, -70],
      [12, 0, -44],
      [30, 0, -8],
      [-18, 0, 18],
      [-78, 0, -20],
      [-54, 0, -72],
      [-10, 0, -84],
      [-82, 0, 44],
      [-30, 0, 76],
    ],
    pit: 0.055,
  },
};

const DIFFICULTIES = {
  easy: { name: "Легко", grip: 1.35, topSpeed: 30, acceleration: 15, brake: 30, crash: 6 },
  normal: { name: "Нормально", grip: 1.12, topSpeed: 36, acceleration: 17, brake: 32, crash: 9 },
  hard: { name: "Сложно", grip: 0.96, topSpeed: 42, acceleration: 19, brake: 34, crash: 13 },
};

const CARS = {
  aramco: { name: "Aramco", price: 0, primary: 0x00a676, secondary: 0xb7ffd8 },
  comet: { name: "Comet GP", price: 10, primary: 0xffffff, secondary: 0x2b65ff },
  nebula: { name: "Nebula Sprint", price: 50, primary: 0x6d4cff, secondary: 0xf6f2ff },
  solaris: { name: "Solaris Veloce", price: 100, primary: 0xff8b1a, secondary: 0x111111 },
  redbull: { name: "Red Bull", price: 500, primary: 0x111318, secondary: 0xffc400 },
  aurora: { name: "Aurora Apex", price: 1000, primary: 0x22d3ee, secondary: 0x0f172a },
  phantom: { name: "Phantom RS", price: 2000, primary: 0x1f2937, secondary: 0xf8fafc },
  titan: { name: "Titan Storm", price: 4000, primary: 0x8b5a2b, secondary: 0xffdf7e },
  mercedes: { name: "Mercedes", price: 8000, primary: 0x00a3e0, secondary: 0xd8f8ff },
  ferrari: { name: "Ferrari", price: 10000, primary: 0xd71920, secondary: 0xfff2f2 },
};

const ACCESSORIES = {
  none: { name: "Нет аксессуара", price: 0, kind: "none" },
  pirate: { name: "Пиратская шляпа", price: 10, kind: "hat", color: 0x111111 },
  halo: { name: "Светящийся нимб", price: 50, kind: "halo", color: 0xfff176 },
  spoiler: { name: "Золотой спойлер", price: 100, kind: "spoiler", color: 0xffcf39 },
  greenTrail: { name: "Зелёный след", price: 500, kind: "trail", trailColor: 0x39ff88 },
  starTrail: { name: "Звёздный след", price: 1000, kind: "trail", trailColor: 0xfff7a8 },
  crown: { name: "Корона чемпиона", price: 2000, kind: "crown", color: 0xffd700 },
  ghostTrail: { name: "Призрачный след", price: 4000, kind: "trail", trailColor: 0x9ad7ff },
  lightningTrail: { name: "Молниевый след", price: 8000, kind: "trail", trailColor: 0x9b5cff },
  diamondAura: { name: "Diamond Aura", price: 10000, kind: "diamond", color: 0x67e8f9, trailColor: 0x67e8f9 },
};

const RIVALS = {
  comet: { name: "Comet Bot", reward: 20, bonusTime: 10, adapt: 0.35, primary: 0xffffff, secondary: 0x2b65ff },
  storm: { name: "Storm Bot", reward: 50, bonusTime: 4, adapt: 0.55, primary: 0xf97316, secondary: 0x111111 },
  shadow: { name: "Shadow Bot", reward: 90, bonusTime: -3, adapt: 0.95, primary: 0x111827, secondary: 0xa78bfa },
  silver: { name: "Silver Bot", reward: 120, bonusTime: -8, adapt: 1.15, primary: 0xd1d5db, secondary: 0x0f172a },
  diamond: { name: "Diamond Bot", reward: 150, bonusTime: -14, adapt: 1.55, primary: 0x67e8f9, secondary: 0xffffff },
};

const RIVAL_LEVELS = {
  easy: { name: "Лёгкий", bonusTime: 5 },
  normal: { name: "Средний", bonusTime: 0 },
  hard: { name: "Сложный", bonusTime: -8 },
};

const STORAGE_KEY = "dan-formula-1-save";
const GARAGE_VERSION = 2;
const WALLET_VERSION = 2;
const TOURNAMENT_COOLDOWN_MS = 2 * 60 * 1000;
const DUEL_COOLDOWN_MS = 2 * 60 * 1000;
const TOURNAMENTS_BEFORE_COOLDOWN = 3;
const DUELS_BEFORE_COOLDOWN = 4;
const CAR_HEIGHT = 0.58;
const keys = new Set();
let save = normalizeSave(loadSave());
let state = createInitialState();
let scene;
let camera;
let renderer;
let clock;
let trackGroup;
let car;
let curve;
let curveLength = 1;
let roadWidth = 10;
let trackSamples = [];
let bots = [];
let trailPieces = [];
let trailTimer = 0;
let lastWPress = 0;
let boostTimer = 0;

init();

function init() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x83bde8);
  scene.fog = new THREE.Fog(0x83bde8, 120, 300);

  camera = new THREE.PerspectiveCamera(64, 1, 0.1, 900);
  clock = new THREE.Clock();

  addWorld();
  populateSelects();
  accessorySelect.value = save.selectedAccessory || "none";
  buildTrack(TRACKS[trackSelect.value]);
  buildCar(CARS[carSelect.value]);
  resetCarToStart();
  refreshUi();
  resize();
  animate();

  window.addEventListener("resize", resize);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", (event) => keys.delete(event.code));
  startButton.addEventListener("click", () => startRace("solo"));
  tournamentButton.addEventListener("click", () => startRace("tournament"));
  duelButton.addEventListener("click", () => startRace("duel"));
  buyButton.addEventListener("click", buySelectedCar);
  buyAccessoryButton.addEventListener("click", buySelectedAccessory);
  trackSelect.addEventListener("change", previewSelection);
  difficultySelect.addEventListener("change", refreshUi);
  carSelect.addEventListener("change", previewSelection);
  accessorySelect.addEventListener("change", previewSelection);
  rivalSelect.addEventListener("change", refreshUi);
  rivalDifficultySelect.addEventListener("change", refreshUi);
}

function populateSelects() {
  carSelect.innerHTML = Object.entries(CARS)
    .map(([key, config]) => `<option value="${key}">${config.name}</option>`)
    .join("");
  accessorySelect.innerHTML = Object.entries(ACCESSORIES)
    .map(([key, config]) => `<option value="${key}">${config.name}</option>`)
    .join("");
  rivalSelect.innerHTML = Object.entries(RIVALS)
    .map(([key, config]) => `<option value="${key}">${config.name} - ${config.reward} монет</option>`)
    .join("");
}

function createInitialState() {
  return {
    mode: "solo",
    running: false,
    raceActive: false,
    startedTimer: false,
    finished: false,
    countdown: 0,
    position: new THREE.Vector3(),
    heading: 0,
    progress: 0,
    progressBeforeLapCheck: 0,
    distanceAroundLap: 0,
    lateral: 0,
    speed: 0,
    health: 100,
    elapsed: 0,
    crashCooldown: 0,
    repairProgress: 0,
    nearestIndex: 0,
  };
}

function addWorld() {
  const hemi = new THREE.HemisphereLight(0xdcecff, 0x2c392d, 1.8);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffffff, 2.3);
  sun.position.set(-60, 90, 25);
  sun.castShadow = true;
  sun.shadow.camera.left = -180;
  sun.shadow.camera.right = 180;
  sun.shadow.camera.top = 180;
  sun.shadow.camera.bottom = -180;
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(760, 760, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0x245d39, roughness: 0.9 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  scene.add(ground);

  for (let i = 0; i < 80; i += 1) {
    const tree = new THREE.Mesh(
      new THREE.ConeGeometry(1.8, 7, 7),
      new THREE.MeshStandardMaterial({ color: 0x154327, roughness: 0.8 }),
    );
    tree.position.set((Math.random() - 0.5) * 460, 3.45, (Math.random() - 0.5) * 460);
    tree.castShadow = true;
    scene.add(tree);
  }
}

function buildTrack(track) {
  if (trackGroup) scene.remove(trackGroup);
  clearBots();
  clearTrail();
  trackGroup = new THREE.Group();
  scene.add(trackGroup);

  roadWidth = track.roadWidth;
  curve = new THREE.CatmullRomCurve3(
    track.points.map(([x, y, z]) => new THREE.Vector3(x, 0, z)),
    true,
    "catmullrom",
    0.42,
  );
  curveLength = curve.getLength();
  trackSamples = createTrackSamples(curve, 820);

  const road = new THREE.Mesh(
    createRibbonGeometry(curve, roadWidth, 560, 0.035),
    new THREE.MeshStandardMaterial({ color: 0x2a2e33, roughness: 0.65, metalness: 0.03 }),
  );
  road.receiveShadow = true;
  trackGroup.add(road);

  const borderMaterial = new THREE.MeshStandardMaterial({ color: 0xfff7ea, roughness: 0.55 });
  const redMaterial = new THREE.MeshStandardMaterial({ color: 0xdc2430, roughness: 0.55 });
  addTrackLines(trackGroup, curve, roadWidth, borderMaterial, redMaterial);
  addBarriers(trackGroup, curve, roadWidth);
  addStartGate(trackGroup, curve, roadWidth);
  addPitStop(trackGroup, curve, track.pit, roadWidth);
}

function createTrackSamples(path, count) {
  return Array.from({ length: count }, (_, index) => {
    const t = index / count;
    const center = path.getPointAt(t);
    center.y = 0;
    const tangent = path.getTangentAt(t).normalize();
    tangent.y = 0;
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    return { t, center, tangent, normal };
  });
}

function createRibbonGeometry(path, width, segments, lift) {
  const vertices = [];
  const indices = [];

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const center = path.getPointAt(t);
    const tangent = path.getTangentAt(t).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    const left = center.clone().addScaledVector(normal, width / 2);
    const right = center.clone().addScaledVector(normal, -width / 2);
    vertices.push(left.x, lift, left.z, right.x, lift, right.z);

    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addTrackLines(group, path, width, white, red) {
  const markerGeometry = new THREE.BoxGeometry(1.7, 0.12, 4.2);
  for (let i = 0; i < 150; i += 1) {
    const t = i / 150;
    const center = path.getPointAt(t);
    const tangent = path.getTangentAt(t).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    [-1, 1].forEach((side) => {
      const marker = new THREE.Mesh(markerGeometry, i % 2 === 0 ? white : red);
      marker.position.copy(center).addScaledVector(normal, side * (width / 2 + 0.5));
      marker.position.y = 0.13;
      marker.rotation.y = Math.atan2(tangent.x, tangent.z);
      group.add(marker);
    });
  }
}

function addBarriers(group, path, width) {
  const barrierMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8dde8,
    roughness: 0.48,
    metalness: 0.15,
  });
  const barrierGeometry = new THREE.BoxGeometry(1.35, 1.05, 5.1);
  for (let i = 0; i < 180; i += 1) {
    const t = i / 180;
    const center = path.getPointAt(t);
    const tangent = path.getTangentAt(t).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    [-1, 1].forEach((side) => {
      const barrier = new THREE.Mesh(barrierGeometry, barrierMaterial);
      barrier.position.copy(center).addScaledVector(normal, side * (width / 2 + 1.35));
      barrier.position.y = 0.55;
      barrier.rotation.y = Math.atan2(tangent.x, tangent.z);
      barrier.castShadow = true;
      barrier.receiveShadow = true;
      group.add(barrier);
    });
  }
}

function addStartGate(group, path, width) {
  const start = path.getPointAt(0);
  const tangent = path.getTangentAt(0).normalize();
  const gate = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(width + 5, 0.16, 1.2), material);
  bar.position.y = 0.13;
  gate.add(bar);
  gate.position.copy(start);
  gate.position.y = 0.12;
  gate.rotation.y = Math.atan2(tangent.x, tangent.z) + Math.PI / 2;
  group.add(gate);
}

function addPitStop(group, path, pitT, width) {
  const center = path.getPointAt(pitT);
  const tangent = path.getTangentAt(pitT).normalize();
  const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
  const pit = new THREE.Mesh(
    new THREE.BoxGeometry(11, 0.16, 19),
    new THREE.MeshStandardMaterial({ color: 0x28d97a, emissive: 0x073b20, roughness: 0.5 }),
  );
  pit.position.copy(center).addScaledVector(normal, width / 2 - 2.8);
  pit.position.y = 0.1;
  pit.rotation.y = Math.atan2(tangent.x, tangent.z);
  group.add(pit);
}

function buildCar(config) {
  if (car) scene.remove(car);
  car = createCarModel(config, 1);
  applyAccessoryToCar(car, selectedAccessoryConfig());
  scene.add(car);
}

function createCarModel(config, scale) {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.55, 4.4),
    new THREE.MeshStandardMaterial({ color: config.primary, roughness: 0.45, metalness: 0.25 }),
  );
  body.position.y = 0.65;
  body.castShadow = true;
  group.add(body);

  const nose = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.32, 2.5),
    new THREE.MeshStandardMaterial({ color: config.primary, roughness: 0.4, metalness: 0.28 }),
  );
  nose.position.set(0, 0.55, 2.75);
  nose.castShadow = true;
  group.add(nose);

  const cockpit = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 18, 12),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25, metalness: 0.15 }),
  );
  cockpit.scale.set(1, 0.55, 1.25);
  cockpit.position.set(0, 1.02, 0.05);
  cockpit.castShadow = true;
  group.add(cockpit);

  const wingMaterial = new THREE.MeshStandardMaterial({
    color: config.secondary,
    roughness: 0.35,
    metalness: 0.1,
  });
  const frontWing = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.16, 0.55), wingMaterial);
  frontWing.position.set(0, 0.42, 3.75);
  frontWing.castShadow = true;
  group.add(frontWing);

  const rearWing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 0.3), wingMaterial);
  rearWing.position.set(0, 1.05, -2.15);
  rearWing.castShadow = true;
  group.add(rearWing);

  const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.8 });
  [[-1.35, 2.1], [1.35, 2.1], [-1.35, -1.65], [1.35, -1.65]].forEach(([x, z]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.36, 18), wheelMaterial);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.43, z);
    wheel.castShadow = true;
    group.add(wheel);
  });

  return group;
}

function applyAccessoryToCar(group, accessory) {
  if (accessory.kind === "none" || accessory.kind === "trail") return;

  if (accessory.kind === "hat") {
    const material = new THREE.MeshStandardMaterial({ color: accessory.color, roughness: 0.55 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.12, 24), material);
    brim.position.set(0, 1.55, 0.05);
    group.add(brim);

    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.38, 24), material);
    top.position.set(0, 1.78, 0.05);
    group.add(top);
    return;
  }

  if (accessory.kind === "halo") {
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.055, 10, 36),
      new THREE.MeshStandardMaterial({ color: accessory.color, emissive: accessory.color, emissiveIntensity: 0.5 }),
    );
    halo.position.set(0, 1.92, 0.02);
    halo.rotation.x = Math.PI / 2;
    group.add(halo);
    return;
  }

  if (accessory.kind === "spoiler") {
    const spoiler = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.16, 0.55),
      new THREE.MeshStandardMaterial({ color: accessory.color, roughness: 0.28, metalness: 0.25 }),
    );
    spoiler.position.set(0, 1.5, -2.35);
    spoiler.castShadow = true;
    group.add(spoiler);
    return;
  }

  if (accessory.kind === "crown" || accessory.kind === "diamond") {
    const material = new THREE.MeshStandardMaterial({
      color: accessory.color,
      emissive: accessory.kind === "diamond" ? accessory.color : 0x000000,
      emissiveIntensity: accessory.kind === "diamond" ? 0.35 : 0,
      roughness: 0.25,
      metalness: 0.35,
    });
    const base = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 8, 24), material);
    base.position.set(0, 1.65, 0.03);
    base.rotation.x = Math.PI / 2;
    group.add(base);

    for (let i = 0; i < 5; i += 1) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), material);
      const angle = (i / 5) * Math.PI * 2;
      spike.position.set(Math.cos(angle) * 0.34, 1.84, Math.sin(angle) * 0.18 + 0.03);
      group.add(spike);
    }
  }
}

function startRace(mode) {
  if (!ownsSelectedCar()) {
    showMessage("Сначала купи эту машину или выбери бесплатную Aramco.");
    return;
  }

  if (mode === "tournament" && tournamentCooldownLeft() > 0) {
    showMessage(`Турнир будет доступен через ${formatCooldown(tournamentCooldownLeft())}.`);
    return;
  }

  if (mode === "duel" && duelCooldownLeft() > 0) {
    showMessage(`Дуэль будет доступна через ${formatCooldown(duelCooldownLeft())}.`);
    return;
  }

  state = createInitialState();
  state.mode = mode;
  state.running = true;
  state.countdown = 3.25;
  clearBots();

  if (mode === "tournament") {
    save.tournamentRuns += 1;
    if (save.tournamentRuns >= TOURNAMENTS_BEFORE_COOLDOWN) {
      save.lastTournamentCooldownAt = Date.now();
      save.tournamentRuns = 0;
    }
    persistSave();
  }

  if (mode === "duel") {
    save.duelRuns += 1;
    if (save.duelRuns >= DUELS_BEFORE_COOLDOWN) {
      save.lastDuelCooldownAt = Date.now();
      save.duelRuns = 0;
    }
    persistSave();
  }

  menu.classList.add("hidden");
  hideMessage();
  buildTrack(TRACKS[trackSelect.value]);
  buildCar(CARS[carSelect.value]);
  resetCarToStart();
  if (mode === "tournament") spawnTournamentBots();
  if (mode === "duel") spawnDuelBot();
  refreshUi();
}

function previewSelection() {
  buildTrack(TRACKS[trackSelect.value]);
  if (ownsSelectedAccessory()) {
    save.selectedAccessory = accessorySelect.value;
    persistSave();
  }
  buildCar(CARS[carSelect.value]);
  resetCarToStart();
  refreshUi();
}

function buySelectedCar() {
  const carKey = carSelect.value;
  const selectedCar = CARS[carKey];
  if (save.ownedCars.includes(carKey)) {
    showMessage(`${selectedCar.name} уже в гараже.`);
    return;
  }
  if (save.coins < selectedCar.price) {
    showMessage(`Не хватает монет. Нужно ${selectedCar.price}, у тебя ${save.coins}.`);
    return;
  }
  save.coins -= selectedCar.price;
  save.ownedCars.push(carKey);
  persistSave();
  showMessage(`${selectedCar.name} куплена! Можно выходить на старт.`);
  refreshUi();
}

function buySelectedAccessory() {
  const accessoryKey = accessorySelect.value;
  const selectedAccessory = ACCESSORIES[accessoryKey];
  if (save.ownedAccessories.includes(accessoryKey)) {
    save.selectedAccessory = accessoryKey;
    persistSave();
    buildCar(CARS[carSelect.value]);
    resetCarToStart();
    showMessage(`${selectedAccessory.name} выбран.`);
    refreshUi();
    return;
  }
  if (save.coins < selectedAccessory.price) {
    showMessage(`Не хватает монет. Нужно ${selectedAccessory.price}, у тебя ${save.coins}.`);
    return;
  }
  save.coins -= selectedAccessory.price;
  save.ownedAccessories.push(accessoryKey);
  save.selectedAccessory = accessoryKey;
  persistSave();
  buildCar(CARS[carSelect.value]);
  resetCarToStart();
  showMessage(`${selectedAccessory.name} куплен и установлен.`);
  refreshUi();
}

function onKeyDown(event) {
  if (["KeyW", "KeyA", "KeyS", "KeyD", "Space", "Escape"].includes(event.code)) {
    event.preventDefault();
  }

  if (event.code === "Escape") {
    state.running = false;
    state.raceActive = false;
    clearBots();
    menu.classList.remove("hidden");
    showMessage("Пауза. Можно поменять трассу, сложность, болид или режим.");
    refreshUi();
    return;
  }

  if (event.code === "KeyW") {
    const now = performance.now();
    if (now - lastWPress < 340 && state.raceActive) {
      boostTimer = 0.75;
      showMessage("<strong>Двойное W!</strong> Короткое ускорение включено.");
    }
    lastWPress = now;
  }

  keys.add(event.code);
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.04);
  update(delta);
  renderer.render(scene, camera);
}

function update(delta) {
  if (state.running && !state.finished) {
    updateCountdown(delta);
    if (state.raceActive) {
      updateDriving(delta);
      updateBots(delta);
    }
  }
  updateCamera(delta);
  updateTrail(delta);
  updateHud();
  updateCompetitionInfo();
}

function updateCountdown(delta) {
  if (state.raceActive || state.countdown <= 0) return;
  state.countdown = Math.max(0, state.countdown - delta);
  const count = Math.ceil(state.countdown);
  if (count > 0) {
    showMessage(`<strong>${count}</strong>`);
    return;
  }
  state.raceActive = true;
  state.startedTimer = true;
  state.progressBeforeLapCheck = state.progress;
  showMessage("<strong>Старт!</strong>");
}

function updateDriving(delta) {
  const difficulty = DIFFICULTIES[difficultySelect.value];
  const track = TRACKS[trackSelect.value];
  const maxSpeed = state.health < 45 ? difficulty.topSpeed * 0.55 : difficulty.topSpeed;
  const acceleration = keys.has("KeyW") ? difficulty.acceleration : -8;
  const brake = keys.has("KeyS") ? difficulty.brake : 0;
  const boost = boostTimer > 0 ? 8 : 0;
  boostTimer = Math.max(0, boostTimer - delta);

  state.elapsed += delta;
  state.speed += (acceleration + boost - brake) * delta;
  state.speed = THREE.MathUtils.clamp(state.speed, 0, maxSpeed);

  const turn = (keys.has("KeyA") ? 1 : 0) - (keys.has("KeyD") ? 1 : 0);
  const steeringPower = (0.9 + Math.min(state.speed / maxSpeed, 1) * 2.25) * difficulty.grip;
  if (state.speed > 0.8) state.heading += turn * steeringPower * delta;

  const forward = new THREE.Vector3(Math.sin(state.heading), 0, Math.cos(state.heading));
  state.position.addScaledVector(forward, state.speed * delta);
  state.position.y = CAR_HEIGHT;

  const nearest = findNearestTrackPoint(state.position);
  state.progress = nearest.t;
  state.lateral = nearest.lateral;
  state.nearestIndex = nearest.index;

  handleBarrierCollision(nearest, difficulty);
  updateLapDistance(state.progress);
  updatePitStop(track, delta);
  placeCar();
  emitAccessoryTrail(delta);
}

function findNearestTrackPoint(position) {
  let best = null;
  let bestDistance = Infinity;
  for (let i = 0; i < trackSamples.length; i += 1) {
    const sample = trackSamples[i];
    const dx = position.x - sample.center.x;
    const dz = position.z - sample.center.z;
    const distance = dx * dx + dz * dz;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = { ...sample, index: i };
    }
  }
  const offset = position.clone().sub(best.center);
  best.lateral = offset.dot(best.normal);
  best.distance = Math.sqrt(bestDistance);
  return best;
}

function handleBarrierCollision(nearest, difficulty) {
  const limit = roadWidth / 2 - 1.25;
  if (Math.abs(nearest.lateral) <= limit) return;

  const side = Math.sign(nearest.lateral);
  const corrected = nearest.center.clone().addScaledVector(nearest.normal, side * limit);
  const forward = new THREE.Vector3(Math.sin(state.heading), 0, Math.cos(state.heading));
  const outwardForce = forward.dot(nearest.normal) * side;
  state.position.x = corrected.x;
  state.position.z = corrected.z;
  state.position.y = CAR_HEIGHT;
  state.lateral = side * limit;

  if (outwardForce > 0.04) {
    const lapDirection = Math.sign(forward.dot(nearest.tangent)) || 1;
    const slide = nearest.tangent
      .clone()
      .multiplyScalar(lapDirection)
      .addScaledVector(nearest.normal, -side * 0.28)
      .normalize();
    state.heading = Math.atan2(slide.x, slide.z);
  }

  state.speed *= outwardForce > 0.25 ? 0.72 : 0.86;
  if (keys.has("KeyW")) state.speed = Math.max(state.speed, 4.2);
  damageCar(difficulty.crash * 0.28, "Удар о барьер. Машина скользит вдоль края, можно вырулить.");
}

function updateLapDistance(progress) {
  let deltaProgress = progress - state.progressBeforeLapCheck;
  if (!Number.isFinite(deltaProgress)) {
    state.progressBeforeLapCheck = progress;
    return;
  }
  if (deltaProgress < -0.5) deltaProgress += 1;
  if (deltaProgress > 0.5) deltaProgress -= 1;
  state.distanceAroundLap += Math.max(0, deltaProgress);
  state.progressBeforeLapCheck = progress;

  if (state.distanceAroundLap >= 1) {
    finishRace(TRACKS[trackSelect.value]);
  }
}

function damageCar(amount, text) {
  if (state.crashCooldown > 0) {
    state.crashCooldown -= 0.016;
    return;
  }
  state.health = Math.max(0, state.health - amount);
  if (state.health <= 0) {
    state.health = 18;
    state.speed = 0;
    showMessage("<strong>Большая авария.</strong> Медленно доедь до зелёного пит-стопа и удерживай S.");
  } else if (state.health < 45) {
    showMessage(`${text} Нужен пит-стоп: остановись в зелёной зоне и удерживай S.`);
  } else {
    showMessage(text);
  }
  state.crashCooldown = 0.32;
}

function updatePitStop(track, delta) {
  const distanceToPit = Math.min(
    Math.abs(state.progress - track.pit),
    1 - Math.abs(state.progress - track.pit),
  );
  const inPit = distanceToPit < 0.035 && Math.abs(state.lateral) > roadWidth / 2 - 4.2;

  if (inPit && keys.has("KeyS") && state.speed < 8) {
    state.speed *= 0.88;
    state.repairProgress += delta;
    showMessage("Пит-стоп: ремонт идёт, держи S и стой в зелёной зоне.");
    if (state.repairProgress > 1.6) {
      state.health = 100;
      state.repairProgress = 0;
      showMessage("<strong>Пит-стоп готов!</strong> Болид снова в порядке.");
    }
  } else {
    state.repairProgress = Math.max(0, state.repairProgress - delta);
  }
}

function finishRace(track) {
  state.finished = true;
  state.running = false;
  state.raceActive = false;

  if (state.mode === "tournament" || state.mode === "duel") {
    finishCompetition();
    clearBots();
    return;
  }

  const key = recordKey();
  const previous = save.records[key];
  const isRecord = !previous || state.elapsed < previous;
  const reward = isRecord ? track.reward : 0;
  if (isRecord) {
    save.records[key] = state.elapsed;
    save.coins += reward;
  }
  persistSave();
  refreshUi();
  showMessage(
    `<strong>Финиш!</strong> Время ${formatTime(state.elapsed)}. ` +
      `${isRecord ? `Новый рекорд! +${reward} монет.` : "Рекорд не побит, монеты не начислены."}`,
  );
  setTimeout(() => menu.classList.remove("hidden"), 1200);
}

function finishCompetition() {
  const bestBotTime = Math.min(...bots.map((bot) => bot.finishTime));
  const won = state.elapsed < bestBotTime;
  const key = recordKey();
  const previous = save.records[key];
  const isRecord = !previous || state.elapsed < previous;
  if (isRecord) save.records[key] = state.elapsed;

  const reward = state.mode === "duel" ? RIVALS[rivalSelect.value].reward : 100;
  if (won) save.coins += reward;
  persistSave();
  refreshUi();
  const modeName = state.mode === "duel" ? "Дуэль окончена" : "Турнир окончен";
  showMessage(
    `<strong>${modeName}!</strong> Твоё время ${formatTime(state.elapsed)}, ` +
      `лучший бот ${formatTime(bestBotTime)}. ` +
      `${isRecord ? "Новый рекорд! " : ""}` +
      `${won ? `Победа! +${reward} монет.` : "Бот быстрее, монеты не начислены."}`,
  );
  setTimeout(() => menu.classList.remove("hidden"), 1400);
}

function spawnTournamentBots() {
  clearBots();
  const configs = [
    RIVALS.comet,
    RIVALS.storm,
    RIVALS.shadow,
    RIVALS.silver,
  ];
  bots = configs.map((config, index) => createBot(config, (index - 1.5) * 3.35, index, 0));
}

function spawnDuelBot() {
  clearBots();
  const rival = RIVALS[rivalSelect.value];
  const level = RIVAL_LEVELS[rivalDifficultySelect.value];
  bots = [createBot(rival, -3.6, 0, rival.bonusTime + level.bonusTime)];
}

function createBot(config, offset, index, bonusTime) {
  const track = TRACKS[trackSelect.value];
  const model = createCarModel(config, 0.86);
  scene.add(model);
  return {
    model,
    offset,
    progress: 0,
    finishTime: Math.max(18, track.botBaseTime + bonusTime + index * 1.6 + Math.random() * 2.5),
    adapt: config.adapt ?? 0.75,
    targetLead: config.name === "Diamond Bot" ? 0.08 : config.name === "Shadow Bot" ? 0.035 : 0.015,
  };
}

function clearBots() {
  bots.forEach((bot) => scene.remove(bot.model));
  bots = [];
}

function updateBots(delta) {
  if (state.mode !== "tournament" && state.mode !== "duel") return;
  bots.forEach((bot) => {
    const baseRate = 1 / bot.finishTime;
    const playerProgress = Math.min(state.distanceAroundLap + state.progress, 1);
    const botProgress = bot.progress;
    const playerSpeedFactor = THREE.MathUtils.clamp(state.speed / 36, 0.35, 1.8);
    const gap = playerProgress - botProgress;
    const chaseBoost = THREE.MathUtils.clamp(gap + bot.targetLead, -0.16, 0.24) * bot.adapt * 3.45;
    const playerPaceBoost = (playerSpeedFactor - 0.9) * bot.adapt * 0.48;
    const overtakeBoost = gap > -0.02 ? bot.adapt * 0.22 : 0;
    const paceMultiplier = THREE.MathUtils.clamp(
      1 + chaseBoost + playerPaceBoost + overtakeBoost,
      0.42,
      2.85,
    );
    const rate = baseRate * paceMultiplier;
    bot.progress = Math.min(0.999, bot.progress + delta * rate);
    const center = curve.getPointAt(bot.progress);
    const tangent = curve.getTangentAt(bot.progress).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    bot.model.position.copy(center).addScaledVector(normal, bot.offset);
    bot.model.position.y = CAR_HEIGHT;
    bot.model.rotation.y = Math.atan2(tangent.x, tangent.z);
  });
}

function resetCarToStart() {
  const start = curve.getPointAt(0);
  const tangent = curve.getTangentAt(0).normalize();
  state.position.copy(start);
  state.position.y = CAR_HEIGHT;
  state.heading = Math.atan2(tangent.x, tangent.z);
  state.progress = 0;
  state.progressBeforeLapCheck = 0;
  state.distanceAroundLap = 0;
  state.lateral = 0;
  placeCar();
}

function placeCar() {
  car.position.copy(state.position);
  car.position.y = CAR_HEIGHT;
  car.rotation.y = state.heading;
  car.rotation.z = THREE.MathUtils.clamp(-state.lateral * 0.018, -0.14, 0.14);
}

function updateCamera(delta) {
  if (!car) return;
  const forward = new THREE.Vector3(Math.sin(state.heading), 0, Math.cos(state.heading));
  const target = car.position.clone().add(new THREE.Vector3(0, 2.2, 0));
  const desired = car.position
    .clone()
    .addScaledVector(forward, -13)
    .add(new THREE.Vector3(0, 7, 0));
  camera.position.lerp(desired, Math.min(1, delta * 4.5));
  camera.lookAt(target);
}

function updateHud() {
  timeLabel.textContent = formatTime(state.elapsed);
  speedLabel.textContent = Math.round(state.speed * 5.2);
  healthLabel.textContent = `${Math.round(state.health)}%`;
  healthLabel.style.color = state.health < 45 ? "var(--danger)" : "var(--text)";
  if (state.countdown > 0 && !state.raceActive) {
    modeLabel.textContent = `Старт ${Math.ceil(state.countdown)}`;
  } else if (state.mode === "duel") {
    modeLabel.textContent = "Дуэль";
  } else if (state.mode === "tournament") {
    modeLabel.textContent = "Турнир";
  } else {
    modeLabel.textContent = "Один круг";
  }
}

function refreshUi() {
  coinsLabel.textContent = save.coins;
  updateRecordLabel();
  updateCarSelect();
  updateAccessorySelect();
  updateShopInfo();
  updateAccessoryInfo();
  updateCompetitionInfo();
}

function updateRecordLabel() {
  recordLabel.textContent = save.records[recordKey()] ? formatTime(save.records[recordKey()]) : "--:--.---";
}

function updateCarSelect() {
  Array.from(carSelect.options).forEach((option) => {
    const carConfig = CARS[option.value];
    const owned = save.ownedCars.includes(option.value);
    option.textContent = owned
      ? `${carConfig.name} - куплена`
      : `${carConfig.name} - ${carConfig.price} монет`;
  });
}

function updateAccessorySelect() {
  Array.from(accessorySelect.options).forEach((option) => {
    const accessoryConfig = ACCESSORIES[option.value];
    const owned = save.ownedAccessories.includes(option.value);
    option.textContent = owned
      ? `${accessoryConfig.name} - куплен`
      : `${accessoryConfig.name} - ${accessoryConfig.price} монет`;
  });
}

function updateShopInfo() {
  const selectedCar = CARS[carSelect.value];
  const owned = ownsSelectedCar();
  buyButton.disabled = owned || save.coins < selectedCar.price;
  buyButton.textContent = owned ? "Машина куплена" : `Купить за ${selectedCar.price}`;
  shopInfo.textContent = owned
    ? `${selectedCar.name} уже доступна.`
    : `Нужно ${selectedCar.price} монет. Сейчас у тебя ${save.coins}.`;
  startButton.disabled = !owned;
  tournamentButton.disabled = !owned || tournamentCooldownLeft() > 0;
  duelButton.disabled = !owned || duelCooldownLeft() > 0;
}

function updateAccessoryInfo() {
  const selectedAccessory = ACCESSORIES[accessorySelect.value];
  const owned = ownsSelectedAccessory();
  buyAccessoryButton.disabled = owned ? false : save.coins < selectedAccessory.price;
  buyAccessoryButton.textContent = owned ? "Выбрать аксессуар" : `Купить за ${selectedAccessory.price}`;
  accessoryInfo.textContent = owned
    ? `${selectedAccessory.name} можно поставить на машину.`
    : `Нужно ${selectedAccessory.price} монет. Чем дороже, тем заметнее эффект.`;
}

function updateCompetitionInfo() {
  const tournamentLeft = tournamentCooldownLeft();
  const duelLeft = duelCooldownLeft();
  const tournamentsLeft = TOURNAMENTS_BEFORE_COOLDOWN - save.tournamentRuns;
  const duelsLeft = DUELS_BEFORE_COOLDOWN - save.duelRuns;
  if (duelLeft > 0) {
    tournamentInfo.textContent =
      `Дуэль снова доступна через ${formatCooldown(duelLeft)}. ` +
      `Турнир: ${tournamentLeft > 0 ? formatCooldown(tournamentLeft) : "доступен"}.`;
  } else if (tournamentLeft > 0) {
    tournamentInfo.textContent =
      `Турнир снова доступен через ${formatCooldown(tournamentLeft)}. ` +
      `Дуэль: осталось ${duelsLeft} из ${DUELS_BEFORE_COOLDOWN} до перерыва.`;
  } else {
    tournamentInfo.textContent =
      `Турнир: осталось ${tournamentsLeft} из ${TOURNAMENTS_BEFORE_COOLDOWN}. ` +
      `Дуэль: осталось ${duelsLeft} из ${DUELS_BEFORE_COOLDOWN}. ` +
      `Награда зависит от бота: Comet 20, Storm 50, Shadow 90, Silver 120, Diamond 150.`;
  }
  if (!state.running) {
    tournamentButton.disabled = !ownsSelectedCar() || tournamentLeft > 0;
    duelButton.disabled = !ownsSelectedCar() || duelLeft > 0;
  }
}

function ownsSelectedCar() {
  return save.ownedCars.includes(carSelect.value);
}

function ownsSelectedAccessory() {
  return save.ownedAccessories.includes(accessorySelect.value);
}

function selectedAccessoryConfig() {
  const key = save.ownedAccessories.includes(accessorySelect.value)
    ? accessorySelect.value
    : save.selectedAccessory;
  return ACCESSORIES[key] || ACCESSORIES.none;
}

function emitAccessoryTrail(delta) {
  const accessory = selectedAccessoryConfig();
  const trailColor = accessory.trailColor;
  if (!trailColor || state.speed < 4) return;

  trailTimer += delta;
  if (trailTimer < 0.055) return;
  trailTimer = 0;

  const backward = new THREE.Vector3(-Math.sin(state.heading), 0, -Math.cos(state.heading));
  const piece = new THREE.Mesh(
    new THREE.CircleGeometry(accessory.kind === "diamond" ? 0.62 : 0.46, 18),
    new THREE.MeshBasicMaterial({
      color: trailColor,
      transparent: true,
      opacity: accessory.kind === "diamond" ? 0.72 : 0.52,
      depthWrite: false,
    }),
  );
  piece.rotation.x = -Math.PI / 2;
  piece.position.copy(state.position).addScaledVector(backward, 3.1);
  piece.position.y = 0.08;
  scene.add(piece);
  trailPieces.push({ mesh: piece, life: 0.85, maxLife: 0.85 });
}

function updateTrail(delta) {
  for (let i = trailPieces.length - 1; i >= 0; i -= 1) {
    const piece = trailPieces[i];
    piece.life -= delta;
    piece.mesh.material.opacity = Math.max(0, piece.life / piece.maxLife) * 0.55;
    piece.mesh.scale.multiplyScalar(1 + delta * 0.6);
    if (piece.life <= 0) {
      scene.remove(piece.mesh);
      piece.mesh.geometry.dispose();
      piece.mesh.material.dispose();
      trailPieces.splice(i, 1);
    }
  }
}

function clearTrail() {
  trailPieces.forEach((piece) => {
    scene.remove(piece.mesh);
    piece.mesh.geometry.dispose();
    piece.mesh.material.dispose();
  });
  trailPieces = [];
  trailTimer = 0;
}

function tournamentCooldownLeft() {
  return Math.max(0, save.lastTournamentCooldownAt + TOURNAMENT_COOLDOWN_MS - Date.now());
}

function duelCooldownLeft() {
  return Math.max(0, save.lastDuelCooldownAt + DUEL_COOLDOWN_MS - Date.now());
}

function recordKey() {
  return `${trackSelect.value}:${difficultySelect.value}:${carSelect.value}`;
}

function showMessage(html) {
  message.innerHTML = html;
  message.classList.remove("hidden");
  clearTimeout(showMessage.timeout);
  showMessage.timeout = setTimeout(hideMessage, 1200);
}

function hideMessage() {
  message.classList.add("hidden");
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const millis = Math.floor((seconds % 1) * 1000);
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
}

function formatCooldown(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function loadSave() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function normalizeSave(rawSave) {
  const legacyTournament = Number.isFinite(rawSave.lastTournamentAt) ? rawSave.lastTournamentAt : 0;
  const legacyCompetition = Number.isFinite(rawSave.lastCompetitionAt) ? rawSave.lastCompetitionAt : 0;
  const resetGarage = rawSave.garageVersion !== GARAGE_VERSION;
  const resetWallet = rawSave.walletVersion !== WALLET_VERSION;
  const nextSave = {
    coins: resetWallet || !Number.isFinite(rawSave.coins) ? 0 : rawSave.coins,
    records: rawSave.records && typeof rawSave.records === "object" ? rawSave.records : {},
    ownedCars: resetGarage || !Array.isArray(rawSave.ownedCars) ? ["aramco"] : rawSave.ownedCars,
    ownedAccessories: Array.isArray(rawSave.ownedAccessories) ? rawSave.ownedAccessories : ["none"],
    selectedAccessory: typeof rawSave.selectedAccessory === "string" ? rawSave.selectedAccessory : "none",
    lastTournamentCooldownAt: Number.isFinite(rawSave.lastTournamentCooldownAt)
      ? rawSave.lastTournamentCooldownAt
      : legacyCompetition || legacyTournament,
    lastDuelCooldownAt: Number.isFinite(rawSave.lastDuelCooldownAt) ? rawSave.lastDuelCooldownAt : 0,
    tournamentRuns: Number.isFinite(rawSave.tournamentRuns)
      ? THREE.MathUtils.clamp(rawSave.tournamentRuns, 0, TOURNAMENTS_BEFORE_COOLDOWN - 1)
      : 0,
    duelRuns: Number.isFinite(rawSave.duelRuns)
      ? THREE.MathUtils.clamp(rawSave.duelRuns, 0, DUELS_BEFORE_COOLDOWN - 1)
      : 0,
    garageVersion: GARAGE_VERSION,
    walletVersion: WALLET_VERSION,
  };
  if (!nextSave.ownedCars.includes("aramco")) nextSave.ownedCars.push("aramco");
  nextSave.ownedCars = nextSave.ownedCars.filter((carKey) => CARS[carKey]);
  if (!nextSave.ownedAccessories.includes("none")) nextSave.ownedAccessories.push("none");
  nextSave.ownedAccessories = nextSave.ownedAccessories.filter((accessoryKey) => ACCESSORIES[accessoryKey]);
  if (!nextSave.ownedAccessories.includes(nextSave.selectedAccessory)) {
    nextSave.selectedAccessory = "none";
  }
  if (resetGarage || resetWallet) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSave));
  }
  return nextSave;
}

function persistSave() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
