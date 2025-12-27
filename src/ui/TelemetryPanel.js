export class TelemetryPanel {
    constructor() {
        this.container = document.createElement('div');
        this.setupContainer();

        this.canvas = document.createElement('canvas');
        this.canvas.width = 300;
        this.canvas.height = 100;
        this.container.appendChild(this.canvas);

        this.ctx = this.canvas.getContext('2d');

        // Data history
        this.historySize = 100;
        this.data = {
            left: new Array(this.historySize).fill(0),
            right: new Array(this.historySize).fill(0)
        };

        document.body.appendChild(this.container);
    }

    setupContainer() {
        this.container.style.position = 'absolute';
        this.container.style.bottom = '20px';
        this.container.style.left = '20px';
        this.container.style.width = '300px';
        this.container.style.height = '120px';
        this.container.style.backgroundColor = 'rgba(0,0,0,0.6)';
        this.container.style.padding = '10px';
        this.container.style.borderRadius = '8px';
        this.container.style.color = '#fff';
        this.container.style.fontFamily = 'monospace';

        const title = document.createElement('div');
        title.innerText = 'Wheel Velocity Telemetry';
        title.style.fontSize = '12px';
        title.style.marginBottom = '5px';
        this.container.appendChild(title);

        // Legend
        const legend = document.createElement('div');
        legend.innerHTML = '<span style="color:#00ff00">Left</span> | <span style="color:#00ccff">Right</span>';
        legend.style.fontSize = '10px';
        legend.style.marginBottom = '5px';
        this.container.appendChild(legend);
    }

    update(wheelSpeeds) {
        if (!wheelSpeeds) return;

        // Push new data
        this.data.left.push(wheelSpeeds.left);
        this.data.left.shift();

        this.data.right.push(wheelSpeeds.right);
        this.data.right.shift();

        this.draw();
    }

    draw() {
        const w = this.canvas.width;
        const h = this.canvas.height;
        const ctx = this.ctx;

        // Clear
        ctx.clearRect(0, 0, w, h);

        // Axis line
        ctx.strokeStyle = '#555';
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();

        // Scale factors
        const maxSpeed = 5.0; // Assume max speed for scaling
        const step = w / this.historySize;

        // Draw Left (Green)
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < this.historySize; i++) {
            const val = this.data.left[i];
            const y = h / 2 - (val / maxSpeed) * (h / 2);
            if (i === 0) ctx.moveTo(0, y);
            else ctx.lineTo(i * step, y);
        }
        ctx.stroke();

        // Draw Right (Blue)
        ctx.strokeStyle = '#00ccff';
        ctx.beginPath();
        for (let i = 0; i < this.historySize; i++) {
            const val = this.data.right[i];
            const y = h / 2 - (val / maxSpeed) * (h / 2);
            if (i === 0) ctx.moveTo(0, y);
            else ctx.lineTo(i * step, y);
        }
        ctx.stroke();
    }
}
