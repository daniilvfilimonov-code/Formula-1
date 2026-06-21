import * as THREE from "https://unpkg.com/three@0.165.0/build/three.module.js";

const canvas = document.querySelector("#game-canvas");
const menu = document.querySelector("#menu");
const message = document.querySelector("#message");
const startButton = document.querySelector("#start-button");
const tournamentButton = document.querySelector("#tournament-button");
const buyButton = document.querySelector("#buy-button");
const trackSelect = document.querySelector("#track-select");
const difficultySelect = document.querySelector("#difficulty-select");
const carSelect = document.querySelector("#car-select");
const timeLabel = document.querySelector("#time-label");
const recordLabel = document.querySelector("#record-label");
const coinsLabel = document.querySelector("#coins-label");
const speedLabel = document.querySelector("#speed-label");
const healthLabel = document.querySelector("#health-label");
const modeLabel = document.querySelector("#mode-label");
const shopInfo = document.querySelector("#shop-info");
const tournamentInfo = document.querySelector("#tournament-info");

const TRACKS = {
  rookie: {
    name: "Rookie Ring",
    reward: 10,
    roadWidth: 13,
    botBaseTime: 35,
    points: [
      [0, 0, 45],
      [42, 0, 22],
      [46, 1, -24],
      [9, 0, -47],
      [-38, 0, -33],
      [-48, 0, 24],
    ],
    pit: 0.1,
  },
  speedway: {
    name: "Sharp Speedway",
    reward: 20,
    roadWidth: 11,
    botBaseTime: 48,
    points: [
      [0, 0, 58],
      [44, 0, 36],
      [30, 1, 5],
      [58, 0, -26],
      [6, 0, -60],
      [-36, 2, -34],
      [-56, 0, 16],
      [-24, 0, 45],
    ],
    pit: 0.08,
  },
  grandprix: {
    name: "Grand Prix Spiral",
    reward: 30,
    roadWidth: 10,
    botBaseTime: 72,
    points: [
      [0, 0, 72],
      [48, 6, 48],
      [28, 10, 18],
      [70, 4, -12],
      [42, -4, -58],
      [8, -7, -34],
      [22, 1, -6],
      [-14, 7, 16],
      [-66, 2, -18],
      [-48, -5, -62],
      [-12, -2, -72],
      [-72, 5, 38],
      [-24, 0, 64],
    ],
    pit: 0.055,
  },
};

const DIFFICULTIES = {
  easy: { name: "Легко", grip: 1.25, topSpeed: 38, crash: 10 },
  normal: { name: "Нормально", grip: 1, topSpeed: 46, crash: 15 },
  hard: { name: "Сложно", grip: 0.8, topSpeed: 55, crash: 22 },
};

const CARS = {
  aramco: { name: "Aramco", price: 0, primary: 0x00a676, secondary: 0xb7ffd8 },
  mercedes: { name: "Mercedes", price: 50, primary: 0x00a3e0, secondary: 0xd8f8ff },
  redbull: { name: "Red Bull", price: 500, primary: 0x111318, secondary: 0xffc400 },
  ferrari: { name: "Ferrari", price: 1000, primary: 0xd71920, secondary: 0xfff2f2 },
};

const STORAGE_KEY = "dan-formula-1-save";
const TOURNAMENT_COOLDOWN_MS = 7 * 60 * 1000;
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
let lastWPress = 0;
let boostTimer = 0;

init();

function init() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x81b7dc);
  scene.fog = new THREE.Fog(0x81b7dc, 90, 260);

  camera = new THREE.PerspectiveCamera(64, 1, 0.1, 900);
  clock = new THREE.Clock();

  addWorld();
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
  buyButton.addEventListener("click", buySelectedCar);
  trackSelect.addEventListener("change", previewSelection);
  difficultySelect.addEventListener("change", refreshUi);
  carSelect.addEventListener("change", previewSelection);
}

function createInitialState() {
  return {
    mode: "solo",
    running: false,
    startedTimer: false,
    finished: false,
    position: new THREE.Vector3(),
    heading: 0,
    progress: 0,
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

  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(-60, 90, 25);
  sun.castShadow = true;
  sun.shadow.camera.left = -160;
  sun.shadow.camera.right = 160;
  sun.shadow.camera.top = 160;
  sun.shadow.camera.bottom = -160;
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(700, 700, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0x245d39, roughness: 0.9 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.35;
  ground.receiveShadow = true;
  scene.add(ground);

  for (let i = 0; i < 90; i += 1) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(1.8, 7, 7),
      new THREE.MeshStandardMaterial({ color: 0x154327, roughness: 0.8 }),
    );
    cone.position.set((Math.random() - 0.5) * 430, 3, (Math.random() - 0.5) * 430);
    cone.castShadow = true;
    scene.add(cone);
  }
}

function buildTrack(track) {
  if (trackGroup) scene.remove(trackGroup);
  clearBots();
  trackGroup = new THREE.Group();
  scene.add(trackGroup);

  roadWidth = track.roadWidth;
  curve = new THREE.CatmullRomCurve3(
    track.points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    true,
    "catmullrom",
    0.42,
  );
  curveLength = curve.getLength();
  trackSamples = createTrackSamples(curve, 720);

  const roadGeometry = createRibbonGeometry(curve, roadWidth, 520, 0.03);
  const road = new THREE.Mesh(
    roadGeometry,
    new THREE.MeshStandardMaterial({ color: 0x2a2e33, roughness: 0.65, metalness: 0.03 }),
  );
  road.receiveShadow = true;
  trackGroup.add(road);

  const borderMaterial = new THREE.MeshStandardMaterial({ color: 0xfff7ea, roughness: 0.55 });
  const redMaterial = new THREE.MeshStandardMaterial({ color: 0xdc2430, roughness: 0.55 });
  addTrackLines(trackGroup, curve, roadWidth, borderMaterial, redMaterial);
  addStartGate(trackGroup, curve, roadWidth);
  addPitStop(trackGroup, curve, track.pit, roadWidth);
}

function createTrackSamples(path, count) {
  return Array.from({ length: count }, (_, index) => {
    const t = index / count;
    const center = path.getPointAt(t);
    const tangent = path.getTangentAt(t).normalize();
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
    vertices.push(left.x, left.y + lift, left.z, right.x, right.y + lift, right.z);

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
  for (let i = 0; i < 130; i += 1) {
    const t = i / 130;
    const center = path.getPointAt(t);
    const tangent = path.getTangentAt(t).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    [-1, 1].forEach((side) => {
      const marker = new THREE.Mesh(markerGeometry, i % 2 === 0 ? white : red);
      marker.position.copy(center).addScaledVector(normal, side * (width / 2 + 0.45));
      marker.position.y += 0.15;
      marker.rotation.y = Math.atan2(tangent.x, tangent.z);
      group.add(marker);
    });
  }
}

function addStartGate(group, path, width) {
  const start = path.getPointAt(0);
  const tangent = path.getTangentAt(0).normalize();
  const gate = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(width + 6, 0.18, 1.2), material);
  bar.position.y = 0.18;
  gate.add(bar);
  gate.position.copy(start);
  gate.position.y += 0.18;
  gate.rotation.y = Math.atan2(tangent.x, tangent.z) + Math.PI / 2;
  group.add(gate);
}

function addPitStop(group, path, pitT, width) {
  const center = path.getPointAt(pitT);
  const tangent = path.getTangentAt(pitT).normalize();
  const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
  const pit = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.16, 18),
    new THREE.MeshStandardMaterial({ color: 0x28d97a, emissive: 0x073b20, roughness: 0.5 }),
  );
  pit.position.copy(center).addScaledVector(normal, width / 2 + 4.5);
  pit.position.y += 0.1;
  pit.rotation.y = Math.atan2(tangent.x, tangent.z);
  group.add(pit);
}

function buildCar(config) {
  if (car) scene.remove(car);
  car = createCarModel(config, 1);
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

function startRace(mode) {
  if (!ownsSelectedCar()) {
    showMessage("Сначала купи эту машину или выбери бесплатную Aramco.");
    return;
  }

  if (mode === "tournament" && tournamentCooldownLeft() > 0) {
    showMessage(`Турнир будет доступен через ${formatCooldown(tournamentCooldownLeft())}.`);
    return;
  }

  state = createInitialState();
  state.mode = mode;
  state.running = true;
  if (mode === "tournament") {
    save.lastTournamentAt = Date.now();
    persistSave();
  } else {
    clearBots();
  }

  menu.classList.add("hidden");
  hideMessage();
  buildTrack(TRACKS[trackSelect.value]);
  buildCar(CARS[carSelect.value]);
  if (mode === "tournament") spawnBots();
  resetCarToStart();
  refreshUi();
}

function previewSelection() {
  buildTrack(TRACKS[trackSelect.value]);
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

function onKeyDown(event) {
  if (["KeyW", "KeyA", "KeyS", "KeyD", "Space", "Escape"].includes(event.code)) {
    event.preventDefault();
  }

  if (event.code === "Escape") {
    state.running = false;
    clearBots();
    menu.classList.remove("hidden");
    showMessage("Пауза. Можно поменять трассу, сложность, болид или режим.");
    refreshUi();
    return;
  }

  if (event.code === "KeyW") {
    const now = performance.now();
    if (now - lastWPress < 320 && state.running) {
      boostTimer = 0.9;
      showMessage("<strong>Двойное W!</strong> Ускорение включено.");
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
    updateDriving(delta);
    updateBots(delta);
  }
  updateCamera(delta);
  updateHud();
  updateTournamentInfo();
}

function updateDriving(delta) {
  const difficulty = DIFFICULTIES[difficultySelect.value];
  const track = TRACKS[trackSelect.value];
  const maxSpeed = state.health < 45 ? difficulty.topSpeed * 0.55 : difficulty.topSpeed;
  const acceleration = keys.has("KeyW") ? 25 : -7;
  const brake = keys.has("KeyS") ? 32 : 0;
  const boost = boostTimer > 0 ? 18 : 0;
  boostTimer = Math.max(0, boostTimer - delta);

  if (keys.has("KeyW")) state.startedTimer = true;
  if (state.startedTimer) state.elapsed += delta;

  state.speed += (acceleration + boost - brake) * delta;
  state.speed = THREE.MathUtils.clamp(state.speed, 0, maxSpeed);

  const turn = (keys.has("KeyA") ? 1 : 0) - (keys.has("KeyD") ? 1 : 0);
  const steeringPower = (0.7 + Math.min(state.speed / maxSpeed, 1) * 1.9) * difficulty.grip;
  if (state.speed > 1) state.heading += turn * steeringPower * delta;

  const forward = new THREE.Vector3(Math.sin(state.heading), 0, Math.cos(state.heading));
  state.position.addScaledVector(forward, state.speed * delta);

  const nearest = findNearestTrackPoint(state.position);
  state.progress = nearest.t;
  state.lateral = nearest.lateral;
  state.nearestIndex = nearest.index;
  state.position.y = nearest.center.y + 0.58;

  updateLapDistance(nearest.t);
  checkTrackLimits(nearest, difficulty);
  updatePitStop(track, delta);
  placeCar();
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

function updateLapDistance(progress) {
  if (!state.startedTimer) return;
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

function checkTrackLimits(nearest, difficulty) {
  const limit = roadWidth / 2 - 1.1;
  const offTrack = Math.abs(nearest.lateral) > limit || nearest.distance > roadWidth / 2 + 1.4;
  if (offTrack) {
    state.speed *= 0.965;
    damageCar(difficulty.crash * 0.08, "Ты выехал за край трассы. Поворачивай A и D, чтобы вернуться.");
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
  state.crashCooldown = 0.3;
}

function updatePitStop(track, delta) {
  const distanceToPit = Math.min(
    Math.abs(state.progress - track.pit),
    1 - Math.abs(state.progress - track.pit),
  );
  const inPit = distanceToPit < 0.035 && Math.abs(state.lateral) > roadWidth / 2 - 2.8;

  if (inPit && keys.has("KeyS") && state.speed < 10) {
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

  if (state.mode === "tournament") {
    finishTournament();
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
  clearBots();
  showMessage(
    `<strong>Финиш!</strong> Время ${formatTime(state.elapsed)}. ` +
      `${isRecord ? `Новый рекорд! +${reward} монет.` : "Рекорд не побит, монеты не начислены."}`,
  );
  setTimeout(() => menu.classList.remove("hidden"), 1200);
}

function finishTournament() {
  const bestBotTime = Math.min(...bots.map((bot) => bot.finishTime));
  const won = state.elapsed < bestBotTime;
  if (won) save.coins += 100;
  persistSave();
  refreshUi();
  showMessage(
    `<strong>Турнир окончен!</strong> Твоё время ${formatTime(state.elapsed)}, ` +
      `лучший бот ${formatTime(bestBotTime)}. ${won ? "Победа! +100 монет." : "Боты быстрее, монеты не начислены."}`,
  );
  setTimeout(() => menu.classList.remove("hidden"), 1400);
}

function spawnBots() {
  clearBots();
  const track = TRACKS[trackSelect.value];
  const colors = [
    { primary: 0xe9eef8, secondary: 0x222222 },
    { primary: 0xff8b20, secondary: 0x1d1d1d },
    { primary: 0x9b5cff, secondary: 0xffffff },
  ];
  bots = colors.map((config, index) => {
    const model = createCarModel(config, 0.86);
    scene.add(model);
    return {
      model,
      offset: (index - 1) * 2.6,
      progress: 0,
      finishTime: track.botBaseTime + index * 2.8 + Math.random() * 6,
    };
  });
}

function clearBots() {
  bots.forEach((bot) => scene.remove(bot.model));
  bots = [];
}

function updateBots(delta) {
  if (state.mode !== "tournament") return;
  bots.forEach((bot) => {
    bot.progress = Math.min(0.999, bot.progress + delta / bot.finishTime);
    const center = curve.getPointAt(bot.progress);
    const tangent = curve.getTangentAt(bot.progress).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    bot.model.position.copy(center).addScaledVector(normal, bot.offset);
    bot.model.position.y += 0.58;
    bot.model.rotation.y = Math.atan2(tangent.x, tangent.z);
  });
}

function resetCarToStart() {
  const start = curve.getPointAt(0);
  const tangent = curve.getTangentAt(0).normalize();
  state.position.copy(start);
  state.position.y += 0.58;
  state.heading = Math.atan2(tangent.x, tangent.z);
  state.progress = 0;
  state.progressBeforeLapCheck = 0;
  state.distanceAroundLap = 0;
  placeCar();
}

function placeCar() {
  car.position.copy(state.position);
  car.rotation.y = state.heading;
  car.rotation.z = THREE.MathUtils.clamp(-state.lateral * 0.025, -0.18, 0.18);
}

function updateCamera(delta) {
  if (!car) return;
  const forward = new THREE.Vector3(Math.sin(state.heading), 0, Math.cos(state.heading));
  const target = car.position.clone().add(new THREE.Vector3(0, 2.2, 0));
  const desired = car.position
    .clone()
    .addScaledVector(forward, -12)
    .add(new THREE.Vector3(0, 6.4, 0));
  camera.position.lerp(desired, Math.min(1, delta * 4.5));
  camera.lookAt(target);
}

function updateHud() {
  timeLabel.textContent = formatTime(state.elapsed);
  speedLabel.textContent = Math.round(state.speed * 5.2);
  healthLabel.textContent = `${Math.round(state.health)}%`;
  healthLabel.style.color = state.health < 45 ? "var(--danger)" : "var(--text)";
  modeLabel.textContent = state.mode === "tournament" ? "Турнир" : "Один круг";
}

function refreshUi() {
  coinsLabel.textContent = save.coins;
  updateRecordLabel();
  updateCarSelect();
  updateShopInfo();
  updateTournamentInfo();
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
}

function updateTournamentInfo() {
  const left = tournamentCooldownLeft();
  tournamentInfo.textContent =
    left > 0
      ? `Турнир снова доступен через ${formatCooldown(left)}.`
      : "Турнир доступен: победа над ботами даёт 100 монет.";
  if (!state.running) tournamentButton.disabled = !ownsSelectedCar() || left > 0;
}

function ownsSelectedCar() {
  return save.ownedCars.includes(carSelect.value);
}

function tournamentCooldownLeft() {
  return Math.max(0, save.lastTournamentAt + TOURNAMENT_COOLDOWN_MS - Date.now());
}

function recordKey() {
  return `${trackSelect.value}:${difficultySelect.value}:${carSelect.value}`;
}

function showMessage(html) {
  message.innerHTML = html;
  message.classList.remove("hidden");
  clearTimeout(showMessage.timeout);
  showMessage.timeout = setTimeout(hideMessage, 3200);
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
  const nextSave = {
    coins: Number.isFinite(rawSave.coins) ? rawSave.coins : 0,
    records: rawSave.records && typeof rawSave.records === "object" ? rawSave.records : {},
    ownedCars: Array.isArray(rawSave.ownedCars) ? rawSave.ownedCars : ["aramco"],
    lastTournamentAt: Number.isFinite(rawSave.lastTournamentAt) ? rawSave.lastTournamentAt : 0,
  };
  if (!nextSave.ownedCars.includes("aramco")) nextSave.ownedCars.push("aramco");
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
