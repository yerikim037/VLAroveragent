export class VoiceManager {
    constructor(onResult, onStatusChange) {
        this.onResult = onResult;
        this.onStatusChange = onStatusChange;
        this.isListening = false;

        if ('webkitSpeechRecognition' in window) {
            this.recognition = new webkitSpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'ko-KR'; // Default to Korean

            this.recognition.onstart = () => {
                this.isListening = true;
                this.updateStatus('Listening...');
            };

            this.recognition.onend = () => {
                this.isListening = false;
                this.updateStatus('Idle');
            };

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                console.log('Voice recognized:', transcript);
                if (this.onResult) this.onResult(transcript);
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                this.updateStatus('Error: ' + event.error);
            };
        } else {
            console.warn('Web Speech API not supported in this browser.');
            this.updateStatus('Not Supported');
        }
    }

    toggle() {
        if (!this.recognition) return;

        if (this.isListening) {
            this.recognition.stop();
        } else {
            this.recognition.start();
        }
    }

    updateStatus(status) {
        if (this.onStatusChange) this.onStatusChange(this.isListening, status);
    }
}
