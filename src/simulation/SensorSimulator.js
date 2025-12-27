import * as THREE from 'three';

export class SensorSimulator {
    constructor(scene, robotModel) {
        this.scene = scene;
        this.robot = robotModel;
        this.raycaster = new THREE.Raycaster();

        // Sensor Data
        this.ultrasonicDist = 0; // meters
        this.irLeft = false;
        this.irRight = false;

        // Debug Visuals
        this.rayHelper = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 0), 1, 0xff0000);
        this.scene.add(this.rayHelper);
    }

    update() {
        if (!this.robot || !this.robot.mesh) return;

        // Robot Position & Direction
        const robotPos = this.robot.mesh.position.clone();
        robotPos.y += 0.2; // Sensor height

        // Forward Direction (Local -Z)
        const forward = new THREE.Vector3(0, 0, -1);
        forward.applyQuaternion(this.robot.mesh.quaternion);

        // 1. Ultrasonic Sensor (Center Forward)
        this.raycaster.set(robotPos, forward);

        // Intersect only with environment objects (Environment mesh is usually child 0 of scene... wait, need specific target)
        // We will assume everything in scene except robot is environment for now, or traverse.
        // Better: Pass environment mesh specifically or filter.
        // Let's raycast against the whole scene but filter out robot.
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);

        let dist = 999;

        for (let hit of intersects) {
            // Ignore robot parts
            if (this.isRobotPart(hit.object)) continue;
            // Ignore helpers
            if (hit.object.type === 'LineSegments' || hit.object.type === 'AxesHelper' || hit.object.type === 'GridHelper') continue;
            // Ignore ground plane if we want obstacle distance only? 
            // Usually ultrasonic sees everything. But ground is Y=0.
            // If ray is parallel to ground, it shouldn't hit ground unless tilting.

            if (hit.distance < dist) {
                dist = hit.distance;
            }
        }

        this.ultrasonicDist = dist;

        // Visual Debug for Ultrasonic
        this.rayHelper.position.copy(robotPos);
        this.rayHelper.setDirection(forward);
        this.rayHelper.setLength(Math.min(dist, 5), Math.min(dist, 5) * 0.2, Math.min(dist, 5) * 0.1);
        this.rayHelper.setColor(dist < 1.0 ? 0xff0000 : 0x00ff00);

        // 2. IR Sensors (Left/Right)
        // Left: Offset -X, Direction slightly Left
        // Right: Offset +X, Direction slightly Right
        const irRange = 0.5; // 50cm detection range

        // Left IR
        const leftOrigin = robotPos.clone();
        leftOrigin.x -= 0.5; // Physical mounting offset approximation (relative to center, not rotated properly yet?)
        // Actually need to apply rotation to offset too.
        const leftOffset = new THREE.Vector3(-0.5, 0, 0.5).applyQuaternion(this.robot.mesh.quaternion);
        // Correct origin logic: Robot Pos + Rotated Offset
        const realLeftOrigin = this.robot.mesh.position.clone().add(leftOffset);
        realLeftOrigin.y += 0.1;

        const leftDir = new THREE.Vector3(-0.3, 0, -1).normalize().applyQuaternion(this.robot.mesh.quaternion);
        this.raycaster.set(realLeftOrigin, leftDir);
        this.raycaster.far = irRange;
        const leftHits = this.raycaster.intersectObjects(this.scene.children, true);
        this.irLeft = leftHits.some(hit => !this.isRobotPart(hit.object) && hit.object.type !== 'LineSegments');

        // Right IR
        const rightOffset = new THREE.Vector3(0.5, 0, 0.5).applyQuaternion(this.robot.mesh.quaternion);
        const realRightOrigin = this.robot.mesh.position.clone().add(rightOffset);
        realRightOrigin.y += 0.1;

        const rightDir = new THREE.Vector3(0.3, 0, -1).normalize().applyQuaternion(this.robot.mesh.quaternion);
        this.raycaster.set(realRightOrigin, rightDir);
        // far is already set
        const rightHits = this.raycaster.intersectObjects(this.scene.children, true);
        this.irRight = rightHits.some(hit => !this.isRobotPart(hit.object) && hit.object.type !== 'LineSegments');

        // Restore far for ultrasonic (if reused) -> actually ultrasonic uses dist calculation manually, but raycaster.set doesn't reset far.
        this.raycaster.far = 1000;
    }

    isRobotPart(obj) {
        let parent = obj;
        while (parent) {
            if (parent === this.robot.mesh) return true;
            parent = parent.parent;
        }
        return false;
    }

    getReadings() {
        return {
            ultrasonic: this.ultrasonicDist,
            ir: { left: this.irLeft, right: this.irRight }
        };
    }
}
