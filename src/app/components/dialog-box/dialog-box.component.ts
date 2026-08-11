import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AudioService } from '../../services/audio.service';

export interface DialogLine {
  speaker: 'male' | 'female' | 'system';
  text: string;
}

@Component({
  selector: 'app-dialog-box',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dialog-wrapper" *ngIf="currentLine" (click)="onBoxClick()">
      <!-- Speaker Tag -->
      <div class="speaker-tag" *ngIf="currentLine.speaker !== 'system'" [ngClass]="currentLine.speaker">
        {{ currentLine.speaker === 'male' ? (maleName || 'Him') : (femaleName || 'Her') }}
      </div>

      <!-- Dialogue Bubble -->
      <div class="dialog-bubble" [ngClass]="currentLine.speaker">
        <p class="dialog-text">
          {{ displayedText }}<span class="cursor" *ngIf="isTyping">|</span>
        </p>
        <!-- Click Indicator -->
        <div class="next-indicator" *ngIf="!isTyping">▼</div>
      </div>
    </div>
  `,
  styles: [`
    .dialog-wrapper {
      width: 100%;
      max-width: 600px;
      margin: 10px auto;
      cursor: pointer;
      position: relative;
      z-index: 10;
      user-select: none;
    }

    .speaker-tag {
      position: absolute;
      top: -15px;
      left: 20px;
      padding: 4px 16px;
      border-radius: 20px;
      font-weight: bold;
      font-size: 0.9rem;
      text-transform: uppercase;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
      border: 2px solid white;
    }

    .speaker-tag.male {
      background: linear-gradient(135deg, #4b779a 0%, #2e4057 100%);
      color: white;
    }

    .speaker-tag.female {
      background: linear-gradient(135deg, #ff4d6d 0%, #c71585 100%);
      color: white;
    }

    .dialog-bubble {
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border-radius: 20px;
      padding: 25px 30px;
      min-height: 80px;
      box-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
      border: 2px solid rgba(255, 255, 255, 0.4);
      color: #2b0046;
      font-size: 1.1rem;
      line-height: 1.5;
      position: relative;
      transition: all 0.3s ease;
    }

    .dialog-bubble.system {
      background: rgba(43, 0, 70, 0.8);
      color: #ffe3ec;
      font-style: italic;
      text-align: center;
      border: 1px dashed rgba(255, 77, 109, 0.5);
    }

    .dialog-bubble.male {
      border-left: 6px solid #4b779a;
    }

    .dialog-bubble.female {
      border-left: 6px solid #ff4d6d;
    }

    .dialog-text {
      margin: 0;
      white-space: pre-line;
    }

    .cursor {
      display: inline-block;
      animation: blink 0.7s infinite alternate;
      color: #ff4d6d;
      font-weight: bold;
    }

    @keyframes blink {
      0% { opacity: 0; }
      100% { opacity: 1; }
    }

    .next-indicator {
      position: absolute;
      bottom: 8px;
      right: 15px;
      font-size: 0.8rem;
      color: #ff4d6d;
      animation: bounce 1s infinite alternate;
    }

    @keyframes bounce {
      0% { transform: translateY(0); }
      100% { transform: translateY(4px); }
    }
  `]
})
export class DialogBoxComponent implements OnInit, OnChanges, OnDestroy {
  @Input() lines: DialogLine[] = [];
  @Input() maleName = 'Me';
  @Input() femaleName = 'Girlfriend';

  @Output() speakerTalking = new EventEmitter<{ speaker: 'male' | 'female' | 'system', talking: boolean }>();
  @Output() dialogueFinished = new EventEmitter<void>();
  @Output() lineSelected = new EventEmitter<{ speaker: 'male' | 'female' | 'system', text: string }>();

  currentIndex = 0;
  currentLine: DialogLine | null = null;
  displayedText = '';
  isTyping = false;

  private typeIntervalId: any = null;
  private readonly typingSpeed = 35; // ms per char

  constructor(private audioService: AudioService) {}

  ngOnInit(): void {
    this.startDialogue();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['lines'] && !changes['lines'].firstChange) {
      this.startDialogue();
    }
  }

  ngOnDestroy(): void {
    this.clearTyping();
    this.audioService.stopSpeaking();
  }

  private startDialogue(): void {
    this.currentIndex = 0;
    this.showLine();
  }

  private showLine(): void {
    this.clearTyping();
    if (this.currentIndex >= this.lines.length) {
      this.currentLine = null;
      this.dialogueFinished.emit();
      return;
    }

    this.currentLine = this.lines[this.currentIndex];
    this.displayedText = '';
    this.isTyping = true;
    this.speakerTalking.emit({ speaker: this.currentLine.speaker, talking: true });
    this.lineSelected.emit({ speaker: this.currentLine.speaker, text: this.currentLine.text });
    this.audioService.speak(this.currentLine.text, this.currentLine.speaker);

    let charIndex = 0;
    const targetText = this.currentLine.text;

    this.typeIntervalId = setInterval(() => {
      if (charIndex < targetText.length) {
        this.displayedText += targetText.charAt(charIndex);
        charIndex++;
      } else {
        this.finishTyping();
      }
    }, this.typingSpeed);
  }

  private finishTyping(): void {
    this.clearTyping();
    if (this.currentLine) {
      this.displayedText = this.currentLine.text;
      this.speakerTalking.emit({ speaker: this.currentLine.speaker, talking: false });
    }
    this.isTyping = false;
  }

  private clearTyping(): void {
    if (this.typeIntervalId) {
      clearInterval(this.typeIntervalId);
      this.typeIntervalId = null;
    }
  }

  onBoxClick(): void {
    if (this.isTyping) {
      this.finishTyping();
      this.audioService.stopSpeaking();
    } else {
      this.currentIndex++;
      this.showLine();
    }
  }
}
