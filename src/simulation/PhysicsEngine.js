export class PhysicsEngine {
    constructor() {
        this.pose = { x: 0, y: 0, theta: 0 }; // 2D Plane pose
        this.velocity = { v: 0, w: 0 };
        this.maxSpeed = 2.0; // meters per second
        this.maxRotSpeed = 2.0; // radians per second
        this.accel = 5.0; // acceleration
    }

    setTargetVelocity(cmd) {
        // Simple smoothing or direct assignment could go here
        // For now, let's just target the inputs directly but smooth them in update
        this.targetV = cmd.v * this.maxSpeed;
        this.targetW = cmd.w * this.maxRotSpeed;
    }

    update(dt) {
        // Simple lerp for acceleration simulation
        const alpha = Math.min(dt * this.accel, 1.0);
        this.velocity.v += (this.targetV - this.velocity.v) * alpha;
        this.velocity.w += (this.targetW - this.velocity.w) * alpha;

        // Kinematics (Unicycle model)
        // x_dot = v * cos(theta)
        // y_dot = v * sin(theta)
        // theta_dot = w

        this.pose.theta += this.velocity.w * dt;
        this.pose.x += this.velocity.v * Math.cos(this.pose.theta) * dt;
        this.pose.y -= this.velocity.v * Math.sin(this.pose.theta) * dt; // Inverts Y because Three.js/Canvas usually differs? No, Three.js Z is depth. 
        // Let's use standard: X is Right, Z is Down/Forward (in 3D).
        // Standard robotics: X forward, Y left.
        // Three.js: Y up. X Right, Z Forward (or backward).

        // Let's map: 
        // Robot Forward = -Z (Standard OpenGL view) or +X?
        // Let's assume +Z is "South", -Z is "North" (Forward).
        // Then X is "East".

        // If theta=0 means facing -Z (Forward).
        // v * cos(theta) -> velocity in Z? No.

        // Let's define: Forward = -Z axis.
        // X axis = Right.
        // Theta = 0 aligns with -Z.
        // Positive Rotation (w > 0) = Turning Left (CCW around Y up).

        // dx = -v * sin(theta) * dt
        // dz = -v * cos(theta) * dt
        // dtheta = w * dt

        // Let's verify:
        // Theta=0: dx=0, dz=-v. (Moving North). Correct.
        // Theta=90 (PI/2): dx=-v, dz=0. Wait, sin(90)=1. dx=-v (Left).
        // But X is Right. So Left is -X. Correct.

        // Update state
        const dx = -this.velocity.v * Math.sin(this.pose.theta) * dt;
        const dz = -this.velocity.v * Math.cos(this.pose.theta) * dt;

        this.pose.x += dx;
        this.pose.z = (this.pose.z || 0) + dz;

        // We need to return the 3D position
    }

    getPose() {
        return {
            position: { x: this.pose.x, y: 0, z: this.pose.z || 0 },
            rotation: this.pose.theta
        };
    }

    getWheelSpeeds() {
        // Differential Drive kinematics for animation
        // Left = v - w*L
        // Right = v + w*L
        // Just approximations for visual
        const L = 0.5; // Half width
        return {
            left: this.velocity.v - this.velocity.w * L,
            right: this.velocity.v + this.velocity.w * L
        };
    }
}
