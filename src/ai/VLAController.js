export class VLAController {
    constructor(inputManager, robot, onArmUpdate) {
        this.inputManager = inputManager; // For overriding manual control if needed
        this.robot = robot;
        this.onArmUpdate = onArmUpdate; // Callback for UI sync
        this.commandQueue = [];
        this.currentAction = null;
        this.actionTimer = 0;

        // Override flag
        this.isActive = false;
        this.overrideCmd = { v: 0, w: 0 };
    }

    execute(plan) {
        if (!plan) return;
        console.log("VLA Execution:", plan);

        if (plan.action === 'move') {
            this.commandQueue.push({ type: 'move', params: plan.params });
            this.isActive = true;
        } else if (plan.action === 'arm') {
            this.commandQueue.push({ type: 'arm', params: plan.params });
            this.isActive = true;
        } else if (plan.action === 'stop') {
            this.stop();
        } else if (plan.action === 'sequence') {
            if (plan.params && plan.params.steps) {
                // Add all steps to the queue in order
                plan.params.steps.forEach(step => {
                    if (step.action === 'move') {
                        this.commandQueue.push({ type: 'move', params: step.params });
                    } else if (step.action === 'arm') {
                        this.commandQueue.push({ type: 'arm', params: step.params });
                    }
                });
                this.isActive = true;
            }
        }
    }

    update(dt) {
        if (!this.isActive) return null;

        if (!this.currentAction) {
            if (this.commandQueue.length > 0) {
                this.currentAction = this.commandQueue.shift();
                this.actionTimer = 0;
                console.log("Starting Action:", this.currentAction);
            } else {
                this.isActive = false;
                this.overrideCmd = { v: 0, w: 0 };
                return null;
            }
        }

        // Process Current Action
        if (this.currentAction.type === 'move') {
            const { v, w, duration } = this.currentAction.params;
            this.overrideCmd = { v, w };

            this.actionTimer += dt;
            if (this.actionTimer >= duration) {
                this.currentAction = null; // Done
                this.overrideCmd = { v: 0, w: 0 };
            }
            return this.overrideCmd;

        } else if (this.currentAction.type === 'arm') {
            const { joints } = this.currentAction.params;
            if (this.robot && this.robot.updateArm) {
                this.robot.updateArm(joints);
                // Sync UI if callback provided
                if (this.onArmUpdate) {
                    this.onArmUpdate(joints);
                }
            }
            this.currentAction = null; // Done immediately (simulation)
            return { v: 0, w: 0 };
        }

        return null;
    }

    stop() {
        this.commandQueue = [];
        this.currentAction = null;
        this.isActive = false;
        this.overrideCmd = { v: 0, w: 0 };
    }
}
