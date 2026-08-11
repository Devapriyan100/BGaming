import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigService } from '../../services/config.service';
import { AudioService } from '../../services/audio.service';

interface PuzzleTile {
  currentIdx: number;
  correctIdx: number;
  bgPos: string;
}

@Component({
  selector: 'app-puzzle-slide',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="game-container">
      <div class="game-header">
        <div class="subtitle">Click two puzzle pieces to swap their positions!</div>
      </div>

      <!-- Puzzle Grid -->
      <div class="puzzle-grid" [ngStyle]="{ 'background-image': 'url(' + imageUrl + ')' }" [ngClass]="{ 'completed': isSolved }">
        <div
          *ngFor="let tile of tiles; let i = index"
          class="puzzle-tile"
          [ngStyle]="{
            'background-image': 'url(' + imageUrl + ')',
            'background-position': tile.bgPos,
            'background-size': '300px 300px'
          }"
          [ngClass]="{
            'selected': selectedTileIndex === i,
            'correct-slot': tile.currentIdx === tile.correctIdx
          }"
          (click)="selectTile(i)"
        >
          <!-- Show grid hints in developer mode or helper numbers lightly -->
          <span class="tile-hint">{{ tile.correctIdx + 1 }}</span>
        </div>
      </div>

      <!-- Actions -->
      <div class="actions">
        <button class="action-btn" (click)="shuffleTiles()">Reshuffle</button>
        <button class="action-btn bypass" (click)="cheatSolve()">Solve (Cheat)</button>
      </div>
    </div>
  `,
  styles: [`
    .game-container {
      width: 100%;
      max-width: 400px;
      margin: 0 auto;
      text-align: center;
      font-family: 'Outfit', sans-serif;
      color: white;
    }

    .game-header {
      margin-bottom: 20px;
    }

    .subtitle {
      font-size: 0.95rem;
      color: #ffccd5;
      background: rgba(0, 0, 0, 0.4);
      padding: 8px 16px;
      border-radius: 12px;
    }

    .puzzle-grid {
      width: 300px;
      height: 300px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(3, 100px);
      grid-template-rows: repeat(3, 100px);
      gap: 2px;
      border: 4px solid #ffccd5;
      border-radius: 15px;
      overflow: hidden;
      background-size: cover;
      box-shadow: 0 10px 25px rgba(0,0,0,0.3);
      position: relative;
    }

    .puzzle-grid::before {
      content: '';
      position: absolute;
      top:0; left:0; width:100%; height:100%;
      background: rgba(0, 0, 0, 0.1);
      pointer-events: none;
    }

    .puzzle-grid.completed {
      border-color: #06d6a0;
      animation: solvedGlow 1.5s ease-in-out infinite alternate;
    }

    @keyframes solvedGlow {
      0% { box-shadow: 0 0 10px rgba(6, 214, 160, 0.3); }
      100% { box-shadow: 0 0 25px rgba(6, 214, 160, 0.8); }
    }

    .puzzle-tile {
      width: 100px;
      height: 100px;
      box-sizing: border-box;
      border: 1px solid rgba(255,255,255,0.15);
      cursor: pointer;
      position: relative;
      transition: border 0.2s ease, transform 0.2s ease;
    }

    .puzzle-tile:hover {
      transform: scale(0.98);
      border-color: #ff4d6d;
    }

    .puzzle-tile.selected {
      border: 3px solid #ff4d6d;
      box-shadow: inset 0 0 15px rgba(255, 77, 109, 0.6);
      transform: scale(0.95);
      z-index: 10;
    }

    /* Light green hint border if correct slot */
    .puzzle-tile.correct-slot {
      border-color: rgba(6, 214, 160, 0.4);
    }

    .tile-hint {
      position: absolute;
      bottom: 4px;
      right: 6px;
      font-size: 0.65rem;
      color: rgba(255,255,255,0.35);
      font-weight: bold;
      pointer-events: none;
    }

    .actions {
      display: flex;
      justify-content: center;
      gap: 15px;
      margin-top: 25px;
    }

    .action-btn {
      background: rgba(255, 255, 255, 0.15);
      border: 2px solid rgba(255,255,255,0.3);
      color: white;
      padding: 8px 20px;
      border-radius: 20px;
      font-weight: bold;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 0.9rem;
    }

    .action-btn:hover {
      background: rgba(255,255,255,0.25);
    }

    .action-btn.bypass {
      background: rgba(255, 77, 109, 0.15);
      border-color: rgba(255, 77, 109, 0.3);
      color: #ff8da1;
    }

    .action-btn.bypass:hover {
      background: rgba(255, 77, 109, 0.25);
    }
  `]
})
export class PuzzleSlideComponent implements OnInit {
  @Output() gameWon = new EventEmitter<void>();
  @Output() tileSwapped = new EventEmitter<void>();
  @Output() tileCorrect = new EventEmitter<void>();

  imageUrl = 'media/photos/memory3.jpg';
  tiles: PuzzleTile[] = [];
  selectedTileIndex: number | null = null;
  isSolved = false;

  constructor(
    private configService: ConfigService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    const config = this.configService.getConfig();
    if (config?.games?.puzzle?.image) {
      this.imageUrl = config.games.puzzle.image;
    }
    this.initPuzzle();
  }

  initPuzzle(): void {
    this.isSolved = false;
    this.selectedTileIndex = null;

    // Generate tiles with correct layout backgrounds
    // background positions for 3x3 sliced image
    const positions = [
      '0px 0px',   '-100px 0px',   '-200px 0px',
      '0px -100px', '-100px -100px', '-200px -100px',
      '0px -200px', '-100px -200px', '-200px -200px'
    ];

    this.tiles = Array.from({ length: 9 }, (_, idx) => ({
      currentIdx: idx,
      correctIdx: idx,
      bgPos: positions[idx]
    }));

    this.shuffleTiles();
  }

  shuffleTiles(): void {
    this.selectedTileIndex = null;
    
    // Perform simple random swaps to ensure it's solvable
    for (let i = 0; i < 25; i++) {
      const idxA = Math.floor(Math.random() * 9);
      const idxB = Math.floor(Math.random() * 9);
      if (idxA !== idxB) {
        this.swap(idxA, idxB);
      }
    }

    // Verify it is not already solved by chance
    if (this.checkIfSolved()) {
      this.shuffleTiles();
    }
  }

  private swap(idxA: number, idxB: number): void {
    const tempCurrent = this.tiles[idxA].currentIdx;
    this.tiles[idxA].currentIdx = this.tiles[idxB].currentIdx;
    this.tiles[idxB].currentIdx = tempCurrent;

    // Also swap their background-positions to match visual contents
    const tempBg = this.tiles[idxA].bgPos;
    this.tiles[idxA].bgPos = this.tiles[idxB].bgPos;
    this.tiles[idxB].bgPos = tempBg;

    // Swap correct indices
    const tempCorrect = this.tiles[idxA].correctIdx;
    this.tiles[idxA].correctIdx = this.tiles[idxB].correctIdx;
    this.tiles[idxB].correctIdx = tempCorrect;
  }

  selectTile(index: number): void {
    if (this.isSolved) return;

    this.audioService.playSFX('media/songs/click.mp3');

    if (this.selectedTileIndex === null) {
      this.selectedTileIndex = index;
    } else {
      if (this.selectedTileIndex !== index) {
        // Swap selected tile and clicked tile
        this.swap(this.selectedTileIndex, index);
        const a = this.selectedTileIndex;
        this.selectedTileIndex = null;
        this.tileSwapped.emit();

        // Check if either of the swapped tiles is now in correct slot
        if (this.tiles[index].currentIdx === this.tiles[index].correctIdx || this.tiles[a].currentIdx === this.tiles[a].correctIdx) {
          this.tileCorrect.emit();
        }

        // Check solve state
        if (this.checkIfSolved()) {
          this.isSolved = true;
          this.audioService.playSFX('media/songs/level_win.mp3');
          setTimeout(() => {
            this.gameWon.emit();
          }, 1000);
        }
      } else {
        // Clicked same tile, deselect
        this.selectedTileIndex = null;
      }
    }
  }

  private checkIfSolved(): boolean {
    return this.tiles.every(tile => tile.currentIdx === tile.correctIdx);
  }

  cheatSolve(): void {
    // Re-assemble in correct order
    const positions = [
      '0px 0px',   '-100px 0px',   '-200px 0px',
      '0px -100px', '-100px -100px', '-200px -100px',
      '0px -200px', '-100px -200px', '-200px -200px'
    ];

    this.tiles = Array.from({ length: 9 }, (_, idx) => ({
      currentIdx: idx,
      correctIdx: idx,
      bgPos: positions[idx]
    }));

    this.isSolved = true;
    this.audioService.playSFX('media/songs/level_win.mp3');
    setTimeout(() => {
      this.gameWon.emit();
    }, 800);
  }
}
