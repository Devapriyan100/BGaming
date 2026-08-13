import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AudioService } from '../../services/audio.service';

export interface MemoryItem {
  id: number;
  type: 'photo' | 'video';
  src: string;
  bgMusic: string;
  title: string;
  date: string;
  description: string;
}

@Component({
  selector: 'app-reward-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay">
      <canvas #confettiCanvas class="confetti-canvas"></canvas>

      <div class="modal-card">
        <!-- Floating hearts overlay inside card -->
        <div class="card-sparkles"></div>

        <!-- Heart Ribbon Seal -->
        <div class="heart-seal">❤️</div>

        <!-- Title -->
        <h2 class="congrats-title">Congratulations!</h2>
        <p class="congrats-subtitle">You have unlocked a memory!</p>

        <!-- Media Container -->
        <div class="media-container">
          <!-- Photo -->
          <img *ngIf="memory.type === 'photo'" [src]="memory.src" class="unlocked-media" alt="Unlocked memory" />
          
          <!-- Video -->
          <video *ngIf="memory.type === 'video'" [src]="memory.src" class="unlocked-media" controls autoplay loop playsinline></video>
        </div>

        <!-- Memory Card Content -->
        <div class="memory-info">
          <div class="memory-meta">
            <span class="memory-title">{{ memory.title }}</span>
            <span class="memory-date">{{ memory.date }}</span>
          </div>
          <p class="memory-desc">{{ memory.description }}</p>
        </div>

        <!-- Action Button -->
        <button class="action-btn" (click)="closeModal()">
          Save Memory & Continue
        </button>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(17, 0, 28, 0.9);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
      overflow-y: auto;
      padding: 20px;
    }

    .confetti-canvas {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 1;
    }

    .modal-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border-radius: 30px;
      width: 100%;
      max-width: 500px;
      padding: 30px;
      box-shadow: 0 20px 50px rgba(255, 77, 109, 0.3);
      border: 4px solid #ffb6c1;
      text-align: center;
      position: relative;
      z-index: 2;
      animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
      color: #2b0046;
    }

    @keyframes popIn {
      0% { transform: scale(0.7); opacity: 0; }
      100% { transform: scale(1); opacity: 1; }
    }

    .heart-seal {
      position: absolute;
      top: -25px;
      left: calc(50% - 25px);
      width: 50px;
      height: 50px;
      background: #ff4d6d;
      border: 4px solid white;
      border-radius: 50%;
      font-size: 1.5rem;
      display: flex;
      justify-content: center;
      align-items: center;
      box-shadow: 0 4px 10px rgba(0,0,0,0.2);
      animation: pulse 1.5s infinite alternate;
    }

    @keyframes pulse {
      0% { transform: scale(1); }
      100% { transform: scale(1.1); }
    }

    .congrats-title {
      font-size: 2rem;
      margin: 10px 0 5px 0;
      background: linear-gradient(45deg, #ff4d6d, #c71585);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-family: 'Outfit', sans-serif;
    }

    .congrats-subtitle {
      font-size: 1rem;
      color: #6a097d;
      margin-bottom: 20px;
      font-weight: 500;
    }

    .media-container {
      width: 100%;
      max-height: 250px;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
      margin-bottom: 20px;
      border: 3px solid #ffe3ec;
      background: black;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .unlocked-media {
      max-width: 100%;
      max-height: 250px;
      object-fit: contain;
    }

    .memory-info {
      background: #fff0f3;
      border-radius: 15px;
      padding: 15px 20px;
      margin-bottom: 25px;
      border: 1px solid #ffccd5;
      text-align: left;
    }

    .memory-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      border-bottom: 1px dashed #ffccd5;
      padding-bottom: 5px;
    }

    .memory-title {
      font-weight: 700;
      color: #c71585;
      font-size: 1.1rem;
    }

    .memory-date {
      font-size: 0.85rem;
      color: #ff758f;
      font-weight: 600;
    }

    .memory-desc {
      margin: 0;
      font-size: 0.95rem;
      line-height: 1.4;
      color: #4a0072;
    }

    .action-btn {
      background: linear-gradient(45deg, #ff4d6d, #ff758f);
      color: white;
      border: none;
      padding: 12px 30px;
      font-size: 1.1rem;
      font-weight: bold;
      border-radius: 30px;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(255, 77, 109, 0.4);
      transition: all 0.2s ease;
      outline: none;
    }

    .action-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(255, 77, 109, 0.6);
    }

    .action-btn:active {
      transform: translateY(1px);
    }
  `]
})
export class RewardModalComponent implements OnInit, OnDestroy {
  @Input() memory!: MemoryItem;
  @Output() completed = new EventEmitter<void>();

  @ViewChild('confettiCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private animationId = 0;
  private particles: any[] = [];
  private isSubmitted = false;

  constructor(private audioService: AudioService) {}

  ngOnInit(): void {
    // Play memory track
    if (this.memory.bgMusic) {
      this.audioService.playMusic(this.memory.bgMusic, true);
    }
    // Play win sound effect
    this.audioService.playSFX('media/songs/level_win.mp3');

    // Trigger confetti
    this.initConfetti();
  }

  ngOnDestroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  private initConfetti(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#ff4d6d', '#ff758f', '#ff8da1', '#ffb6c1', '#ffd166', '#06d6a0', '#118ab2'];
    for (let i = 0; i < 100; i++) {
      this.particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        r: Math.random() * 6 + 4,
        d: Math.random() * canvas.height,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * 10 - 5,
        tiltAngleIncremental: Math.random() * 0.07 + 0.02,
        tiltAngle: 0
      });
    }

    this.animateConfetti();
  }

  private animateConfetti = (): void => {
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.particles.forEach((p, idx) => {
      p.tiltAngle += p.tiltAngleIncremental;
      p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
      p.x += Math.sin(p.tiltAngle);
      p.tilt = Math.sin(p.tiltAngle - idx / 3) * 15;

      this.ctx.beginPath();
      this.ctx.lineWidth = p.r;
      this.ctx.strokeStyle = p.color;
      this.ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
      this.ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
      this.ctx.stroke();

      // Reset particles when falling off screen
      if (p.y > canvas.height + 20) {
        this.particles[idx] = {
          ...p,
          x: Math.random() * canvas.width,
          y: -20,
          tilt: Math.random() * 10 - 5
        };
      }
    });

    this.animationId = requestAnimationFrame(this.animateConfetti);
  };

  closeModal(): void {
    if (this.isSubmitted) return;
    this.isSubmitted = true;
    // Resume hub music
    this.audioService.playMusic('media/songs/hub_piano.mp3', true);
    this.completed.emit();
  }
}
