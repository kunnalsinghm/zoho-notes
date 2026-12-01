import { Component, Input, Output, EventEmitter, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-doc-item',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule],
  template: `
    <div class="doc-item" [class.active]="active" (click)="select.emit(doc)">
      <div class="doc-item-body">
        <div class="doc-item-title">{{ doc.title }}</div>
        <div class="doc-item-preview">{{ getPreview(doc.content) }}</div>
        <div class="doc-item-date">{{ formatDate(doc.updatedAt) }}</div>
      </div>
      <button
        class="btn-pin"
        [class.active]="doc.pinned"
        (click)="onPin($event)"
        [title]="doc.pinned ? 'Unpin' : 'Pin'">
        {{ doc.pinned ? '📌' : '☆' }}
      </button>
    </div>
  `
})
export class DocItemComponent {
  @Input() doc!: any;
  @Input() active = false;
  @Output() select = new EventEmitter<any>();
  @Output() pin = new EventEmitter<any>();

  onPin(e: Event): void {
    e.stopPropagation();
    this.pin.emit(this.doc);
  }

  getPreview(content: string): string {
    if (!content) return '';
    const text = content.replace(/<[^>]*>/g, '').trim();
    return text.length > 80 ? text.substring(0, 80) + '...' : text;
  }

  formatDate(iso: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === now.toDateString())
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
}