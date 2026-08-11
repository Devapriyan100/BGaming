import { Component, ElementRef, HostListener, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Heart {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  wiggle: number;
  wiggleSpeed: number;
  color: string;
}

@Component({
  selector: 'app-floating-hearts',
  standalone: true,
  imports: [CommonModule],
  template: `<canvas #canvasRef class="floating-hearts-canvas"></canvas>`,
  styles: [`
    .floating-hearts-canvas {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 0;
      pointer-events: none;
      background: linear-gradient(135deg, #11001c 0%, #1f0030 50%, #2d0046 100%);
    }
  `]
})
export class FloatingHeartsComponent implements OnInit, OnDestroy {
  @ViewChild('canvasRef', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private animationId = 0;
  private hearts: Heart[] = [];
  private readonly maxHearts = 45;
  private readonly colors = [
    'rgba(255, 107, 129, 0.45)', // soft pink
    'rgba(255, 77, 109, 0.4)',  // bright pink
    'rgba(255, 182, 193, 0.35)', // lavender pink
    'rgba(224, 169, 109, 0.25)', // glowing gold
    'rgba(186, 85, 211, 0.3)'   // orchid purple
  ];

  ngOnInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.resizeCanvas();
    this.initHearts();
    this.animate();
  }

  ngOnDestroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    this.resizeCanvas();
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  private initHearts(): void {
    for (let i = 0; i < this.maxHearts; i++) {
      this.hearts.push(this.createHeart(true));
    }
  }

  private createHeart(randomY = false): Heart {
    const canvas = this.canvasRef.nativeElement;
    return {
      x: Math.random() * canvas.width,
      y: randomY ? Math.random() * canvas.height : canvas.height + 20,
      size: Math.random() * 12 + 6,
      speed: Math.random() * 0.8 + 0.3,
      opacity: Math.random() * 0.6 + 0.2,
      wiggle: Math.random() * 30 - 15,
      wiggleSpeed: Math.random() * 0.02 + 0.005,
      color: this.colors[Math.floor(Math.random() * this.colors.length)]
    };
  }

  private drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string): void {
    ctx.save();
    ctx.beginPath();
    ctx.translate(x, y);

    // Standard heart shape equation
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

  private animate = (): void => {
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.hearts.forEach((heart, index) => {
      // Float up
      heart.y -= heart.speed;
      // Gently sway horizontally
      const xOffset = Math.sin(heart.y * heart.wiggleSpeed) * 1.5;

      // Render
      this.drawHeart(this.ctx, heart.x + xOffset, heart.y, heart.size, heart.color);

      // Reset when floating off screen
      if (heart.y < -30) {
        this.hearts[index] = this.createHeart(false);
      }
    });

    this.animationId = requestAnimationFrame(this.animate);
  };
}
