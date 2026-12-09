const canvas = document.getElementById("canvas3D");


const rect = canvas.getBoundingClientRect();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, rect.width / rect.height, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  alpha: true,
  antialias: true
});
renderer.setSize(rect.width, rect.height);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Luces mejoradas
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(2, 2, 5);
light.castShadow = true;
scene.add(light);

const ambient = new THREE.AmbientLight(0x404040, 0.6);
scene.add(ambient);

// Modelo 3D
let modelo;
const loader = new THREE.GLTFLoader();
loader.load("/model/invernadero.glb",
  (gltf) => {
    modelo = gltf.scene;
    modelo.scale.set(0.5, 0.5, 0.5);
    modelo.traverse((child) => {
      if (child.isMesh) child.castShadow = true;
    });
    scene.add(modelo);
    console.log("Modelo 3D cargado!");
  },
  undefined,
  (error) => {
    console.log("Usando modelo de respaldo (cubo verde)");
    // Cubo de respaldo súper realista
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshLambertMaterial({
      color: 0x4CAF50,
      transparent: true,
      opacity: 0.9
    });
    modelo = new THREE.Mesh(geometry, material);
    modelo.castShadow = true;
    scene.add(modelo);
  }
);

camera.position.z = 3;

//Resize automático PERFECTO
const resizeObserver = new ResizeObserver(() => {
  const rect = canvas.getBoundingClientRect();
  camera.aspect = rect.width / rect.height;
  camera.updateProjectionMatrix();
  renderer.setSize(rect.width, rect.height);
});
resizeObserver.observe(canvas);

// Animación suave
function animate() {
  requestAnimationFrame(animate);
  if (modelo) {
    modelo.rotation.y += 0.01;
    modelo.rotation.x = Math.sin(Date.now() * 0.001) * 0.1;
  }
  renderer.render(scene, camera);
}
animate();
