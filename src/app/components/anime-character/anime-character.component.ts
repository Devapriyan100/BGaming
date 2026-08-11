import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-anime-character',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="character-container" [ngClass]="[gender, animation, isTalking ? 'talking' : '']">
      <!-- Female Character SVG -->
      <svg *ngIf="gender === 'female'" viewBox="0 0 120 150" class="character-svg">
        <!-- Shadow -->
        <ellipse cx="60" cy="142" rx="30" ry="6" fill="rgba(0,0,0,0.15)" />

        <g class="body-group">
          <!-- Back Hair / Twintails -->
          <g class="hair-twintails">
            <!-- Left Twintail -->
            <path d="M 25 35 Q 5 50 15 80 Q 25 60 30 45" fill="#FF8DA1" stroke="#E05B70" stroke-width="1.5" />
            <!-- Right Twintail -->
            <path d="M 95 35 Q 115 50 105 80 Q 95 60 90 45" fill="#FF8DA1" stroke="#E05B70" stroke-width="1.5" />
          </g>

          <!-- Arms -->
          <g class="arms">
            <!-- Left Arm -->
            <path d="M 38 95 C 28 100 24 110 32 114 C 38 110 40 102 40 95" fill="#FFB6C1" stroke="#E05B70" stroke-width="1" />
            <!-- Right Arm (resting/waving) -->
            <path *ngIf="!isLaughing" d="M 82 95 C 92 100 96 110 88 114 C 82 110 80 102 80 95" fill="#FFB6C1" stroke="#E05B70" stroke-width="1" />
            <path *ngIf="isLaughing" d="M 80 95 Q 95 85 92 75 Q 82 85 80 95" fill="#FFB6C1" stroke="#E05B70" stroke-width="1" class="waving-arm" />
          </g>

          <!-- Feet -->
          <g class="feet">
            <!-- Left Foot -->
            <rect x="42" y="130" width="10" height="12" rx="4" fill="#3D3D3D" />
            <!-- Right Foot -->
            <rect x="68" y="130" width="10" height="12" rx="4" fill="#3D3D3D" />
          </g>

          <!-- Dress / Body -->
          <path d="M 40 92 L 32 130 L 88 130 L 80 92 Z" fill="#FFE3EC" stroke="#E05B70" stroke-width="1.5" />
          <polygon points="40,92 60,110 80,92" fill="#FFB6C1" />
          <circle cx="60" cy="115" r="4" fill="#FF4D6D" />

          <!-- Head Group -->
          <g class="head-group">
            <!-- Face Base -->
            <ellipse cx="60" cy="65" rx="35" ry="32" fill="#FFE0BD" stroke="#E05B70" stroke-width="1.5" />

            <!-- Blushing Cheeks -->
            <ellipse cx="38" cy="78" rx="6" ry="3" fill="#FFB6C1" opacity="0.6" />
            <ellipse cx="82" cy="78" rx="6" ry="3" fill="#FFB6C1" opacity="0.6" />

            <!-- Eyes -->
            <g class="eyes">
              <!-- Left Eye -->
              <g class="eye left-eye">
                <ellipse cx="40" cy="68" rx="7" ry="10" fill="#3D3D3D" />
                <circle cx="38" cy="64" r="2.5" fill="#FFFFFF" />
                <circle cx="42" cy="72" r="1" fill="#FFFFFF" />
                <!-- Eyelash -->
                <path d="M 31 62 C 35 59 43 59 47 62" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round" />
              </g>
              <!-- Right Eye -->
              <g class="eye right-eye">
                <ellipse cx="80" cy="68" rx="7" ry="10" fill="#3D3D3D" />
                <circle cx="78" cy="64" r="2.5" fill="#FFFFFF" />
                <circle cx="82" cy="72" r="1" fill="#FFFFFF" />
                <!-- Eyelash -->
                <path d="M 73 62 C 77 59 85 59 89 62" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round" />
              </g>
            </g>

            <!-- Mouth -->
            <g class="mouth">
              <!-- Smiling Mouth (Closed) -->
              <path *ngIf="!isTalking && !isLaughing && !isSmiling && !isSad && !isThinking && !isSurprised" d="M 55 80 Q 60 84 65 80" fill="none" stroke="#FF4D6D" stroke-width="2" stroke-linecap="round" />
              <!-- Smiling Mouth (Open) -->
              <path *ngIf="isSmiling && !isTalking && !isLaughing && !isSad && !isThinking && !isSurprised" d="M 54 78 Q 60 87 66 78" fill="#FF4D6D" stroke="#FF4D6D" stroke-width="1.5" stroke-linecap="round" />
              <!-- Laughing Mouth -->
              <path *ngIf="isLaughing && !isTalking" d="M 53 78 Q 60 92 67 78 Z" fill="#FF4D6D" stroke="#FF4D6D" stroke-width="1" />
              <!-- Sad/Frowning Mouth -->
              <path *ngIf="isSad && !isTalking" d="M 55 85 Q 60 79 65 85" fill="none" stroke="#FF4D6D" stroke-width="2.5" stroke-linecap="round" />
              <!-- Thinking Mouth -->
              <path *ngIf="isThinking && !isTalking" d="M 55 81 L 65 81" fill="none" stroke="#FF4D6D" stroke-width="2" stroke-linecap="round" />
              <!-- Surprised Mouth -->
              <ellipse *ngIf="isSurprised && !isTalking" cx="60" cy="82" rx="4" ry="5.5" fill="#FF4D6D" />
              <!-- Talking Mouth (Animated) -->
              <ellipse *ngIf="isTalking" cx="60" cy="80" rx="3.5" ry="6" fill="#FF4D6D" class="mouth-talk" />
            </g>

            <!-- Cute Bow on Hair -->
            <path d="M 32 36 L 45 42 L 38 48 Z" fill="#FF4D6D" />
            <path d="M 48 36 L 35 42 L 42 48 Z" fill="#FF4D6D" />
            <circle cx="40" cy="42" r="3" fill="#FFFFFF" />
          </g>

          <!-- Hair Bangs (Female) -->
          <g class="hair-bangs">
            <path d="M 23 55 C 23 25 97 25 97 55 C 92 40 85 36 78 40 C 72 32 50 32 44 42 C 38 36 28 42 23 55" fill="#FF8DA1" stroke="#E05B70" stroke-width="1.5" />
            <!-- Cute side lock left -->
            <path d="M 25 50 C 23 65 27 80 29 88 C 31 80 29 65 27 50" fill="#FF8DA1" />
            <!-- Cute side lock right -->
            <path d="M 95 50 C 97 65 93 80 91 88 C 89 80 91 65 93 50" fill="#FF8DA1" />
          </g>
        </g>
      </svg>

      <!-- Male Character SVG -->
      <svg *ngIf="gender === 'male'" viewBox="0 0 120 150" class="character-svg">
        <!-- Shadow -->
        <ellipse cx="60" cy="142" rx="32" ry="6" fill="rgba(0,0,0,0.15)" />

        <g class="body-group">
          <!-- Feet -->
          <g class="feet">
            <!-- Left Foot -->
            <rect x="44" y="132" width="11" height="12" rx="4" fill="#555" />
            <!-- Right Foot -->
            <rect x="66" y="132" width="11" height="12" rx="4" fill="#555" />
          </g>

          <!-- Legs (Jeans) -->
          <rect x="45" y="112" width="10" height="22" rx="2" fill="#3A6073" stroke="#2B4353" stroke-width="1" />
          <rect x="65" y="112" width="10" height="22" rx="2" fill="#3A6073" stroke="#2B4353" stroke-width="1" />

          <!-- Arms -->
          <g class="arms">
            <!-- Left Arm -->
            <path d="M 36 92 C 26 98 22 108 30 112 C 36 108 38 98 38 92" fill="#4B779A" stroke="#2B4353" stroke-width="1.5" />
            <!-- Right Arm -->
            <path d="M 84 92 C 94 98 98 108 90 112 C 84 108 82 98 82 92" fill="#4B779A" stroke="#2B4353" stroke-width="1.5" />
          </g>

          <!-- Hoodie Body -->
          <rect x="38" y="90" width="44" height="26" rx="8" fill="#4B779A" stroke="#2B4353" stroke-width="1.5" />
          <!-- Hoodie Drawstrings -->
          <line x1="56" y1="98" x2="56" y2="108" stroke="#FFF" stroke-width="2" stroke-linecap="round" />
          <line x1="64" y1="98" x2="64" y2="108" stroke="#FFF" stroke-width="2" stroke-linecap="round" />

          <!-- Head Group -->
          <g class="head-group">
            <!-- Face Base -->
            <ellipse cx="60" cy="62" rx="35" ry="32" fill="#FFE0BD" stroke="#B88E6E" stroke-width="1.5" />

            <!-- Blushing Cheeks (Slight) -->
            <ellipse cx="38" cy="74" rx="4" ry="2" fill="#FFB6C1" opacity="0.4" />
            <ellipse cx="82" cy="74" rx="4" ry="2" fill="#FFB6C1" opacity="0.4" />

            <!-- Eyes -->
            <g class="eyes">
              <!-- Left Eye -->
              <g class="eye left-eye">
                <ellipse cx="41" cy="64" rx="7" ry="9" fill="#2E4057" />
                <circle cx="39" cy="60" r="2" fill="#FFFFFF" />
                <circle cx="43" cy="67" r="0.8" fill="#FFFFFF" />
                <!-- Brow -->
                <path *ngIf="!isSad && !isThinking" d="M 33 55 C 37 52 43 52 47 55" fill="none" stroke="#2B4353" stroke-width="2" stroke-linecap="round" />
                <path *ngIf="isSad" d="M 33 52 C 37 55 43 55 47 52" fill="none" stroke="#2B4353" stroke-width="2" stroke-linecap="round" />
                <path *ngIf="isThinking" d="M 33 53 C 37 51 43 54 47 56" fill="none" stroke="#2B4353" stroke-width="2" stroke-linecap="round" />
              </g>
              <!-- Right Eye -->
              <g class="eye right-eye">
                <ellipse cx="79" cy="64" rx="7" ry="9" fill="#2E4057" />
                <circle cx="77" cy="60" r="2" fill="#FFFFFF" />
                <circle cx="81" cy="67" r="0.8" fill="#FFFFFF" />
                <!-- Brow -->
                <path *ngIf="!isSad && !isThinking" d="M 73 55 C 77 52 85 52 89 55" fill="none" stroke="#2B4353" stroke-width="2" stroke-linecap="round" />
                <path *ngIf="isSad" d="M 73 52 C 77 55 85 55 89 52" fill="none" stroke="#2B4353" stroke-width="2" stroke-linecap="round" />
                <path *ngIf="isThinking" d="M 73 56 C 77 54 85 51 89 53" fill="none" stroke="#2B4353" stroke-width="2" stroke-linecap="round" />
              </g>
            </g>

            <!-- Mouth -->
            <g class="mouth">
              <!-- Default Smile (Closed) -->
              <path *ngIf="!isTalking && !isLaughing && !isSmiling && !isSad && !isThinking && !isSurprised" d="M 56 76 Q 60 79 64 76" fill="none" stroke="#C84B31" stroke-width="2" stroke-linecap="round" />
              <!-- Smile (Open) -->
              <path *ngIf="isSmiling && !isTalking && !isLaughing && !isSad && !isThinking && !isSurprised" d="M 54 75 Q 60 84 66 75" fill="#C84B31" stroke="#C84B31" stroke-width="1.5" stroke-linecap="round" />
              <!-- Laughing Mouth -->
              <path *ngIf="isLaughing && !isTalking" d="M 53 75 Q 60 89 67 75 Z" fill="#C84B31" stroke="#C84B31" stroke-width="1" />
              <!-- Sad/Frowning Mouth -->
              <path *ngIf="isSad && !isTalking" d="M 56 80 Q 60 76 64 80" fill="none" stroke="#C84B31" stroke-width="2.5" stroke-linecap="round" />
              <!-- Thinking Mouth -->
              <path *ngIf="isThinking && !isTalking" d="M 56 76 L 64 76" fill="none" stroke="#C84B31" stroke-width="2" stroke-linecap="round" />
              <!-- Surprised Mouth -->
              <ellipse *ngIf="isSurprised && !isTalking" cx="60" cy="78" rx="3.5" ry="4.5" fill="#C84B31" />
              <!-- Talking Mouth (Animated) -->
              <ellipse *ngIf="isTalking" cx="60" cy="76" rx="3" ry="5.5" fill="#C84B31" class="mouth-talk" />
            </g>
          </g>

          <!-- Hair Bangs (Male - messy and dark blue) -->
          <g class="hair-bangs">
            <path d="M 23 52 C 20 20 100 20 97 52 C 90 35 84 34 76 38 C 70 28 50 28 44 38 C 38 34 30 38 23 52" fill="#1C3144" stroke="#0F1B29" stroke-width="1.5" />
            <!-- Spiky hair bits on top -->
            <path d="M 50 24 L 56 12 L 64 22" fill="#1C3144" stroke="#0F1B29" stroke-width="1.5" />
            <path d="M 38 28 L 42 16 L 48 26" fill="#1C3144" stroke="#0F1B29" stroke-width="1.5" />
          </g>
        </g>
      </svg>
    </div>
  `,
  styles: [`
    .character-container {
      display: inline-block;
      width: 100%;
      max-width: 200px;
      height: auto;
      text-align: center;
      position: relative;
    }

    .character-svg {
      width: 100%;
      height: auto;
      overflow: visible;
    }

    /* --- BASIC BREATHING ANIMATION --- */
    .body-group {
      animation: breathe 3.5s ease-in-out infinite;
      transform-origin: bottom center;
    }

    @keyframes breathe {
      0%, 100% { transform: scale(1) translateY(0); }
      50% { transform: scale(0.99, 1.02) translateY(-1px); }
    }

    /* --- TALKING ANIMATION --- */
    .mouth-talk {
      animation: talk 0.18s ease-in-out infinite alternate;
      transform-origin: center;
    }

    @keyframes talk {
      0% { transform: scaleY(0.4); }
      100% { transform: scaleY(1.2); }
    }

    /* --- BLINKING ANIMATION (Applied to eye groups) --- */
    .eye {
      animation: blink 4s infinite ease-in-out;
      transform-origin: 40px 65px;
    }
    .right-eye {
      transform-origin: 80px 65px;
    }

    @keyframes blink {
      0%, 96%, 100% { transform: scaleY(1); }
      98% { transform: scaleY(0.05); }
    }

    /* --- WALKING ANIMATION --- */
    .walking .body-group {
      animation: walk 0.6s linear infinite;
    }

    @keyframes walk {
      0%, 100% { transform: rotate(0deg) translateY(0); }
      25% { transform: rotate(-3deg) translateY(-2px); }
      75% { transform: rotate(3deg) translateY(-2px); }
    }

    /* --- JUMPING ANIMATION --- */
    .jumping .body-group {
      animation: jump 0.8s ease-out infinite;
    }

    @keyframes jump {
      0%, 100% { transform: translateY(0) scaleY(1); }
      30% { transform: translateY(-12px) scaleY(1.05); }
      75% { transform: translateY(0) scaleY(0.95); }
    }

    /* --- LAUGHING/SHAKING ANIMATION --- */
    .laughing .body-group {
      animation: giggle 0.4s ease-in-out infinite;
    }

    @keyframes giggle {
      0%, 100% { transform: translateY(0) rotate(0); }
      25% { transform: translateY(-2px) rotate(1deg); }
      75% { transform: translateY(1px) rotate(-1deg); }
    }

    /* --- SAD ANIMATION --- */
    .sad .body-group {
      animation: slump 2.5s ease-in-out infinite;
    }

    @keyframes slump {
      0%, 100% { transform: translateY(0) scaleY(1); }
      50% { transform: translateY(3px) scaleY(0.97); }
    }

    /* --- EXCITED ANIMATION --- */
    .excited .body-group {
      animation: bounceExcited 0.5s ease-in-out infinite alternate;
    }

    @keyframes bounceExcited {
      0% { transform: translateY(0) scale(1.02, 0.98); }
      100% { transform: translateY(-8px) scale(0.98, 1.02); }
    }

    /* --- THINKING ANIMATION --- */
    .thinking .body-group {
      animation: tiltHead 3s ease-in-out infinite alternate;
    }

    @keyframes tiltHead {
      0% { transform: rotate(-2.5deg); }
      100% { transform: rotate(2.5deg); }
    }

    /* --- SURPRISED ANIMATION --- */
    .surprised .body-group {
      animation: jumpSurprised 0.8s ease-out infinite;
    }

    @keyframes jumpSurprised {
      0%, 100% { transform: scale(1) translateY(0); }
      20% { transform: scale(0.9, 1.1) translateY(-14px); }
      50% { transform: scale(1.05, 0.95) translateY(0); }
      80% { transform: scale(0.98, 1.02) translateY(-2px); }
    }

    .waving-arm {
      animation: wave 0.3s ease-in-out infinite alternate;
      transform-origin: 80px 95px;
    }

    @keyframes wave {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(15deg); }
    }

    /* Twin tails sway */
    .female .hair-twintails path {
      animation: sway 2.5s ease-in-out infinite alternate;
    }
    .female .hair-twintails path:first-child {
      transform-origin: 25px 35px;
    }
    .female .hair-twintails path:last-child {
      transform-origin: 90px 35px;
    }

    @keyframes sway {
      0% { transform: rotate(-3deg); }
      100% { transform: rotate(3deg); }
    }
  `]
})
export class AnimeCharacterComponent implements OnInit, OnChanges {
  @Input() gender: 'male' | 'female' = 'female';
  @Input() animation: 'idle' | 'walking' | 'jumping' | 'breathing' | 'talking' | 'laughing' | 'blinking' | 'sad' | 'excited' | 'thinking' | 'surprised' = 'idle';
  @Input() isTalking = false;

  isSmiling = false;
  isLaughing = false;
  isSad = false;
  isThinking = false;
  isSurprised = false;
  isExcited = false;

  ngOnInit(): void {
    this.updateAnimStates();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['animation'] || changes['isTalking']) {
      this.updateAnimStates();
    }
  }

  private updateAnimStates(): void {
    this.isSmiling = this.animation === 'idle' || this.animation === 'talking' || this.animation === 'excited';
    this.isLaughing = this.animation === 'laughing';
    this.isSad = this.animation === 'sad';
    this.isThinking = this.animation === 'thinking';
    this.isSurprised = this.animation === 'surprised';
    this.isExcited = this.animation === 'excited';
  }
}
