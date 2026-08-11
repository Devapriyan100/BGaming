import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type AdventureStage =
  | 'welcome'
  | 'intro-cinematic'
  | 'hub'
  | 'game-1'
  | 'game-2'
  | 'game-3'
  | 'game-4'
  | 'game-5'
  | 'final-cinematic'
  | 'final-letter'
  | 'secret-mode'
  | 'admin';

export interface GameState {
  currentStage: AdventureStage;
  completedGames: boolean[]; // size 5
  unlockedMemories: number[]; // memory ids
  revealedReasons: number[]; // indices of love reasons revealed
  cheatsEnabled: boolean;
}

const DEFAULT_STATE: GameState = {
  currentStage: 'welcome',
  completedGames: [false, false, false, false, false],
  unlockedMemories: [],
  revealedReasons: [],
  cheatsEnabled: false
};

@Injectable({
  providedIn: 'root'
})
export class GameStateService {
  private stateSubject = new BehaviorSubject<GameState>(DEFAULT_STATE);
  state$ = this.stateSubject.asObservable();

  constructor() {
    this.loadState();
  }

  private loadState(): void {
    const saved = localStorage.getItem('love_quest_save_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure array sizes are consistent
        if (!parsed.completedGames || parsed.completedGames.length !== 5) {
          parsed.completedGames = [false, false, false, false, false];
        }
        this.stateSubject.next(parsed);
      } catch (e) {
        console.error('Failed to parse saved game state, using defaults', e);
        this.stateSubject.next({ ...DEFAULT_STATE });
      }
    }
  }

  private saveState(state: GameState): void {
    localStorage.setItem('love_quest_save_state', JSON.stringify(state));
    this.stateSubject.next(state);
  }

  getState(): GameState {
    return this.stateSubject.getValue();
  }

  setStage(stage: AdventureStage): void {
    const state = this.getState();
    state.currentStage = stage;
    this.saveState(state);
  }

  completeGame(index: number, memoryId: number): void {
    const state = this.getState();
    state.completedGames[index] = true;
    if (!state.unlockedMemories.includes(memoryId)) {
      state.unlockedMemories.push(memoryId);
    }
    this.saveState(state);
  }

  unlockAll(): void {
    const state = this.getState();
    state.completedGames = [true, true, true, true, true];
    state.unlockedMemories = [1, 2, 3, 4, 5];
    state.cheatsEnabled = true;
    this.saveState(state);
  }

  toggleCheats(enabled: boolean): void {
    const state = this.getState();
    state.cheatsEnabled = enabled;
    this.saveState(state);
  }

  revealReason(index: number): void {
    const state = this.getState();
    if (!state.revealedReasons.includes(index)) {
      state.revealedReasons.push(index);
      this.saveState(state);
    }
  }

  resetProgress(): void {
    localStorage.removeItem('love_quest_save_state');
    this.stateSubject.next({ ...DEFAULT_STATE });
  }

  isGameUnlocked(index: number): boolean {
    if (index === 0) return true; // First game is always unlocked
    // A game is unlocked if the previous game is completed (or if cheats are enabled)
    const state = this.getState();
    return state.cheatsEnabled || state.completedGames[index - 1];
  }

  areAllGamesCompleted(): boolean {
    const state = this.getState();
    return state.cheatsEnabled || state.completedGames.every(val => val === true);
  }
}
