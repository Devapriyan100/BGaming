import { Component, ElementRef, EventEmitter, OnInit, OnDestroy, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigService } from '../../services/config.service';
import { AudioService } from '../../services/audio.service';

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

interface HeartParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

@Component({
  selector: 'app-relationship-quiz',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="game-container">
      <canvas #particlesCanvas class="particles-canvas"></canvas>

      <div class="quiz-card" *ngIf="currentQuestion" [ngClass]="{ 'shake': isShaking }">
        <!-- Progress dots -->
        <div class="quiz-progress">
          <span
            *ngFor="let q of questions; let idx = index"
            class="dot"
            [ngClass]="{ 'active': activeIndex === idx, 'completed': idx < activeIndex }"
          ></span>
        </div>

        <h3 class="question-text">{{ currentQuestion.question }}</h3>

        <div class="options-list">
          <button
            *ngFor="let opt of currentQuestion.options; let optIdx = index"
            class="option-btn"
            [ngClass]="{
              'correct': selectedIndex === optIdx && optIdx === currentQuestion.correctIndex,
              'wrong': selectedIndex === optIdx && optIdx !== currentQuestion.correctIndex
            }"
            (click)="selectOption(optIdx)"
            [disabled]="isLocked"
          >
            {{ opt }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .game-container {
      width: 100%;
      max-width: 480px;
      margin: 0 auto;
      text-align: center;
      font-family: 'Outfit', sans-serif;
      color: white;
      position: relative;
    }

    .particles-canvas {
      position: absolute;
      top: -50px;
      left: -50px;
      width: calc(100% + 100px);
      height: calc(100% + 100px);
      z-index: 0;
      pointer-events: none;
    }

    .quiz-card {
      background: rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border-radius: 20px;
      padding: 30px;
      border: 2px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
      position: relative;
      z-index: 5;
    }

    .quiz-progress {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin-bottom: 25px;
    }

    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: rgba(255,255,255,0.3);
      transition: all 0.3s ease;
    }

    .dot.active {
      background: #ff4d6d;
      box-shadow: 0 0 8px #ff4d6d;
      transform: scale(1.2);
    }

    .dot.completed {
      background: #06d6a0;
    }

    .question-text {
      font-size: 1.3rem;
      font-weight: 700;
      line-height: 1.4;
      margin-bottom: 25px;
      color: #ffe3ec;
    }

    .options-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .option-btn {
      width: 100%;
      padding: 12px 20px;
      border-radius: 15px;
      border: 2px solid rgba(255, 255, 255, 0.25);
      background: rgba(255, 255, 255, 0.08);
      color: white;
      font-size: 1.05rem;
      font-weight: 600;
      cursor: pointer;
      text-align: left;
      transition: all 0.25s ease;
      outline: none;
    }

    .option-btn:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.2);
      border-color: #ffb6c1;
      transform: translateX(4px);
    }

    .option-btn.correct {
      background: #06d6a0;
      border-color: white;
      color: white;
      box-shadow: 0 0 15px rgba(6, 214, 160, 0.5);
    }

    .option-btn.wrong {
      background: #ff4d6d;
      border-color: white;
      color: white;
      box-shadow: 0 0 15px rgba(255, 77, 109, 0.5);
    }

    .option-btn:disabled {
      cursor: not-allowed;
    }

    .quiz-card.shake {
      animation: shakeCard 0.4s ease-in-out;
    }

    @keyframes shakeCard {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-8px); }
      40%, 80% { transform: translateX(8px); }
    }
  `]
})
export class RelationshipQuizComponent implements OnInit, OnDestroy {
  @Output() gameWon = new EventEmitter<void>();
  @Output() answerCorrect = new EventEmitter<void>();
  @Output() answerWrong = new EventEmitter<void>();

  @ViewChild('particlesCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;

  questions: QuizQuestion[] = [];
  activeIndex = 0;
  currentQuestion: QuizQuestion | null = null;

  selectedIndex: number | null = null;
  isLocked = false;
  isShaking = false;

  private particles: HeartParticle[] = [];
  private animationId = 0;

  constructor(
    private configService: ConfigService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    const config = this.configService.getConfig();
    if (config?.games?.quiz) {
      this.questions = config.games.quiz;
    }
    
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.resizeCanvas();
    this.animateParticles();

    this.resetQuiz();
  }

  ngOnDestroy(): void {
    if (this.animationId) cancelAnimationFrame(this.animationId);
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
  }

  resetQuiz(): void {
    this.activeIndex = 0;
    this.currentQuestion = this.questions[this.activeIndex];
    this.selectedIndex = null;
    this.isLocked = false;
  }

  selectOption(optionIndex: number): void {
    if (this.isLocked || !this.currentQuestion) return;

    this.selectedIndex = optionIndex;
    this.isLocked = true;

    if (optionIndex === this.currentQuestion.correctIndex) {
      // Correct!
      this.answerCorrect.emit();
      this.audioService.playSFX('media/songs/match.mp3');
      
      // Trigger heart explosion at option button coordinate bounds
      this.explodeHearts();

      setTimeout(() => {
        this.activeIndex++;
        if (this.activeIndex < this.questions.length) {
          this.currentQuestion = this.questions[this.activeIndex];
          this.selectedIndex = null;
          this.isLocked = false;
        } else {
          // Completed quiz
          this.gameWon.emit();
        }
      }, 1200);
    } else {
      // Wrong!
      this.answerWrong.emit();
      this.audioService.playSFX('media/songs/error.mp3');
      this.isShaking = true;
      setTimeout(() => {
        this.isShaking = false;
        this.selectedIndex = null;
        this.isLocked = false;
      }, 800);
    }
  }

  private explodeHearts(): void {
    const canvas = this.canvasRef.nativeElement;
    const colors = ['#ff4d6d', '#ff758f', '#ff8da1', '#ffccd5', '#ffd166'];
    const originX = canvas.width / 2;
    const originY = canvas.height / 2;

    for (let i = 0; i < 45; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 2;
      this.particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1, // small upward bias
        size: Math.random() * 8 + 4,
        alpha: 1,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  private drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, alpha: number): void {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.translate(x, y);

    ctx.moveTo(0, -size / 4);
    ctx.bezierCurveTo(-size / 2, -size * 0.7, -size, -size * 0.3, -size, size / 4);
    ctx.bezierCurveTo(-size, size * 0.65, -size / 3, size, 0, size * 1.1);
    ctx.bezierCurveTo(size / 3, size, size, size * 0.65, size, size / 4);
    ctx.bezierCurveTo(size, -size * 0.3, size / 2, -size * 0.7, 0, -size / 4);

    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  private animateParticles = (): void => {
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.particles = this.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.018; // Fade

      if (p.alpha <= 0) return false;

      this.drawHeart(this.ctx, p.x, p.y, p.size, p.color, p.alpha);
      return true;
    });

    this.animationId = requestAnimationFrame(this.animateParticles);
  };
}
