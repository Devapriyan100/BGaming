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
  private fadingAudios: HTMLAudioElement[] = [];
  private fadeIntervals: any[] = [];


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

    const oldAudio = this.bgMusic;
    if (oldAudio) {
      // Pause any existing fading ones
      this.stopFadingAudios();

      // Start fade out of old music
      this.fadingAudios.push(oldAudio);
      const startVolume = oldAudio.volume;
      if (startVolume === 0 || this.isMuted) {
        oldAudio.pause();
        this.fadingAudios = [];
      } else {
        const stepMs = 50;
        const durationMs = 800;
        const steps = durationMs / stepMs;
        const volumeStep = startVolume / steps;
        const intervalId = setInterval(() => {
          const nextVolume = oldAudio.volume - volumeStep;
          if (nextVolume <= 0) {
            oldAudio.volume = 0;
            oldAudio.pause();
            clearInterval(intervalId);
            const idx = this.fadeIntervals.indexOf(intervalId);
            if (idx > -1) this.fadeIntervals.splice(idx, 1);
            const aIdx = this.fadingAudios.indexOf(oldAudio);
            if (aIdx > -1) this.fadingAudios.splice(aIdx, 1);
          } else {
            oldAudio.volume = nextVolume;
          }
        }, stepMs);
        this.fadeIntervals.push(intervalId);
      }
    }

    // Play new music
    this.currentMusicSrc = src;
    this.bgMusic = new Audio(src);
    this.bgMusic.loop = loop;
    this.bgMusic.volume = this.isMuted ? 0 : this.globalVolume;
    this.bgMusic.play().catch(err => {
      console.warn('Audio play blocked by browser. Will play after user interaction.', err);
    });
  }

  stopMusic(): void {
    if (this.bgMusic) {
      const oldAudio = this.bgMusic;
      this.bgMusic = null;
      this.currentMusicSrc = '';

      // Pause existing fading ones
      this.stopFadingAudios();

      this.fadingAudios.push(oldAudio);
      const startVolume = oldAudio.volume;
      if (startVolume === 0 || this.isMuted) {
        oldAudio.pause();
        this.fadingAudios = [];
      } else {
        const stepMs = 50;
        const durationMs = 800;
        const steps = durationMs / stepMs;
        const volumeStep = startVolume / steps;
        const intervalId = setInterval(() => {
          const nextVolume = oldAudio.volume - volumeStep;
          if (nextVolume <= 0) {
            oldAudio.volume = 0;
            oldAudio.pause();
            clearInterval(intervalId);
            const idx = this.fadeIntervals.indexOf(intervalId);
            if (idx > -1) this.fadeIntervals.splice(idx, 1);
            const aIdx = this.fadingAudios.indexOf(oldAudio);
            if (aIdx > -1) this.fadingAudios.splice(aIdx, 1);
          } else {
            oldAudio.volume = nextVolume;
          }
        }, stepMs);
        this.fadeIntervals.push(intervalId);
      }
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
    if (this.isMuted) {
      this.stopSpeaking();
    }
    return this.isMuted;
  }

  speak(text: string, speaker: 'male' | 'female' | 'system'): void {
    if (this.isMuted) return;
    this.stopSpeaking();

    if ('speechSynthesis' in window) {
      // Remove emoticons, stars, brackets and extra whitespace for clean speech output
      const cleanText = text
        .replace(/[*#\\(\\)\\[\\]]/g, '')
        .replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, '')
        .trim();

      if (!cleanText) return;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      const voices = window.speechSynthesis.getVoices();

      // Pitch and rate customization based on speaker gender (Cartoon values)
      if (speaker === 'female') {
        const femaleVoice = voices.find(v => 
          v.name.toLowerCase().includes('female') || 
          v.name.toLowerCase().includes('zira') || 
          v.name.toLowerCase().includes('google us english') || 
          v.name.toLowerCase().includes('hazel') || 
          v.lang.startsWith('en') && (v.name.toLowerCase().includes('girl') || v.name.toLowerCase().includes('female'))
        );
        if (femaleVoice) utterance.voice = femaleVoice;
        utterance.pitch = 1.85; // Squeaky cartoon girl voice
        utterance.rate = 1.25;  // Energetic cartoon rate
      } else if (speaker === 'male') {
        const maleVoice = voices.find(v => 
          v.name.toLowerCase().includes('male') || 
          v.name.toLowerCase().includes('david') || 
          v.name.toLowerCase().includes('google uk english male') ||
          v.lang.startsWith('en') && (v.name.toLowerCase().includes('guy') || v.name.toLowerCase().includes('male'))
        );
        if (maleVoice) utterance.voice = maleVoice;
        utterance.pitch = 1.55; // Squeaky cartoon guy voice
        utterance.rate = 1.15;
      } else {
        // System / Narrator speaker
        utterance.pitch = 1.1;
        utterance.rate = 1.0;
      }

      utterance.volume = this.globalVolume;
      window.speechSynthesis.speak(utterance);
    }
  }

  stopSpeaking(): void {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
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

  private stopFadingAudios(): void {
    this.fadingAudios.forEach(audio => {
      try {
        audio.pause();
      } catch (e) {}
    });
    this.fadingAudios = [];
    this.fadeIntervals.forEach(id => clearInterval(id));
    this.fadeIntervals = [];
  }
}
