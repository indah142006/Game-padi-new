/* =========================================================
   CHIBI FARM ADVENTURE – Three.js 3D Pastel Chibi World
   ========================================================= */

window.World3D = (function () {
  let scene, camera, renderer;
  let hemiLight, dirLight, ambientLight, crystalLight;
  let hana, piko, kakekTani, putriPadi, crystalGroup, crystalMesh, crystalRing;
  let envGroup, swayObjects = [], floatingLeaves = [], starParticles = [], wasteMist = [];
  let clock = new THREE.Clock();

  // Camera & character animation state
  let mode = 'opening'; // 'opening' | 'menu' | 'map' | 'quiz' | 'boss'
  let openingTime = 0;
  let hanaState = 'idle'; // 'idle' | 'walk' | 'jump' | 'think' | 'celebrate'
  let hanaStateTimer = 0;
  let hanaTargetPos = new THREE.Vector3(0, 0, 2);
  let camTargetPos = new THREE.Vector3(0, 4.5, 11);
  let camLookAt = new THREE.Vector3(0, 1.5, 0);
  let crystalRestored = false;
  let currentLevel = 1;

  function init() {
    const canvas = document.getElementById('game-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xcceeff);
    scene.fog = new THREE.FogExp2(0xdff4ff, 0.014);

    camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 180);
    camera.position.set(0, 8, 22);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;

    // Soft Pastel Anime Lighting (balanced so colors stay rich & cute)
    ambientLight = new THREE.AmbientLight(0xfff4f8, 0.48);
    scene.add(ambientLight);

    hemiLight = new THREE.HemisphereLight(0xbbe6ff, 0x9ae6b4, 0.45);
    hemiLight.position.set(0, 30, 0);
    scene.add(hemiLight);

    dirLight = new THREE.DirectionalLight(0xfff3d6, 0.68);
    dirLight.position.set(14, 24, 16);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 70;
    const d = 22;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    // Base Ground & World
    buildBaseWorld();
    envGroup = new THREE.Group();
    scene.add(envGroup);

    // Create Consistent Chibi Characters
    hana = createChibiHana();
    hana.position.set(-4, 0, 4);
    scene.add(hana);

    piko = createPiko();
    piko.position.set(-2.5, 0, 4.5);
    scene.add(piko);

    kakekTani = createKakekTani();
    kakekTani.position.set(3.2, 0, 1.5);
    scene.add(kakekTani);

    putriPadi = createPutriPadi();
    putriPadi.position.set(0, 1.2, -7.5);
    scene.add(putriPadi);

    // Crystal of Rice Life
    crystalGroup = createCrystal();
    crystalGroup.position.set(0, 0, -9);
    scene.add(crystalGroup);

    // Floating Leaves / Petals in 3D
    createFloatingLeaves();

    window.addEventListener('resize', onResize);
    animate();
  }

  function onResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function mat(color, opts = {}) {
    return new THREE.MeshToonMaterial({
      color,
      ...opts
    });
  }

  function stdMat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: 0.65,
      metalness: 0.05,
      ...opts
    });
  }

  function buildBaseWorld() {
    // Soft Mint-Green Meadow Ground
    const groundGeo = new THREE.CircleGeometry(70, 48);
    const groundMat = stdMat(0xb8f2c8);
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Gentle Cream Adventure Path
    const pathGeo = new THREE.BoxGeometry(3.6, 0.08, 36);
    const pathMesh = new THREE.Mesh(pathGeo, stdMat(0xfff1d6));
    pathMesh.position.set(0, 0.03, 0);
    pathMesh.receiveShadow = true;
    scene.add(pathMesh);

    // Sparkling Pastel River
    const riverGeo = new THREE.BoxGeometry(5, 0.09, 60);
    const riverMat = stdMat(0x8be0ff, { transparent: true, opacity: 0.85 });
    const river = new THREE.Mesh(riverGeo, riverMat);
    river.position.set(-12, 0.04, -4);
    river.rotation.y = 0.18;
    scene.add(river);

    // Cute Wooden Pastel Bridge
    const bridge = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(6, 0.25, 2.4), stdMat(0xf4c095));
    deck.position.y = 0.35;
    deck.castShadow = true;
    bridge.add(deck);
    bridge.position.set(-11.5, 0, 2);
    bridge.rotation.y = 0.18;
    scene.add(bridge);

    // Pastel Distant Mountains
    const mtColors = [0xd8b4fe, 0xbbe5ff, 0xffd1dc, 0xc8f7dc];
    const mtPositions = [
      [-28, -32, 14, 16],
      [-10, -38, 18, 22],
      [14, -36, 16, 19],
      [30, -30, 13, 15]
    ];
    mtPositions.forEach(([x, z, r, h], i) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(r, h, 16),
        stdMat(mtColors[i % mtColors.length])
      );
      cone.position.set(x, h / 2 - 0.5, z);
      scene.add(cone);
    });

    // Pastel Fluffy Clouds
    for (let i = 0; i < 8; i++) {
      const cloud = new THREE.Group();
      const cMat = stdMat(0xffffff);
      for (let j = 0; j < 3; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(1.4 + (j === 1 ? 0.5 : 0), 12, 12), cMat);
        puff.position.set((j - 1) * 1.4, j === 1 ? 0.4 : 0, 0);
        cloud.add(puff);
      }
      cloud.position.set(-24 + i * 7.5, 13 + (i % 3) * 2, -22 - (i % 2) * 8);
      scene.add(cloud);
      swayObjects.push({ mesh: cloud, type: 'cloud', baseX: cloud.position.x, speed: 0.25 + i * 0.03 });
    }

    // Background Rice Kingdom Palace
    const palace = createPalace();
    palace.position.set(0, 0, -15);
    scene.add(palace);
  }

  function createPalace() {
    const g = new THREE.Group();
    const wallMat = stdMat(0xfff5e4);
    const roofMat = stdMat(0xffb7c5);
    const trimMat = stdMat(0xd8b4fe);
    const goldMat = stdMat(0xfef08a);

    // Main Hall
    const base = new THREE.Mesh(new THREE.BoxGeometry(9, 4.5, 5), wallMat);
    base.position.y = 2.25;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    // Main Roof
    const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(5.5, 3.6, 6), roofMat);
    mainRoof.position.y = 6.2;
    mainRoof.castShadow = true;
    g.add(mainRoof);

    // Side Towers
    [-5.2, 5.2].forEach((tx) => {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 5.5, 16), wallMat);
      tower.position.set(tx, 2.75, 0.5);
      tower.castShadow = true;
      g.add(tower);

      const tRoof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 2.4, 16), trimMat);
      tRoof.position.set(tx, 6.6, 0.5);
      g.add(tRoof);

      const spire = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), goldMat);
      spire.position.set(tx, 7.9, 0.5);
      g.add(spire);
    });

    // Cute Arched Door
    const door = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.4, 16), stdMat(0xf4a261));
    door.rotation.x = Math.PI / 2;
    door.position.set(0, 1.3, 2.4);
    g.add(door);

    return g;
  }

  function createCrystal() {
    const g = new THREE.Group();

    // Pedestal
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.6, 1.1, 16), stdMat(0xfffaf0));
    ped.position.y = 0.55;
    ped.receiveShadow = true;
    g.add(ped);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.1, 8, 24), stdMat(0xd8b4fe));
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 1.1;
    g.add(trim);

    // Crystal Mesh
    const cGeo = new THREE.OctahedronGeometry(0.95, 0);
    const cMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0x334155,
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.3,
      transparent: true,
      opacity: 0.92
    });
    crystalMesh = new THREE.Mesh(cGeo, cMat);
    crystalMesh.position.y = 2.6;
    crystalMesh.scale.set(0.85, 1.35, 0.85);
    g.add(crystalMesh);

    // Orbiting Halo Ring
    crystalRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.06, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.4 })
    );
    crystalRing.position.y = 2.6;
    crystalRing.rotation.x = Math.PI / 3;
    g.add(crystalRing);

    crystalLight = new THREE.PointLight(0xfef08a, 0.4, 14);
    crystalLight.position.set(0, 2.8, 0);
    g.add(crystalLight);

    return g;
  }

  /* =========================================================
     CONSISTENT CHIBI CHARACTERS
     ========================================================= */
  function createChibiHana() {
    const g = new THREE.Group();
    const skin = stdMat(0xffe0c8);
    const hijab = stdMat(0xffb7c5);
    const hijabTrim = stdMat(0xff8da6);
    const dress = stdMat(0xfff5e4);
    const vest = stdMat(0xffb7c5);
    const bagMat = stdMat(0xf4a261);
    const bootMat = stdMat(0xd9779b);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x4a2c18 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xff8da6, transparent: true, opacity: 0.55 });

    // Body Group
    const body = new THREE.Group();
    g.add(body);

    // Torso / Cream & Pink Adventurer Dress
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 0.72, 16), dress);
    torso.position.y = 0.72;
    torso.castShadow = true;
    body.add(torso);

    const vestMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.38, 16), vest);
    vestMesh.position.y = 0.85;
    body.add(vestMesh);

    // Small Adventure Backpack
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.26), bagMat);
    bag.position.set(0, 0.78, -0.34);
    bag.castShadow = true;
    body.add(bag);

    // Arms
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.46, 10), dress);
    armL.position.set(-0.42, 0.78, 0);
    armL.rotation.z = 0.25;
    body.add(armL);

    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.46, 10), dress);
    armR.position.set(0.42, 0.78, 0);
    armR.rotation.z = -0.25;
    body.add(armR);

    // Legs & Cute Boots
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.4, 10), bootMat);
    legL.position.set(-0.16, 0.2, 0);
    legL.castShadow = true;
    g.add(legL);

    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.4, 10), bootMat);
    legR.position.set(0.16, 0.2, 0);
    legR.castShadow = true;
    g.add(legR);

    // Big Cute Chibi Head
    const head = new THREE.Group();
    head.position.y = 1.52;
    body.add(head);

    // Hijab Outer Hood (Pastel Pink)
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.54, 20, 20), hijab);
    hood.position.set(0, 0.02, -0.04);
    hood.castShadow = true;
    head.add(hood);

    // Hijab Neck Drape
    const drape = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.42, 16), hijab);
    drape.position.set(0, -0.32, 0.04);
    head.add(drape);

    // Cute Ribbon Pin on Hijab
    const ribbon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), hijabTrim);
    ribbon.position.set(0.42, 0.34, 0.2);
    head.add(ribbon);

    // Face
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.44, 20, 20), skin);
    face.position.set(0, -0.02, 0.12);
    head.add(face);

    // Big Brown Anime Eyes + Specular Highlights
    [-0.16, 0.16].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), eyeMat);
      eye.scale.set(0.9, 1.15, 0.5);
      eye.position.set(ex, -0.01, 0.52);
      head.add(eye);

      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), whiteMat);
      shine.position.set(ex + 0.025, 0.03, 0.57);
      head.add(shine);
    });

    // Rosy Cheeks
    [-0.25, 0.25].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), blushMat);
      cheek.scale.set(1.2, 0.7, 0.4);
      cheek.position.set(cx, -0.1, 0.49);
      head.add(cheek);
    });

    g.userData = { body, head, armL, armR, legL, legR };
    return g;
  }

  function createPiko() {
    const g = new THREE.Group();
    const yellow = stdMat(0xfde047);
    const orange = stdMat(0xfb923c);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x3b2314 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), yellow);
    body.position.y = 0.34;
    body.scale.set(1, 1.08, 1);
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 16), yellow);
    head.position.set(0, 0.68, 0.05);
    head.castShadow = true;
    g.add(head);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 8), orange);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.66, 0.3);
    g.add(beak);

    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
      eye.position.set(ex, 0.72, 0.26);
      g.add(eye);
    });

    const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), yellow);
    wingL.scale.set(0.5, 0.8, 1.1);
    wingL.position.set(-0.3, 0.38, 0);
    g.add(wingL);

    const wingR = wingL.clone();
    wingR.position.x = 0.3;
    g.add(wingR);

    g.userData = { wingL, wingR };
    return g;
  }

  function createKakekTani() {
    const g = new THREE.Group();
    const skin = stdMat(0xfcd5b5);
    const outfit = stdMat(0x86efac);
    const hatMat = stdMat(0xfde68a);
    const beardMat = stdMat(0xffffff);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x3b2314 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.75, 14), outfit);
    body.position.y = 0.55;
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), skin);
    head.position.y = 1.28;
    head.castShadow = true;
    g.add(head);

    // Straw Farmer Hat (Caping)
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.38, 18), hatMat);
    hat.position.y = 1.66;
    hat.castShadow = true;
    g.add(hat);

    // Mustache
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.1), beardMat);
    stache.position.set(0, 1.16, 0.38);
    g.add(stache);

    [-0.14, 0.14].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
      eye.position.set(ex, 1.32, 0.36);
      g.add(eye);
    });

    return g;
  }

  function createPutriPadi() {
    const g = new THREE.Group();
    const skin = stdMat(0xffe4d6);
    const dress = stdMat(0xd8b4fe);
    const hair = stdMat(0xfef08a);
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x5b21b6 });

    const body = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 16), dress);
    body.position.y = 0.5;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 16), skin);
    head.position.y = 1.18;
    g.add(head);

    const hairMesh = new THREE.Mesh(new THREE.SphereGeometry(0.39, 16, 16), hair);
    hairMesh.position.set(0, 1.24, -0.05);
    g.add(hairMesh);

    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 16), stdMat(0xfacc15));
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 1.56;
    g.add(crown);

    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
      eye.position.set(ex, 1.18, 0.33);
      g.add(eye);
    });

    // Fairy Wings
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.CircleGeometry(0.42, 12), wingMat);
      wing.scale.set(0.7, 1.3, 1);
      wing.position.set(side * 0.42, 0.88, -0.25);
      wing.rotation.y = side * 0.45;
      g.add(wing);
    });

    return g;
  }

  /* =========================================================
     LEVEL-SPECIFIC 3D ENVIRONMENTS
     ========================================================= */
  function clearEnvironment() {
    while (envGroup.children.length > 0) {
      envGroup.remove(envGroup.children[0]);
    }
    swayObjects = swayObjects.filter((o) => o.type === 'cloud');
    wasteMist = [];
  }

  function addFlower(x, z, color) {
    const fg = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 6), stdMat(0x4ade80));
    stem.position.y = 0.17;
    fg.add(stem);
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), stdMat(color));
    bloom.position.y = 0.38;
    fg.add(bloom);
    fg.position.set(x, 0, z);
    envGroup.add(fg);
    swayObjects.push({ mesh: fg, type: 'plant', phase: Math.random() * Math.PI * 2 });
  }

  function addRiceStalk(x, z) {
    const rg = new THREE.Group();
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 6), stdMat(0x86efac));
    stalk.position.y = 0.45;
    rg.add(stalk);
    const grain = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), stdMat(0xfde047));
    grain.scale.set(0.7, 1.6, 0.7);
    grain.position.set(0.08, 0.92, 0);
    grain.rotation.z = -0.35;
    rg.add(grain);
    rg.position.set(x, 0, z);
    envGroup.add(rg);
    swayObjects.push({ mesh: rg, type: 'plant', phase: Math.random() * Math.PI * 2 });
  }

  function addPastelTree(x, z, leafColor = 0xffb7c5) {
    const tg = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.6, 10), stdMat(0xd4a373));
    trunk.position.y = 0.8;
    trunk.castShadow = true;
    tg.add(trunk);

    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 14), stdMat(leafColor));
    crown.position.y = 2.1;
    crown.castShadow = true;
    tg.add(crown);

    tg.position.set(x, 0, z);
    envGroup.add(tg);
  }

  function loadLevelEnvironment(level) {
    currentLevel = level;
    clearEnvironment();

    const flowerColors = [0xffb7c5, 0xfef08a, 0xd8b4fe, 0xaee2ff];
    for (let i = 0; i < 24; i++) {
      const fx = (Math.random() - 0.5) * 24;
      const fz = (Math.random() - 0.5) * 22;
      if (Math.abs(fx) < 2.2) continue;
      addFlower(fx, fz, flowerColors[i % flowerColors.length]);
    }

    if (level === 1) {
      // Desa Tanaman Padi: lush rice fields + trees
      scene.background.setHex(0xcceeff);
      scene.fog.color.setHex(0xdff4ff);
      for (let x = -8; x <= 8; x += 1.4) {
        if (Math.abs(x) < 2.2) continue;
        for (let z = -6; z <= 6; z += 1.6) {
          addRiceStalk(x + (Math.random() - 0.5) * 0.4, z);
        }
      }
      addPastelTree(-7, -5, 0xa7f3d0);
      addPastelTree(7.5, -4, 0xffb7c5);
      kakekTani.visible = true;
      kakekTani.position.set(2.8, 0, 1.2);
      putriPadi.visible = false;
    } else if (level === 2) {
      // Lembah Pengolahan Gabah: drying mats & wooden rice mill
      scene.background.setHex(0xfff1d6);
      scene.fog.color.setHex(0xfff5e4);
      // Drying Mats with Golden Gabah
      [-4.5, 4.5].forEach((mx) => {
        const matMesh = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 2.4), stdMat(0xf4a261));
        matMesh.position.set(mx, 0.05, 1);
        envGroup.add(matMesh);
        const gabah = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.8), stdMat(0xfacc15));
        gabah.position.set(mx, 0.1, 1);
        envGroup.add(gabah);
      });
      // Cute Mill House
      const mill = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 3), stdMat(0xffe4c4));
      mill.position.set(6, 1.4, -4);
      envGroup.add(mill);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.8, 4), stdMat(0xffb7c5));
      roof.position.set(6, 3.6, -4);
      roof.rotation.y = Math.PI / 4;
      envGroup.add(roof);

      addPastelTree(-7, -4, 0xfef08a);
      kakekTani.visible = true;
      kakekTani.position.set(2.8, 0, 1.5);
      putriPadi.visible = false;
    } else if (level === 3) {
      // Desa Petani: cozy cottages
      scene.background.setHex(0xd8f3dc);
      scene.fog.color.setHex(0xe8f8ec);
      [[-6, -3], [6.5, -2.5]].forEach(([cx, cz]) => {
        const house = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 2.8), stdMat(0xfffaf0));
        house.position.set(cx, 1.2, cz);
        house.castShadow = true;
        envGroup.add(house);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.7, 4), stdMat(0xaee2ff));
        roof.position.set(cx, 3.2, cz);
        roof.rotation.y = Math.PI / 4;
        envGroup.add(roof);
      });
      addPastelTree(-8, 3, 0xffb7c5);
      addPastelTree(8, 3, 0xa7f3d0);
      kakekTani.visible = true;
      kakekTani.position.set(2.8, 0, 1.5);
      putriPadi.visible = false;
    } else if (level === 4) {
      // Istana Beras: pastel lanterns & arches
      scene.background.setHex(0xf3e8ff);
      scene.fog.color.setHex(0xf8f0ff);
      [-3.5, 3.5].forEach((lx) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 3.5, 12), stdMat(0xfffaf0));
        pillar.position.set(lx, 1.75, -2);
        envGroup.add(pillar);
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), stdMat(0xfef08a, { emissive: 0xfde047, emissiveIntensity: 0.4 }));
        lantern.position.set(lx, 3.7, -2);
        envGroup.add(lantern);
      });
      addPastelTree(-7, -3, 0xd8b4fe);
      addPastelTree(7, -3, 0xffb7c5);
      kakekTani.visible = false;
      putriPadi.visible = true;
      putriPadi.position.set(2.8, 0.6, 1);
    } else {
      // Level 5 / Kerajaan Nasi: festive golden-pastel banners & rice bowls
      scene.background.setHex(0xffe4ec);
      scene.fog.color.setHex(0xfff0f5);
      [-4, 4].forEach((bx) => {
        const table = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.7, 14), stdMat(0xffd6ba));
        table.position.set(bx, 0.35, 1.5);
        envGroup.add(table);
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.25, 0.28, 14), stdMat(0xaee2ff));
        bowl.position.set(bx, 0.84, 1.5);
        envGroup.add(bowl);
        const rice = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), stdMat(0xffffff));
        rice.scale.set(1, 0.6, 1);
        rice.position.set(bx, 0.95, 1.5);
        envGroup.add(rice);
      });
      addPastelTree(-7, -3, 0xffb7c5);
      addPastelTree(7, -3, 0xfef08a);
      kakekTani.visible = false;
      putriPadi.visible = true;
      putriPadi.position.set(2.8, 0.6, 1);
    }
  }

  function createFloatingLeaves() {
    const colors = [0xffb7c5, 0xfef08a, 0xa7f3d0, 0xd8b4fe];
    for (let i = 0; i < 28; i++) {
      const leaf = new THREE.Mesh(
        new THREE.PlaneGeometry(0.22, 0.14),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      leaf.position.set((Math.random() - 0.5) * 26, 1 + Math.random() * 10, (Math.random() - 0.5) * 22);
      scene.add(leaf);
      floatingLeaves.push({
        mesh: leaf,
        speedY: 0.35 + Math.random() * 0.4,
        speedX: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function triggerStarBurst(originPos) {
    const pos = originPos || hana.position.clone().add(new THREE.Vector3(0, 1.5, 0));
    const starColors = [0xfef08a, 0xffb7c5, 0xa7f3d0, 0xaee2ff];
    for (let i = 0; i < 22; i++) {
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        new THREE.MeshBasicMaterial({ color: starColors[i % starColors.length] })
      );
      star.position.copy(pos);
      scene.add(star);
      const angle = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 3.5;
      starParticles.push({
        mesh: star,
        vx: Math.cos(angle) * spd,
        vy: 2.5 + Math.random() * 3.5,
        vz: Math.sin(angle) * spd,
        life: 1.4
      });
    }
  }

  /* =========================================================
     PUBLIC API FOR GAME CONTROLLER
     ========================================================= */
  function setMode(newMode, levelNum) {
    mode = newMode;
    if (levelNum) loadLevelEnvironment(levelNum);

    if (mode === 'opening') {
      openingTime = 0;
      crystalRestored = false;
      loadLevelEnvironment(1);
      hana.position.set(-6, 0, 5);
      piko.position.set(-3.2, 0, 5.2);
      kakekTani.visible = true;
      putriPadi.visible = true;
      putriPadi.position.set(1.5, 0.8, -8);
    } else if (mode === 'menu') {
      hanaState = 'idle';
      hanaTargetPos.set(-1.5, 0, 3);
      camTargetPos.set(0, 3.2, 9.5);
      camLookAt.set(0, 1.4, -2);
    } else if (mode === 'map') {
      hanaState = 'walk';
      hanaStateTimer = 1.2;
      hanaTargetPos.set(-1.2, 0, 2.5);
      camTargetPos.set(0, 5.2, 12.5);
      camLookAt.set(0, 1.2, -2);
    } else if (mode === 'quiz') {
      hanaState = 'walk';
      hanaStateTimer = 1.0;
      hanaTargetPos.set(-1.8, 0, 2.6);
      piko.position.set(-0.3, 0, 3.0);
      camTargetPos.set(0, 3.0, 8.8);
      camLookAt.set(0.3, 1.3, 0.5);
    } else if (mode === 'boss') {
      clearEnvironment();
      scene.background.setHex(crystalRestored ? 0xffeef6 : 0xcbd5e1);
      scene.fog.color.setHex(crystalRestored ? 0xfff5f9 : 0xdbeafe);
      hanaTargetPos.set(-1.6, 0, -4.5);
      piko.position.set(-2.8, 0, -4.2);
      kakekTani.visible = false;
      putriPadi.visible = true;
      putriPadi.position.set(1.8, 0.8, -6.5);
      camTargetPos.set(0, 3.4, 2.5);
      camLookAt.set(0, 2.0, -8.5);
    }
  }

  function setHanaAction(action, duration = 1.5) {
    hanaState = action;
    hanaStateTimer = duration;
    if (action === 'jump' || action === 'celebrate') {
      triggerStarBurst();
    }
  }

  function restoreCrystal() {
    crystalRestored = true;
    scene.background.setHex(0xffeef6);
    scene.fog.color.setHex(0xfff5f9);
    if (crystalMesh) {
      crystalMesh.material.color.setHex(0xfef08a);
      crystalMesh.material.emissive.setHex(0xffb7c5);
      crystalMesh.material.emissiveIntensity = 0.85;
    }
    if (crystalLight) {
      crystalLight.intensity = 2.5;
      crystalLight.color.setHex(0xfef08a);
    }
    if (crystalRing) {
      crystalRing.material.opacity = 0.95;
    }
    setHanaAction('celebrate', 4.0);
    triggerStarBurst(new THREE.Vector3(0, 2.8, -9));
  }

  function updateOpeningCinematic(t) {
    if (t < 5) {
      // Scene 1: Magical Kingdom panoramic sweep
      scene.background.setHex(0xcceeff);
      const p = t / 5;
      camera.position.set(-10 + p * 10, 9 - p * 2.5, 22 - p * 8);
      camera.lookAt(0, 2, -6);
    } else if (t < 10) {
      // Scene 2: The Lost Crystal (soft dim pastel)
      scene.background.setHex(0xc5cbe3);
      const p = (t - 5) / 5;
      camera.position.set(p * 2, 4.2, -1 - p * 3.5);
      camera.lookAt(0, 2.6, -9);
    } else if (t < 16) {
      // Scene 3: Hana & Piko appear
      scene.background.setHex(0xd6ecff);
      hanaTargetPos.set(-1.5, 0, 4.2);
      hanaState = hana.position.distanceTo(hanaTargetPos) > 0.2 ? 'walk' : 'idle';
      piko.position.lerp(new THREE.Vector3(0.1, 0, 4.5), 0.04);
      camera.position.lerp(new THREE.Vector3(0, 2.6, 9.2), 0.05);
      camera.lookAt(-0.5, 1.3, 4);
    } else {
      // Scene 4: Title Reveal
      scene.background.setHex(0xffeaf2);
      camera.position.lerp(new THREE.Vector3(0, 4.5, 13), 0.04);
      camera.lookAt(0, 2.2, -5);
    }
  }

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    if (mode === 'opening') {
      openingTime += dt;
      updateOpeningCinematic(openingTime);
    } else {
      camera.position.lerp(camTargetPos, 0.05);
      camera.lookAt(camLookAt);
    }

    // Move Hana smoothly toward target
    if (hana) {
      const dist = hana.position.distanceTo(hanaTargetPos);
      if (dist > 0.08) {
        hana.position.lerp(hanaTargetPos, 0.06);
        hanaState = 'walk';
      } else if (hanaStateTimer > 0) {
        hanaStateTimer -= dt;
        if (hanaStateTimer <= 0) hanaState = 'idle';
      }

      const { body, head, armL, armR, legL, legR } = hana.userData;
      if (hanaState === 'walk') {
        const swing = Math.sin(elapsed * 10) * 0.5;
        legL.rotation.x = swing;
        legR.rotation.x = -swing;
        armL.rotation.x = -swing * 0.7;
        armR.rotation.x = swing * 0.7;
        body.position.y = Math.abs(Math.sin(elapsed * 10)) * 0.08;
        head.rotation.z = 0;
      } else if (hanaState === 'jump' || hanaState === 'celebrate') {
        body.position.y = Math.abs(Math.sin(elapsed * 7)) * 0.55;
        armL.rotation.z = 2.2;
        armR.rotation.z = -2.2;
        legL.rotation.x = 0;
        legR.rotation.x = 0;
        if (hanaState === 'celebrate') hana.rotation.y += dt * 3;
      } else if (hanaState === 'think') {
        body.position.y = 0;
        head.rotation.z = 0.22;
        armR.rotation.x = -1.1;
        armL.rotation.z = 0.25;
        hana.rotation.y = 0;
      } else {
        // Idle gentle breathing
        hana.rotation.y = Math.sin(elapsed * 0.8) * 0.08;
        body.position.y = Math.sin(elapsed * 2.5) * 0.03;
        head.rotation.z = Math.sin(elapsed * 1.5) * 0.04;
        armL.rotation.set(0, 0, 0.25);
        armR.rotation.set(0, 0, -0.25);
        legL.rotation.x = 0;
        legR.rotation.x = 0;
      }
    }

    // Animate Piko hopping
    if (piko) {
      piko.position.y = Math.abs(Math.sin(elapsed * 4.5)) * 0.16;
      const flap = Math.sin(elapsed * 12) * 0.35;
      piko.userData.wingL.rotation.z = flap;
      piko.userData.wingR.rotation.z = -flap;
    }

    // Animate Putri Padi floating
    if (putriPadi && putriPadi.visible) {
      putriPadi.position.y = 0.75 + Math.sin(elapsed * 2.2) * 0.2;
    }

    // Animate Crystal
    if (crystalMesh && crystalRing) {
      crystalMesh.rotation.y += dt * (crystalRestored ? 1.8 : 0.45);
      crystalMesh.position.y = 2.6 + Math.sin(elapsed * 2) * 0.16;
      crystalRing.rotation.z += dt * 1.2;
    }

    // Animate Swaying Plants & Clouds
    swayObjects.forEach((obj) => {
      if (obj.type === 'plant') {
        obj.mesh.rotation.z = Math.sin(elapsed * 2.2 + obj.phase) * 0.08;
      } else if (obj.type === 'cloud') {
        obj.mesh.position.x = obj.baseX + Math.sin(elapsed * obj.speed) * 2.5;
      }
    });

    // Animate Floating Leaves
    floatingLeaves.forEach((l) => {
      l.mesh.position.y -= l.speedY * dt;
      l.mesh.position.x += Math.sin(elapsed + l.phase) * 0.35 * dt + l.speedX * dt;
      l.mesh.rotation.x += dt * 1.5;
      l.mesh.rotation.y += dt * 1.1;
      if (l.mesh.position.y < 0.1) {
        l.mesh.position.y = 10;
        l.mesh.position.x = (Math.random() - 0.5) * 24;
      }
    });

    // Animate Star Burst Particles
    for (let i = starParticles.length - 1; i >= 0; i--) {
      const p = starParticles[i];
      p.life -= dt;
      p.vy -= 5.5 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.y += dt * 6;
      p.mesh.scale.setScalar(Math.max(0.01, p.life / 1.4));
      if (p.life <= 0) {
        scene.remove(p.mesh);
        starParticles.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  }

  return {
    init,
    setMode,
    setHanaAction,
    restoreCrystal,
    triggerStarBurst
  };
})();
