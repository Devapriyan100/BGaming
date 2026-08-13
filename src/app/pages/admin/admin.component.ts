import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameStateService } from '../../services/game-state.service';
import { ConfigService } from '../../services/config.service';
import { AudioService } from '../../services/audio.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-container" *ngIf="config">
      <!-- Premium Custom Toast Banner -->
      <div class="toast-banner" *ngIf="toastMessage" [ngClass]="toastType">
        {{ toastMessage }}
      </div>

      <div class="admin-card">
        <div class="admin-header">
          <h2>⚙️ Love Quest Config Admin</h2>
          <button class="back-btn" (click)="exitToHub()">➔ Back to Game</button>
        </div>

        <p class="intro-desc">
          Customize the game values here. Once modified, click **Save to Browser** to test instantly. 
          Use **Download config.json** to export the settings, then place the file in your project's 
          ` + '`public/` folder to permanently apply them!' + `
        </p>

        <!-- Shortcut Buttons -->
        <div class="section shortcuts">
          <h3>⚡ Developer Quick Actions</h3>
          <div class="btn-grid">
            <button class="action-btn unlock" (click)="unlockAll()">Unlock All Games (Cheat)</button>
            <button class="action-btn reset" (click)="resetState()">Reset Save Progress</button>
            <button class="action-btn download" (click)="downloadConfig()">Download config.json</button>
          </div>
        </div>

        <!-- General configuration -->
        <div class="section">
          <h3>🌸 General Info</h3>
          <div class="form-group">
            <label>Girlfriend's Name:</label>
            <input type="text" [(ngModel)]="config.general.girlName" class="admin-input" />
          </div>
          <div class="form-group">
            <label>Girlfriend's Age:</label>
            <input type="number" [(ngModel)]="config.general.girlAge" class="admin-input" />
          </div>
          <div class="form-group">
            <label>Secret Passkey to Unlock (Lowercase):</label>
            <input type="text" [(ngModel)]="config.general.unlockKey" class="admin-input" />
          </div>
          <div class="form-group">
            <label>Welcome Screen Title:</label>
            <input type="text" [(ngModel)]="config.general.title" class="admin-input" />
          </div>
          <div class="form-group">
            <label>Welcome Screen Subtitle:</label>
            <input type="text" [(ngModel)]="config.general.subtitle" class="admin-input" />
          </div>
        </div>

        <!-- Quiz Questions configuration -->
        <div class="section">
          <h3>❓ Relationship Quiz Questions</h3>
          <div *ngFor="let q of config.games.quiz; let idx = index" class="quiz-editor-card">
            <h4>Question {{ idx + 1 }}</h4>
            <div class="form-group">
              <label>Question text:</label>
              <input type="text" [(ngModel)]="q.question" class="admin-input" />
            </div>
            <div class="form-group">
              <label>Options (4 lines):</label>
              <input type="text" [(ngModel)]="q.options[0]" class="admin-input opt" />
              <input type="text" [(ngModel)]="q.options[1]" class="admin-input opt" />
              <input type="text" [(ngModel)]="q.options[2]" class="admin-input opt" />
              <input type="text" [(ngModel)]="q.options[3]" class="admin-input opt" />
            </div>
            <div class="form-group">
              <label>Correct Answer Index (0 to 3):</label>
              <select [(ngModel)]="q.correctIndex" class="admin-input selector">
                <option [value]="0">Option 1</option>
                <option [value]="1">Option 2</option>
                <option [value]="2">Option 3</option>
                <option [value]="3">Option 4</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Final Love Letter Edit -->
        <div class="section">
          <h3>💌 Final Love Letter Card</h3>
          <div class="form-group">
            <label>Letter Header:</label>
            <input type="text" [(ngModel)]="config.loveLetter.heading" class="admin-input" />
          </div>
          <div class="form-group">
            <label>Letter Paragraphs (One per line):</label>
            <textarea
              rows="6"
              [ngModel]="letterText"
              (ngModelChange)="onLetterTextChange($event)"
              class="admin-textarea"
            ></textarea>
          </div>
        </div>

        <!-- Save Button -->
        <div class="footer-actions">
          <button class="save-btn" (click)="saveConfig()">💾 Save to Browser</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-container {
      width: 100vw;
      height: 100vh;
      overflow-y: auto;
      background: #11001c;
      padding: 30px 15px;
      box-sizing: border-box;
      font-family: 'Outfit', sans-serif;
      color: #2b0046;
      position: relative;
    }

    /* Custom Toast Banner styles */
    .toast-banner {
      position: fixed;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      padding: 12px 28px;
      border-radius: 25px;
      font-weight: bold;
      font-size: 1rem;
      z-index: 10000;
      color: white;
      box-shadow: 0 8px 30px rgba(0,0,0,0.3);
      animation: popUp 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      border: 2px solid white;
    }

    .toast-banner.success {
      background: linear-gradient(45deg, #06d6a0, #00b4d8);
    }

    .toast-banner.info {
      background: linear-gradient(45deg, #118ab2, #ffd166);
      color: #2b0046;
    }

    .toast-banner.error {
      background: linear-gradient(45deg, #ff4d6d, #ff758f);
    }

    @keyframes popUp {
      from { transform: translate(-50%, 20px); opacity: 0; }
      to { transform: translate(-50%, 0); opacity: 1; }
    }

    .admin-card {
      background: white;
      border-radius: 30px;
      padding: 30px;
      max-width: 650px;
      margin: 0 auto;
      box-shadow: 0 15px 40px rgba(0,0,0,0.4);
      border: 4px solid #ffccd5;
    }

    .admin-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #ffe3ec;
      padding-bottom: 12px;
      margin-bottom: 15px;
    }

    .admin-header h2 {
      margin: 0;
      color: #c71585;
      font-weight: 800;
    }

    .back-btn {
      padding: 8px 16px;
      background: rgba(255, 77, 109, 0.15);
      border: 2px solid #ffccd5;
      color: #ff4d6d;
      font-weight: bold;
      border-radius: 20px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .back-btn:hover {
      background: #ff4d6d;
      color: white;
    }

    .intro-desc {
      font-size: 0.95rem;
      line-height: 1.5;
      color: #555;
      background: #fff0f3;
      padding: 12px 18px;
      border-radius: 15px;
      border: 1px dashed #ffb6c1;
      margin-bottom: 25px;
    }

    .section {
      margin-bottom: 35px;
      border-top: 1px solid #ffe3ec;
      padding-top: 20px;
    }

    .section h3 {
      color: #c71585;
      font-size: 1.15rem;
      margin-bottom: 20px;
      font-weight: 700;
    }

    .btn-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px;
    }

    .action-btn {
      padding: 10px 15px;
      border-radius: 20px;
      border: none;
      font-weight: bold;
      cursor: pointer;
      color: white;
      transition: all 0.2s ease;
      box-shadow: 0 4px 10px rgba(0,0,0,0.1);
      font-size: 0.85rem;
    }

    .action-btn.unlock { background: #06d6a0; }
    .action-btn.reset { background: #ff4d6d; }
    .action-btn.download { background: #118ab2; }

    .action-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 14px rgba(0,0,0,0.15);
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 15px;
      text-align: left;
    }

    .form-group label {
      font-size: 0.9rem;
      font-weight: bold;
      color: #4a0072;
    }

    .admin-input {
      padding: 10px 15px;
      border-radius: 10px;
      border: 1px solid #ffccd5;
      font-size: 0.95rem;
      outline: none;
      color: #2b0046;
      background: #fafafa;
    }

    .admin-input:focus {
      border-color: #ff4d6d;
      background: white;
    }

    .admin-input.opt {
      margin-bottom: 4px;
    }

    .admin-input.selector {
      cursor: pointer;
    }

    .quiz-editor-card {
      background: #fff8fa;
      border: 1px solid #ffe3ec;
      border-radius: 15px;
      padding: 20px;
      margin-bottom: 15px;
    }

    .quiz-editor-card h4 {
      margin: 0 0 15px 0;
      color: #ff4d6d;
    }

    .admin-textarea {
      width: 100%;
      padding: 12px;
      border-radius: 10px;
      border: 1px solid #ffccd5;
      font-size: 0.95rem;
      outline: none;
      resize: vertical;
      background: #fafafa;
      color: #2b0046;
    }

    .footer-actions {
      display: flex;
      justify-content: center;
      margin-top: 30px;
      border-top: 2px solid #ffe3ec;
      padding-top: 20px;
    }

    .save-btn {
      background: linear-gradient(45deg, #c71585, #ff4d6d);
      color: white;
      border: none;
      padding: 12px 40px;
      font-size: 1.1rem;
      font-weight: bold;
      border-radius: 25px;
      cursor: pointer;
      box-shadow: 0 5px 15px rgba(255, 77, 109, 0.4);
      transition: all 0.2s ease;
    }

    .save-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 7px 20px rgba(255, 77, 109, 0.6);
    }
  `]
})
export class AdminComponent implements OnInit, OnDestroy {
  config: any = null;
  letterText = '';

  toastMessage = '';
  toastType: 'success' | 'info' | 'error' = 'success';
  private toastTimeout: any = null;

  constructor(
    private gameStateService: GameStateService,
    private configService: ConfigService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    // Make sure config is loaded
    this.config = this.configService.getConfig();
    if (!this.config) {
      this.configService.loadConfig().subscribe(data => {
        this.config = data;
        this.initText();
      });
    } else {
      this.initText();
    }
  }

  ngOnDestroy(): void {
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
  }

  private initText(): void {
    if (this.config?.loveLetter?.paragraphs) {
      this.letterText = this.config.loveLetter.paragraphs.join('\n');
    }
  }

  onLetterTextChange(newVal: string): void {
    this.letterText = newVal;
    this.config.loveLetter.paragraphs = newVal.split('\n').filter(p => p.trim() !== '');
  }

  showToast(msg: string, type: 'success' | 'info' | 'error' = 'success'): void {
    this.toastMessage = msg;
    this.toastType = type;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastMessage = '';
    }, 4000);
  }

  saveConfig(): void {
    this.configService.updateConfig(this.config);
    this.audioService.playSFX('media/songs/level_win.mp3');
    this.showToast('Config saved to browser memory! Click "Back to Game" to test.', 'success');
  }

  unlockAll(): void {
    this.gameStateService.unlockAll();
    this.audioService.playSFX('media/songs/level_win.mp3');
    this.showToast('All games unlocked! Open the map hub to view the Final Gift box and Vault.', 'success');
  }

  resetState(): void {
    this.gameStateService.resetProgress();
    this.audioService.playSFX('media/songs/error.mp3');
    this.showToast('All save progress reset! Returning to welcome screen.', 'error');
    setTimeout(() => {
      window.location.reload();
    }, 1800);
  }

  downloadConfig(): void {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(this.config, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'config.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  exitToHub(): void {
    this.audioService.playSFX('media/songs/click.mp3');
    const state = this.gameStateService.getState();
    if (state.currentStage === 'welcome') {
      window.location.reload(); // Hard refresh to capture setup changes
    } else {
      this.gameStateService.setStage('hub');
    }
  }
}
