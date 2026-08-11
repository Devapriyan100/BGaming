import { Component, ElementRef, HostListener, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  fade: number;
  color: string;
  size: number;
}

interface Firework {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  color: string;
  exploded: boolean;
}

@Component({
  selector: 'app-fireworks',
  standalone: true,
  imports: [CommonModule],
  template: `<canvas #fireworksCanvas class="fireworks-canvas"></canvas>`,
  styles: [`
    .fireworks-canvas {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 1;
      pointer-events: none;
    }
  `]
})
export class FireworksComponent implements OnInit, OnDestroy {
  @ViewChild('fireworksCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private animationId = 0;
  private fireworks: Firework[] = [];
  private particles: Particle[] = [];
  private spawnTimer = 0;

  private readonly colors = ['#ff4d6d', '#ff758f', '#ffd166', '#06d6a0', '#118ab2', '#ff9f1c', '#b5179e', '#7209b7'];

  ngOnInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.resizeCanvas();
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

  private createFirework(): void {
    const canvas = this.canvasRef.nativeElement;
    const x = Math.random() * (canvas.width - 200) + 100;
    const y = canvas.height;
    const tx = x + (Math.random() * 100 - 50);
    const ty = Math.random() * (canvas.height * 0.4) + 80; // Explode in top 40% of screen

    const angle = Math.atan2(ty - y, tx - x);
    const speed = Math.random() * 3 + 8;

    this.fireworks.push({
      x,
      y,
      tx,
      ty,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: this.colors[Math.floor(Math.random() * this.colors.length)],
      exploded: false
    });
  }

  private explode(x: number, y: number, color: string): void {
    const count = 60;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = Math.random() * 4 + 1.5;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 0.5, // Gravity drift
        alpha: 1,
        fade: Math.random() * 0.015 + 0.01,
        color,
        size: Math.random() * 2 + 1.5
      });
    }
  }

  private animate = (): void => {
    const canvas = this.canvasRef.nativeElement;
    this.ctx.fillStyle = 'rgba(17, 0, 28, 0.2)'; // Fades trailing firework effects
    this.ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Spawn automatic fireworks
    this.spawnTimer++;
    if (this.spawnTimer > 40) {
      this.createFirework();
      this.spawnTimer = 0;
    }

    // Process fireworks
    this.fireworks = this.fireworks.filter(fw => {
      fw.x += fw.vx;
      fw.y += fw.vy;

      // Draw trails
      this.ctx.beginPath();
      this.ctx.arc(fw.x, fw.y, 2.5, 0, Math.PI * 2);
      this.ctx.fillStyle = fw.color;
      this.ctx.fill();

      // Check if reached destination
      if (fw.vy >= 0 || fw.y <= fw.ty) {
        this.explode(fw.x, fw.y, fw.color);
        return false;
      }
      return true;
    });

    // Process particles
    this.particles = this.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.fade;

      if (p.alpha <= 0) return false;

      this.ctx.save();
      this.ctx.globalAlpha = p.alpha;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color;
      this.ctx.fill();
      this.ctx.restore();

      return true;
    });

    this.animationId = requestAnimationFrame(this.animate);
  };
}
