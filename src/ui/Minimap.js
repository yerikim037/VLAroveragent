import * as THREE from 'three';

export class Minimap {
    constructor(scene, robotModel) {
        this.scene = scene;
        this.robot = robotModel;

        this.container = document.createElement('div');
        this.setupContainer();

        this.canvas = document.createElement('canvas');
        this.container.appendChild(this.canvas);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true });
        this.renderer.setSize(200, 200);

        // Orthographic Camera for 2D Top-down view
        // frustumSize = 20 (covers 20x20 area)
        const frustumSize = 20;
        this.camera = new THREE.OrthographicCamera(
            frustumSize / -2, frustumSize / 2,
            frustumSize / 2, frustumSize / -2,
            1, 100
        );
        this.camera.position.set(0, 20, 0);
        this.camera.lookAt(0, 0, 0);

        // Trajectory Line
        this.setupTrajectory();
    }

    setupContainer() {
        this.container.style.position = 'absolute';
        this.container.style.top = '20px';
        this.container.style.left = '20px';
        this.container.style.width = '200px';
        this.container.style.height = '200px';
        this.container.style.border = '2px solid rgba(255, 255, 255, 0.2)';
        this.container.style.borderRadius = '50%'; // Circular map
        this.container.style.overflow = 'hidden';
        this.container.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        this.container.style.backdropFilter = 'blur(5px)';

        const label = document.createElement('div');
        label.innerText = 'N'; // North Arrow
        label.style.position = 'absolute';
        label.style.top = '5px';
        label.style.left = '50%';
        label.style.transform = 'translateX(-50%)';
        label.style.color = '#ff4444';
        label.style.fontWeight = 'bold';
        label.style.pointerEvents = 'none';
        this.container.appendChild(label);

        document.body.appendChild(this.container);
    }

    setupTrajectory() {
        // LineGeometry is better for thick lines but standard Line is easier for now
        const material = new THREE.LineBasicMaterial({ color: 0x00ff00 });
        const geometry = new THREE.BufferGeometry();
        // Pre-allocate buffer for 1000 points
        this.maxPoints = 1000;
        this.positions = new Float32Array(this.maxPoints * 3);
        geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

        this.trajectoryLine = new THREE.Line(geometry, material);
        this.trajectoryLine.frustumCulled = false; // Always render
        this.scene.add(this.trajectoryLine);

        this.pointCount = 0;
        this.lastRecordTime = 0;
    }

    update() {
        if (!this.robot || !this.robot.mesh) return;

        // Camera always follows robot X, Z but fixed Y and non-rotating (North up)
        this.camera.position.x = this.robot.mesh.position.x;
        this.camera.position.z = this.robot.mesh.position.z;
        this.camera.lookAt(this.robot.mesh.position.x, 0, this.robot.mesh.position.z);

        // Update Trajectory every 0.2s or if moved significantly
        const now = performance.now();
        if (now - this.lastRecordTime > 200) {
            this.addTrajectoryPoint(this.robot.mesh.position);
            this.lastRecordTime = now;
        }

        this.renderer.render(this.scene, this.camera);
    }

    addTrajectoryPoint(pos) {
        if (this.pointCount >= this.maxPoints) {
            // Shift array? O(N) is bad every frame but ok for 1000 pts every 200ms
            // Or ring buffer. Let's just stop or overwrite? 
            // Restarting at 0 creates a mess line.
            // Let's shift simple implementation
            for (let i = 0; i < (this.maxPoints - 1) * 3; i++) {
                this.positions[i] = this.positions[i + 3];
            }
            this.pointCount--;
        }

        const index = this.pointCount * 3;
        this.positions[index] = pos.x;
        this.positions[index + 1] = 0.05; // Slightly above ground
        this.positions[index + 2] = pos.z;

        this.pointCount++;
        this.trajectoryLine.geometry.setDrawRange(0, this.pointCount);
        this.trajectoryLine.geometry.attributes.position.needsUpdate = true;
    }
}
