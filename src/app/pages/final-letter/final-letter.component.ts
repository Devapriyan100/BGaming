import { Component, OnInit, OnDestroy } from '@angular/core';

import { CommonModule } from '@angular/common';
import { GameStateService } from '../../services/game-state.service';
import { ConfigService } from '../../services/config.service';
import { AudioService } from '../../services/audio.service';
import { AnimeCharacterComponent } from '../../components/anime-character/anime-character.component';
import { FireworksComponent } from '../../components/fireworks/fireworks.component';

type FinalPhase = 'gift-box' | 'video-player' | 'love-letter' | 'end-screen';

@Component({
  selector: 'app-final-letter',
  standalone: true,
  imports: [CommonModule, AnimeCharacterComponent, FireworksComponent],
  template: `
    <div class="final-container" *ngIf="config">
      <!-- Fireworks Canvas in the background of letter and end screen -->
      <app-fireworks *ngIf="phase === 'love-letter' || phase === 'end-screen'"></app-fireworks>

      <!-- 1. Gift Box Opening Phase -->
      <div *ngIf="phase === 'gift-box'" class="gift-box-stage">
        <h2 class="prompt-text">You unlocked the final key! Click the box to open your gift:</h2>
        <div class="gift-box-wrapper" (click)="openGiftBox()">
          <div class="gift-box" [ngClass]="{ 'shake': isBoxShaking }">
            <div class="lid"></div>
            <div class="box-body"></div>
            <div class="ribbon"></div>
          </div>
          <div class="gift-shadow"></div>
        </div>
      </div>

      <!-- 2. Birthday Video Message Phase -->
      <div *ngIf="phase === 'video-player'" class="video-stage">
        <div class="video-container">
          <video
            #birthdayVideo
            [src]="config.finalBirthdayVideo || 'media/videos/birthday_wish.mp4'"
            class="birthday-video"
            controls
            autoplay
            playsinline
            (ended)="onVideoEnded()"
          ></video>
        </div>
        <button class="skip-btn" (click)="onVideoEnded()">Skip Video ➔</button>
      </div>

      <!-- 3. Love Letter Phase -->
      <div *ngIf="phase === 'love-letter'" class="letter-stage">
        <div class="letter-card">
          <div class="letter-header">💌 A Special Message</div>
          <div class="letter-body">
            <h1 class="letter-title">{{ config.loveLetter.heading }}</h1>
            <div class="paragraphs-list">
              <p
                *ngFor="let paragraph of config.loveLetter.paragraphs; let i = index"
                class="letter-para"
                [ngClass]="{ 'fade-in': revealedParagraphs >= i }"
              >
                {{ paragraph }}
              </p>
            </div>
          </div>
          <button class="continue-btn" *ngIf="letterDone" (click)="goToEndScreen()">
            Unlock Goodbye Message ❤️
          </button>
        </div>
      </div>

      <!-- 4. End Screen Phase -->
      <div *ngIf="phase === 'end-screen'" class="end-stage">
        <!-- Chibi characters waving -->
        <div class="characters-wrap">
          <app-anime-character gender="male" [animation]="maleAnim"></app-anime-character>
          <app-anime-character gender="female" [animation]="femaleAnim"></app-anime-character>
        </div>

        <!-- End bubble conversation -->
        <div class="ending-chat">
          <div class="ending-line female">
            <strong>{{ config.general.girlName }}</strong>: "So... Where's my real gift?"
          </div>
          <div class="ending-line male">
            <strong>{{ config.general.boyfriendName || 'Me' }}</strong>: "I knew you'd ask that. 😉"
          </div>
        </div>

        <h1 class="see-you">See you soon ❤️</h1>
        <button class="restart-btn" (click)="resetQuest()">Play Again ➔</button>
      </div>
    </div>
  `,
  styles: [`
    .final-container {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      background: linear-gradient(135deg, #11001c 0%, #1f0030 50%, #2d0046 100%);
      overflow: hidden;
      font-family: 'Outfit', sans-serif;
      box-sizing: border-box;
      color: white;
    }

    /* 1. Gift Box Stage */
    .gift-box-stage {
      text-align: center;
      z-index: 10;
      animation: fadeIn 1s ease-out;
    }

    .prompt-text {
      font-size: 1.4rem;
      margin-bottom: 40px;
      color: #ffccd5;
      max-width: 320px;
      line-height: 1.4;
    }

    .gift-box-wrapper {
      position: relative;
      width: 150px;
      height: 150px;
      margin: 0 auto;
      cursor: pointer;
    }

    .gift-box {
      width: 100px;
      height: 100px;
      position: absolute;
      bottom: 10px;
      left: 25px;
      transform-origin: bottom center;
    }

    .gift-box.shake {
      animation: boxWobble 0.8s infinite alternate;
    }

    @keyframes boxWobble {
      0% { transform: rotate(-5deg); }
      100% { transform: rotate(5deg) scale(1.05); }
    }

    .box-body {
      width: 100px;
      height: 80px;
      background: #ff4d6d;
      border-radius: 8px;
      position: absolute;
      bottom: 0;
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    }

    .lid {
      width: 110px;
      height: 25px;
      background: #ff758f;
      position: absolute;
      top: 0;
      left: -5px;
      border-radius: 5px;
      z-index: 5;
    }

    .ribbon {
      width: 20px;
      height: 100px;
      background: #ffd166;
      position: absolute;
      left: 40px;
      top: 0;
      z-index: 3;
      border-radius: 2px;
    }

    .ribbon::before {
      content: '❤';
      position: absolute;
      top: -24px;
      left: -12px;
      font-size: 2.2rem;
      color: #ffd166;
      text-shadow: 0 2px 4px rgba(0,0,0,0.15);
    }

    .gift-shadow {
      width: 120px;
      height: 10px;
      background: rgba(0,0,0,0.25);
      border-radius: 50%;
      position: absolute;
      bottom: 0;
      left: 15px;
    }

    /* 2. Video Stage */
    .video-stage {
      z-index: 10;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      width: 100%;
      max-width: 640px;
      padding: 20px;
    }

    .video-container {
      width: 100%;
      border-radius: 20px;
      overflow: hidden;
      border: 4px solid #ffb6c1;
      background: black;
      box-shadow: 0 15px 40px rgba(0,0,0,0.5);
    }

    .birthday-video {
      width: 100%;
      display: block;
    }

    .skip-btn {
      background: rgba(255, 255, 255, 0.15);
      border: 2px solid rgba(255, 255, 255, 0.3);
      color: white;
      padding: 10px 24px;
      border-radius: 20px;
      cursor: pointer;
      font-weight: bold;
      transition: all 0.2s ease;
    }

    .skip-btn:hover {
      background: rgba(255, 255, 255, 0.25);
    }

    /* 3. Letter Stage */
    .letter-stage {
      z-index: 10;
      width: 90%;
      max-width: 500px;
      perspective: 1000px;
    }

    .letter-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-radius: 30px;
      padding: 35px;
      box-shadow: 0 15px 40px rgba(255, 77, 109, 0.25);
      border: 3px solid #ffccd5;
      color: #2b0046;
      text-align: center;
      animation: rotateIn 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.1) forwards;
    }

    @keyframes rotateIn {
      from { transform: rotateY(-30deg) scale(0.9); opacity: 0; }
      to { transform: rotateY(0) scale(1); opacity: 1; }
    }

    .letter-header {
      font-size: 0.9rem;
      font-weight: 700;
      color: #ff4d6d;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 20px;
      border-bottom: 1px dashed #ffccd5;
      padding-bottom: 8px;
    }

    .letter-title {
      font-size: 2.2rem;
      margin: 0 0 25px 0;
      font-weight: 800;
      background: linear-gradient(45deg, #ff4d6d, #c71585);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .paragraphs-list {
      display: flex;
      flex-direction: column;
      gap: 15px;
      text-align: left;
      margin-bottom: 30px;
    }

    .letter-para {
      font-size: 1.1rem;
      line-height: 1.6;
      margin: 0;
      opacity: 0;
      transform: translateY(10px);
      transition: all 0.8s ease;
    }

    .letter-para.fade-in {
      opacity: 1;
      transform: translateY(0);
    }

    .continue-btn {
      background: linear-gradient(45deg, #ff4d6d, #ff758f);
      color: white;
      border: none;
      padding: 12px 30px;
      font-size: 1.05rem;
      font-weight: bold;
      border-radius: 25px;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(255, 77, 109, 0.4);
      animation: pulseBtn 1.5s infinite alternate;
    }

    /* 4. End Stage */
    .end-stage {
      z-index: 10;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 25px;
      width: 90%;
      max-width: 480px;
      animation: fadeIn 1s ease-out;
    }

    .characters-wrap {
      display: flex;
      gap: 40px;
      justify-content: center;
    }

    .ending-chat {
      background: rgba(255,255,255,0.9);
      border-radius: 20px;
      padding: 20px 25px;
      width: 100%;
      border-left: 5px solid #ff4d6d;
      box-shadow: 0 8px 24px rgba(0,0,0,0.15);
      color: #2b0046;
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .ending-line {
      font-size: 1.05rem;
      line-height: 1.4;
    }

    .ending-line.female {
      color: #c71585;
    }

    .ending-line.male {
      color: #2e4057;
    }

    .see-you {
      font-size: 2.8rem;
      font-weight: 800;
      background: linear-gradient(45deg, #ff4d6d, #ffd166, #ffb6c1);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      text-shadow: 0 0 25px rgba(255, 77, 109, 0.5);
      margin: 10px 0;
    }

    .restart-btn {
      background: rgba(255, 255, 255, 0.15);
      border: 2px solid rgba(255,255,255,0.3);
      color: white;
      padding: 10px 24px;
      font-size: 1rem;
      font-weight: bold;
      border-radius: 20px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .restart-btn:hover {
      background: rgba(255,255,255,0.25);
    }
  `]
})
export class FinalLetterComponent implements OnInit, OnDestroy {
  config: any = null;
  phase: FinalPhase = 'gift-box';
  isBoxShaking = true;

  // Love Letter progression
  revealedParagraphs = -1;
  letterDone = false;

  // Characters Animations
  maleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' | 'sad' | 'excited' | 'thinking' | 'surprised' = 'idle';
  femaleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' | 'sad' | 'excited' | 'thinking' | 'surprised' = 'idle';

  // Timer handles for memory leak cleanup
  private giftBoxTimeout: any = null;
  private letterIntervalId: any = null;
  private letterDoneTimeout: any = null;
  private endAnimTimeout: any = null;

  constructor(
    private gameStateService: GameStateService,
    private configService: ConfigService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    this.config = this.configService.getConfig();
  }

  ngOnDestroy(): void {
    if (this.giftBoxTimeout) clearTimeout(this.giftBoxTimeout);
    if (this.letterIntervalId) clearInterval(this.letterIntervalId);
    if (this.letterDoneTimeout) clearTimeout(this.letterDoneTimeout);
    if (this.endAnimTimeout) clearTimeout(this.endAnimTimeout);
  }

  openGiftBox(): void {
    this.isBoxShaking = false;
    this.audioService.playSFX('media/songs/level_win.mp3');
    
    // Switch background music to final birthday track
    this.audioService.playMusic(this.config.finalBirthdaySong || 'media/songs/birthday_final.mp3', true);

    if (this.giftBoxTimeout) clearTimeout(this.giftBoxTimeout);
    this.giftBoxTimeout = setTimeout(() => {
      this.phase = 'video-player';
    }, 800);
  }

  onVideoEnded(): void {
    this.phase = 'love-letter';
    this.startLetterFadeIn();
  }

  private startLetterFadeIn(): void {
    this.revealedParagraphs = -1;
    this.letterDone = false;

    const paras = this.config.loveLetter.paragraphs;
    let i = 0;

    if (this.letterIntervalId) clearInterval(this.letterIntervalId);
    this.letterIntervalId = setInterval(() => {
      this.revealedParagraphs = i;
      this.audioService.playSFX('media/songs/click.mp3');
      i++;
      if (i >= paras.length) {
        clearInterval(this.letterIntervalId);
        this.letterIntervalId = null;
        if (this.letterDoneTimeout) clearTimeout(this.letterDoneTimeout);
        this.letterDoneTimeout = setTimeout(() => {
          this.letterDone = true;
        }, 1000);
      }
    }, 1800); // Reveal a paragraph every 1.8 seconds
  }

  goToEndScreen(): void {
    this.audioService.playSFX('media/songs/click.mp3');
    this.phase = 'end-screen';
    
    // Set initial animations
    this.femaleAnim = 'thinking';
    this.maleAnim = 'idle';

    // Transition to laughing after dialog completes visually
    if (this.endAnimTimeout) clearTimeout(this.endAnimTimeout);
    this.endAnimTimeout = setTimeout(() => {
      this.femaleAnim = 'laughing';
      this.maleAnim = 'laughing';
    }, 3200);
  }

  resetQuest(): void {
    this.audioService.playSFX('media/songs/click.mp3');
    this.gameStateService.resetProgress();
    window.location.reload();
  }
}
