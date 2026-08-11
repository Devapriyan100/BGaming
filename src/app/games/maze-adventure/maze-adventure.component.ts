import { Component, EventEmitter, HostListener, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigService } from '../../services/config.service';
import { AudioService } from '../../services/audio.service';

interface MazeConfig {
  starsNeeded: number;
  grid: number[][];
  startPos: [number, number];
  chestPos: [number, number];
  stars: [number, number][];
}

@Component({
  selector: 'app-maze-adventure',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="game-container">
      <div class="game-header">
        <div class="stars-counter">
          ⭐ Stars: <strong>{{ starsCollected }} / {{ starsNeeded }}</strong>
        </div>
        <div class="status-msg" [ngClass]="{ 'ready': starsCollected >= starsNeeded }">
          {{ starsCollected >= starsNeeded ? 'Chest Unlocked! Go to 🎁' : 'Collect stars to unlock chest!' }}
        </div>
      </div>

      <!-- Maze Arena -->
      <div class="maze-grid">
        <div *ngFor="let row of grid; let rIdx = index" class="maze-row">
          <div
            *ngFor="let cell of row; let cIdx = index"
            class="maze-cell"
            [ngClass]="{
              'wall': cell === 1,
              'path': cell === 0,
              'player': playerPos[0] === rIdx && playerPos[1] === cIdx,
              'star': isStarAt(rIdx, cIdx),
              'chest': chestPos[0] === rIdx && chestPos[1] === cIdx
            }"
          >
            <!-- Cell Overlays -->
            <span *ngIf="playerPos[0] === rIdx && playerPos[1] === cIdx" class="cell-emoji">👧</span>
            <span *ngIf="isStarAt(rIdx, cIdx)" class="cell-emoji star-emoji">⭐</span>
            <span *ngIf="chestPos[0] === rIdx && chestPos[1] === cIdx" class="cell-emoji chest-emoji">
              {{ starsCollected >= starsNeeded ? '🎁' : '🔒' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Controller pad for mobile/touch screens -->
      <div class="dpad">
        <div class="dpad-row">
          <button class="dpad-btn up" (click)="move(0, -1)">▲</button>
        </div>
        <div class="dpad-row">
          <button class="dpad-btn left" (click)="move(-1, 0)">◀</button>
          <div class="dpad-center"></div>
          <button class="dpad-btn right" (click)="move(1, 0)">▶</button>
        </div>
        <div class="dpad-row">
          <button class="dpad-btn down" (click)="move(0, 1)">▼</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .game-container {
      width: 100%;
      max-width: 420px;
      margin: 0 auto;
      text-align: center;
      font-family: 'Outfit', sans-serif;
      color: white;
    }

    .game-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(0, 0, 0, 0.4);
      padding: 10px 15px;
      border-radius: 12px;
      margin-bottom: 15px;
      font-size: 0.95rem;
    }

    .status-msg {
      color: #ffccd5;
      font-weight: 500;
    }

    .status-msg.ready {
      color: #06d6a0;
      animation: blinkText 0.8s infinite alternate;
    }

    @keyframes blinkText {
      from { opacity: 0.6; }
      to { opacity: 1; }
    }

    .maze-grid {
      display: inline-block;
      border: 4px solid #ffccd5;
      border-radius: 15px;
      overflow: hidden;
      box-shadow: 0 10px 25px rgba(0,0,0,0.3);
      background: #11001c;
    }

    .maze-row {
      display: flex;
    }

    .maze-cell {
      width: 32px;
      height: 32px;
      box-sizing: border-box;
      display: flex;
      justify-content: center;
      align-items: center;
      border: 1px solid rgba(255,255,255,0.03);
      position: relative;
    }

    .maze-cell.wall {
      background: linear-gradient(135deg, #4b165a 0%, #2b0046 100%);
      border: 1px solid rgba(255, 77, 109, 0.15);
      box-shadow: inset 0 0 5px rgba(0,0,0,0.4);
    }

    .maze-cell.path {
      background: rgba(255, 255, 255, 0.02);
    }

    .cell-emoji {
      font-size: 1.4rem;
      z-index: 5;
    }

    .star-emoji {
      animation: spinStar 1.8s infinite linear;
    }

    @keyframes spinStar {
      0% { transform: scale(1) rotate(0deg); }
      50% { transform: scale(1.15) rotate(180deg); }
      100% { transform: scale(1) rotate(360deg); }
    }

    .chest-emoji {
      animation: pulseChest 1.2s infinite alternate;
    }

    @keyframes pulseChest {
      from { transform: scale(0.95); }
      to { transform: scale(1.1); }
    }

    /* D-PAD Controls */
    .dpad {
      margin-top: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .dpad-row {
      display: flex;
    }

    .dpad-btn {
      width: 50px;
      height: 45px;
      background: rgba(255, 255, 255, 0.15);
      border: 2px solid rgba(255,255,255,0.3);
      color: white;
      font-size: 1.2rem;
      border-radius: 10px;
      cursor: pointer;
      display: flex;
      justify-content: center;
      align-items: center;
      outline: none;
      box-shadow: 0 4px 6px rgba(0,0,0,0.15);
      transition: all 0.15s ease;
    }

    .dpad-btn:active {
      background: rgba(255, 77, 109, 0.3);
      border-color: #ff4d6d;
      transform: scale(0.95);
    }

    .dpad-center {
      width: 50px;
      height: 45px;
    }
  `]
})
export class MazeAdventureComponent implements OnInit {
  @Output() gameWon = new EventEmitter<void>();
  @Output() playerMoved = new EventEmitter<void>();
  @Output() starCollected = new EventEmitter<void>();
  @Output() wallHit = new EventEmitter<void>();

  // Default parameters (fallback)
  grid: number[][] = [
    [0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    [1, 1, 0, 1, 1, 0, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    [0, 1, 1, 1, 1, 0, 1, 0, 1, 1],
    [0, 1, 0, 0, 0, 0, 0, 0, 1, 0],
    [0, 1, 0, 1, 1, 1, 1, 0, 1, 0],
    [0, 0, 0, 1, 0, 0, 1, 0, 0, 0],
    [1, 1, 0, 1, 0, 1, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 1, 0]
  ];

  playerPos: [number, number] = [0, 0];
  chestPos: [number, number] = [9, 9];
  stars: [number, number][] = [
    [0, 9],
    [4, 2],
    [6, 4],
    [2, 7],
    [8, 5]
  ];

  starsCollected = 0;
  starsNeeded = 5;

  constructor(
    private configService: ConfigService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    const config = this.configService.getConfig();
    if (config?.games?.maze) {
      const m: MazeConfig = config.games.maze;
      this.grid = m.grid;
      this.playerPos = [...m.startPos];
      this.chestPos = [...m.chestPos];
      this.stars = m.stars.map(s => [...s]);
      this.starsNeeded = m.starsNeeded;
    }
    this.starsCollected = 0;
  }

  isStarAt(row: number, col: number): boolean {
    return this.stars.some(s => s[0] === row && s[1] === col);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboard(e: KeyboardEvent): void {
    if (e.key === 'ArrowUp' || e.key === 'w') this.move(0, -1);
    if (e.key === 'ArrowDown' || e.key === 's') this.move(0, 1);
    if (e.key === 'ArrowLeft' || e.key === 'a') this.move(-1, 0);
    if (e.key === 'ArrowRight' || e.key === 'd') this.move(1, 0);
  }

  move(dx: number, dy: number): void {
    const nextRow = this.playerPos[0] + dy;
    const nextCol = this.playerPos[1] + dx;

    // Check bounds
    if (
      nextRow < 0 ||
      nextRow >= this.grid.length ||
      nextCol < 0 ||
      nextCol >= this.grid[0].length
    ) {
      return;
    }

    // Check walls
    if (this.grid[nextRow][nextCol] === 1) {
      this.audioService.playSFX('media/songs/error.mp3');
      this.wallHit.emit();
      return;
    }

    // Perform move
    this.playerPos = [nextRow, nextCol];
    this.audioService.playSFX('media/songs/click.mp3');
    this.playerMoved.emit();

    // Collect star check
    const starIdx = this.stars.findIndex(s => s[0] === nextRow && s[1] === nextCol);
    if (starIdx !== -1) {
      this.stars.splice(starIdx, 1);
      this.starsCollected++;
      this.audioService.playSFX('media/songs/match.mp3');
      this.starCollected.emit();
    }

    // Reach chest check
    if (nextRow === this.chestPos[0] && nextCol === this.chestPos[1]) {
      if (this.starsCollected >= this.starsNeeded) {
        this.audioService.playSFX('media/songs/level_win.mp3');
        setTimeout(() => {
          this.gameWon.emit();
        }, 600);
      } else {
        this.audioService.playSFX('media/songs/error.mp3');
      }
    }
  }
}
