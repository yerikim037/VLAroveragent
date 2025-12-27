export class SafetyController {
    constructor() {
        this.enabled = true;
        this.autonomousMode = false;
        this.minDistance = 0.3; // 30cm emergency stop

        // FSM State
        this.fsmState = 'IDLE'; // IDLE, BACKING, TURNING
        this.fsmTimer = 0;
    }

    process(cmd, sensorData, dt) {
        // 1. Emergency Stop (Safety overrides everything)
        // If getting too close to obstacle while moving forward
        if (sensorData.ultrasonic < this.minDistance && cmd.v > 0) {
            console.warn('Emergency Stop: Obstacle Detected!');
            cmd.v = 0;
            // Allow rotation or backward, but stop forward
        }

        // 2. Autonomous Mode (Simple Obstacle Avoidance)
        if (this.autonomousMode) {
            return this.runAutonomy(sensorData, dt);
        }

        return cmd;
    }

    runAutonomy(sensorData, dt) {
        let cmd = { v: 0.5, w: 0 }; // Default: Cruise Forward

        switch (this.fsmState) {
            case 'IDLE':
                // Check if blocked
                if (sensorData.ultrasonic < 0.5 || sensorData.ir.left || sensorData.ir.right) {
                    this.fsmState = 'BACKING';
                    this.fsmTimer = 1.0; // Back up for 1s
                }
                break;

            case 'BACKING':
                cmd.v = -0.5;
                cmd.w = 0;
                this.fsmTimer -= dt;
                if (this.fsmTimer <= 0) {
                    this.fsmState = 'TURNING';
                    this.fsmTimer = 1.0; // Turn for 1s
                }
                break;

            case 'TURNING':
                cmd.v = 0;
                // Turn direction based on sensor? 
                // If IR Left triggered, turn Right. Default Right.
                cmd.w = -2.0;
                this.fsmTimer -= dt;
                if (this.fsmTimer <= 0) {
                    this.fsmState = 'IDLE';
                }
                break;
        }

        return cmd;
    }

    toggleAutonomy(enabled) {
        this.autonomousMode = enabled;
        this.fsmState = 'IDLE';
        console.log(`Autonomous Mode: ${enabled}`);
    }
}
