import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class SceneManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a1a1a);
        
        // Setup Camera
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(5, 5, 5);
        this.camera.lookAt(0, 0, 0);

        // Setup Renderer
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;

        // Setup Controls
        this.controls = new OrbitControls(this.camera, this.canvas);
        this.controls.enableDamping = true;

        // Setup Lights
        this.setupLights();

        // Resize Handler
        window.addEventListener('resize', this.onWindowResize.bind(this));
        
        // Updatables
        this.subjects = [];
    }

    setupLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(5, 10, 7);
        dirLight.castShadow = true;
        this.scene.add(dirLight);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    add(subject) {
        this.subjects.push(subject);
        if (subject.mesh) {
            this.scene.add(subject.mesh);
        }
    }

    update() {
        this.controls.update();

        // Update all subjects (robot, environment, etc)
        const time = performance.now() * 0.001;
        for(let i=0; i<this.subjects.length; i++) {
            if (this.subjects[i].update)
                this.subjects[i].update(time);
        }

        this.renderer.render(this.scene, this.camera);
    }
}
