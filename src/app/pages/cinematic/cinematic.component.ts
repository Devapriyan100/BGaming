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
          (lineSelected)="onLineSelected($event)"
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

  maleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' | 'sad' | 'excited' | 'thinking' | 'surprised' = 'idle';
  femaleAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' | 'sad' | 'excited' | 'thinking' | 'surprised' = 'idle';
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
      if (!event.talking) {
        this.maleAnim = 'idle';
      }
      this.femaleTalking = false;
      this.femaleAnim = 'idle';
    } else if (event.speaker === 'female') {
      this.femaleTalking = event.talking;
      if (!event.talking) {
        this.femaleAnim = 'idle';
      }
      this.maleTalking = false;
      this.maleAnim = 'idle';
    } else {
      // System speaker
      this.maleTalking = false;
      this.femaleTalking = false;
      this.maleAnim = 'idle';
      if (event.talking) {
        this.femaleAnim = 'surprised';
      } else {
        this.femaleAnim = 'idle';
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
      this.maleAnim = nextAnim;
      this.femaleAnim = 'idle';
    } else if (event.speaker === 'female') {
      this.femaleAnim = nextAnim;
      this.maleAnim = 'idle';
    } else {
      this.femaleAnim = 'surprised';
      this.maleAnim = 'idle';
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
