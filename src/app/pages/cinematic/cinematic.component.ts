import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameStateService } from '../../services/game-state.service';
import { ConfigService } from '../../services/config.service';
import { AnimeCharacterComponent } from '../../components/anime-character/anime-character.component';
import { DialogBoxComponent, DialogLine } from '../../components/dialog-box/dialog-box.component';
import { FloatingHeartsComponent } from '../../components/floating-hearts/floating-hearts.component';

@Component({
  selector: 'app-cinematic',
  standalone: true,
  imports: [CommonModule, AnimeCharacterComponent, DialogBoxComponent, FloatingHeartsComponent],
  template: `
    <div class="cinematic-container" *ngIf="config">
      <app-floating-hearts></app-floating-hearts>

      <!-- Main Stage -->
      <div class="stage">
        <!-- Male character (Left) -->
        <div class="character-wrapper left">
          <app-anime-character
            gender="male"
            [animation]="maleAnim"
            [isTalking]="maleTalking"
          ></app-anime-character>
        </div>

        <!-- Female character (Right) -->
        <div class="character-wrapper right">
          <app-anime-character
            gender="female"
            [animation]="femaleAnim"
            [isTalking]="femaleTalking"
          ></app-anime-character>
        </div>
      </div>

      <!-- Dialogue Bubble at bottom -->
      <div class="dialog-box-container">
        <app-dialog-box
          [lines]="cinematicLines"
          [maleName]="config.general.boyfriendName || 'Him'"
          [femaleName]="config.general.girlName || 'Her'"
          (speakerTalking)="onSpeakerTalking($event)"
          (dialogueFinished)="onDialogueFinished()"
        ></app-dialog-box>
      </div>
    </div>
  `,
  styles: [`
    .cinematic-container {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      box-sizing: border-box;
      padding: 20px;
    }

    .stage {
      flex: 1;
      display: flex;
      justify-content: space-around;
      align-items: flex-end;
      padding-bottom: 40px;
      position: relative;
      z-index: 5;
      max-width: 800px;
      margin: 0 auto;
      width: 100%;
    }

    .character-wrapper {
      width: 180px;
      transition: all 0.5s ease;
      display: flex;
      justify-content: center;
    }

    .character-wrapper.left {
      animation: enterLeft 1s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    .character-wrapper.right {
      animation: enterRight 1.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    @keyframes enterLeft {
      from { transform: translateX(-100px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }

    @keyframes enterRight {
      from { transform: translateX(100px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }

    .dialog-box-container {
      width: 100%;
      display: flex;
      justify-content: center;
      position: relative;
      z-index: 10;
      padding-bottom: 20px;
    }
  `]
})
export class CinematicComponent implements OnInit {
  config: any = null;
  cinematicLines: DialogLine[] = [];

  maleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' = 'idle';
  femaleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' = 'idle';
  maleTalking = false;
  femaleTalking = false;

  constructor(
    private gameStateService: GameStateService,
    private configService: ConfigService
  ) {}

  ngOnInit(): void {
    this.config = this.configService.getConfig();
    if (!this.config) {
      this.configService.loadConfig().subscribe(data => {
        this.config = data;
        this.initCinematic();
      });
    } else {
      this.initCinematic();
    }
  }

  private initCinematic(): void {
    const stage = this.gameStateService.getState().currentStage;
    if (stage === 'intro-cinematic') {
      this.cinematicLines = this.config.dialogues.intro;
    } else if (stage === 'final-cinematic') {
      this.cinematicLines = this.config.dialogues.finalCinematic;
    } else if (stage === 'game-1') {
      this.cinematicLines = this.config.dialogues.game1.pre;
    } else if (stage === 'game-2') {
      this.cinematicLines = this.config.dialogues.game2.pre;
    } else if (stage === 'game-3') {
      this.cinematicLines = this.config.dialogues.game3.pre;
    } else if (stage === 'game-4') {
      this.cinematicLines = this.config.dialogues.game4.pre;
    } else if (stage === 'game-5') {
      this.cinematicLines = this.config.dialogues.game5.pre;
    }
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
      // System speaker
      this.maleTalking = false;
      this.femaleTalking = false;
      this.maleAnim = 'idle';
      this.femaleAnim = 'jumping'; // Expressive surprise or action
    }

    // Add extra expression flair based on typing ends
    if (!event.talking) {
      const lineText = this.cinematicLines[this.gameStateService.getState().currentStage === 'intro-cinematic' ? 0 : 0]?.text; // reference check
      // Simple custom laugh triggers for variety
      if (this.cinematicLines.length > 0) {
        // Find if they laugh in text
        const activeText = this.cinematicLines[0]?.text || '';
        if (activeText.includes('laugh') || activeText.includes('happy')) {
          if (event.speaker === 'female') this.femaleAnim = 'laughing';
          if (event.speaker === 'male') this.maleAnim = 'laughing';
        }
      }
    }
  }

  onDialogueFinished(): void {
    const stage = this.gameStateService.getState().currentStage;
    if (stage === 'intro-cinematic') {
      // Go to map hub
      this.gameStateService.setStage('hub');
    } else if (stage === 'final-cinematic') {
      // Unlock gift box / letters
      this.gameStateService.setStage('final-letter');
    } else {
      // If it's a pre-game dialog, launch the actual game!
      // In this version, game-stage page handles pre-dialog locally so this component is mostly for cinematic intros/outros.
      // But we support it here as well.
      this.gameStateService.setStage('hub');
    }
  }
}
