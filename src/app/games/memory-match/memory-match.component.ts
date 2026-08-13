import { Component, EventEmitter, OnInit, Output, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigService } from '../../services/config.service';
import { AudioService } from '../../services/audio.service';

interface Card {
  id: number;
  symbol: string;
  flipped: boolean;
  matched: boolean;
}

@Component({
  selector: 'app-memory-match',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="game-container">
      <!-- Game Info Bar -->
      <div class="game-header">
        <div class="timer" [ngClass]="{ 'warning': timeLeft <= 15 }">
          ⏱️ Time Left: <strong>{{ timeLeft }}s</strong>
        </div>
        <div class="matches">
          💖 Matched: <strong>{{ matchCount }} / {{ totalPairs }}</strong>
        </div>
      </div>

      <!-- Card Board -->
      <div class="board">
        <div
          *ngFor="let card of cards"
          class="card-slot"
          (click)="flipCard(card)"
        >
          <div class="card-inner" [ngClass]="{ 'flipped': card.flipped || card.matched }">
            <!-- Front of Card (Cover) -->
            <div class="card-front">
              <span class="card-seal">🎁</span>
            </div>
            <!-- Back of Card (Symbol) -->
            <div class="card-back" [ngClass]="{ 'matched-bg': card.matched }">
              <span class="card-symbol">{{ card.symbol }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Reset Button -->
      <button class="reset-btn" (click)="resetGame()">Restart Game</button>

      <!-- Premium Custom Game-Over Overlay -->
      <div class="game-over-overlay" *ngIf="isGameOver">
        <div class="game-over-card animate-pop">
          <div class="broken-heart-icon">💔</div>
          <h3>Time's Up!</h3>
          <p>Don't worry, my love! Let's try again to unlock this memory. ❤️</p>
          <button class="retry-btn" (click)="resetGame()">Try Again</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .game-container {
      width: 100%;
      max-width: 450px;
      margin: 0 auto;
      text-align: center;
      font-family: 'Outfit', sans-serif;
      color: white;
      position: relative;
    }

    .game-header {
      display: flex;
      justify-content: space-between;
      background: rgba(0, 0, 0, 0.4);
      padding: 10px 20px;
      border-radius: 15px;
      margin-bottom: 20px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      font-size: 1rem;
    }

    .timer.warning {
      color: #ff4d6d;
      animation: pulseText 0.5s infinite alternate;
    }

    @keyframes pulseText {
      from { transform: scale(1); }
      to { transform: scale(1.05); }
    }

    .board {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 20px;
    }

    .card-slot {
      aspect-ratio: 1;
      perspective: 1000px;
      cursor: pointer;
    }

    .card-inner {
      width: 100%;
      height: 100%;
      position: relative;
      transform-style: preserve-3d;
      transition: transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      border-radius: 12px;
      box-shadow: 0 4px 8px rgba(0,0,0,0.2);
    }

    .card-inner.flipped {
      transform: rotateY(180deg);
    }

    .card-front, .card-back {
      position: absolute;
      width: 100%;
      height: 100%;
      backface-visibility: hidden;
      border-radius: 12px;
      display: flex;
      justify-content: center;
      align-items: center;
      border: 2px solid white;
    }

    .card-front {
      background: linear-gradient(135deg, #ff4d6d 0%, #c71585 100%);
    }

    .card-seal {
      font-size: 1.8rem;
    }

    .card-back {
      background: rgba(255, 255, 255, 0.95);
      transform: rotateY(180deg);
      border-color: #ff758f;
    }

    .card-back.matched-bg {
      background: #ffe3ec;
      border-color: #ff4d6d;
      animation: matchedAnim 0.5s ease-out;
    }

    @keyframes matchedAnim {
      0% { transform: rotateY(180deg) scale(1); }
      50% { transform: rotateY(180deg) scale(1.15); }
      100% { transform: rotateY(180deg) scale(1); }
    }

    .card-symbol {
      font-size: 2.2rem;
    }

    .reset-btn {
      background: rgba(255, 255, 255, 0.15);
      border: 2px solid rgba(255,255,255,0.3);
      color: white;
      padding: 10px 24px;
      border-radius: 20px;
      font-weight: bold;
      cursor: pointer;
      transition: all 0.2s ease;
      outline: none;
    }

    .reset-btn:hover {
      background: rgba(255, 255, 255, 0.25);
      transform: translateY(-1px);
    }

    /* Game Over Custom Modal Overlay */
    .game-over-overlay {
      position: absolute;
      top: -10px;
      left: -10px;
      width: calc(100% + 20px);
      height: calc(100% + 20px);
      background: rgba(17, 0, 28, 0.85);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 20px;
      z-index: 100;
    }

    .game-over-card {
      background: white;
      color: #2b0046;
      padding: 35px 25px;
      border-radius: 20px;
      border: 3px solid #ffccd5;
      max-width: 320px;
      width: 90%;
      box-shadow: 0 10px 35px rgba(0, 0, 0, 0.4);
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
      font-size: 3.5rem;
      margin-bottom: 12px;
      animation: wobbleHeart 1.5s infinite alternate ease-in-out;
    }

    @keyframes wobbleHeart {
      0% { transform: scale(1) rotate(-5deg); }
      100% { transform: scale(1.1) rotate(5deg); }
    }

    .game-over-card h3 {
      margin: 0 0 10px 0;
      color: #ff4d6d;
      font-size: 1.5rem;
      font-weight: 800;
    }

    .game-over-card p {
      margin: 0 0 20px 0;
      font-size: 0.95rem;
      line-height: 1.4;
      color: #555;
    }

    .retry-btn {
      background: linear-gradient(45deg, #ff4d6d, #ff758f);
      color: white;
      border: none;
      padding: 10px 28px;
      font-weight: bold;
      font-size: 1rem;
      border-radius: 20px;
      cursor: pointer;
      box-shadow: 0 5px 15px rgba(255, 77, 109, 0.4);
      transition: all 0.2s ease;
      outline: none;
    }

    .retry-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(255, 77, 109, 0.6);
    }
  `]
})
export class MemoryMatchComponent implements OnInit, OnDestroy {
  @Output() gameWon = new EventEmitter<void>();
  @Output() pairMatched = new EventEmitter<void>();
  @Output() pairMismatched = new EventEmitter<void>();

  cards: Card[] = [];
  timeLeft = 60;
  matchCount = 0;
  totalPairs = 8;
  isGameOver = false;

  private activeCards: Card[] = [];
  private timerIntervalId: any = null;
  private cardSymbols = ['❤️', '💖', '🎁', '🌹', '🧸', '✉️', '✨', '💍'];

  constructor(
    private configService: ConfigService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    const config = this.configService.getConfig();
    if (config?.games?.memory?.cards) {
      this.cardSymbols = config.games.memory.cards;
    }
    if (config?.games?.memory?.timeLimit) {
      this.timeLeft = config.games.memory.timeLimit;
    }
    this.totalPairs = this.cardSymbols.length;
    this.resetGame();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  resetGame(): void {
    this.clearTimer();
    this.matchCount = 0;
    this.activeCards = [];
    this.isGameOver = false;
    
    const config = this.configService.getConfig();
    this.timeLeft = config?.games?.memory?.timeLimit || 60;

    // Create dual pairs
    const deckSymbols = [...this.cardSymbols, ...this.cardSymbols];
    
    // Shuffle
    deckSymbols.sort(() => Math.random() - 0.5);

    this.cards = deckSymbols.map((symbol, idx) => ({
      id: idx,
      symbol,
      flipped: false,
      matched: false
    }));

    this.startTimer();
  }

  private startTimer(): void {
    this.timerIntervalId = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        this.clearTimer();
        this.audioService.playSFX('media/songs/error.mp3');
        this.isGameOver = true;
      }
    }, 1000);
  }

  private clearTimer(): void {
    if (this.timerIntervalId) {
      clearInterval(this.timerIntervalId);
      this.timerIntervalId = null;
    }
  }

  flipCard(card: Card): void {
    if (this.isGameOver || card.flipped || card.matched || this.activeCards.length >= 2) {
      return;
    }

    this.audioService.playSFX('media/songs/click.mp3');
    card.flipped = true;
    this.activeCards.push(card);

    if (this.activeCards.length === 2) {
      this.checkMatch();
    }
  }

  private checkMatch(): void {
    const [card1, card2] = this.activeCards;
    
    if (card1.symbol === card2.symbol) {
      // Matched!
      this.pairMatched.emit();
      setTimeout(() => {
        card1.matched = true;
        card2.matched = true;
        this.matchCount++;
        this.activeCards = [];
        this.audioService.playSFX('media/songs/match.mp3');

        if (this.matchCount === this.totalPairs) {
          this.clearTimer();
          setTimeout(() => {
            this.gameWon.emit();
          }, 600);
        }
      }, 500);
    } else {
      // Not matched, flip back
      this.pairMismatched.emit();
      setTimeout(() => {
        card1.flipped = false;
        card2.flipped = false;
        this.activeCards = [];
      }, 1000);
    }
  }
}
