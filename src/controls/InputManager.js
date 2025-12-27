export class InputManager {
    constructor() {
        this.keys = {
            w: false,
            a: false,
            s: false,
            d: false,
            ArrowUp: false,
            ArrowDown: false,
            ArrowLeft: false,
            ArrowRight: false
        };

        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));
    }

    onKeyDown(e) {
        if (this.keys.hasOwnProperty(e.key)) {
            this.keys[e.key] = true;
        }
    }

    onKeyUp(e) {
        if (this.keys.hasOwnProperty(e.key)) {
            this.keys[e.key] = false;
        }
    }

    getCommand() {
        let v = 0; // Linear velocity
        let w = 0; // Angular velocity

        if (this.keys.w || this.keys.ArrowUp) v += 1.0;
        if (this.keys.s || this.keys.ArrowDown) v -= 1.0;
        if (this.keys.a || this.keys.ArrowLeft) w += 1.0; // Turn Left
        if (this.keys.d || this.keys.ArrowRight) w -= 1.0; // Turn Right

        return { v, w };
    }
}
