import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameStateService, AdventureStage, GameState } from '../../services/game-state.service';
import { ConfigService } from '../../services/config.service';
import { AudioService } from '../../services/audio.service';
import { FloatingHeartsComponent } from '../../components/floating-hearts/floating-hearts.component';
import { AnimeCharacterComponent } from '../../components/anime-character/anime-character.component';

interface MapLevel {
  index: number;
  id: AdventureStage;
  name: string;
  emoji: string;
  x: number; // percentage
  y: number; // percentage
}

@Component({
  selector: 'app-hub',
  standalone: true,
  imports: [CommonModule, FloatingHeartsComponent, AnimeCharacterComponent],
  template: `
    <div class="hub-container" *ngIf="config">
      <app-floating-hearts></app-floating-hearts>

      <!-- Audio Mute Control -->
      <button class="icon-btn mute-btn" (click)="toggleMute()">
        {{ isMuted ? '🔇' : '🔊' }}
      </button>

      <!-- Header Board -->
      <div class="hub-header">
        <h2 class="hub-title">Love Quest Map</h2>
        <div class="progress-bar-container">
          <span class="progress-label">Progress:</span>
          <div class="heart-progress">
            <span *ngFor="let completed of state.completedGames; let i = index" class="heart-slot">
              {{ completed ? '❤️' : '🖤' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Main Game Map -->
      <div class="map-board">
        <!-- SVG lines connecting levels -->
        <svg class="map-connections" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M 15 50 Q 32.5 25 50 50 T 85 50" fill="none" stroke="rgba(255,182,193,0.3)" stroke-width="1.5" stroke-dasharray="3,3" />
        </svg>

        <!-- Level Nodes -->
        <div
          *ngFor="let lvl of levels"
          class="level-node"
          [ngStyle]="{ 'left.%': lvl.x, 'top.%': lvl.y }"
          [ngClass]="{
            'locked': !isUnlocked(lvl.index),
            'completed': state.completedGames[lvl.index],
            'current': isCurrentLevel(lvl.index)
          }"
          (click)="selectLevel(lvl)"
        >
          <!-- Tooltip label -->
          <div class="level-tooltip">{{ lvl.name }}</div>

          <!-- Outer glowing circle -->
          <div class="node-ring"></div>
          
          <!-- Inner icon bubble -->
          <div class="node-bubble">
            <span class="node-emoji">{{ lvl.emoji }}</span>
            <span *ngIf="!isUnlocked(lvl.index)" class="lock-overlay">🔒</span>
            <span *ngIf="state.completedGames[lvl.index]" class="check-overlay">💖</span>
          </div>
        </div>

        <!-- Chibi Character Map Avatar (Shows she's standing on the current level) -->
        <div
          *ngIf="currentLevelPos"
          class="map-avatar"
          [ngStyle]="{ 'left.%': currentLevelPos.x, 'top.%': currentLevelPos.y - 10 }"
        >
          <div class="avatar-chibi-comp" [class.walking]="hubAvatarAnim === 'walking'">
            <!-- Small speech bubble next to map character -->
            <div class="map-speech-bubble" *ngIf="mapBubbleText">
              {{ mapBubbleText }}
            </div>
            <app-anime-character
              gender="female"
              [animation]="hubAvatarAnim"
              [isTalking]="false"
            ></app-anime-character>
          </div>
          <div class="avatar-pointer"></div>
        </div>
      </div>

      <!-- Action Footer Drawer -->
      <div class="hub-footer">
        <button class="footer-btn vault-btn" (click)="toggleVault(true)">
          📖 Memory Vault
        </button>

        <!-- Final Cinematic trigger (Shown only when all games completed) -->
        <button
          *ngIf="allGamesCompleted"
          class="footer-btn final-btn pulse-final"
          (click)="triggerFinalCinematic()"
        >
          🎁 Open Final Surprise!
        </button>

        <!-- Secret Mode (Shown only when all games completed) -->
        <button
          *ngIf="allGamesCompleted"
          class="footer-btn secret-btn"
          (click)="triggerSecretMode()"
        >
          💖 100 Reasons Why
        </button>
      </div>

      <!-- Memory Vault Drawer Overlay -->
      <div class="vault-overlay" *ngIf="vaultOpen" (click)="toggleVault(false)">
        <div class="vault-card" (click)="$event.stopPropagation()">
          <div class="vault-header">
            <h3>📖 Unlocked Memory Vault</h3>
            <button class="close-vault" (click)="toggleVault(false)">×</button>
          </div>

          <div class="vault-grid">
            <div
              *ngFor="let memory of config.memories"
              class="vault-item"
              [ngClass]="{ 'locked-memory': !isMemoryUnlocked(memory.id) }"
              (click)="playMemory(memory)"
            >
              <div class="item-visual">
                <!-- If Unlocked -->
                <ng-container *ngIf="isMemoryUnlocked(memory.id)">
                  <img *ngIf="memory.type === 'photo'" [src]="memory.src" class="vault-thumb" />
                  <div *ngIf="memory.type === 'video'" class="vault-thumb video-placeholder">
                    📹
                  </div>
                </ng-container>
                
                <!-- If Locked -->
                <div *ngIf="!isMemoryUnlocked(memory.id)" class="vault-locked-placeholder">
                  🔒
                </div>
              </div>
              <div class="item-title">
                {{ isMemoryUnlocked(memory.id) ? memory.title : 'Locked Surprise' }}
              </div>
              <div class="item-date" *ngIf="isMemoryUnlocked(memory.id)">
                {{ memory.date }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Vault Memory Viewer Popup -->
      <div class="viewer-overlay" *ngIf="activeViewerMemory" (click)="closeMemoryViewer()">
        <div class="viewer-card" (click)="$event.stopPropagation()">
          <button class="close-viewer" (click)="closeMemoryViewer()">×</button>
          <h3>{{ activeViewerMemory.title }}</h3>
          <span class="viewer-date">{{ activeViewerMemory.date }}</span>

          <div class="viewer-media">
            <img *ngIf="activeViewerMemory.type === 'photo'" [src]="activeViewerMemory.src" class="viewer-img" />
            <video
              *ngIf="activeViewerMemory.type === 'video'"
              [src]="activeViewerMemory.src"
              class="viewer-img"
              controls
              autoplay
              loop
            ></video>
          </div>
          <p class="viewer-desc">{{ activeViewerMemory.description }}</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .hub-container {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      box-sizing: border-box;
      padding: 20px;
      font-family: 'Outfit', sans-serif;
    }

    .icon-btn {
      position: absolute;
      top: 20px;
      right: 20px;
      background: rgba(255, 255, 255, 0.15);
      border: 2px solid rgba(255, 255, 255, 0.3);
      color: white;
      font-size: 1.2rem;
      width: 45px;
      height: 45px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 50;
      transition: all 0.2s ease;
    }

    .icon-btn:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: scale(1.1);
    }

    .hub-header {
      text-align: center;
      color: white;
      margin-top: 10px;
      z-index: 10;
    }

    .hub-title {
      font-size: 2rem;
      margin: 0 0 8px 0;
      font-weight: 800;
      background: linear-gradient(45deg, #ff4d6d, #ff8da1, #ffd166);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      text-shadow: 0 0 20px rgba(255, 77, 109, 0.3);
    }

    .progress-bar-container {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: rgba(0, 0, 0, 0.4);
      padding: 6px 16px;
      border-radius: 20px;
      border: 1px solid rgba(255, 255, 255, 0.15);
    }

    .progress-label {
      font-size: 0.9rem;
      color: #ffe3ec;
      font-weight: bold;
    }

    .heart-progress {
      display: flex;
      gap: 4px;
      font-size: 1.1rem;
    }

    .heart-slot {
      text-shadow: 0 0 5px rgba(255, 77, 109, 0.5);
    }

    /* Map Board */
    .map-board {
      flex: 1;
      width: 100%;
      max-width: 800px;
      margin: 0 auto;
      position: relative;
      background: rgba(255, 255, 255, 0.04);
      border-radius: 30px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: inset 0 0 30px rgba(0,0,0,0.2);
      margin-top: 15px;
      margin-bottom: 15px;
    }

    .map-connections {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 1;
    }

    .level-node {
      position: absolute;
      width: 60px;
      height: 60px;
      z-index: 5;
      cursor: pointer;
      transform: translate(-50%, -50%);
    }

    .node-ring {
      position: absolute;
      top: -6px;
      left: -6px;
      right: -6px;
      bottom: -6px;
      border-radius: 50%;
      border: 2px solid rgba(255, 117, 143, 0.4);
      animation: spinRing 4s linear infinite;
    }

    .level-node.completed .node-ring {
      border-color: rgba(255, 77, 109, 0.6);
      animation: spinRing 2s linear infinite;
    }

    .level-node.current .node-ring {
      border-color: #ff4d6d;
      box-shadow: 0 0 15px #ff4d6d;
      animation: pulsate 1.5s infinite alternate;
    }

    @keyframes spinRing {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    @keyframes pulsate {
      0% { transform: scale(0.9); opacity: 0.5; }
      100% { transform: scale(1.15); opacity: 1; }
    }

    .node-bubble {
      position: absolute;
      width: 100%;
      height: 100%;
      background: rgba(255, 255, 255, 0.85);
      border-radius: 50%;
      display: flex;
      justify-content: center;
      align-items: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      border: 2px solid white;
      transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    .level-node:hover .node-bubble {
      transform: scale(1.15);
      background: white;
      box-shadow: 0 6px 20px rgba(255, 77, 109, 0.4);
    }

    .node-emoji {
      font-size: 1.6rem;
    }

    .lock-overlay {
      position: absolute;
      font-size: 0.9rem;
      bottom: -2px;
      right: -2px;
      background: #777;
      border-radius: 50%;
      width: 20px;
      height: 20px;
      display: flex;
      justify-content: center;
      align-items: center;
      border: 1px solid white;
    }

    .check-overlay {
      position: absolute;
      font-size: 0.95rem;
      bottom: -4px;
      right: -4px;
      animation: pulse 1s infinite alternate;
    }

    .level-node.locked {
      cursor: not-allowed;
    }

    .level-node.locked .node-bubble {
      background: rgba(255, 255, 255, 0.25);
      filter: grayscale(1);
    }

    .level-node.locked:hover .node-bubble {
      transform: none;
      box-shadow: none;
    }

    .level-tooltip {
      position: absolute;
      top: -32px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(17, 0, 28, 0.85);
      color: white;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: bold;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s ease;
      border: 1px solid rgba(255, 77, 109, 0.3);
    }

    .level-node:hover .level-tooltip {
      opacity: 1;
    }

    /* Chibi Avatar on Map */
    .map-avatar {
      position: absolute;
      transform: translate(-50%, -50%);
      z-index: 10;
      text-align: center;
      pointer-events: none;
      transition: all 0.8s cubic-bezier(0.25, 0.8, 0.25, 1);
    }

    .avatar-chibi-comp {
      width: 65px;
      margin: 0 auto;
      position: relative;
      animation: bounce 0.8s infinite alternate ease-in-out;
    }

    .avatar-chibi-comp.walking {
      animation: none;
    }

    @keyframes bounce {
      0% { transform: translateY(0); }
      100% { transform: translateY(-7px); }
    }

    .avatar-pointer {
      width: 0;
      height: 0;
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-top: 8px solid #ff4d6d;
      margin: 0 auto;
      margin-top: -2px;
    }

    /* map speech bubble styles */
    .map-speech-bubble {
      position: absolute;
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%) translateY(-6px);
      background: rgba(255, 255, 255, 0.95);
      border: 2px solid #ff4d6d;
      color: #2b0046;
      border-radius: 12px;
      padding: 6px 12px;
      font-size: 0.75rem;
      white-space: nowrap;
      font-weight: bold;
      box-shadow: 0 4px 10px rgba(0,0,0,0.15);
      animation: popBubble 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      z-index: 20;
    }

    .map-speech-bubble::after {
      content: '';
      position: absolute;
      top: 100%;
      left: 50%;
      transform: translateX(-50%);
      border-width: 5px;
      border-style: solid;
      border-color: #ff4d6d transparent transparent transparent;
    }

    @keyframes popBubble {
      from { transform: translateX(-50%) translateY(4px) scale(0.85); opacity: 0; }
      to { transform: translateX(-50%) translateY(-6px) scale(1); opacity: 1; }
    }

    /* Footer Drawer */
    .hub-footer {
      display: flex;
      justify-content: center;
      gap: 15px;
      z-index: 10;
      padding-bottom: 10px;
      flex-wrap: wrap;
    }

    .footer-btn {
      padding: 12px 25px;
      border-radius: 25px;
      border: none;
      font-weight: bold;
      font-size: 1rem;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      transition: all 0.2s ease;
      outline: none;
    }

    .vault-btn {
      background: white;
      color: #2b0046;
      border: 2px solid #ffe3ec;
    }

    .vault-btn:hover {
      background: #ffe3ec;
      transform: translateY(-2px);
    }

    .final-btn {
      background: linear-gradient(45deg, #ff4d6d, #ff758f, #ffd166);
      color: white;
      border: 2px solid white;
    }

    .pulse-final {
      animation: pulseBtn 1.2s infinite alternate;
    }

    .secret-btn {
      background: linear-gradient(45deg, #b5179e, #7209b7);
      color: white;
      border: 2px solid white;
    }

    .secret-btn:hover, .final-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 18px rgba(255, 77, 109, 0.4);
    }

    @keyframes pulseBtn {
      0% { transform: scale(1); }
      100% { transform: scale(1.04); }
    }

    /* Vault Overlay */
    .vault-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(17, 0, 28, 0.85);
      z-index: 500;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
      box-sizing: border-box;
    }

    .vault-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-radius: 25px;
      width: 100%;
      max-width: 600px;
      padding: 25px;
      box-shadow: 0 15px 40px rgba(0,0,0,0.3);
      max-height: 85vh;
      overflow-y: auto;
      border: 4px solid #ffb6c1;
      display: flex;
      flex-direction: column;
    }

    .vault-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #ffe3ec;
      padding-bottom: 10px;
      margin-bottom: 20px;
      color: #2b0046;
    }

    .vault-header h3 {
      margin: 0;
      font-size: 1.4rem;
      font-weight: 800;
    }

    .close-vault, .close-viewer {
      background: none;
      border: none;
      font-size: 2rem;
      cursor: pointer;
      color: #ff4d6d;
      line-height: 1;
    }

    .vault-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
      gap: 15px;
      padding-bottom: 10px;
    }

    .vault-item {
      background: #fff;
      border: 2px solid #ffe3ec;
      border-radius: 15px;
      padding: 10px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: 0 4px 10px rgba(0,0,0,0.05);
    }

    .vault-item:not(.locked-memory):hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 18px rgba(255, 77, 109, 0.25);
      border-color: #ff8da1;
    }

    .item-visual {
      width: 100%;
      height: 90px;
      border-radius: 10px;
      overflow: hidden;
      background: #eee;
      display: flex;
      justify-content: center;
      align-items: center;
      margin-bottom: 8px;
    }

    .vault-thumb {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .video-placeholder {
      font-size: 2rem;
      background: #ffccd5;
    }

    .vault-locked-placeholder {
      font-size: 1.8rem;
      color: #aaa;
    }

    .item-title {
      font-size: 0.85rem;
      font-weight: bold;
      color: #2b0046;
      text-overflow: ellipsis;
      overflow: hidden;
      white-space: nowrap;
    }

    .item-date {
      font-size: 0.7rem;
      color: #ff758f;
      margin-top: 2px;
    }

    .vault-item.locked-memory {
      cursor: not-allowed;
      opacity: 0.7;
    }

    /* Viewer Overlay */
    .viewer-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.95);
      z-index: 1000;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
    }

    .viewer-card {
      background: white;
      border-radius: 20px;
      padding: 20px;
      max-width: 600px;
      width: 100%;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
      position: relative;
      text-align: center;
    }

    .viewer-card h3 {
      margin: 10px 0 2px 0;
      color: #c71585;
    }

    .viewer-date {
      font-size: 0.8rem;
      color: #999;
      display: block;
      margin-bottom: 15px;
    }

    .close-viewer {
      position: absolute;
      top: 10px;
      right: 15px;
    }

    .viewer-media {
      width: 100%;
      max-height: 400px;
      overflow: hidden;
      border-radius: 10px;
      background: black;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .viewer-img {
      max-width: 100%;
      max-height: 400px;
      object-fit: contain;
    }

    .viewer-desc {
      margin-top: 15px;
      font-size: 0.95rem;
      line-height: 1.4;
      color: #333;
      text-align: left;
    }
  `]
})
export class HubComponent implements OnInit, OnDestroy {
  config: any = null;
  state!: GameState;
  isMuted = false;
  vaultOpen = false;
  activeViewerMemory: any = null;
  allGamesCompleted = false;

  levels: MapLevel[] = [
    { index: 0, id: 'game-1', name: 'Memory Card Match', emoji: '🎴', x: 15, y: 50 },
    { index: 1, id: 'game-2', name: 'Catch Hearts', emoji: '🪣', x: 32, y: 35 },
    { index: 2, id: 'game-3', name: 'Love Puzzle', emoji: '🧩', x: 50, y: 50 },
    { index: 3, id: 'game-4', name: 'Relationship Quiz', emoji: '❓', x: 68, y: 35 },
    { index: 4, id: 'game-5', name: 'Maze Adventure', emoji: '🗝️', x: 85, y: 50 }
  ];

  currentLevelPos: { x: number; y: number } | null = null;

  // Map Animated Avatar properties
  hubAvatarAnim: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' | 'sad' | 'excited' | 'thinking' | 'surprised' = 'idle';
  mapBubbleText = '';
  private mapBubbleTimeout: any = null;
  private isNavigating = false;

  constructor(
    private gameStateService: GameStateService,
    private configService: ConfigService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    this.config = this.configService.getConfig();
    this.isMuted = this.audioService.getMutedState();

    // Start hub background piano music
    this.audioService.playMusic('media/songs/hub_piano.mp3', true);

    this.gameStateService.state$.subscribe(s => {
      this.state = s;
      this.allGamesCompleted = this.gameStateService.areAllGamesCompleted();
      this.updateAvatarPosition();
    });

    // Welcome bubble text on entry
    setTimeout(() => {
      if (this.allGamesCompleted) {
        this.hubAvatarAnim = 'excited';
        this.showMapBubble("We did it! Open my gift! 🎁");
      } else {
        this.hubAvatarAnim = 'laughing';
        this.showMapBubble("Choose a challenge node! 💕");
      }
    }, 600);
  }

  ngOnDestroy(): void {
    if (this.mapBubbleTimeout) clearTimeout(this.mapBubbleTimeout);
  }

  showMapBubble(text: string, durationMs = 2500): void {
    if (this.mapBubbleTimeout) clearTimeout(this.mapBubbleTimeout);
    this.mapBubbleText = text;
    this.mapBubbleTimeout = setTimeout(() => {
      this.mapBubbleText = '';
      if (this.hubAvatarAnim !== 'walking' && this.hubAvatarAnim !== 'sad') {
        this.hubAvatarAnim = 'idle';
      }
    }, durationMs);
  }

  private updateAvatarPosition(): void {
    // If navigating, don't force instant coordinates update
    if (this.isNavigating) return;

    // Find the first uncompleted game index, and place the avatar there.
    let targetIndex = this.state.completedGames.indexOf(false);
    if (targetIndex === -1) {
      targetIndex = 4; // Stay at game 5
    }
    const currentLvl = this.levels[targetIndex];
    if (currentLvl) {
      this.currentLevelPos = { x: currentLvl.x, y: currentLvl.y };
    }
  }

  isUnlocked(index: number): boolean {
    return this.gameStateService.isGameUnlocked(index);
  }

  isCurrentLevel(index: number): boolean {
    let currentGoal = this.state.completedGames.indexOf(false);
    if (currentGoal === -1) {
      currentGoal = 4;
    }
    return currentGoal === index && this.isUnlocked(index);
  }

  selectLevel(lvl: MapLevel): void {
    if (this.isNavigating) return;

    if (this.isUnlocked(lvl.index)) {
      this.isNavigating = true;
      this.audioService.playSFX('media/songs/click.mp3');
      
      // Walking slide traversal!
      this.hubAvatarAnim = 'walking';
      this.currentLevelPos = { x: lvl.x, y: lvl.y };
      this.showMapBubble("On my way! 🚀", 1200);

      // Transition delayed by 900ms to allow glide traversal animation to complete
      setTimeout(() => {
        this.isNavigating = false;
        this.gameStateService.setStage(lvl.id);
      }, 900);
    } else {
      this.audioService.playSFX('media/songs/error.mp3');
      this.hubAvatarAnim = 'sad';
      this.showMapBubble("Unlock the previous games first! 🔒", 2500);
    }
  }

  toggleMute(): void {
    this.isMuted = this.audioService.toggleMute();
  }

  toggleVault(open: boolean): void {
    this.vaultOpen = open;
    this.audioService.playSFX('media/songs/click.mp3');
    if (open) {
      this.hubAvatarAnim = 'excited';
      this.showMapBubble("Let's look at our memories! 📖", 2000);
    }
  }

  isMemoryUnlocked(memoryId: number): boolean {
    return this.state.cheatsEnabled || this.state.unlockedMemories.includes(memoryId);
  }

  playMemory(memory: any): void {
    if (this.isMemoryUnlocked(memory.id)) {
      this.activeViewerMemory = memory;
      this.audioService.playSFX('media/songs/click.mp3');
      // Temporary swap music to memory music
      if (memory.bgMusic) {
        this.audioService.playMusic(memory.bgMusic, true);
      }
    }
  }

  closeMemoryViewer(): void {
    this.activeViewerMemory = null;
    // Resume hub music
    this.audioService.playMusic('media/songs/hub_piano.mp3', true);
  }

  triggerFinalCinematic(): void {
    if (this.isNavigating) return;
    this.isNavigating = true;
    this.audioService.playSFX('media/songs/click.mp3');
    this.gameStateService.setStage('final-cinematic');
  }

  triggerSecretMode(): void {
    if (this.isNavigating) return;
    this.isNavigating = true;
    this.audioService.playSFX('media/songs/click.mp3');
    this.gameStateService.setStage('secret-mode');
  }
}
