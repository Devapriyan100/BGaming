import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameStateService } from '../../services/game-state.service';
import { ConfigService } from '../../services/config.service';
import { AudioService } from '../../services/audio.service';
import { FloatingHeartsComponent } from '../../components/floating-hearts/floating-hearts.component';

@Component({
  selector: 'app-secret-mode',
  standalone: true,
  imports: [CommonModule, FloatingHeartsComponent],
  template: `
    <div class="secret-container" *ngIf="config">
      <app-floating-hearts></app-floating-hearts>

      <!-- Back button -->
      <button class="back-btn" (click)="exitToHub()">◀ Back to Map</button>

      <div class="secret-card">
        <h2 class="title">💖 100 Reasons Why I Love You 💖</h2>
        <p class="subtitle">Click the heart to reveal a reason!</p>

        <!-- Giant Heart button -->
        <div class="heart-trigger-wrapper" (click)="revealNextReason()">
          <div class="giant-heart" [ngClass]="{ 'beat': isBeating }">❤️</div>
          <span class="click-text">TAP ME</span>
        </div>

        <!-- Progress Counter -->
        <div class="counter-label">
          Revealed: <strong>{{ revealedIndex + 1 }} / {{ reasons.length }}</strong>
        </div>

        <!-- Floating Reason Card display -->
        <div class="reason-display-box" *ngIf="currentReason">
          <p class="reason-text">
            "{{ currentReason }}"
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .secret-container {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      overflow: hidden;
      font-family: 'Outfit', sans-serif;
      box-sizing: border-box;
      color: white;
    }

    .back-btn {
      position: absolute;
      top: 20px;
      left: 20px;
      padding: 8px 16px;
      background: rgba(255, 255, 255, 0.15);
      border: 2px solid rgba(255, 255, 255, 0.25);
      color: white;
      font-weight: bold;
      border-radius: 20px;
      cursor: pointer;
      z-index: 100;
      transition: all 0.2s ease;
    }

    .back-btn:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: translateX(-2px);
    }

    .secret-card {
      background: rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(15px);
      -webkit-backdrop-filter: blur(15px);
      border: 2px solid rgba(255, 255, 255, 0.25);
      border-radius: 30px;
      padding: 40px 30px;
      width: 90%;
      max-width: 460px;
      text-align: center;
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3), 
                  0 0 45px rgba(255, 77, 109, 0.2);
      z-index: 10;
      position: relative;
    }

    .title {
      font-size: 1.6rem;
      margin: 0 0 5px 0;
      background: linear-gradient(45deg, #ff4d6d, #ffd166, #ff758f);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-weight: 800;
    }

    .subtitle {
      font-size: 0.95rem;
      color: #ffccd5;
      margin-bottom: 25px;
    }

    .heart-trigger-wrapper {
      position: relative;
      display: inline-block;
      cursor: pointer;
      margin-bottom: 20px;
      user-select: none;
    }

    .giant-heart {
      font-size: 6.5rem;
      filter: drop-shadow(0 0 15px rgba(255, 77, 109, 0.6));
      transition: transform 0.1s ease;
    }

    .giant-heart.beat {
      animation: heartPulse 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    @keyframes heartPulse {
      0% { transform: scale(1); }
      50% { transform: scale(1.2) rotate(-5deg); }
      100% { transform: scale(1); }
    }

    .click-text {
      position: absolute;
      top: 48%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-weight: 900;
      color: white;
      font-size: 0.8rem;
      text-shadow: 0 2px 4px rgba(0,0,0,0.5);
      letter-spacing: 0.5px;
      pointer-events: none;
    }

    .counter-label {
      font-size: 1rem;
      margin-bottom: 25px;
      color: #fff0f3;
    }

    .reason-display-box {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 20px;
      padding: 25px 20px;
      min-height: 80px;
      display: flex;
      justify-content: center;
      align-items: center;
      border: 3px solid #ffccd5;
      color: #2b0046;
      box-shadow: 0 10px 25px rgba(0,0,0,0.15);
      animation: floatUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.1) forwards;
    }

    @keyframes floatUp {
      0% { transform: translateY(20px) scale(0.9); opacity: 0; }
      100% { transform: translateY(0) scale(1); opacity: 1; }
    }

    .reason-text {
      margin: 0;
      font-size: 1.15rem;
      line-height: 1.5;
      font-weight: 500;
      font-style: italic;
    }
  `]
})
export class SecretModeComponent implements OnInit {
  config: any = null;
  reasons: string[] = [];
  revealedIndex = 0;
  currentReason = '';
  isBeating = false;

  constructor(
    private gameStateService: GameStateService,
    private configService: ConfigService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    this.config = this.configService.getConfig();
    this.initializeReasons();
  }

  private initializeReasons(): void {
    // If the config doesn't have 100 reasons, let's load a full pre-set list of 100 sweet reasons
    // to guarantee we have exactly 100 items without requiring them to write all 100.
    const customReasons = this.config?.secretModeReasons || [];
    if (customReasons.length >= 100) {
      this.reasons = customReasons;
    } else {
      // Merge custom reasons with a built-in list of beautiful, romantic reasons to make 100!
      const fallbackList = [
        "Your beautiful smile that brightens even my darkest days.",
        "The cute way you wrinkle your nose when you laugh.",
        "How supportive and caring you are in everything I do.",
        "The way you remember the smallest details about our dates.",
        "Your warm cuddles that make all my worries melt away.",
        "Your kindness towards every animal and person we see.",
        "The funny faces you make when you're concentrating.",
        "Your passion for your dreams and hobbies.",
        "How you hold my hand tightly when we are walking.",
        "The soft sound of your voice when you whisper goodnight.",
        "You make me want to be the best version of myself.",
        "The way you dance sillily when you are excited.",
        "Your wonderful sense of humor that matches mine perfectly.",
        "How beautiful you look first thing in the morning.",
        "Your warm heart and how you always put others first.",
        "Your sparkling eyes when you see something you love.",
        "The delicious meals and snacks we share together.",
        "Your cute sneezes that sound like a tiny kitten.",
        "How we can talk for hours about absolutely nothing.",
        "The sense of peace and home I feel when I am with you.",
        "How you play with your hair when you are thinking.",
        "The way you believe in me even when I doubt myself.",
        "Your infectious laughter that fills the room with joy.",
        "How safe I feel when I wrap my arms around you.",
        "The way you make ordinary moments feel like magic.",
        "How much you care about your family and friends.",
        "Your cute pouty face when you want attention.",
        "The sweet surprise messages you send me randomly.",
        "The way our fingers fit together perfectly.",
        "How you smell like flowers and home.",
        "Your patience with me when I make silly mistakes.",
        "The way you listen to me with complete attention.",
        "Your beautiful, pure soul.",
        "The cute sounds you make when you are sleeping.",
        "How you love sharing your favorite songs with me.",
        "Your style and how you look amazing in everything.",
        "How you cheer me up when I'm stressed.",
        "The memories we've built, and the ones we have yet to make.",
        "How we look together in photos.",
        "The way you look at me when you think I'm not paying attention.",
        "Your love for cozy rainy days.",
        "How we can communicate with just a glance.",
        "Your courage in facing difficult times.",
        "The way you make me laugh until my stomach hurts.",
        "How you celebrate my small achievements.",
        "The silly inside jokes we share.",
        "Your warm touch on my cheek.",
        "How you respect and value my opinions.",
        "Your cute obsession with soft blankets and pillows.",
        "How we complement each other's strengths and weaknesses.",
        "Your loyalty and how I can trust you completely.",
        "The way you get excited about tiny surprises.",
        "How you curl up next to me on the couch.",
        "Your love for hot drinks on cold mornings.",
        "The sweet way you say my name.",
        "Your optimism that makes the future look bright.",
        "How you never hesitate to say sorry when needed.",
        "The comfort of sitting in silence with you.",
        "Your cute, messy hair when you tie it up.",
        "The way you treat my friends with kindness.",
        "How we can turn any trip into a fun adventure.",
        "Your love for taking photos of memories.",
        "How you remind me to take care of myself.",
        "The warmth of your hand in mine on a cold day.",
        "Your lovely handwriting.",
        "The cute yawns you try to hide.",
        "How you remember our anniversaries.",
        "Your love for flowers.",
        "How you encourage me to chase my goals.",
        "The cute blush on your cheeks.",
        "Your integrity and strong values.",
        "The way you love watching the sunset.",
        "How you make my heart skip a beat even after all this time.",
        "Your cute reactions to scary movies.",
        "How we share our dreams and secrets.",
        "The way you make me feel valued and special.",
        "Your peaceful presence.",
        "Your soft lips.",
        "How you celebrate my birthdays.",
        "Your sense of wonder.",
        "How you motivate me to learn new things.",
        "The cute pajamas you wear.",
        "The way you care about the environment.",
        "How you hold my arm when we walk.",
        "The warm cup of coffee you make me.",
        "Your cute sleepy voice.",
        "How you look when you get dressed up.",
        "Your gentle hugs.",
        "The way you laugh at my terrible jokes.",
        "Your beautiful eyes.",
        "How we make plans for our future together.",
        "Your sweet kisses.",
        "How you make me smile just by sending a text.",
        "Your soft skin.",
        "The way you make me feel like the luckiest guy.",
        "Your patience and understanding.",
        "How you support my hobbies.",
        "The way you make my life complete.",
        "Because you are you, and I love you exactly as you are."
      ];

      // Combine what is in config first, then pad out to 100
      const combined = [...customReasons];
      for (const item of fallbackList) {
        if (combined.length >= 100) break;
        if (!combined.includes(item)) {
          combined.push(item);
        }
      }
      // Ensure we hit 100
      while (combined.length < 100) {
        combined.push(`All the little things you do that make my life so wonderful. (Reason #${combined.length + 1})`);
      }
      this.reasons = combined;
    }

    // Set initial reason
    this.revealedIndex = 0;
    this.currentReason = this.reasons[this.revealedIndex];
  }

  revealNextReason(): void {
    if (this.isBeating) return;

    this.isBeating = true;
    this.audioService.playSFX('media/songs/match.mp3');

    // Bounce animation trigger
    setTimeout(() => {
      this.isBeating = false;
    }, 300);

    // Increment reason index sequentially
    this.revealedIndex = (this.revealedIndex + 1) % this.reasons.length;
    this.currentReason = this.reasons[this.revealedIndex];
  }

  exitToHub(): void {
    this.audioService.playSFX('media/songs/click.mp3');
    this.gameStateService.setStage('hub');
  }
}
