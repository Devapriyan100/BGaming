import { Component, OnInit, OnDestroy } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameStateService } from '../../services/game-state.service';
import { AudioService } from '../../services/audio.service';
import { ConfigService } from '../../services/config.service';
import { FloatingHeartsComponent } from '../../components/floating-hearts/floating-hearts.component';
import { AnimeCharacterComponent } from '../../components/anime-character/anime-character.component';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [CommonModule, FormsModule, FloatingHeartsComponent, AnimeCharacterComponent],
  template: `
    <div class="welcome-container">
      <app-floating-hearts></app-floating-hearts>

      <div class="welcome-layout" *ngIf="config">
        <!-- Left Character: Boyfriend (desktop) -->
        <div class="welcome-char">
          <app-anime-character
            gender="male"
            [animation]="maleAnim"
            [isTalking]="false"
          ></app-anime-character>
        </div>

        <!-- Mobile Characters Row (shown above card on mobile) -->
        <div class="welcome-chars-mobile">
          <div style="width: 70px;">
            <app-anime-character
              gender="male"
              [animation]="maleAnim"
              [isTalking]="false"
            ></app-anime-character>
          </div>
          <div style="width: 70px;">
            <app-anime-character
              gender="female"
              [animation]="femaleAnim"
              [isTalking]="false"
            ></app-anime-character>
          </div>
        </div>

        <div class="welcome-card">
          <!-- Floating hearts & sparkles inside the card -->
          <div class="card-glow"></div>

          <h1 class="main-title">{{ config.general.title }}</h1>
          <p class="subtitle">{{ config.general.subtitle }}</p>

          <!-- Unlocking Input Panel -->
          <div *ngIf="!unlocked" class="unlock-panel">
            <p class="login-prompt">Who is playing today? ❤️</p>
            <input
              type="text"
              [(ngModel)]="playerName"
              placeholder="Your Name"
              class="styled-input"
              (keyup.enter)="tryUnlock()"
            />
            <input
              type="password"
              [(ngModel)]="unlockPass"
              placeholder="Secret Key (Optional)"
              class="styled-input"
              (keyup.enter)="tryUnlock()"
            />
            <button class="start-btn" (click)="tryUnlock()">
              Verify My Love
            </button>
            <p *ngIf="errorMessage" class="error-msg">{{ errorMessage }}</p>
          </div>

          <!-- Start Game Panel -->
          <div *ngIf="unlocked" class="ready-panel">
            <p class="greeting">Welcome back, {{ playerName }}! Ready for your quest?</p>
            <button class="start-btn pulse" (click)="startAdventure()">
              Start Adventure
            </button>
          </div>
        </div>

        <!-- Right Character: Girlfriend (desktop) -->
        <div class="welcome-char">
          <app-anime-character
            gender="female"
            [animation]="femaleAnim"
            [isTalking]="false"
          ></app-anime-character>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .welcome-container {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      overflow-y: auto;
      font-family: 'Outfit', sans-serif;
      box-sizing: border-box;
      padding: 20px;
    }

    .welcome-layout {
      display: flex;
      align-items: flex-end;
      gap: 30px;
      z-index: 10;
      max-width: 900px;
      width: 95%;
      justify-content: center;
      position: relative;
    }

    .welcome-char {
      width: 140px;
      transition: all 0.5s ease;
      display: flex;
      justify-content: center;
      margin-bottom: 20px;
    }

    .welcome-chars-mobile {
      display: none;
      justify-content: center;
      gap: 20px;
      margin-bottom: 10px;
    }

    @media (max-width: 800px) {
      .welcome-layout {
        flex-direction: column;
        align-items: center;
        gap: 15px;
      }
      .welcome-chars-mobile {
        display: flex;
      }
      .welcome-char {
        display: none;
      }
    }

    .welcome-card {
      background: rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(15px);
      -webkit-backdrop-filter: blur(15px);
      border: 2px solid rgba(255, 255, 255, 0.25);
      border-radius: 30px;
      padding: 40px 30px;
      width: 100%;
      max-width: 440px;
      text-align: center;
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3), 
                  0 0 40px rgba(255, 77, 109, 0.2);
      color: white;
      position: relative;
      animation: fadeIn 1.2s ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .main-title {
      font-size: 2.3rem;
      margin: 0 0 10px 0;
      font-weight: 800;
      background: linear-gradient(45deg, #ff4d6d, #ff8da1, #ffd166);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      text-shadow: 0 0 30px rgba(255, 77, 109, 0.4);
    }

    .subtitle {
      font-size: 1.05rem;
      color: #ffccd5;
      margin-bottom: 25px;
      font-weight: 400;
      letter-spacing: 0.5px;
    }

    .unlock-panel, .ready-panel {
      display: flex;
      flex-direction: column;
      gap: 12px;
      align-items: center;
      width: 100%;
    }

    .login-prompt {
      font-size: 1.05rem;
      color: #fff0f3;
      margin-bottom: 5px;
    }

    .styled-input {
      width: 100%;
      padding: 12px 20px;
      border-radius: 25px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      background: rgba(0, 0, 0, 0.3);
      color: white;
      font-size: 1rem;
      outline: none;
      transition: all 0.3s ease;
      text-align: center;
    }

    .styled-input::placeholder {
      color: rgba(255, 255, 255, 0.5);
    }

    .styled-input:focus {
      border-color: #ff4d6d;
      box-shadow: 0 0 10px rgba(255, 77, 109, 0.5);
      background: rgba(0, 0, 0, 0.45);
    }

    .start-btn {
      width: 100%;
      background: linear-gradient(45deg, #ff4d6d, #ff758f);
      color: white;
      border: none;
      padding: 14px 28px;
      font-size: 1.15rem;
      font-weight: bold;
      border-radius: 25px;
      cursor: pointer;
      box-shadow: 0 5px 15px rgba(255, 77, 109, 0.4);
      transition: all 0.2s ease;
      outline: none;
    }

    .start-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(255, 77, 109, 0.6);
    }

    .start-btn:active {
      transform: translateY(1px);
    }

    .pulse {
      animation: pulseBtn 1.8s infinite alternate;
    }

    @keyframes pulseBtn {
      0% { transform: scale(1); box-shadow: 0 5px 15px rgba(255, 77, 109, 0.4); }
      100% { transform: scale(1.03); box-shadow: 0 8px 25px rgba(255, 77, 109, 0.7); }
    }

    .error-msg {
      color: #ff8da1;
      font-size: 0.9rem;
      margin-top: 5px;
      animation: shake 0.4s ease-in-out;
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      75% { transform: translateX(5px); }
    }

    .greeting {
      font-size: 1.15rem;
      color: #ffe3ec;
      margin-bottom: 10px;
    }
  `]
})
export class WelcomeComponent implements OnInit, OnDestroy {
  config: any = null;
  playerName = '';
  unlockPass = '';
  unlocked = false;
  errorMessage = '';
  isNavigating = false;

  // Character Animations on Welcome Screen
  maleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' | 'sad' | 'excited' | 'thinking' | 'surprised' = 'idle';
  femaleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' | 'sad' | 'excited' | 'thinking' = 'idle';

  private startAdventureTimeout: any = null;


  constructor(
    private gameStateService: GameStateService,
    private audioService: AudioService,
    private configService: ConfigService
  ) {}

  ngOnInit(): void {
    this.configService.loadConfig().subscribe(data => {
      this.config = data;

      // Auto-unlock if name is already stored in game state
      const state = this.gameStateService.getState();
      if (state.currentStage !== 'welcome') {
        this.playerName = this.config.general.girlName;
        this.unlocked = true;
        this.femaleAnim = 'excited';
        this.maleAnim = 'laughing';
      }
    });
  }

  tryUnlock(): void {
    if (!this.playerName.trim()) {
      this.errorMessage = 'Please enter your beautiful name!';
      this.femaleAnim = 'thinking';
      this.maleAnim = 'thinking';
      return;
    }

    const correctName = this.config.general.girlName.toLowerCase();
    const correctPass = this.config.general.unlockKey.toLowerCase();
    const inputName = this.playerName.trim().toLowerCase();
    const inputPass = this.unlockPass.trim().toLowerCase();

    // Check matches
    if (inputName === correctName) {
      if (inputPass === '' || inputPass === correctPass) {
        this.unlocked = true;
        this.errorMessage = '';
        this.audioService.playSFX('media/songs/level_win.mp3');
        this.femaleAnim = 'laughing';
        this.maleAnim = 'excited';
      } else {
        this.errorMessage = 'Mmh... that secret key does not match!';
        this.femaleAnim = 'sad';
        this.maleAnim = 'thinking';
      }
    } else {
      this.errorMessage = "Sorry, that doesn't look like her name! ❤️";
      this.femaleAnim = 'sad';
      this.maleAnim = 'thinking';
    }
  }

  ngOnDestroy(): void {
    if (this.startAdventureTimeout) {
      clearTimeout(this.startAdventureTimeout);
    }
  }

  startAdventure(): void {
    if (this.isNavigating) return;
    this.isNavigating = true;

    // Cheer
    this.femaleAnim = 'jumping';
    this.maleAnim = 'jumping';
    this.audioService.playSFX('media/songs/click.mp3');
    
    // Start background romantic music
    this.audioService.playMusic(this.config.general.welcomeMusic || 'media/songs/welcome_piano.mp3', true);
    
    // Progress stage with a small delay so they see characters jumping!
    if (this.startAdventureTimeout) clearTimeout(this.startAdventureTimeout);
    this.startAdventureTimeout = setTimeout(() => {
      this.gameStateService.setStage('intro-cinematic');
    }, 700);
  }
}
