import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private configSubject = new BehaviorSubject<any>(null);
  config$ = this.configSubject.asObservable();

  constructor(private http: HttpClient) {}

  loadConfig(): Observable<any> {
    // If we have an edited config in localStorage, load that (Admin convenience)
    const localConfig = localStorage.getItem('love_quest_custom_config');
    if (localConfig) {
      try {
        const parsed = JSON.parse(localConfig);
        this.configSubject.next(parsed);
        return new Observable(subscriber => {
          subscriber.next(parsed);
          subscriber.complete();
        });
      } catch (e) {
        console.error('Failed to parse custom local config, falling back to default', e);
      }
    }

    // Otherwise load from public/config.json
    return this.http.get<any>('config.json').pipe(
      tap(config => {
        this.configSubject.next(config);
      })
    );
  }

  getConfig(): any {
    return this.configSubject.getValue();
  }

  updateConfig(newConfig: any): void {
    this.configSubject.next(newConfig);
    localStorage.setItem('love_quest_custom_config', JSON.stringify(newConfig));
  }

  resetToDefault(): Observable<any> {
    localStorage.removeItem('love_quest_custom_config');
    return this.loadConfig();
  }
}
