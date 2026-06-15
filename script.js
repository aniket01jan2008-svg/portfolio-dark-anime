const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const staticPreview = new URLSearchParams(location.search).has("static");
const noCanvasPreview = new URLSearchParams(location.search).has("nocanvas");
const canvas = document.querySelector("#world");
const progress = document.querySelector(".progress span");
const cursor = document.querySelector(".cursor");
const toast = document.querySelector(".toast");
const forgeWord = document.querySelector("#forge-word");
const forgeWords = ["Focus", "Discipline", "Logic", "Creation"];
let forgeIndex = 0;

if (window.lucide) window.lucide.createIcons();

const reveals = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add("visible");
  });
}, { threshold: 0.16 });
reveals.forEach((item) => observer.observe(item));

window.addEventListener("pointermove", (event) => {
  cursor.style.left = `${event.clientX}px`;
  cursor.style.top = `${event.clientY}px`;
});

document.querySelectorAll(".magnetic").forEach((item) => {
  item.addEventListener("pointermove", (event) => {
    if (reducedMotion) return;
    const box = item.getBoundingClientRect();
    item.style.transform = `translate(${(event.clientX - box.left - box.width / 2) * .12}px, ${(event.clientY - box.top - box.height / 2) * .12}px)`;
  });
  item.addEventListener("pointerleave", () => { item.style.transform = ""; });
});

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      toast.textContent = "Email copied";
    } catch {
      toast.textContent = button.dataset.copy;
    }
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 1800);
  });
});

function updateProgress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const ratio = max > 0 ? scrollY / max : 0;
  progress.style.height = `${ratio * 100}%`;
}
window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

if (!reducedMotion) {
  setInterval(() => {
    forgeWord.classList.add("swap");
    setTimeout(() => {
      forgeIndex = (forgeIndex + 1) % forgeWords.length;
      forgeWord.textContent = forgeWords[forgeIndex];
      forgeWord.classList.remove("swap");
    }, 210);
  }, 1700);
}

if (!window.THREE) {
  canvas.style.display = "none";
} else {
  if (noCanvasPreview) canvas.style.display = "none";
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x030303, 0.035);

  const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 150);
  camera.position.set(0, 1.2, 11);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene.add(new THREE.AmbientLight(0x314058, 0.7));
  const redLight = new THREE.PointLight(0xff1749, 45, 38);
  redLight.position.set(-4, 3, 4);
  scene.add(redLight);
  const blueLight = new THREE.PointLight(0x43d9ff, 28, 32);
  blueLight.position.set(5, -1, -8);
  scene.add(blueLight);

  const world = new THREE.Group();
  scene.add(world);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x08080a, metalness: .8, roughness: .24 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0x9e0928, emissive: 0x520313, emissiveIntensity: 1.8, metalness: .45, roughness: .32 });
  const paleMat = new THREE.MeshStandardMaterial({ color: 0xdad6d1, emissive: 0x362d2e, emissiveIntensity: .25, roughness: .5 });

  // Reel-inspired opening: two floating katana halves align around the changing skill word.
  const forge = new THREE.Group();
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xe5e1dc,
    emissive: 0x3e1820,
    emissiveIntensity: .32,
    metalness: .92,
    roughness: .18
  });
  const bladeLeft = new THREE.Group();
  const leftBlade = new THREE.Mesh(new THREE.BoxGeometry(5.5, .085, .16), bladeMat);
  leftBlade.position.x = -2.75;
  const leftGlow = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, .018, .025),
    new THREE.MeshBasicMaterial({ color: 0xff214c })
  );
  leftGlow.position.set(-2.6, -.065, .1);
  bladeLeft.add(leftBlade, leftGlow);
  const bladeRight = new THREE.Group();
  const rightBlade = new THREE.Mesh(new THREE.BoxGeometry(5.5, .085, .16), bladeMat);
  rightBlade.position.x = 2.75;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, 2.1, 12), darkMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.x = 6.05;
  const forgeGuard = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.05, .28), redMat);
  forgeGuard.position.x = 5.35;
  bladeRight.add(rightBlade, handle, forgeGuard);
  forge.add(bladeLeft, bladeRight);
  forge.position.set(0, .8, 3);
  forge.rotation.z = -.02;
  world.add(forge);

  // A procession of torii gates creates a strong sense of depth while scrolling.
  for (let i = 0; i < 12; i++) {
    const gate = new THREE.Group();
    const z = -i * 8;
    const postGeo = new THREE.BoxGeometry(.28, 5.8, .3);
    const beamGeo = new THREE.BoxGeometry(7.2, .28, .38);
    const capGeo = new THREE.BoxGeometry(8.1, .2, .5);
    const left = new THREE.Mesh(postGeo, i % 3 === 0 ? redMat : darkMat);
    const right = left.clone();
    left.position.set(-2.8, 0, 0);
    right.position.set(2.8, 0, 0);
    gate.add(left, right);
    const beam = new THREE.Mesh(beamGeo, darkMat);
    beam.position.y = 2.1;
    const cap = new THREE.Mesh(capGeo, redMat);
    cap.position.y = 2.65;
    gate.add(beam, cap);
    gate.position.set(Math.sin(i * .8) * 1.3, -.3, z);
    gate.rotation.z = Math.sin(i * .7) * .045;
    world.add(gate);
  }

  // Moon sigil.
  const moon = new THREE.Group();
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(3.25, 96), paleMat);
  const moonRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.55, .055, 12, 120),
    new THREE.MeshBasicMaterial({ color: 0xff214c, transparent: true, opacity: .8 })
  );
  moon.add(moonDisc, moonRing);
  for (let i = 0; i < 8; i++) {
    const mark = new THREE.Mesh(new THREE.BoxGeometry(.035, .9, .035), redMat);
    mark.position.set(Math.cos(i * Math.PI / 4) * 2.5, Math.sin(i * Math.PI / 4) * 2.5, .06);
    mark.rotation.z = -i * Math.PI / 4;
    moon.add(mark);
  }
  moon.position.set(3.8, 1.2, -18);
  world.add(moon);

  // Large abstract katana crossing the final chapters.
  const sword = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(.18, 10, .08), paleMat);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(1.4, .18, .2), redMat);
  guard.position.y = -4;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, 2.6, 10), darkMat);
  grip.position.y = -5.3;
  sword.add(blade, guard, grip);
  sword.position.set(-4, 0, -40);
  sword.rotation.z = -.62;
  world.add(sword);

  // Floating glass and metal shards.
  const shards = new THREE.Group();
  for (let i = 0; i < 100; i++) {
    const geometry = new THREE.TetrahedronGeometry(Math.random() * .22 + .05);
    const material = i % 6 === 0 ? redMat : darkMat;
    const shard = new THREE.Mesh(geometry, material);
    shard.position.set((Math.random() - .5) * 15, (Math.random() - .5) * 10, -Math.random() * 75 + 5);
    shard.rotation.set(Math.random() * 5, Math.random() * 5, Math.random() * 5);
    shard.userData.speed = Math.random() * .012 + .003;
    shards.add(shard);
  }
  world.add(shards);

  // Energy trail through the corridor.
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3, -2, 7),
    new THREE.Vector3(2, 1, -8),
    new THREE.Vector3(-2, -1, -22),
    new THREE.Vector3(3, .5, -38),
    new THREE.Vector3(0, -1, -58)
  ]);
  const trail = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 160, .025, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xff1f48, transparent: true, opacity: .85 })
  );
  world.add(trail);

  const pointer = { x: 0, y: 0 };
  window.addEventListener("pointermove", (event) => {
    pointer.x = (event.clientX / innerWidth - .5) * 2;
    pointer.y = (event.clientY / innerHeight - .5) * 2;
  });

  let targetScroll = 0;
  let smoothScroll = 0;
  function scrollRatio() {
    const max = document.documentElement.scrollHeight - innerHeight;
    return max > 0 ? scrollY / max : 0;
  }
  window.addEventListener("scroll", () => { targetScroll = scrollRatio(); }, { passive: true });

  const clock = new THREE.Clock();
  function render() {
    const t = clock.getElapsedTime();
    smoothScroll += (targetScroll - smoothScroll) * .045;
    const travel = smoothScroll * 58;

    camera.position.z = 11 - travel;
    camera.position.x += ((Math.sin(smoothScroll * Math.PI * 4) * 1.15 + pointer.x * .28) - camera.position.x) * .035;
    camera.position.y += ((1.2 + Math.cos(smoothScroll * Math.PI * 3) * .55 - pointer.y * .2) - camera.position.y) * .035;
    camera.rotation.z = Math.sin(smoothScroll * Math.PI * 5) * .018;
    canvas.dataset.cameraZ = camera.position.z.toFixed(2);

    const forgeExit = Math.min(1, smoothScroll * 9);
    bladeLeft.position.x = -1.5 - forgeExit * 8 + pointer.x * .28;
    bladeRight.position.x = 1.5 + forgeExit * 8 + pointer.x * .28;
    bladeLeft.rotation.z = Math.sin(t * .45) * .018 - forgeExit * .16;
    bladeRight.rotation.z = -Math.sin(t * .45) * .018 + forgeExit * .16;
    forge.rotation.y = pointer.x * .08;
    forge.rotation.x = -pointer.y * .05;
    forge.visible = smoothScroll < .22;

    moon.rotation.z = t * .08;
    moonRing.rotation.z = -t * .16;
    sword.rotation.y = Math.sin(t * .35) * .16;
    shards.children.forEach((shard, index) => {
      shard.rotation.x += shard.userData.speed;
      shard.rotation.y += shard.userData.speed * .7;
      shard.position.y += Math.sin(t * .7 + index) * .0008;
    });
    redLight.position.z = camera.position.z + 3;
    blueLight.position.z = camera.position.z - 9;
    renderer.render(scene, camera);
    if (staticPreview) {
      const gl = renderer.getContext();
      const sample = new Uint8Array(4);
      let litSamples = 0;
      for (let x = 1; x < 6; x++) {
        for (let y = 1; y < 4; y++) {
          gl.readPixels(
            Math.floor(renderer.domElement.width * x / 6),
            Math.floor(renderer.domElement.height * y / 4),
            1,
            1,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            sample
          );
          if (sample[0] + sample[1] + sample[2] > 12) litSamples++;
        }
      }
      canvas.dataset.nonblank = String(litSamples > 0);
      canvas.dataset.litSamples = String(litSamples);
    }
    if (!staticPreview) requestAnimationFrame(render);
  }
  render();

  window.addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  });
}

function makePanelTexture(title, subtitle, accent = "#ff284f") {
  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = 640;
  textureCanvas.height = 360;
  const textureContext = textureCanvas.getContext("2d");
  const gradient = textureContext.createLinearGradient(0, 0, 640, 360);
  gradient.addColorStop(0, "#0d0d13");
  gradient.addColorStop(1, "#030305");
  textureContext.fillStyle = gradient;
  textureContext.fillRect(0, 0, 640, 360);
  textureContext.strokeStyle = accent;
  textureContext.lineWidth = 5;
  textureContext.strokeRect(3, 3, 634, 354);
  textureContext.fillStyle = accent;
  textureContext.fillRect(36, 42, 86, 6);
  textureContext.fillStyle = "#f7f2ec";
  textureContext.font = "800 52px Inter, sans-serif";
  textureContext.fillText(title, 36, 135);
  textureContext.fillStyle = "#a9a5a2";
  textureContext.font = "500 24px Inter, sans-serif";
  textureContext.fillText(subtitle, 36, 182);
  textureContext.fillStyle = "rgba(255,255,255,.08)";
  for (let row = 0; row < 3; row++) {
    textureContext.fillRect(36, 222 + row * 34, 430 - row * 55, 12);
  }
  textureContext.fillStyle = accent;
  textureContext.beginPath();
  textureContext.arc(565, 75, 23, 0, Math.PI * 2);
  textureContext.fill();
  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function initProjectPortal() {
  if (!window.THREE) return;
  const portal = document.querySelector("#career-portal");
  const portalCanvas = document.querySelector("#project-world");
  if (!portal || !portalCanvas) return;

  const portalScene = new THREE.Scene();
  portalScene.fog = new THREE.FogExp2(0x020204, .075);
  const portalCamera = new THREE.PerspectiveCamera(42, 16 / 9, .1, 70);
  portalCamera.position.set(0, 1.05, 9.15);

  const portalRenderer = new THREE.WebGLRenderer({ canvas: portalCanvas, antialias: true, alpha: true });
  portalRenderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  portalRenderer.outputColorSpace = THREE.SRGBColorSpace;
  portalRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  portalRenderer.toneMappingExposure = 1.25;

  const portalWorld = new THREE.Group();
  portalScene.add(portalWorld);
  portalScene.add(new THREE.AmbientLight(0x26334d, 1.1));
  const portalRed = new THREE.PointLight(0xff1648, 35, 26);
  portalRed.position.set(-3, 4, 4);
  portalScene.add(portalRed);
  const portalBlue = new THREE.PointLight(0x41d9ff, 18, 20);
  portalBlue.position.set(4, 0, 1);
  portalScene.add(portalBlue);

  const portalDark = new THREE.MeshStandardMaterial({ color: 0x08080b, metalness: .88, roughness: .2 });
  const portalCrimson = new THREE.MeshStandardMaterial({
    color: 0xa8072d,
    emissive: 0x620019,
    emissiveIntensity: 2,
    metalness: .55,
    roughness: .24
  });

  // Cyber torii portal.
  const torii = new THREE.Group();
  const portalPostGeo = new THREE.BoxGeometry(.28, 5.3, .32);
  [-2.75, 2.75].forEach((x) => {
    const post = new THREE.Mesh(portalPostGeo, portalCrimson);
    post.position.set(x, .15, 0);
    torii.add(post);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(.75, .16, .75), portalDark);
    foot.position.set(x, -2.52, 0);
    torii.add(foot);
  });
  const portalBeam = new THREE.Mesh(new THREE.BoxGeometry(6.7, .32, .38), portalDark);
  portalBeam.position.y = 2.1;
  const portalCap = new THREE.Mesh(new THREE.BoxGeometry(7.6, .2, .48), portalCrimson);
  portalCap.position.y = 2.65;
  torii.add(portalBeam, portalCap);
  torii.position.z = -1.5;
  portalWorld.add(torii);

  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, .045, 12, 100),
    new THREE.MeshBasicMaterial({ color: 0xff2450, transparent: true, opacity: .8 })
  );
  portalRing.position.set(0, .3, -1.2);
  portalWorld.add(portalRing);

  // Laptop with animated opening lid.
  const laptop = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.1, .18, 2.5), portalDark);
  base.rotation.x = -.08;
  laptop.add(base);
  const keys = new THREE.Mesh(
    new THREE.PlaneGeometry(3.35, 1.55),
    new THREE.MeshBasicMaterial({ color: 0x24121a, wireframe: true, transparent: true, opacity: .42 })
  );
  keys.rotation.x = -Math.PI / 2 - .08;
  keys.position.set(0, .11, -.05);
  laptop.add(keys);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, .04, -1.12);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(4.15, 2.65, .16), portalDark);
  lid.position.y = 1.32;
  lidPivot.add(lid);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.75, 2.25),
    new THREE.MeshBasicMaterial({ map: makePanelTexture("CAREER HUB", "Profiles. Progress. Projects."), toneMapped: false })
  );
  screen.position.set(0, 1.32, .086);
  lidPivot.add(screen);
  laptop.add(lidPivot);
  laptop.position.set(0, -1.25, 1);
  laptop.rotation.y = -.05;
  portalWorld.add(laptop);

  // Orbiting profile panels.
  const panelData = [
    ["GITHUB", "Projects & repositories", "#ff284f"],
    ["LEETCODE", "50+ solved problems", "#f7b733"],
    ["LINKEDIN", "Professional profile", "#43d9ff"]
  ];
  const floatingPanels = panelData.map(([title, subtitle, accent], index) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.25, 1.27),
      new THREE.MeshBasicMaterial({
        map: makePanelTexture(title, subtitle, accent),
        transparent: true,
        opacity: .92,
        side: THREE.DoubleSide,
        toneMapped: false
      })
    );
    panel.userData.angle = index * Math.PI * 2 / panelData.length;
    portalWorld.add(panel);
    return panel;
  });

  // Katana used as the reveal slash.
  const portalKatana = new THREE.Group();
  const portalBlade = new THREE.Mesh(
    new THREE.BoxGeometry(.12, 8.2, .08),
    new THREE.MeshStandardMaterial({ color: 0xf2eee8, emissive: 0x4b141d, metalness: 1, roughness: .1 })
  );
  const portalGuard = new THREE.Mesh(new THREE.BoxGeometry(1.05, .13, .24), portalCrimson);
  portalGuard.position.y = -3.4;
  const portalGrip = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1.7, 10), portalDark);
  portalGrip.position.y = -4.3;
  portalKatana.add(portalBlade, portalGuard, portalGrip);
  portalKatana.position.set(-8, 0, 4);
  portalKatana.rotation.z = -1.1;
  portalWorld.add(portalKatana);

  const sparks = new THREE.Group();
  for (let index = 0; index < 54; index++) {
    const spark = new THREE.Mesh(
      new THREE.TetrahedronGeometry(Math.random() * .07 + .02),
      new THREE.MeshBasicMaterial({ color: index % 5 === 0 ? 0x56e5ff : 0xff244d })
    );
    spark.position.set((Math.random() - .5) * 8, (Math.random() - .5) * 5, (Math.random() - .5) * 5);
    spark.userData.speed = Math.random() * .015 + .003;
    sparks.add(spark);
  }
  portalWorld.add(sparks);

  const portalPointer = { x: 0, y: 0 };
  let portalVisible = false;
  let revealProgress = 0;
  portal.addEventListener("pointermove", (event) => {
    const rect = portal.getBoundingClientRect();
    portalPointer.x = (event.clientX - rect.left) / rect.width * 2 - 1;
    portalPointer.y = (event.clientY - rect.top) / rect.height * 2 - 1;
    portal.classList.add("active");
  });
  portal.addEventListener("pointerleave", () => {
    portalPointer.x = 0;
    portalPointer.y = 0;
    portal.classList.remove("active");
  });
  new IntersectionObserver(([entry]) => {
    portalVisible = entry.isIntersecting;
  }, { threshold: .18 }).observe(portal);

  function sizePortal() {
    const rect = portal.getBoundingClientRect();
    portalRenderer.setSize(rect.width, rect.height, false);
    portalCamera.aspect = rect.width / rect.height;
    portalCamera.updateProjectionMatrix();
  }
  sizePortal();
  window.addEventListener("resize", sizePortal);

  const portalClock = new THREE.Clock();
  function renderPortal() {
    const time = portalClock.getElapsedTime();
    if (portalVisible) revealProgress += (1 - revealProgress) * .035;

    portalKatana.position.x = -8 + revealProgress * 12.5;
    portalKatana.rotation.z = -1.1 + revealProgress * .58;
    lidPivot.rotation.x = -Math.PI / 2.25 * revealProgress;
    laptop.rotation.y += ((portalPointer.x * .18) - laptop.rotation.y) * .04;
    laptop.rotation.x += ((-portalPointer.y * .08) - laptop.rotation.x) * .04;
    torii.rotation.y += ((portalPointer.x * .05) - torii.rotation.y) * .035;
    portalRing.rotation.z = time * .14;

    floatingPanels.forEach((panel, index) => {
      const angle = panel.userData.angle + time * .22;
    panel.position.set(Math.cos(angle) * 3.55, .3 + Math.sin(angle * 1.5) * 1.15, -.75 + Math.sin(angle) * 1.05);
      panel.rotation.y = -angle + Math.PI / 2;
      panel.material.opacity = .55 + Math.max(0, Math.sin(angle)) * .4;
    });

    sparks.children.forEach((spark, index) => {
      spark.rotation.x += spark.userData.speed;
      spark.rotation.y += spark.userData.speed;
      spark.position.y += Math.sin(time + index) * .0015;
    });
    portalRed.position.x = Math.sin(time * .7) * 3;
    portalRenderer.render(portalScene, portalCamera);
    requestAnimationFrame(renderPortal);
  }
  renderPortal();
  portal.querySelector(".portal-loading")?.remove();
}

initProjectPortal();

function makeTradingPanelTexture(title, value, detail, accent) {
  const panelCanvas = document.createElement("canvas");
  panelCanvas.width = 560;
  panelCanvas.height = 300;
  const panelContext = panelCanvas.getContext("2d");
  panelContext.fillStyle = "#07090d";
  panelContext.fillRect(0, 0, 560, 300);
  panelContext.strokeStyle = accent;
  panelContext.lineWidth = 4;
  panelContext.strokeRect(2, 2, 556, 296);
  panelContext.fillStyle = accent;
  panelContext.fillRect(28, 28, 62, 5);
  panelContext.fillStyle = "#a9adb5";
  panelContext.font = "800 23px Inter, sans-serif";
  panelContext.fillText(title, 28, 78);
  panelContext.fillStyle = "#f7f4ef";
  panelContext.font = "800 54px Inter, sans-serif";
  panelContext.fillText(value, 28, 154);
  panelContext.fillStyle = accent;
  panelContext.font = "700 22px Inter, sans-serif";
  panelContext.fillText(detail, 28, 198);
  panelContext.strokeStyle = "rgba(255,255,255,.11)";
  panelContext.lineWidth = 2;
  panelContext.beginPath();
  for (let x = 28; x < 520; x += 18) {
    const y = 255 - Math.sin(x * .045) * 13 - Math.sin(x * .013) * 18;
    if (x === 28) panelContext.moveTo(x, y);
    else panelContext.lineTo(x, y);
  }
  panelContext.stroke();
  const panelTexture = new THREE.CanvasTexture(panelCanvas);
  panelTexture.colorSpace = THREE.SRGBColorSpace;
  return panelTexture;
}

function initTradeTerminal() {
  if (!window.THREE) return;
  const terminal = document.querySelector("#trade-terminal");
  const tradeCanvas = document.querySelector("#trade-world");
  if (!terminal || !tradeCanvas) return;

  const tradeScene = new THREE.Scene();
  tradeScene.fog = new THREE.FogExp2(0x020304, .052);
  const tradeCamera = new THREE.PerspectiveCamera(40, 16 / 9, .1, 80);
  tradeCamera.position.set(.35, 4.65, 12.7);
  tradeCamera.lookAt(0, .25, -2.4);

  const tradeRenderer = new THREE.WebGLRenderer({ canvas: tradeCanvas, antialias: true, alpha: true });
  tradeRenderer.setPixelRatio(Math.min(devicePixelRatio, 1.35));
  tradeRenderer.outputColorSpace = THREE.SRGBColorSpace;
  tradeRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  tradeRenderer.toneMappingExposure = 1.25;

  const tradeWorld = new THREE.Group();
  tradeScene.add(tradeWorld);
  tradeScene.add(new THREE.AmbientLight(0x283449, .9));
  const tradeRedLight = new THREE.PointLight(0xff194a, 28, 25);
  tradeRedLight.position.set(-4, 4, 3);
  tradeScene.add(tradeRedLight);
  const tradeGreenLight = new THREE.PointLight(0x32df91, 22, 22);
  tradeGreenLight.position.set(4, 2, -1);
  tradeScene.add(tradeGreenLight);

  const stage = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, .28, 8.8),
    new THREE.MeshStandardMaterial({
      color: 0x06080b,
      metalness: .75,
      roughness: .28
    })
  );
  stage.position.set(0, -2.28, -2.9);
  tradeWorld.add(stage);

  const stageEdge = new THREE.Mesh(
    new THREE.BoxGeometry(14.65, .07, 8.95),
    new THREE.MeshBasicMaterial({ color: 0x45101f, transparent: true, opacity: .9 })
  );
  stageEdge.position.set(0, -2.1, -2.9);
  tradeWorld.add(stageEdge);

  const grid = new THREE.GridHelper(14, 18, 0x8f1934, 0x20232d);
  grid.position.y = -2.055;
  grid.position.z = -2.8;
  tradeWorld.add(grid);

  const horizonGrid = new THREE.GridHelper(17, 18, 0x18382d, 0x161b21);
  horizonGrid.rotation.x = Math.PI / 2;
  horizonGrid.position.set(0, .15, -6.25);
  tradeWorld.add(horizonGrid);

  const candleGroup = new THREE.Group();
  const candleValues = [
    [1.2, 2.1, 0], [1.7, 2.6, 1], [1.3, 2.8, 0], [2.1, 3.5, 1],
    [2.8, 4.2, 1], [2.4, 3.7, 0], [3.1, 4.8, 1], [3.8, 5.4, 1],
    [3.2, 5.2, 0], [4.1, 5.9, 1], [4.8, 6.5, 1], [4.35, 6.1, 0],
    [5.1, 7.2, 1], [5.9, 7.8, 1], [5.45, 7.25, 0], [6.2, 8.4, 1],
    [7.05, 9.1, 1], [6.6, 8.65, 0], [7.4, 9.8, 1], [8.15, 10.4, 1]
  ];
  const volumeGroup = new THREE.Group();
  candleValues.forEach(([open, close, bullish], index) => {
    const color = bullish ? 0x32df91 : 0xff315e;
    const height = Math.abs(close - open) + .3;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(.32, height, .32),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: .7,
        metalness: .42,
        roughness: .25
      })
    );
    body.position.set((index - 9.5) * .61, (open + close) * .33 - 2.2, -2.1);
    const wick = new THREE.Mesh(
      new THREE.CylinderGeometry(.025, .025, height + .9, 6),
      new THREE.MeshBasicMaterial({ color })
    );
    wick.position.copy(body.position);
    body.userData.baseY = body.position.y;
    body.userData.index = index;
    candleGroup.add(wick, body);

    const volumeHeight = .18 + ((index * 17) % 11) * .055;
    const volume = new THREE.Mesh(
      new THREE.BoxGeometry(.34, volumeHeight, .54),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: .25,
        transparent: true,
        opacity: .42,
        roughness: .4
      })
    );
    volume.position.set((index - 9.5) * .61, -1.94 + volumeHeight / 2, -.75);
    volumeGroup.add(volume);
  });
  tradeWorld.add(candleGroup, volumeGroup);

  const chartPoints = candleValues.map(([open, close], index) =>
    new THREE.Vector3((index - 9.5) * .61, Math.max(open, close) * .33 - 1.62, -1.93)
  );
  const priceCurve = new THREE.CatmullRomCurve3(chartPoints);
  const priceLine = new THREE.Mesh(
    new THREE.TubeGeometry(priceCurve, 100, .045, 6, false),
    new THREE.MeshBasicMaterial({ color: 0xf5eee9, transparent: true, opacity: .9 })
  );
  tradeWorld.add(priceLine);

  const priceGlow = new THREE.Mesh(
    new THREE.TubeGeometry(priceCurve, 100, .11, 6, false),
    new THREE.MeshBasicMaterial({
      color: 0xff315e,
      transparent: true,
      opacity: .1,
      depthWrite: false
    })
  );
  tradeWorld.add(priceGlow);

  // AI core and orbital prediction rings.
  const aiCore = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(.75, 2),
    new THREE.MeshStandardMaterial({
      color: 0x10070c,
      emissive: 0xff1748,
      emissiveIntensity: 2.2,
      wireframe: true
    })
  );
  aiCore.add(core);
  [1.05, 1.35, 1.65].forEach((radius, index) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, .018, 8, 70),
      new THREE.MeshBasicMaterial({
        color: index === 1 ? 0x32df91 : 0xff2852,
        transparent: true,
        opacity: .6
      })
    );
    ring.rotation.set(index * .65, index * .8, index * .3);
    ring.userData.speed = .15 + index * .07;
    aiCore.add(ring);
  });
  aiCore.position.set(4.15, 1.55, -1.25);
  tradeWorld.add(aiCore);

  const tradePanels = [
    ["SIGNAL", "BUY", "84% confidence", "#32df91"],
    ["RISK", "1.8%", "within daily limit", "#ff315e"],
    ["SHARPE", "1.92", "backtest result", "#60d8ff"]
  ].map(([title, value, detail, accent], index) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 1.28),
      new THREE.MeshBasicMaterial({
        map: makeTradingPanelTexture(title, value, detail, accent),
        transparent: true,
        opacity: .9,
        side: THREE.DoubleSide,
        toneMapped: false
      })
    );
    panel.position.set(-4.55 + index * .42, 2.2 - index * 1.18, -1.15 - index * .72);
    panel.rotation.y = .24;
    panel.userData.originY = panel.position.y;
    panel.userData.index = index;
    tradeWorld.add(panel);
    return panel;
  });

  const signalArrow = new THREE.Group();
  const arrowStem = new THREE.Mesh(
    new THREE.CylinderGeometry(.05, .05, 2.2, 8),
    new THREE.MeshBasicMaterial({ color: 0x32df91 })
  );
  const arrowHead = new THREE.Mesh(
    new THREE.ConeGeometry(.22, .55, 8),
    new THREE.MeshBasicMaterial({ color: 0x32df91 })
  );
  arrowHead.position.y = 1.33;
  signalArrow.add(arrowStem, arrowHead);
  signalArrow.position.set(1.65, 1.18, -1.3);
  signalArrow.rotation.z = -.55;
  tradeWorld.add(signalArrow);

  const marketParticles = new THREE.Group();
  for (let index = 0; index < 42; index++) {
    const dot = new THREE.Mesh(
      new THREE.BoxGeometry(.025, .025, .025),
      new THREE.MeshBasicMaterial({ color: index % 7 === 0 ? 0x32df91 : 0xff315e })
    );
    dot.position.set((Math.random() - .5) * 13, (Math.random() - .5) * 7, -Math.random() * 8);
    dot.userData.speed = Math.random() * .015 + .004;
    marketParticles.add(dot);
  }
  tradeWorld.add(marketParticles);

  const tickerRail = new THREE.Group();
  const tickerLabels = [
    ["NIFTY 50", "+0.84%", 0x32df91],
    ["BANKNIFTY", "-0.21%", 0xff315e],
    ["RELIANCE", "+1.84%", 0x32df91]
  ];
  tickerLabels.forEach(([name, move, color], index) => {
    const texture = makeTradingPanelTexture(name, move, "LIVE MARKET", `#${color.toString(16).padStart(6, "0")}`);
    const ticker = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.02),
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: .72,
        side: THREE.DoubleSide,
        toneMapped: false
      })
    );
    ticker.position.set(-2.15 + index * 2.2, 3.02, -4.75);
    ticker.rotation.x = -.08;
    ticker.userData.startX = ticker.position.x;
    tickerRail.add(ticker);
  });
  tradeWorld.add(tickerRail);

  const tradePointer = { x: 0, y: 0 };
  let tradeVisible = false;
  terminal.addEventListener("pointermove", (event) => {
    const rect = terminal.getBoundingClientRect();
    tradePointer.x = (event.clientX - rect.left) / rect.width * 2 - 1;
    tradePointer.y = (event.clientY - rect.top) / rect.height * 2 - 1;
    terminal.classList.add("active");
  });
  terminal.addEventListener("pointerleave", () => {
    tradePointer.x = 0;
    tradePointer.y = 0;
    terminal.classList.remove("active");
  });
  new IntersectionObserver(([entry]) => {
    tradeVisible = entry.isIntersecting;
  }, { threshold: .12 }).observe(terminal);

  function sizeTradeTerminal() {
    const rect = terminal.getBoundingClientRect();
    tradeRenderer.setSize(rect.width, rect.height, false);
    tradeCamera.aspect = rect.width / rect.height;
    tradeCamera.updateProjectionMatrix();
  }
  sizeTradeTerminal();
  window.addEventListener("resize", sizeTradeTerminal);

  const priceElement = document.querySelector("#trade-price");
  const changeElement = document.querySelector("#trade-change");
  const tradeClock = new THREE.Clock();
  function renderTradeTerminal() {
    const time = tradeClock.getElapsedTime();
    tradeCamera.position.x += ((.35 + tradePointer.x * .82) - tradeCamera.position.x) * .025;
    tradeCamera.position.y += ((4.65 - tradePointer.y * .38) - tradeCamera.position.y) * .025;
    tradeCamera.lookAt(tradePointer.x * .18, .18 - tradePointer.y * .06, -2.35);
    aiCore.rotation.x = time * .17;
    aiCore.rotation.y = time * .28;
    core.scale.setScalar(1 + Math.sin(time * 2.2) * .07);
    aiCore.children.slice(1).forEach((ring) => {
      ring.rotation.z += ring.userData.speed * .01;
      ring.rotation.x += ring.userData.speed * .006;
    });
    tradePanels.forEach((panel) => {
      panel.position.y = panel.userData.originY + Math.sin(time * .75 + panel.userData.index) * .13;
      panel.rotation.y = .28 + tradePointer.x * .05;
    });
    candleGroup.children.forEach((candle, index) => {
      if (candle.userData.baseY !== undefined) {
        candle.position.y = candle.userData.baseY + Math.sin(time * 1.4 + candle.userData.index * .45) * .035;
      }
    });
    signalArrow.position.y = 1.25 + Math.sin(time * 2) * .15;
    tickerRail.children.forEach((ticker, index) => {
      ticker.position.y = 3.02 + Math.sin(time * .55 + index) * .045;
      ticker.rotation.y = tradePointer.x * .025;
    });
    marketParticles.children.forEach((particle, index) => {
      particle.position.y += particle.userData.speed;
      particle.rotation.z += .02;
      if (particle.position.y > 4) particle.position.y = -3.5;
      particle.position.x += Math.sin(time + index) * .0008;
    });
    tradeRedLight.position.x = Math.sin(time * .6) * 4;
    tradeGreenLight.position.y = 2 + Math.cos(time * .8);
    priceGlow.material.opacity = .075 + Math.sin(time * 1.8) * .025;

    if (tradeVisible && priceElement && changeElement) {
      const price = 2946.8 + Math.sin(time * .72) * 18.4 + Math.sin(time * 1.9) * 4.7;
      const change = 1.84 + Math.sin(time * .55) * .38;
      priceElement.textContent = `₹${price.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      changeElement.textContent = `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`;
    }
    tradeRenderer.render(tradeScene, tradeCamera);
    if (!reducedMotion) requestAnimationFrame(renderTradeTerminal);
  }
  renderTradeTerminal();
}

initTradeTerminal();
