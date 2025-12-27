import '/src/styles/index.css';
import { SceneManager } from './renderer/SceneManager.js';
import { Environment } from './renderer/Environment.js';
import { RobotModel } from './renderer/RobotModel.js';
import { InputManager } from './controls/InputManager.js';
import { PhysicsEngine } from './simulation/PhysicsEngine.js';
import { ControlPanel } from './ui/ControlPanel.js';
import { SensorSimulator } from './simulation/SensorSimulator.js';
import { CameraView } from './ui/CameraView.js';
import { SafetyController } from './simulation/SafetyController.js';
import { Minimap } from './ui/Minimap.js';
import { TelemetryPanel } from './ui/TelemetryPanel.js';
import { VoiceManager } from './controls/VoiceManager.js';
import { LLMService } from './ai/LLMService.js';
import { VLAController } from './ai/VLAController.js';

class SimulationApp {
  constructor() {
    this.canvas = document.getElementById('sim-canvas');
    this.sceneManager = new SceneManager(this.canvas);
    this.inputManager = new InputManager();
    this.physicsEngine = new PhysicsEngine();

    this.lastTime = performance.now();
    this.initWorld();

    // Sensors & Safety
    this.sensorSimulator = new SensorSimulator(this.sceneManager.scene, this.robot);
    this.safetyController = new SafetyController();

    // Camera View (PIP)
    this.cameraView = new CameraView(this.sceneManager.scene, this.robot);

    // Minimap
    this.minimap = new Minimap(this.sceneManager.scene, this.robot);

    // Telemetry
    this.telemetryPanel = new TelemetryPanel();

    // AI / VLA
    this.llmService = new LLMService();
    this.vlaController = new VLAController(
      this.inputManager,
      this.robot,
      (armState) => this.controlPanel.setArmState(armState) // Sync UI on VLA arm move
    );

    // Voice Manager
    this.voiceManager = new VoiceManager(
      (transcript) => this.handleVoiceCommand(transcript),
      (isListening, status) => this.controlPanel.updateVoiceStatus(isListening, status)
    );

    // UI
    this.controlPanel = new ControlPanel(
      (armState) => this.robot.updateArm(armState),
      (enabled) => this.safetyController.toggleAutonomy(enabled),
      () => this.voiceManager.toggle()
    );

    this.animate();
  }

  async handleVoiceCommand(text) {
    console.log("Process Command:", text);
    this.controlPanel.updateVoiceStatus(false, `Thinking... "${text}"`);

    // 1. Capture Vision
    const image = this.cameraView.getSnapshot();

    // 2. Ask LLM
    const plan = await this.llmService.analyze(text, image);

    if (plan.error) {
      this.controlPanel.updateVoiceStatus(false, `Error: ${plan.error}`);
      return;
    }

    console.log("LLM Plan:", plan);
    this.controlPanel.updateVoiceStatus(false, `Exec: ${plan.reason || plan.action}`);

    // 3. Execute
    this.vlaController.execute(plan);
  }

  initWorld() {
    // Add Environment
    const environment = new Environment();
    this.sceneManager.add(environment);

    // Add Robot
    this.robot = new RobotModel();
    this.sceneManager.add(this.robot);
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));

    const now = performance.now();
    const dt = Math.min((now - this.lastTime) * 0.001, 0.1); // Cap dt
    this.lastTime = now;

    // 1. Get Input
    let cmd = this.inputManager.getCommand();

    // 2. Update Sensors
    this.sensorSimulator.update();
    const sensorData = this.sensorSimulator.getReadings();
    this.controlPanel.updateSensorDisplay(sensorData);

    // 3. Safety & Autonomy Override
    cmd = this.safetyController.process(cmd, sensorData, dt);

    // 3.5 VLA Override (AI Commands)
    const vlaCmd = this.vlaController.update(dt);
    if (vlaCmd) {
      cmd = vlaCmd; // VLA takes priority if active
    }

    // 4. Update Physics
    this.physicsEngine.setTargetVelocity(cmd);
    this.physicsEngine.update(dt);
    const pose = this.physicsEngine.getPose();
    const wheelSpeeds = this.physicsEngine.getWheelSpeeds();

    // 5. Update Robot Visuals
    this.robot.updateMovement(pose, wheelSpeeds, dt);

    // 6. Update Camera View
    this.cameraView.update();

    // 7. Update Minimap
    this.minimap.update();

    // 8. Update Telemetry
    this.telemetryPanel.update(wheelSpeeds);

    // 9. Render Main Scene
    this.sceneManager.update();
  }
}

// Start App when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  window.app = new SimulationApp();
});
