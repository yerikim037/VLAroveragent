import * as THREE from 'three';

export class Environment {
    constructor() {
        this.mesh = new THREE.Group();
        this.setupGround();
        this.setupGrid();
        this.setupObstacles();
    }

    setupGround() {
        const geometry = new THREE.PlaneGeometry(50, 50);
        const material = new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.8,
            metalness: 0.5
        });
        const ground = new THREE.Mesh(geometry, material);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.mesh.add(ground);
    }

    setupGrid() {
        const gridHelper = new THREE.GridHelper(50, 50, 0x444444, 0x333333);
        this.mesh.add(gridHelper);

        // Axis Helper
        const axesHelper = new THREE.AxesHelper(2);
        this.mesh.add(axesHelper);
    }

    setupObstacles() {
        const boxGeo = new THREE.BoxGeometry(1, 1, 1);
        const boxMat = new THREE.MeshStandardMaterial({ color: 0x888888 });

        // Create random obstacles
        for (let i = 0; i < 10; i++) {
            const obstacle = new THREE.Mesh(boxGeo, boxMat);
            // Random pos between -10 and 10, avoiding 0,0
            const x = (Math.random() - 0.5) * 20;
            const z = (Math.random() - 0.5) * 20;

            // Keep center clear
            if (Math.abs(x) < 2 && Math.abs(z) < 2) continue;

            obstacle.position.set(x, 0.5, z);
            obstacle.castShadow = true;
            obstacle.receiveShadow = true;
            this.mesh.add(obstacle);
        }
    }

    update(time) {
        // Static environment, no update needed yet
    }
}
