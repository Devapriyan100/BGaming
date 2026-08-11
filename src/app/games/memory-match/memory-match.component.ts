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
        alert('Time is up! Let us try again ❤️');
        this.resetGame();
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
    if (card.flipped || card.matched || this.activeCards.length >= 2) {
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
