import { Component, Output, EventEmitter, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-empty-editor',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="empty-editor-state">
      <div class="empty-editor-icon">📄</div>
      <div class="empty-editor-text">Select a document or create a new one</div>
      <button class="btn-new-doc-center" (click)="newDoc.emit()">+ New Document</button>
    </div>
  `
})
export class EmptyEditorComponent {
  @Output() newDoc = new EventEmitter<void>();
}