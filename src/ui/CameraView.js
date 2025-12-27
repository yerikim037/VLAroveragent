import * as THREE from 'three';

export class CameraView {
    constructor(scene, robotModel) {
        this.scene = scene;
        this.robot = robotModel;

        this.container = document.createElement('div');
        this.setupContainer();

        this.canvas = document.createElement('canvas');
        this.container.appendChild(this.canvas);

        // Initialize independent renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            preserveDrawingBuffer: true // Required for toDataURL
        });
        this.renderer.setSize(320, 240);

        // Robot POV Camera
        this.camera = new THREE.PerspectiveCamera(75, 320 / 240, 0.1, 1000);

        document.body.appendChild(this.container);
    }

    setupContainer() {
        this.container.style.position = 'absolute';
        this.container.style.bottom = '20px';
        this.container.style.right = '20px';
        this.container.style.width = '320px';
        this.container.style.height = '240px';
        this.container.style.border = '2px solid #333';
        this.container.style.borderRadius = '8px';
        this.container.style.overflow = 'hidden';
        this.container.style.backgroundColor = '#000';
        this.container.style.boxShadow = '0 4px 6px rgba(0,0,0,0.3)';

        // Label
        const label = document.createElement('div');
        label.innerText = 'Robot View';
        label.style.position = 'absolute';
        label.style.top = '5px';
        label.style.left = '5px';
        label.style.color = 'rgba(255,255,255,0.7)';
        label.style.fontSize = '12px';
        label.style.pointerEvents = 'none';
        this.container.appendChild(label);
    }

    update() {
        if (!this.robot || !this.robot.mesh) return;

        // Update Camera Position (Mounted on robot)
        // Let's attach it to the robot physically or follow it?
        // Attaching object to object in Three.js is best, but we are separate here.
        // Let's calculate world position.

        const offset = new THREE.Vector3(0, 0.8, -1.0).applyQuaternion(this.robot.mesh.quaternion);
        const camPos = this.robot.mesh.position.clone().add(offset);

        this.camera.position.copy(camPos);
        this.camera.lookAt(this.robot.mesh.position.clone().add(new THREE.Vector3(0, 0.5, -5).applyQuaternion(this.robot.mesh.quaternion)));

        // Render
        this.renderer.render(this.scene, this.camera);
    }

    resize() {
        // Fixed size for PIP, no resize needed mostly
    }

    getSnapshot() {
        return this.canvas.toDataURL('image/jpeg', 0.8);
    }
}
