import { Component, OnInit } from '@angular/core';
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
            (dialogueFinished)="onDialogueFinished()"
          ></app-dialog-box>
        </div>
      </div>

      <!-- Gameplay Phase -->
      <div class="gameplay-wrapper" *ngIf="phase === 'playing'">
        <app-memory-match
          *ngIf="stageId === 'game-1'"
          (gameWon)="onGameComplete()"
        ></app-memory-match>
        
        <app-heart-catcher
          *ngIf="stageId === 'game-2'"
          (gameWon)="onGameComplete()"
        ></app-heart-catcher>

        <app-puzzle-slide
          *ngIf="stageId === 'game-3'"
          (gameWon)="onGameComplete()"
        ></app-puzzle-slide>

        <app-relationship-quiz
          *ngIf="stageId === 'game-4'"
          (gameWon)="onGameComplete()"
        ></app-relationship-quiz>

        <app-maze-adventure
          *ngIf="stageId === 'game-5'"
          (gameWon)="onGameComplete()"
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
      justify-content: center;
      align-items: center;
      z-index: 10;
      width: 100%;
    }
  `]
})
export class GameStageComponent implements OnInit {
  config: any = null;
  stageId!: AdventureStage;
  phase: StagePhase = 'pre-chat';
  gameIndex = 0;

  // Header Game Name
  gameName = '';

  // Dialogue Data
  activeChatLines: DialogLine[] = [];
  maleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' = 'idle';
  femaleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' = 'idle';
  maleTalking = false;
  femaleTalking = false;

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

  onSpeakerTalking(event: { speaker: 'male' | 'female' | 'system', talking: boolean }): void {
    if (event.speaker === 'male') {
      this.maleTalking = event.talking;
      this.maleAnim = event.talking ? 'talking' : 'idle';
      this.femaleTalking = false;
      this.femaleAnim = 'idle';
    } else if (event.speaker === 'female') {
      this.femaleTalking = event.talking;
      this.femaleAnim = event.talking ? 'talking' : 'idle';
      this.maleTalking = false;
      this.maleAnim = 'idle';
    } else {
      this.maleTalking = false;
      this.femaleTalking = false;
      this.maleAnim = 'idle';
      this.femaleAnim = 'jumping';
    }
  }

  onDialogueFinished(): void {
    if (this.phase === 'pre-chat') {
      // Start the gameplay
      this.phase = 'playing';
    } else if (this.phase === 'post-chat') {
      // Load memory data corresponding to gameIndex (memory ID = gameIndex + 1)
      const memoryId = this.gameIndex + 1;
      this.activeMemory = this.config.memories.find((m: any) => m.id === memoryId) || null;
      this.phase = 'reward';
    }
  }

  onGameComplete(): void {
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
