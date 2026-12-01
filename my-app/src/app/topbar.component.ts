import { Component, Input, Output, EventEmitter, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-topbar',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule],
  template: `
    <div class="editor-topbar">
      <div class="topbar-left">
        <button class="btn-icon-sm" (click)="toggleSidebar.emit()" title="Toggle sidebar">☰</button>
      </div>
      <div class="topbar-center"></div>
      <div class="topbar-right">
        <button
          class="btn-icon-sm"
          (click)="toggleDark.emit()"
          [title]="darkMode ? 'Disable dark mode' : 'Switch to dark mode'">
          {{ darkMode ? '☀️' : '🌙' }}
        </button>
      </div>
    </div>
  `
})
export class TopbarComponent {
  @Input() darkMode = false;
  @Output() toggleSidebar = new EventEmitter<void>();
  @Output() toggleDark = new EventEmitter<void>();
}