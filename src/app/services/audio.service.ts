import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private bgMusic: HTMLAudioElement | null = null;
  private voiceAudio: HTMLAudioElement | null = null;
  private currentMusicSrc = '';
  private globalVolume = 0.5;
  private isMuted = false;

  constructor() {
    // Try to load initial mute state
    const savedMute = localStorage.getItem('love_quest_mute_state');
    if (savedMute) {
      this.isMuted = savedMute === 'true';
    }
  }

  playMusic(src: string, loop = true): void {
    if (!src) return;
    if (this.currentMusicSrc === src && this.bgMusic && !this.bgMusic.paused) {
      return; // Already playing
    }

    const startNewMusic = () => {
      this.currentMusicSrc = src;
      this.bgMusic = new Audio(src);
      this.bgMusic.loop = loop;
      this.bgMusic.volume = this.isMuted ? 0 : this.globalVolume;
      this.bgMusic.play().catch(err => {
        // Autoplay policy might block it until a user interaction
        console.warn('Audio play blocked by browser. Will play after user interaction.', err);
      });
    };

    if (this.bgMusic && !this.bgMusic.paused) {
      this.fadeOut(this.bgMusic, 800, () => {
        this.bgMusic = null;
        startNewMusic();
      });
    } else {
      startNewMusic();
    }
  }

  stopMusic(): void {
    if (this.bgMusic) {
      this.fadeOut(this.bgMusic, 800, () => {
        this.bgMusic?.pause();
        this.bgMusic = null;
        this.currentMusicSrc = '';
      });
    }
  }

  playSFX(src: string): void {
    if (this.isMuted) return;
    const sfx = new Audio(src);
    sfx.volume = this.globalVolume;
    sfx.play().catch(() => {});
  }

  playVoice(src: string, onEndedCallback?: () => void): void {
    this.stopVoice();
    if (!src) {
      if (onEndedCallback) onEndedCallback();
      return;
    }

    this.voiceAudio = new Audio(src);
    this.voiceAudio.volume = this.isMuted ? 0 : 1.0; // Voice line volume higher for clarity
    if (onEndedCallback) {
      this.voiceAudio.onended = onEndedCallback;
    }
    this.voiceAudio.play().catch(err => {
      console.warn('Voice play blocked:', err);
      if (onEndedCallback) onEndedCallback();
    });
  }

  stopVoice(): void {
    if (this.voiceAudio) {
      this.voiceAudio.pause();
      this.voiceAudio = null;
    }
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    localStorage.setItem('love_quest_mute_state', String(this.isMuted));

    if (this.bgMusic) {
      this.bgMusic.volume = this.isMuted ? 0 : this.globalVolume;
    }
    if (this.voiceAudio) {
      this.voiceAudio.volume = this.isMuted ? 0 : 1.0;
    }
    return this.isMuted;
  }

  getMutedState(): boolean {
    return this.isMuted;
  }

  setVolume(volume: number): void {
    this.globalVolume = Math.max(0, Math.min(1, volume));
    if (this.bgMusic && !this.isMuted) {
      this.bgMusic.volume = this.globalVolume;
    }
  }

  private fadeOut(audio: HTMLAudioElement, durationMs: number, callback: () => void): void {
    const startVolume = audio.volume;
    if (startVolume === 0 || this.isMuted) {
      audio.pause();
      callback();
      return;
    }

    const stepMs = 50;
    const steps = durationMs / stepMs;
    const volumeStep = startVolume / steps;

    let currentStep = 0;
    const interval = setInterval(() => {
      if (!audio) {
        clearInterval(interval);
        return;
      }
      const nextVolume = audio.volume - volumeStep;
      if (nextVolume <= 0) {
        audio.volume = 0;
        audio.pause();
        clearInterval(interval);
        callback();
      } else {
        audio.volume = nextVolume;
      }
      currentStep++;
    }, stepMs);
  }
}
