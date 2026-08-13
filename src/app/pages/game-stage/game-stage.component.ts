import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameStateService, AdventureStage } from '../../services/game-state.service';
import { ConfigService } from '../../services/config.service';
import { AudioService } from '../../services/audio.service';
import { AnimeCharacterComponent } from '../../components/anime-character/anime-character.component';
import { DialogBoxComponent, DialogLine } from '../../components/dialog-box/dialog-box.component';
import { FloatingHeartsComponent } from '../../components/floating-hearts/floating-hearts.component';
import { RewardModalComponent, MemoryItem } from '../../components/reward-modal/reward-modal.component';

// Import Games
import { MemoryMatchComponent } from '../../games/memory-match/memory-match.component';
import { HeartCatcherComponent } from '../../games/heart-catcher/heart-catcher.component';
import { PuzzleSlideComponent } from '../../games/puzzle-slide/puzzle-slide.component';
import { RelationshipQuizComponent } from '../../games/relationship-quiz/relationship-quiz.component';
import { MazeAdventureComponent } from '../../games/maze-adventure/maze-adventure.component';

type StagePhase = 'pre-chat' | 'playing' | 'post-chat' | 'reward';

@Component({
  selector: 'app-game-stage',
  standalone: true,
  imports: [
    CommonModule,
    AnimeCharacterComponent,
    DialogBoxComponent,
    FloatingHeartsComponent,
    RewardModalComponent,
    MemoryMatchComponent,
    HeartCatcherComponent,
    PuzzleSlideComponent,
    RelationshipQuizComponent,
    MazeAdventureComponent
  ],
  template: `
    <div class="stage-container" *ngIf="config">
      <app-floating-hearts></app-floating-hearts>

      <!-- Back button -->
      <button class="back-btn" (click)="exitToHub()">◀ Quit to Map</button>

      <!-- Level Title Panel -->
      <div class="stage-header">
        <h2 class="game-title">{{ gameName }}</h2>
      </div>

      <!-- Dialogue Phase (Pre & Post) -->
      <div class="stage-layout" *ngIf="phase === 'pre-chat' || phase === 'post-chat'">
        <div class="characters-grid">
          <div class="char-wrap">
            <app-anime-character
              gender="male"
              [animation]="maleAnim"
              [isTalking]="maleTalking"
            ></app-anime-character>
          </div>
          <div class="char-wrap">
            <app-anime-character
              gender="female"
              [animation]="femaleAnim"
              [isTalking]="femaleTalking"
            ></app-anime-character>
          </div>
        </div>

        <div class="dialogue-box-wrapper">
          <app-dialog-box
            [lines]="activeChatLines"
            [maleName]="config.general.boyfriendName || 'Him'"
            [femaleName]="config.general.girlName || 'Her'"
            (speakerTalking)="onSpeakerTalking($event)"
            (lineSelected)="onLineSelected($event)"
            (dialogueFinished)="onDialogueFinished()"
          ></app-dialog-box>
        </div>
      </div>

      <!-- Gameplay Phase -->
      <div class="gameplay-wrapper" *ngIf="phase === 'playing'">
        <!-- Cheerleading Characters Panel -->
        <div class="gameplay-characters">
          <!-- Male Character (Boyfriend) -->
          <div class="gameplay-char male left-char">
            <div class="speech-bubble-mini" *ngIf="maleBubbleText">
              {{ maleBubbleText }}
            </div>
            <app-anime-character
              gender="male"
              [animation]="maleAnim"
              [isTalking]="maleTalking"
            ></app-anime-character>
          </div>

          <!-- Female Character (Girlfriend) -->
          <div class="gameplay-char female right-char">
            <div class="speech-bubble-mini" *ngIf="femaleBubbleText">
              {{ femaleBubbleText }}
            </div>
            <app-anime-character
              gender="female"
              [animation]="femaleAnim"
              [isTalking]="femaleTalking"
            ></app-anime-character>
          </div>
        </div>

        <!-- Mini-Games and event hook-ups -->
        <app-memory-match
          *ngIf="stageId === 'game-1'"
          (gameWon)="onGameComplete()"
          (pairMatched)="onGameAction('match')"
          (pairMismatched)="onGameAction('mismatch')"
        ></app-memory-match>
        
        <app-heart-catcher
          *ngIf="stageId === 'game-2'"
          (gameWon)="onGameComplete()"
          (heartCaught)="onGameAction('match')"
          (goldHeartCaught)="onGameAction('gold')"
          (brokenHeartCaught)="onGameAction('mismatch')"
        ></app-heart-catcher>

        <app-puzzle-slide
          *ngIf="stageId === 'game-3'"
          (gameWon)="onGameComplete()"
          (tileSwapped)="onGameAction('swap')"
          (tileCorrect)="onGameAction('match')"
        ></app-puzzle-slide>

        <app-relationship-quiz
          *ngIf="stageId === 'game-4'"
          (gameWon)="onGameComplete()"
          (answerCorrect)="onGameAction('match')"
          (answerWrong)="onGameAction('mismatch')"
        ></app-relationship-quiz>

        <app-maze-adventure
          *ngIf="stageId === 'game-5'"
          (gameWon)="onGameComplete()"
          (playerMoved)="onGameAction('move')"
          (starCollected)="onGameAction('match')"
          (wallHit)="onGameAction('mismatch')"
        ></app-maze-adventure>
      </div>

      <!-- Reward Modal Overlay -->
      <app-reward-modal
        *ngIf="phase === 'reward' && activeMemory"
        [memory]="activeMemory"
        (completed)="onRewardClaimed()"
      ></app-reward-modal>
    </div>
  `,
  styles: [`
    .stage-container {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      box-sizing: border-box;
      padding: 20px;
      font-family: 'Outfit', sans-serif;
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

    .stage-header {
      text-align: center;
      color: white;
      margin-top: 10px;
      z-index: 10;
    }

    .game-title {
      font-size: 1.8rem;
      margin: 0;
      font-weight: 800;
      background: linear-gradient(45deg, #ff4d6d, #ff8da1, #ffd166);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      text-shadow: 0 0 15px rgba(255, 77, 109, 0.3);
    }

    .stage-layout {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      width: 100%;
      max-width: 600px;
      margin: 0 auto;
    }

    .characters-grid {
      flex: 1;
      display: flex;
      justify-content: space-around;
      align-items: flex-end;
      padding-bottom: 20px;
    }

    .char-wrap {
      width: 160px;
    }

    .dialogue-box-wrapper {
      padding-bottom: 10px;
    }

    .gameplay-wrapper {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      z-index: 10;
      width: 100%;
      position: relative;
    }

    /* gameplay characters alignment styles */
    .gameplay-characters {
      display: flex;
      justify-content: space-between;
      width: 100%;
      max-width: 750px;
      position: absolute;
      bottom: 15px;
      pointer-events: none;
      z-index: 5;
    }

    .gameplay-char {
      width: 85px;
      position: relative;
      pointer-events: auto;
      transition: all 0.3s ease;
    }

    .gameplay-char.left-char {
      transform: translateX(-15px);
    }

    .gameplay-char.right-char {
      transform: translateX(15px);
    }

    @media (max-width: 900px) {
      .gameplay-characters {
        position: relative;
        bottom: 0;
        margin-bottom: 8px;
        justify-content: center;
        gap: 35px;
      }
      .gameplay-char.left-char, .gameplay-char.right-char {
        transform: none;
      }
      .gameplay-char {
        width: 70px;
      }
    }

    /* mini speech bubbles for interactive gameplay comments */
    .speech-bubble-mini {
      position: absolute;
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%) translateY(-8px);
      background: rgba(255, 255, 255, 0.95);
      border: 2px solid #ff4d6d;
      color: #2b0046;
      border-radius: 12px;
      padding: 6px 12px;
      font-size: 0.8rem;
      white-space: nowrap;
      font-weight: bold;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
      animation: popBubble 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      z-index: 20;
    }

    .speech-bubble-mini::after {
      content: '';
      position: absolute;
      top: 100%;
      left: 50%;
      transform: translateX(-50%);
      border-width: 6px;
      border-style: solid;
      border-color: #ff4d6d transparent transparent transparent;
    }

    .gameplay-char.male .speech-bubble-mini {
      border-color: #4b779a;
    }

    .gameplay-char.male .speech-bubble-mini::after {
      border-color: #4b779a transparent transparent transparent;
    }

    @keyframes popBubble {
      from { transform: translateX(-50%) translateY(5px) scale(0.85); opacity: 0; }
      to { transform: translateX(-50%) translateY(-8px) scale(1); opacity: 1; }
    }
  `]
})
export class GameStageComponent implements OnInit, OnDestroy {
  config: any = null;
  stageId!: AdventureStage;
  phase: StagePhase = 'pre-chat';
  gameIndex = 0;

  // Header Game Name
  gameName = '';

  // Dialogue Data
  activeChatLines: DialogLine[] = [];
  maleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' | 'sad' | 'excited' | 'thinking' | 'surprised' = 'idle';
  femaleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' | 'sad' | 'excited' | 'thinking' | 'surprised' = 'idle';
  maleTalking = false;
  femaleTalking = false;

  // Interactive Gameplay Bubble Text
  femaleBubbleText = '';
  maleBubbleText = '';
  private femaleBubbleTimeout: any = null;
  private maleBubbleTimeout: any = null;

  // Animation timeouts to prevent overlapping states
  private femaleAnimTimeout: any = null;
  private maleAnimTimeout: any = null;
  private startQuoteTimeout: any = null;

  // Reward Data
  activeMemory: MemoryItem | null = null;

  constructor(
    private gameStateService: GameStateService,
    private configService: ConfigService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    this.config = this.configService.getConfig();
    this.stageId = this.gameStateService.getState().currentStage;
    this.initStage();
  }

  ngOnDestroy(): void {
    if (this.femaleBubbleTimeout) clearTimeout(this.femaleBubbleTimeout);
    if (this.maleBubbleTimeout) clearTimeout(this.maleBubbleTimeout);
    if (this.femaleAnimTimeout) clearTimeout(this.femaleAnimTimeout);
    if (this.maleAnimTimeout) clearTimeout(this.maleAnimTimeout);
    if (this.startQuoteTimeout) clearTimeout(this.startQuoteTimeout);
  }

  setFemaleAnimation(anim: any, durationMs?: number): void {
    if (this.femaleAnimTimeout) {
      clearTimeout(this.femaleAnimTimeout);
      this.femaleAnimTimeout = null;
    }
    this.femaleAnim = anim;
    if (durationMs) {
      this.femaleAnimTimeout = setTimeout(() => {
        this.femaleAnim = 'idle';
      }, durationMs);
    }
  }

  setMaleAnimation(anim: any, durationMs?: number): void {
    if (this.maleAnimTimeout) {
      clearTimeout(this.maleAnimTimeout);
      this.maleAnimTimeout = null;
    }
    this.maleAnim = anim;
    if (durationMs) {
      this.maleAnimTimeout = setTimeout(() => {
        this.maleAnim = 'idle';
      }, durationMs);
    }
  }

  private initStage(): void {
    // Stop hub music and start game ambient music if any
    this.audioService.playMusic('media/songs/game_ambient.mp3', true);

    // Map stageId to game index
    if (this.stageId === 'game-1') {
      this.gameIndex = 0;
      this.gameName = this.config.dialogues.game1.name;
      this.activeChatLines = this.config.dialogues.game1.pre;
    } else if (this.stageId === 'game-2') {
      this.gameIndex = 1;
      this.gameName = this.config.dialogues.game2.name;
      this.activeChatLines = this.config.dialogues.game2.pre;
    } else if (this.stageId === 'game-3') {
      this.gameIndex = 2;
      this.gameName = this.config.dialogues.game3.name;
      this.activeChatLines = this.config.dialogues.game3.pre;
    } else if (this.stageId === 'game-4') {
      this.gameIndex = 3;
      this.gameName = this.config.dialogues.game4.name;
      this.activeChatLines = this.config.dialogues.game4.pre;
    } else if (this.stageId === 'game-5') {
      this.gameIndex = 4;
      this.gameName = this.config.dialogues.game5.name;
      this.activeChatLines = this.config.dialogues.game5.pre;
    }

    this.phase = 'pre-chat';
  }

  showFemaleBubble(text: string, durationMs = 2500): void {
    if (this.femaleBubbleTimeout) clearTimeout(this.femaleBubbleTimeout);
    this.femaleBubbleText = text;
    this.femaleBubbleTimeout = setTimeout(() => {
      this.femaleBubbleText = '';
    }, durationMs);
  }

  showMaleBubble(text: string, durationMs = 2500): void {
    if (this.maleBubbleTimeout) clearTimeout(this.maleBubbleTimeout);
    this.maleBubbleText = text;
    this.maleBubbleTimeout = setTimeout(() => {
      this.maleBubbleText = '';
    }, durationMs);
  }

  onSpeakerTalking(event: { speaker: 'male' | 'female' | 'system', talking: boolean }): void {
    if (event.speaker === 'male') {
      this.maleTalking = event.talking;
      if (!event.talking) {
        this.setMaleAnimation('idle');
      }
      this.femaleTalking = false;
      this.setFemaleAnimation('idle');
    } else if (event.speaker === 'female') {
      this.femaleTalking = event.talking;
      if (!event.talking) {
        this.setFemaleAnimation('idle');
      }
      this.maleTalking = false;
      this.setMaleAnimation('idle');
    } else {
      this.maleTalking = false;
      this.femaleTalking = false;
      this.setMaleAnimation('idle');
      if (event.talking) {
        this.setFemaleAnimation('surprised');
      } else {
        this.setFemaleAnimation('idle');
      }
    }
  }

  onLineSelected(event: { speaker: 'male' | 'female' | 'system', text: string }): void {
    const textLower = event.text.toLowerCase();
    let nextAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' | 'sad' | 'excited' | 'thinking' | 'surprised' = 'talking';

    if (textLower.includes('challenge') || textLower.includes('accept') || textLower.includes('🎉') || textLower.includes('surprise') || textLower.includes('gift')) {
      nextAnim = 'excited';
    } else if (textLower.includes('hmm') || textLower.includes('think') || textLower.includes('puzzle') || textLower.includes('history') || textLower.includes('remember')) {
      nextAnim = 'thinking';
    } else if (textLower.includes('what') || textLower.includes('?') || textLower.includes('lucky') || textLower.includes('really') || textLower.includes('magic')) {
      nextAnim = 'surprised';
    } else if (textLower.includes('told you') || textLower.includes('laugh') || textLower.includes('easy') || textLower.includes('perfect') || textLower.includes('impressed')) {
      nextAnim = 'laughing';
    } else if (textLower.includes('sad') || textLower.includes('sorry') || textLower.includes('difficult') || textLower.includes('fail') || textLower.includes('nervous')) {
      nextAnim = 'sad';
    }

    if (event.speaker === 'male') {
      this.setMaleAnimation(nextAnim);
      this.setFemaleAnimation('idle');
    } else if (event.speaker === 'female') {
      this.setFemaleAnimation(nextAnim);
      this.setMaleAnimation('idle');
    } else {
      this.setFemaleAnimation('surprised');
      this.setMaleAnimation('idle');
    }
  }

  onDialogueFinished(): void {
    if (this.phase === 'pre-chat') {
      // Start the gameplay
      this.phase = 'playing';
      this.setFemaleAnimation('idle');
      this.setMaleAnimation('idle');
      this.femaleBubbleText = '';
      this.maleBubbleText = '';

      // Trigger a cute start quote!
      if (this.startQuoteTimeout) clearTimeout(this.startQuoteTimeout);
      this.startQuoteTimeout = setTimeout(() => {
        if (this.stageId === 'game-1') {
          this.setFemaleAnimation('thinking', 2000);
          this.showFemaleBubble("Let's see your memory! 🧠");
        } else if (this.stageId === 'game-2') {
          this.setFemaleAnimation('excited', 2000);
          this.showFemaleBubble("Hearts! Catch them all! ❤️");
        } else if (this.stageId === 'game-3') {
          this.setFemaleAnimation('thinking', 2000);
          this.showFemaleBubble("A puzzle of us! Put it together! 🧩");
        } else if (this.stageId === 'game-4') {
          this.setFemaleAnimation('excited', 2000);
          this.showFemaleBubble("Do you remember everything? 😏");
          this.setMaleAnimation('thinking', 2000);
          this.showMaleBubble("Answer carefully!");
        } else if (this.stageId === 'game-5') {
          this.setFemaleAnimation('excited', 2000);
          this.showFemaleBubble("We are almost there! Find the key! 🗝️");
        }
      }, 600);
    } else if (this.phase === 'post-chat') {
      // Load memory data corresponding to gameIndex (memory ID = gameIndex + 1)
      const memoryId = this.gameIndex + 1;
      this.activeMemory = this.config.memories.find((m: any) => m.id === memoryId) || null;
      this.phase = 'reward';
    }
  }

  onGameAction(type: string): void {
    const isFreq = type === 'move' || (type === 'match' && this.stageId === 'game-2');

    // Throttled or randomized reactions for frequent gameplay events to avoid cluttering screen
    if (isFreq && Math.random() > 0.15) {
      if (type === 'move') {
        this.setFemaleAnimation('walking', 400);
      } else if (type === 'match' && this.stageId === 'game-2') {
        this.setFemaleAnimation('excited', 600);
      }
      return;
    }

    if (type === 'match' || type === 'gold') {
      const isGold = type === 'gold';
      if (this.stageId === 'game-1') {
        this.setFemaleAnimation('excited', 2000);
        this.setMaleAnimation('laughing', 2000);
        this.showFemaleBubble("Yay! We found a match! 🎉");
        this.showMaleBubble("Nice memory! 🧠");
      } else if (this.stageId === 'game-2') {
        this.setFemaleAnimation(isGold ? 'excited' : 'jumping', 2000);
        this.setMaleAnimation(isGold ? 'jumping' : 'idle', 2000);
        this.showFemaleBubble(isGold ? "Golden heart! Special! ✨" : "Got it! ❤️");
        if (isGold) this.showMaleBubble("Super catch! 🚀");
      } else if (this.stageId === 'game-3') {
        this.setFemaleAnimation('excited', 2000);
        this.setMaleAnimation('laughing', 2000);
        this.showFemaleBubble("Yes! Perfect spot! 🧩");
        this.showMaleBubble("Looking good!");
      } else if (this.stageId === 'game-4') {
        this.setFemaleAnimation('excited', 2000);
        this.setMaleAnimation('surprised', 2000);
        this.showFemaleBubble("Told you I know us best! 🥰");
        this.showMaleBubble("Wow, you remember! 💖");
      } else if (this.stageId === 'game-5') {
        this.setFemaleAnimation('jumping', 2000);
        this.setMaleAnimation('excited', 2000);
        this.showFemaleBubble("Found a star! ⭐");
        this.showMaleBubble("Great! Keep going!");
      }

    } else if (type === 'mismatch') {
      if (this.stageId === 'game-1') {
        this.setFemaleAnimation('sad', 2000);
        this.setMaleAnimation('thinking', 2000);
        this.showFemaleBubble("Oh no, not a match! 🥺");
        this.showMaleBubble("Where was it again?");
      } else if (this.stageId === 'game-2') {
        this.setFemaleAnimation('sad', 2000);
        this.setMaleAnimation('surprised', 2000);
        this.showFemaleBubble("Ouch! A broken heart! 😭");
        this.showMaleBubble("Watch out for those! ⚠️");
      } else if (this.stageId === 'game-4') {
        this.setFemaleAnimation('sad', 2000);
        this.setMaleAnimation('thinking', 2000);
        this.showFemaleBubble("Wait, really? Let me think... 🧐");
        this.showMaleBubble("Think carefully! 😉");
      } else if (this.stageId === 'game-5') {
        this.setFemaleAnimation('surprised', 2000);
        this.setMaleAnimation('laughing', 2000);
        this.showFemaleBubble("Ouch, a wall! 🧱");
        this.showMaleBubble("Watch your step! 😄");
      }

    } else if (type === 'swap') {
      this.setFemaleAnimation('thinking', 1500);
      this.showFemaleBubble("Let's see if this piece goes here... 🤔");
    } else if (type === 'move') {
      this.setFemaleAnimation('walking', 1200);
      this.showFemaleBubble("Let me explore... 🗺️");
    }
  }

  onGameComplete(): void {
    // Clear all bubbles first
    this.femaleBubbleText = '';
    this.maleBubbleText = '';

    // Game completed, play post-game conversation
    if (this.stageId === 'game-1') {
      this.activeChatLines = this.config.dialogues.game1.post;
    } else if (this.stageId === 'game-2') {
      this.activeChatLines = this.config.dialogues.game2.post;
    } else if (this.stageId === 'game-3') {
      this.activeChatLines = this.config.dialogues.game3.post;
    } else if (this.stageId === 'game-4') {
      this.activeChatLines = this.config.dialogues.game4.post;
    } else if (this.stageId === 'game-5') {
      this.activeChatLines = this.config.dialogues.game5.post;
    }

    this.phase = 'post-chat';
  }

  onRewardClaimed(): void {
    // Persist this completion in GameStateService
    const memoryId = this.gameIndex + 1;
    this.gameStateService.completeGame(this.gameIndex, memoryId);

    // Return to the game hub
    this.gameStateService.setStage('hub');
  }

  exitToHub(): void {
    this.audioService.playSFX('media/songs/click.mp3');
    this.gameStateService.setStage('hub');
  }
}
