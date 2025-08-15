import * as THREE from "three";
import { OrbitControls } from "jsm/controls/OrbitControls.js";
import getStarfield from "./src/getStarfield.js";
import {getFresnelMat} from "./src/getFresnelMat.js";

const w =  window.innerWidth;
const h =  window.innerHeight;

const fov = 75;
const aspect = w/h;
const near = 0.1;
const far = 1000;

const camera = new THREE.PerspectiveCamera(fov,aspect,near,far);

const renderer = new THREE.WebGLRenderer({antialias: true});

renderer.setSize(w,h);

document.body.appendChild(renderer.domElement);

camera.position.z = 5;

const scene = new THREE.Scene();
const stars = getStarfield();
const sun_light = new THREE.DirectionalLight(0xffffff);
sun_light.position.set(2,-1,1.5);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.5;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;


const  loader = new THREE.TextureLoader();
const geo = new THREE.IcosahedronGeometry(1,8);
const mat = new THREE.MeshBasicMaterial({
    map: loader.load("./textures/00_earthmap1k.jpg"),
  specularMap: loader.load("./textures/02_earthspec1k.jpg"),
  bumpMap: loader.load("./textures/01_earthbump1k.jpg"),
  bumpScale: 0.04,
}
);

const earth_mesh = new THREE.Mesh(geo,mat);

const earth_group = new THREE.Group();
earth_group.rotation.z = -23.4 * Math.PI / 180;

const lightmat = new THREE.MeshBasicMaterial({
    map: loader.load("./textures/03_earthlights1k.jpg"),
    blending: THREE.AdditiveBlending,
});
const lightmesh = new THREE.Mesh(geo,lightmat);

const cloudmat = new THREE.MeshStandardMaterial({
    map: loader.load("textures/04_earthcloudmap.jpg"),
    blending: THREE.AdditiveBlending,
    alphaMap: loader.load('./textures/05_earthcloudmaptrans.jpg'),
});
const cloudmesh = new THREE.Mesh(geo,cloudmat);
cloudmesh.scale.setScalar(1.035);

const fresnel = getFresnelMat();
const glowmesh = new THREE.Mesh(geo,fresnel);
glowmesh.scale.setScalar(1.04);
earth_group.add(glowmesh);

//instead of this scene.add(earth_mesh); it is used 👇
earth_group.add(earth_mesh);
earth_group.add(lightmesh);
earth_group.add(cloudmesh);
scene.add(earth_group);
scene.add(stars);
scene.add(sun_light);




function animate(t = 0){
    requestAnimationFrame(animate);
    earth_mesh.rotation.y += 0.002;
    lightmesh.rotation.y += 0.002;
    cloudmesh.rotation.y += 0.0025;
    cloudmesh.rotation.z += 0.001;
    glowmesh.rotation.y += 0.002;

    renderer.render(scene, camera);
    // checks for updates for mouse input including mouse button presses and motion with it.
    controls.update();
}
animate();

