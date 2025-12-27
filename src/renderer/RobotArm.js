import * as THREE from 'three';

export class RobotArm {
    constructor() {
        this.mesh = new THREE.Group();
        this.joints = {};
        this.setupArm();
    }

    setupArm() {
        // Materials
        const blackMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 });
        const servoMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.6 });
        const bracketMat = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8 });

        // 1. Base (Rotates Y axis) - "Waist"
        this.baseGroup = new THREE.Group();
        const baseGeo = new THREE.CylinderGeometry(0.5, 0.6, 0.4, 32);
        const baseMesh = new THREE.Mesh(baseGeo, blackMat);
        baseMesh.position.y = 0.2;
        this.baseGroup.add(baseMesh);
        this.mesh.add(this.baseGroup);
        this.joints.base = this.baseGroup;

        // 2. Shoulder (Rotates X axis - usually pitch)
        this.shoulderGroup = new THREE.Group();
        this.shoulderGroup.position.set(0, 0.5, 0); // Offset from base

        // Servo/Bracket visual
        const shoulderServo = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.6, 0.5), servoMat);
        this.shoulderGroup.add(shoulderServo);

        // Link 1 (Upper Arm)
        const upperArmGeo = new THREE.BoxGeometry(0.2, 1.5, 0.2);
        upperArmGeo.translate(0, 0.75, 0); // Pivot at bottom
        const upperArm = new THREE.Mesh(upperArmGeo, bracketMat);
        this.shoulderGroup.add(upperArm);

        this.baseGroup.add(this.shoulderGroup);
        this.joints.shoulder = this.shoulderGroup;

        // 3. Elbow (Rotates X axis)
        this.elbowGroup = new THREE.Group();
        this.elbowGroup.position.set(0, 1.5, 0); // Top of upper arm

        const elbowServo = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.4), servoMat);
        elbowServo.rotation.z = Math.PI / 2;
        this.elbowGroup.add(elbowServo);

        // Link 2 (Forearm)
        const foreArmGeo = new THREE.BoxGeometry(0.15, 1.2, 0.15);
        foreArmGeo.translate(0, 0.6, 0); // Pivot at bottom
        const foreArm = new THREE.Mesh(foreArmGeo, bracketMat);
        this.elbowGroup.add(foreArm);

        this.shoulderGroup.add(this.elbowGroup);
        this.joints.elbow = this.elbowGroup;

        // 4. Wrist (Rotates X axis) - Pitch
        this.wristGroup = new THREE.Group();
        this.wristGroup.position.set(0, 1.2, 0);

        const wristServo = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.3), servoMat);
        this.wristGroup.add(wristServo);

        this.elbowGroup.add(this.wristGroup);
        this.joints.wrist = this.wristGroup;

        // 5. Gripper Base (Rotates Y axis - Roll?) or just end effector
        // Let's assume Wrist does pitch, and this part holds the gripper
        this.gripperGroup = new THREE.Group();
        this.gripperGroup.position.set(0, 0.3, 0);

        // Simple Claw Visuals
        const palm = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.2), blackMat);
        this.gripperGroup.add(palm);

        // Left Finger
        this.leftFinger = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.1), bracketMat);
        this.leftFinger.position.set(-0.15, 0.25, 0);
        this.gripperGroup.add(this.leftFinger);

        // Right Finger
        this.rightFinger = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.1), bracketMat);
        this.rightFinger.position.set(0.15, 0.25, 0);
        this.gripperGroup.add(this.rightFinger);

        this.wristGroup.add(this.gripperGroup);
    }

    setPose(pose) {
        // Expect pose object: { base, shoulder, elbow, wrist, gripper } in DEGREES
        const toRad = (deg) => deg * Math.PI / 180;

        if (pose.base !== undefined) this.joints.base.rotation.y = toRad(pose.base);
        if (pose.shoulder !== undefined) this.joints.shoulder.rotation.x = toRad(pose.shoulder);
        if (pose.elbow !== undefined) this.joints.elbow.rotation.x = toRad(pose.elbow);
        if (pose.wrist !== undefined) this.joints.wrist.rotation.x = toRad(pose.wrist);

        if (pose.gripper !== undefined) {
            // Simple open/close animation
            // 0 = closed, 100 = open
            const openVal = Math.max(0, Math.min(100, pose.gripper)) / 100;
            // Map 0..1 to position offset
            // Closed: fingers at +/- 0.05
            // Open: fingers at +/- 0.15
            const offset = 0.05 + (openVal * 0.1);
            this.leftFinger.position.x = -offset;
            this.rightFinger.position.x = offset;
        }
    }
}
