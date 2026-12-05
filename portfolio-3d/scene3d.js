// Hero 3D scene — Three.js (CDN module). White theme: purple / lavender / white
// shapes with soft light, slow rotation + mouse parallax. Falls back to the
// CSS gradient hero background if WebGL is unavailable.
import * as THREE from "three";

(function () {
  var canvas = document.getElementById("scene3d");
  if (!canvas) return;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (err) {
    canvas.style.display = "none";
    return;
  }

  var small = window.innerWidth < 760;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  // Soft studio lighting on a white canvas
  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  var key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(5, 8, 6);
  scene.add(key);
  var fill = new THREE.DirectionalLight(0xc4b5fd, 0.8);
  fill.position.set(-6, -3, 4);
  scene.add(fill);

  var purple = new THREE.MeshStandardMaterial({ color: 0x6d28ff, roughness: 0.25, metalness: 0.15 });
  var lavender = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.35, metalness: 0.1 });
  var soft = new THREE.MeshStandardMaterial({ color: 0xddd6fe, roughness: 0.5, metalness: 0.05 });
  var white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.05 });
  var glass = new THREE.MeshPhysicalMaterial({ color: 0xede9fe, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.85, clearcoat: 1 });

  var group = new THREE.Group();
  scene.add(group);

  // Hero piece: torus knot, right side of the hero
  var knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.35, 0.42, 140, 20), purple);
  knot.position.set(3.4, 0.4, 0);
  group.add(knot);

  var ring = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.05, 16, 120), lavender);
  ring.position.copy(knot.position);
  ring.rotation.x = Math.PI / 2.4;
  group.add(ring);

  // Floating companions
  var ico1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 0), glass);
  ico1.position.set(1.4, 2.3, -0.5);
  group.add(ico1);

  var ico2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 0), lavender);
  ico2.position.set(5.3, -1.9, -0.8);
  group.add(ico2);

  var ball1 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 32), white);
  ball1.position.set(1.9, -2.2, 0.3);
  group.add(ball1);

  var ball2 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 32, 32), soft);
  ball2.position.set(5.0, 1.9, -0.4);
  group.add(ball2);

  var octa = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), purple);
  octa.position.set(0.6, 0.6, -1.2);
  group.add(octa);

  // Particles — tiny lavender dots drifting
  var pCount = small ? 90 : 220;
  var pGeo = new THREE.BufferGeometry();
  var pos = new Float32Array(pCount * 3);
  for (var i = 0; i < pCount; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 14;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  var particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color: 0x8b5cf6, size: 0.055, transparent: true, opacity: 0.55, sizeAttenuation: true
  }));
  scene.add(particles);

  // Mouse parallax (lerped so it never jerks)
  var mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener("pointermove", function (e) {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function resize() {
    var hero = canvas.parentElement;
    var w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // On narrow phones the shapes sit behind the text — shift the group right
    // is impossible in screen space, so pull the camera back a little instead.
    camera.position.z = w < 760 ? 13.5 : 11;
    group.position.x = w < 760 ? 0.4 : 0;
  }
  window.addEventListener("resize", resize);
  resize();

  // Only animate while the hero is on screen
  var visible = true;
  var heroEl = document.getElementById("home");
  if ("IntersectionObserver" in window && heroEl) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }, { threshold: 0 }).observe(heroEl);
  }

  var clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    var t = clock.getElapsedTime();

    mx += (tx - mx) * 0.04;
    my += (ty - my) * 0.04;

    knot.rotation.x = t * 0.22;
    knot.rotation.y = t * 0.3;
    ring.rotation.z = t * 0.12;
    ico1.rotation.x = t * 0.4; ico1.rotation.y = t * 0.5;
    ico1.position.y = 2.3 + Math.sin(t * 0.8) * 0.22;
    ico2.rotation.x = -t * 0.35; ico2.rotation.y = t * 0.45;
    ico2.position.y = -1.9 + Math.cos(t * 0.7) * 0.2;
    ball1.position.y = -2.2 + Math.sin(t * 0.9 + 1) * 0.18;
    ball2.position.y = 1.9 + Math.cos(t * 0.8 + 2) * 0.16;
    octa.rotation.y = t * 0.6;
    octa.position.y = 0.6 + Math.sin(t * 1.1) * 0.15;
    particles.rotation.y = t * 0.02;

    // Whole-scene parallax tilt toward the cursor
    group.rotation.y = mx * 0.22;
    group.rotation.x = -my * 0.14;
    camera.position.x = mx * 0.35;
    camera.position.y = -my * 0.25;
    camera.lookAt(1.2, 0, 0);

    renderer.render(scene, camera);
  }
  animate();
})();
