let audioContext: AudioContext | null = null;
let unlockRegistered = false;

type WebkitAudioWindow = Window & {
    webkitAudioContext?: typeof AudioContext;
};

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') {
        return null;
    }

    if (!audioContext) {
        const AudioContextConstructor = window.AudioContext ?? (window as WebkitAudioWindow).webkitAudioContext;

        if (!AudioContextConstructor) {
            return null;
        }

        audioContext = new AudioContextConstructor();
    }

    return audioContext;
}

function scheduleChime(context: AudioContext): void {
    const start = context.currentTime + 0.01;
    const notes = [
        { frequency: 987.77, offset: 0, duration: 0.16, volume: 0.16 },
        { frequency: 1318.51, offset: 0.17, duration: 0.22, volume: 0.14 },
    ];

    for (const note of notes) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.value = note.frequency;

        gain.gain.setValueAtTime(0.0001, start + note.offset);
        gain.gain.exponentialRampToValueAtTime(note.volume, start + note.offset + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + note.offset + note.duration);

        oscillator.connect(gain);
        gain.connect(context.destination);

        oscillator.start(start + note.offset);
        oscillator.stop(start + note.offset + note.duration + 0.02);
    }
}

export function playNotificationSound(): void {
    const context = getAudioContext();

    if (!context) {
        return;
    }

    if (context.state === 'suspended') {
        void context
            .resume()
            .then(() => scheduleChime(context))
            .catch(() => {});
        return;
    }

    scheduleChime(context);
}

export function registerNotificationSoundUnlock(): void {
    if (unlockRegistered || typeof window === 'undefined') {
        return;
    }

    unlockRegistered = true;

    const unlock = () => {
        const context = getAudioContext();

        if (context?.state === 'suspended') {
            void context.resume();
        }

        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
}
