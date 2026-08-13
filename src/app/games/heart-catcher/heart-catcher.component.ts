import { Component, ElementRef, EventEmitter, HostListener, OnInit, OnDestroy, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigService } from '../../services/config.service';
import { AudioService } from '../../services/audio.service';

interface FallingItem {
  x: number;
  y: number;
  type: 'heart' | 'gold_heart' | 'broken_heart';
  speed: number;
  radius: number;
}

@Component({
  selector: 'app-heart-catcher',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="game-container">
      <div class="game-header">
        <div class="timer" [ngClass]="{ 'warning': timeLeft <= 10 }">
          ⏱️ Time: <strong>{{ timeLeft }}s</strong>
        </div>
        <div class="score">
          Score: <strong [ngClass]="{ 'success': score >= targetScore }">{{ score }}</strong> / <strong>{{ targetScore }}</strong>
        </div>
      </div>

      <div class="canvas-wrapper">
        <canvas #gameCanvas class="game-canvas"></canvas>
        <div class="mobile-controls">
          <button class="ctrl-btn" (touchstart)="moveLeft(true)" (touchend)="moveLeft(false)">◀</button>
          <button class="ctrl-btn" (touchstart)="moveRight(true)" (touchend)="moveRight(false)">▶</button>
        </div>

        <!-- Custom Game Over Overlay -->
        <div class="game-over-overlay" *ngIf="isGameOver">
          <div class="game-over-card animate-pop">
            <div class="broken-heart-icon">💔</div>
            <h3>Time's Up!</h3>
            <p>Score: <strong>{{ score }}</strong> / {{ targetScore }}</p>
            <p>Try again to catch more hearts! ❤️</p>
            <button class="retry-btn" (click)="resetGame()">Try Again</button>
          </div>
        </div>
      </div>
      <p class="guide-text">Use Left/Right keys, click/drag, or use buttons to catch the hearts! Avoid black hearts! 🖤</p>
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
    }

    .game-header {
      display: flex;
      justify-content: space-between;
      background: rgba(0, 0, 0, 0.4);
      padding: 10px 20px;
      border-radius: 15px;
      margin-bottom: 15px;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .timer.warning {
      color: #ff4d6d;
      animation: pulseText 0.5s infinite alternate;
    }

    .score .success {
      color: #06d6a0;
      text-shadow: 0 0 10px rgba(6, 214, 160, 0.5);
    }

    .canvas-wrapper {
      position: relative;
      width: 100%;
      border-radius: 20px;
      overflow: hidden;
      border: 3px solid #ffb6c1;
      background: linear-gradient(to bottom, #1f0030 0%, #11001c 100%);
      box-shadow: 0 8px 32px rgba(31, 38, 135, 0.2);
    }

    .game-canvas {
      width: 100%;
      height: 320px;
      display: block;
    }

    .mobile-controls {
      display: none;
      justify-content: space-between;
      padding: 10px 20px;
      background: rgba(0,0,0,0.3);
    }

    .ctrl-btn {
      width: 60px;
      height: 50px;
      border-radius: 10px;
      border: 1px solid rgba(255,255,255,0.3);
      background: rgba(255,255,255,0.15);
      color: white;
      font-size: 1.5rem;
      cursor: pointer;
    }

    .guide-text {
      font-size: 0.85rem;
      color: #ffccd5;
      margin-top: 10px;
    }

    @media (max-width: 768px) {
      .mobile-controls {
        display: flex;
      }
    }

    /* Custom Game Over Overlay styles */
    .game-over-overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(17, 0, 28, 0.85);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 100;
    }

    .game-over-card {
      background: white;
      color: #2b0046;
      padding: 25px 20px;
      border-radius: 20px;
      border: 3px solid #ffccd5;
      max-width: 280px;
      width: 85%;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
      text-align: center;
    }

    .animate-pop {
      animation: pop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }

    @keyframes pop {
      from { transform: scale(0.8); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }

    .broken-heart-icon {
      font-size: 3rem;
      margin-bottom: 8px;
      animation: wobbleHeart 1.5s infinite alternate ease-in-out;
    }

    @keyframes wobbleHeart {
      0% { transform: scale(1) rotate(-5deg); }
      100% { transform: scale(1.1) rotate(5deg); }
    }

    .game-over-card h3 {
      margin: 0 0 8px 0;
      color: #ff4d6d;
      font-size: 1.35rem;
      font-weight: 800;
    }

    .game-over-card p {
      margin: 0 0 12px 0;
      font-size: 0.9rem;
      line-height: 1.4;
      color: #555;
    }

    .retry-btn {
      background: linear-gradient(45deg, #ff4d6d, #ff758f);
      color: white;
      border: none;
      padding: 8px 24px;
      font-weight: bold;
      font-size: 0.95rem;
      border-radius: 20px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(255, 77, 109, 0.3);
      transition: all 0.2s ease;
      outline: none;
    }

    .retry-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(255, 77, 109, 0.5);
    }
  `]
})
export class HeartCatcherComponent implements OnInit, OnDestroy {
  @Output() gameWon = new EventEmitter<void>();
  @Output() heartCaught = new EventEmitter<void>();
  @Output() goldHeartCaught = new EventEmitter<void>();
  @Output() brokenHeartCaught = new EventEmitter<void>();

  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;

  score = 0;
  timeLeft = 45;
  targetScore = 100;
  isGameOver = false;

  // Game Settings (customizable via config)
  private heartValue = 10;
  private goldHeartValue = 25;
  private brokenHeartPenalty = -15;

  private items: FallingItem[] = [];
  private basket = { x: 200, y: 285, width: 80, height: 18, speed: 8 };

  private animationId = 0;
  private timerIntervalId: any = null;
  private spawnIntervalId: any = null;

  // Controls
  private keysPressed: { [key: string]: boolean } = {};
  private moveLeftActive = false;
  private moveRightActive = false;

  constructor(
    private configService: ConfigService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.resizeCanvas();

    const config = this.configService.getConfig();
    if (config?.games?.catcher) {
      const c = config.games.catcher;
      this.timeLeft = c.timeLimit || 45;
      this.targetScore = c.targetScore || 100;
      this.heartValue = c.heartValue || 10;
      this.goldHeartValue = c.goldHeartValue || 25;
      this.brokenHeartPenalty = c.brokenHeartPenalty || -15;
    }

    this.resetGame();
  }

  ngOnDestroy(): void {
    this.clearAll();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.resizeCanvas();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    this.keysPressed[e.key] = true;
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(e: KeyboardEvent): void {
    this.keysPressed[e.key] = false;
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    // Set internal resolution matching stylesheet representation
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    this.basket.y = canvas.height - 35;
  }

  resetGame(): void {
    this.clearAll();
    this.score = 0;
    this.items = [];
    this.isGameOver = false;
    this.basket.x = this.canvasRef.nativeElement.width / 2 - this.basket.width / 2;

    const config = this.configService.getConfig();
    this.timeLeft = config?.games?.catcher?.timeLimit || 45;

    this.startTimer();
    this.startSpawner();
    this.animate();
  }

  private startTimer(): void {
    this.timerIntervalId = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        this.clearAll();
        if (this.score >= this.targetScore) {
          this.gameWon.emit();
        } else {
          this.audioService.playSFX('media/songs/error.mp3');
          this.isGameOver = true;
        }
      }
    }, 1000);
  }

  private startSpawner(): void {
    this.spawnIntervalId = setInterval(() => {
      this.spawnItem();
    }, 800); // Spawn every 800ms
  }

  private clearAll(): void {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    if (this.timerIntervalId) clearInterval(this.timerIntervalId);
    if (this.spawnIntervalId) clearInterval(this.spawnIntervalId);
  }

  private spawnItem(): void {
    const canvas = this.canvasRef.nativeElement;
    const r = Math.random();
    let type: 'heart' | 'gold_heart' | 'broken_heart' = 'heart';

    if (r < 0.15) {
      type = 'gold_heart';
    } else if (r < 0.35) {
      type = 'broken_heart';
    }

    this.items.push({
      x: Math.random() * (canvas.width - 30) + 15,
      y: -20,
      type,
      speed: Math.random() * 2 + 2,
      radius: type === 'gold_heart' ? 10 : 8
    });
  }

  // Mobile Controls Helper
  moveLeft(active: boolean): void {
    this.moveLeftActive = active;
  }

  moveRight(active: boolean): void {
    this.moveRightActive = active;
  }

  // Pointer/Mouse/Touch Direct dragging
  @HostListener('mousedown', ['$event'])
  @HostListener('mousemove', ['$event'])
  @HostListener('touchstart', ['$event'])
  @HostListener('touchmove', ['$event'])
  handlePointer(e: any): void {
    if (this.isGameOver) return;
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
    } else if (e.clientX !== undefined) {
      clientX = e.clientX;
    } else {
      return;
    }
    const relativeX = clientX - rect.left;
    const scale = canvas.width / rect.width;
    this.basket.x = relativeX * scale - this.basket.width / 2;
    this.constrainBasket();
  }

  private constrainBasket(): void {
    const canvas = this.canvasRef.nativeElement;
    if (this.basket.x < 0) this.basket.x = 0;
    if (this.basket.x > canvas.width - this.basket.width) {
      this.basket.x = canvas.width - this.basket.width;
    }
  }

  private drawBasket(): void {
    const ctx = this.ctx;
    const b = this.basket;

    ctx.save();
    // Shadow
    ctx.shadowColor = 'rgba(255, 77, 109, 0.4)';
    ctx.shadowBlur = 10;

    // Draw basket shape (cute round-edge tray/basket)
    ctx.fillStyle = '#ff758f';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.width, b.height, 8);
    ctx.fill();

    // White rim
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.width, 4, 2);
    ctx.fill();

    // Basket grid texture lines
    ctx.strokeStyle = '#c71585';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let offset = 10; offset < b.width; offset += 15) {
      ctx.moveTo(b.x + offset, b.y + 4);
      ctx.lineTo(b.x + offset - 5, b.y + b.height);
    }
    ctx.stroke();

    ctx.restore();
  }

  private drawHeartShape(x: number, y: number, size: number, color: string, isBroken = false): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.translate(x, y);

    if (isBroken) {
      // Draw standard heart but offset two paths representing a jagged crack
      ctx.moveTo(0, -size / 4);
      // Left side half
      ctx.bezierCurveTo(-size / 2, -size * 0.7, -size, -size * 0.3, -size, size / 4);
      ctx.bezierCurveTo(-size, size * 0.65, -size / 3, size, 0, size * 1.1);
      // Zigzag crack up center
      ctx.lineTo(-2, size * 0.5);
      ctx.lineTo(2, size * 0.2);
      ctx.lineTo(-3, -size * 0.1);
      ctx.closePath();
      ctx.fillStyle = '#333333';
      ctx.fill();

      // Right side half
      ctx.beginPath();
      ctx.moveTo(0, -size / 4);
      ctx.bezierCurveTo(size / 2, -size * 0.7, size, -size * 0.3, size, size / 4);
      ctx.bezierCurveTo(size, size * 0.65, size / 3, size, 0, size * 1.1);
      ctx.lineTo(-2, size * 0.5);
      ctx.lineTo(2, size * 0.2);
      ctx.lineTo(-3, -size * 0.1);
      ctx.closePath();
      ctx.fillStyle = '#111111';
      ctx.fill();
    } else {
      ctx.moveTo(0, -size / 4);
      ctx.bezierCurveTo(-size / 2, -size * 0.7, -size, -size * 0.3, -size, size / 4);
      ctx.bezierCurveTo(-size, size * 0.65, -size / 3, size, 0, size * 1.1);
      ctx.bezierCurveTo(size / 3, size, size, size * 0.65, size, size / 4);
      ctx.bezierCurveTo(size, -size * 0.3, size / 2, -size * 0.7, 0, -size / 4);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();

      // Add a cute gloss highlight
      ctx.beginPath();
      ctx.arc(-size / 3, -size / 3, size / 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fill();
    }
    ctx.restore();
  }

  private animate = (): void => {
    if (this.isGameOver) return;
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update basket position via key bindings
    if (this.keysPressed['ArrowLeft'] || this.moveLeftActive) {
      this.basket.x -= this.basket.speed;
    }
    if (this.keysPressed['ArrowRight'] || this.moveRightActive) {
      this.basket.x += this.basket.speed;
    }
    this.constrainBasket();

    // Draw basket
    this.drawBasket();

    // Process falling items
    this.items = this.items.filter(item => {
      item.y += item.speed;

      // Draw item
      if (item.type === 'heart') {
        this.drawHeartShape(item.x, item.y, 10, '#ff4d6d');
      } else if (item.type === 'gold_heart') {
        this.drawHeartShape(item.x, item.y, 11, '#ffd166');
      } else {
        this.drawHeartShape(item.x, item.y, 9, '#3D3D3D', true); // broken
      }

      // Check Collision with Basket
      const collided =
        item.x > this.basket.x &&
        item.x < this.basket.x + this.basket.width &&
        item.y > this.basket.y &&
        item.y < this.basket.y + this.basket.height;

      if (collided) {
        if (item.type === 'heart') {
          this.score += this.heartValue;
          this.audioService.playSFX('media/songs/match.mp3');
          this.heartCaught.emit();
        } else if (item.type === 'gold_heart') {
          this.score += this.goldHeartValue;
          this.audioService.playSFX('media/songs/level_win.mp3');
          this.goldHeartCaught.emit();
        } else {
          this.score = Math.max(0, this.score + this.brokenHeartPenalty);
          this.audioService.playSFX('media/songs/error.mp3');
          this.brokenHeartCaught.emit();
        }

        // Check instant win
        if (this.score >= this.targetScore) {
          this.clearAll();
          setTimeout(() => {
            this.gameWon.emit();
          }, 400);
        }
        return false; // Remove
      }

      // Check offscreen
      if (item.y > canvas.height + 25) {
        return false; // Remove
      }

      return true;
    });

    this.animationId = requestAnimationFrame(this.animate);
  };
}
