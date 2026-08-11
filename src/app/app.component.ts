import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameStateService, AdventureStage } from './services/game-state.service';
import { ConfigService } from './services/config.service';

// Import Pages
import { WelcomeComponent } from './pages/welcome/welcome.component';
import { CinematicComponent } from './pages/cinematic/cinematic.component';
import { HubComponent } from './pages/hub/hub.component';
import { GameStageComponent } from './pages/game-stage/game-stage.component';
import { FinalLetterComponent } from './pages/final-letter/final-letter.component';
import { SecretModeComponent } from './pages/secret-mode/secret-mode.component';
import { AdminComponent } from './pages/admin/admin.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    WelcomeComponent,
    CinematicComponent,
    HubComponent,
    GameStageComponent,
    FinalLetterComponent,
    SecretModeComponent,
    AdminComponent
  ],
  template: `
    <div class="app-root-container" [ngSwitch]="currentStage">
      <app-welcome *ngSwitchCase="'welcome'"></app-welcome>
      <app-cinematic *ngSwitchCase="'intro-cinematic'"></app-cinematic>
      <app-cinematic *ngSwitchCase="'final-cinematic'"></app-cinematic>
      <app-hub *ngSwitchCase="'hub'"></app-hub>
      
      <!-- Games (All game ids are caught by game-stage wrapper component) -->
      <app-game-stage *ngSwitchCase="'game-1'"></app-game-stage>
      <app-game-stage *ngSwitchCase="'game-2'"></app-game-stage>
      <app-game-stage *ngSwitchCase="'game-3'"></app-game-stage>
      <app-game-stage *ngSwitchCase="'game-4'"></app-game-stage>
      <app-game-stage *ngSwitchCase="'game-5'"></app-game-stage>
      
      <app-final-letter *ngSwitchCase="'final-letter'"></app-final-letter>
      <app-secret-mode *ngSwitchCase="'secret-mode'"></app-secret-mode>
      <app-admin *ngSwitchCase="'admin'"></app-admin>

      <!-- Global Secret Admin Access Helper -->
      <div class="hidden-admin-trigger" (click)="onSecretClick()"></div>
    </div>
  `,
  styles: [`
    .app-root-container {
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      position: relative;
      background: #11001c;
    }

    /* Invisible pixel button at bottom right to enter Admin page */
    .hidden-admin-trigger {
      position: fixed;
      bottom: 0;
      right: 0;
      width: 25px;
      height: 25px;
      z-index: 99999;
      background: transparent;
      cursor: default;
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  currentStage: AdventureStage = 'welcome';
  private secretClickCount = 0;

  constructor(
    private gameStateService: GameStateService,
    private configService: ConfigService
  ) {}

  ngOnInit(): void {
    // Initial configuration fetch
    this.configService.loadConfig().subscribe({
      next: () => {
        // Once config loaded, listen for state changes
        this.gameStateService.state$.subscribe(state => {
          this.currentStage = state.currentStage;
        });

        // Handle direct links to admin dashboard (e.g. index.html#admin)
        this.checkHash();
        window.addEventListener('hashchange', this.onHashChange);
      },
      error: err => {
        console.error('Failed to load JSON configuration', err);
      }
    });
  }

  ngOnDestroy(): void {
    window.removeEventListener('hashchange', this.onHashChange);
  }

  private onHashChange = (): void => {
    this.checkHash();
  };

  private checkHash(): void {
    if (window.location.hash === '#admin') {
      this.gameStateService.setStage('admin');
    }
  }

  onSecretClick(): void {
    this.secretClickCount++;
    if (this.secretClickCount >= 5) {
      this.secretClickCount = 0;
      // Set hash and stage
      window.location.hash = 'admin';
      this.gameStateService.setStage('admin');
    }
  }
}
