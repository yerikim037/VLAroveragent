export class ControlPanel {
    constructor(onUpdate, onAutonomyToggle, onVoiceToggle) {
        this.onUpdate = onUpdate;
        this.onAutonomyToggle = onAutonomyToggle;
        this.onVoiceToggle = onVoiceToggle;
        this.state = {
            base: 0,
            shoulder: 0,
            elbow: 0,
            wrist: 0,
            gripper: 50 // 0-100%
        };

        this.createPanel();
    }

    createPanel() {
        // Container
        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.top = '20px';
        container.style.right = '20px';
        container.style.width = '250px';
        container.style.padding = '15px';
        container.style.background = 'rgba(30, 30, 30, 0.8)';
        container.style.backdropFilter = 'blur(10px)';
        container.style.borderRadius = '12px';
        container.style.border = '1px solid rgba(255, 255, 255, 0.1)';
        container.style.color = '#fff';
        container.style.fontFamily = 'Inter, sans-serif';

        const title = document.createElement('h3');
        title.innerText = 'Robot Arm Control';
        title.style.margin = '0 0 15px 0';
        title.style.fontSize = '16px';
        container.appendChild(title);

        // Sliders
        this.createSlider(container, 'Base (Yaw)', 'base', -180, 180, 0);
        this.createSlider(container, 'Shoulder (Pitch)', 'shoulder', -90, 90, 0);
        this.createSlider(container, 'Elbow (Pitch)', 'elbow', -90, 90, 0);
        this.createSlider(container, 'Wrist (Pitch)', 'wrist', -90, 90, 0);
        this.createSlider(container, 'Gripper', 'gripper', 0, 100, 50);

        // Autonomy Toggle
        this.addAutonomyToggle(container);

        // Voice Command (STT)
        this.addVoiceControl(container);

        // Sensor Display
        this.addSensorDisplay(container);

        document.body.appendChild(container);
    }

    addVoiceControl(parent) {
        const wrapper = document.createElement('div');
        wrapper.style.marginBottom = '10px';

        this.voiceBtn = document.createElement('button');
        this.voiceBtn.innerText = '🎤 Voice Command';
        this.voiceBtn.style.width = '100%';
        this.voiceBtn.style.padding = '12px';
        this.voiceBtn.style.background = '#444';
        this.voiceBtn.style.color = 'white';
        this.voiceBtn.style.border = 'none';
        this.voiceBtn.style.borderRadius = '4px';
        this.voiceBtn.style.cursor = 'pointer';
        this.voiceBtn.style.marginTop = '5px';

        this.voiceBtn.addEventListener('click', () => {
            if (this.onVoiceToggle) this.onVoiceToggle();
        });

        this.voiceStatus = document.createElement('div');
        this.voiceStatus.style.fontSize = '10px';
        this.voiceStatus.style.color = '#aaa';
        this.voiceStatus.style.textAlign = 'center';
        this.voiceStatus.style.marginTop = '2px';
        this.voiceStatus.innerText = 'Click to Speak';

        wrapper.appendChild(this.voiceBtn);
        wrapper.appendChild(this.voiceStatus);
        parent.appendChild(wrapper);
    }

    updateVoiceStatus(isListening, statusText) {
        if (!this.voiceBtn) return;

        if (isListening) {
            this.voiceBtn.style.background = '#ff4444';
            this.voiceBtn.innerText = '🔴 Listening...';
            this.voiceBtn.classList.add('pulse'); // You might want to add CSS for pulse
        } else {
            this.voiceBtn.style.background = '#444';
            this.voiceBtn.innerText = '🎤 Voice Command';
            this.voiceBtn.classList.remove('pulse');
        }
        this.voiceStatus.innerText = statusText;
    }

    addAutonomyToggle(parent) {
        const wrapper = document.createElement('div');
        wrapper.style.marginBottom = '10px';

        // Simple Checkbox-like button
        this.autoBtn = document.createElement('button');
        this.autoBtn.innerText = 'Autonomous Mode: OFF';
        this.autoBtn.style.width = '100%';
        this.autoBtn.style.padding = '8px';
        this.autoBtn.style.background = '#d32f2f'; // Red (Off)
        this.autoBtn.style.color = 'white';
        this.autoBtn.style.border = 'none';
        this.autoBtn.style.borderRadius = '4px';
        this.autoBtn.style.cursor = 'pointer';

        this.autoBtn.addEventListener('click', () => {
            const isAuto = this.autoBtn.innerText.includes('OFF');
            this.setAutoMode(isAuto);
        });

        wrapper.appendChild(this.autoBtn);
        parent.appendChild(wrapper);
    }

    setAutoMode(enabled) {
        if (enabled) {
            this.autoBtn.innerText = 'Autonomous Mode: ON';
            this.autoBtn.style.background = '#388e3c'; // Green
        } else {
            this.autoBtn.innerText = 'Autonomous Mode: OFF';
            this.autoBtn.style.background = '#d32f2f'; // Red
        }

        if (this.onAutonomyToggle) this.onAutonomyToggle(enabled);
    }

    addSensorDisplay(parent) {
        const wrapper = document.createElement('div');
        wrapper.style.marginTop = '20px';
        wrapper.style.paddingTop = '10px';
        wrapper.style.borderTop = '1px solid rgba(255,255,255,0.2)';

        const title = document.createElement('div');
        title.innerText = 'Sensors';
        title.style.fontWeight = 'bold';
        title.style.marginBottom = '5px';
        wrapper.appendChild(title);

        this.sensorInfo = document.createElement('div');
        this.sensorInfo.style.fontSize = '12px';
        this.sensorInfo.style.fontFamily = 'monospace';
        this.sensorInfo.innerText = 'Ultrasonic: -- cm';
        wrapper.appendChild(this.sensorInfo);

        this.irInfo = document.createElement('div');
        this.irInfo.style.fontSize = '12px';
        this.irInfo.style.fontFamily = 'monospace';
        this.irInfo.style.marginTop = '4px';
        this.irInfo.innerText = 'IR: [ ] [ ]';
        wrapper.appendChild(this.irInfo);

        parent.appendChild(wrapper);
    }

    updateSensorDisplay(data) {
        if (!this.sensorInfo || !this.irInfo) return;
        // dist is in meters, convert to cm
        const distCm = (data.ultrasonic * 100).toFixed(1);
        this.sensorInfo.innerText = `Ultrasonic: ${distCm} cm`;

        // Change color based on distance
        if (data.ultrasonic < 0.2) this.sensorInfo.style.color = '#ff4444'; // Red
        else if (data.ultrasonic < 0.5) this.sensorInfo.style.color = '#ffbb33'; // Orange
        else this.sensorInfo.style.color = '#00C851'; // Green

        // IR Display
        const leftMark = data.ir.left ? '■' : '□';
        const rightMark = data.ir.right ? '■' : '□';
        this.irInfo.innerText = `IR: [${leftMark}] [${rightMark}]`;
        this.irInfo.style.color = (data.ir.left || data.ir.right) ? '#ff4444' : '#00C851';
    }

    createSlider(parent, label, key, min, max, initial) {
        const wrapper = document.createElement('div');
        wrapper.style.marginBottom = '12px';

        const labelEl = document.createElement('div');
        labelEl.style.display = 'flex';
        labelEl.style.justifyContent = 'space-between';
        labelEl.style.fontSize = '12px';
        labelEl.style.marginBottom = '4px';
        labelEl.innerHTML = `<span>${label}</span><span id="val-${key}">${initial}</span>`;
        wrapper.appendChild(labelEl);

        const input = document.createElement('input');
        input.type = 'range';
        input.id = `slider-${key}`; // Add ID for access
        input.min = min;
        input.max = max;
        input.value = initial;
        input.style.width = '100%';
        input.style.cursor = 'pointer';

        input.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            this.state[key] = val;
            document.getElementById(`val-${key}`).innerText = val;
            if (this.onUpdate) this.onUpdate(this.state);
        });

        wrapper.appendChild(input);
        parent.appendChild(wrapper);
    }

    setArmState(newState) {
        // newState: { shoulder: 45, gripper: 100, ... }
        Object.keys(newState).forEach(key => {
            if (this.state.hasOwnProperty(key)) {
                const val = newState[key];
                this.state[key] = val;

                // Update UI elements if they exist
                const slider = document.getElementById(`slider-${key}`);
                const labelVal = document.getElementById(`val-${key}`);

                if (slider) slider.value = val;
                if (labelVal) labelVal.innerText = val;
            }
        });
        // Note: we don't call this.onUpdate here to avoid loop if this was triggered BY robot update
        // But if this is from VLA, visual update happens in VLAController -> RobotModel
    }
}
