import * as THREE from 'three';
import { RobotArm } from './RobotArm.js';

export class RobotModel {
    constructor() {
        this.mesh = new THREE.Group();
        this.wheels = [];
        this.setupChassis();
        this.setupWheels();

        // Setup Arm
        this.arm = new RobotArm();
        this.arm.mesh.position.set(0, 1.0, 0); // Mount on top plate
        this.mesh.add(this.arm.mesh);

        // Lift robot slightly so wheels inspire ground
        this.mesh.position.y = 0.5;
    }

    setupChassis() {
        // Main body (Base plate)
        const geometry = new THREE.BoxGeometry(2, 0.2, 3);
        const material = new THREE.MeshStandardMaterial({
            color: 0x333333,
            roughness: 0.7,
            metalness: 0.3
        });
        const chassis = new THREE.Mesh(geometry, material);
        chassis.castShadow = true;
        this.mesh.add(chassis);

        // Top plate (Upper deck)
        const topPlate = new THREE.Mesh(geometry, material);
        topPlate.position.y = 0.8;
        topPlate.castShadow = true;
        this.mesh.add(topPlate);

        // Stand-offs (pillars)
        const pillarGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.8);
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0xDAA520 }); // Gold

        const positions = [
            [-0.8, 0.4, -1.3], [0.8, 0.4, -1.3],
            [-0.8, 0.4, 1.3], [0.8, 0.4, 1.3]
        ];

        positions.forEach(pos => {
            const pillar = new THREE.Mesh(pillarGeo, pillarMat);
            pillar.position.set(...pos);
            this.mesh.add(pillar);
        });
    }

    setupWheels() {
        const geometry = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 32);
        // Rotate cylinder to align with axle
        geometry.rotateZ(Math.PI / 2);

        const material = new THREE.MeshStandardMaterial({
            color: 0x111111,
            roughness: 0.9
        });

        const wheelPositions = [
            { x: -1.2, z: -1.0 }, // Front Left
            { x: 1.2, z: -1.0 },  // Front Right
            { x: -1.2, z: 1.0 },  // Rear Left
            { x: 1.2, z: 1.0 }    // Rear Right
        ];

        wheelPositions.forEach(pos => {
            const wheel = new THREE.Mesh(geometry, material);
            wheel.position.set(pos.x, 0, pos.z);
            wheel.castShadow = true;
            this.mesh.add(wheel);
            this.wheels.push(wheel);
        });
    }

    updateMovement(pose, wheelSpeeds, dt) {
        // Update Position and Rotation
        if (pose) {
            this.mesh.position.x = pose.position.x;
            this.mesh.position.z = pose.position.z;
            this.mesh.rotation.y = pose.rotation;
        }

        // Animate Wheels
        if (wheelSpeeds) {
            // Speed factor for visual rotation
            const speedFactor = 5.0;

            // Front Left & Rear Left
            this.wheels[0].rotation.x += wheelSpeeds.left * dt * speedFactor; // Front Left
            this.wheels[2].rotation.x += wheelSpeeds.left * dt * speedFactor; // Rear Left

            // Front Right & Rear Right
            this.wheels[1].rotation.x += wheelSpeeds.right * dt * speedFactor; // Front Right
            this.wheels[3].rotation.x += wheelSpeeds.right * dt * speedFactor; // Rear Right
        }
    }

    updateArm(pose) {
        if (this.arm) {
            this.arm.setPose(pose);
        }
    }
}
