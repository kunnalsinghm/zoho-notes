import {
  Component, Input, Output, EventEmitter,
  ViewChild, HostListener, ViewEncapsulation
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalEditorComponent } from './modal-editor.component';

@Component({
  selector: 'app-document-modal',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule, FormsModule, ModalEditorComponent],
  templateUrl: './document-modal.component.html'
})
export class DocumentModalComponent {
  @Input() modalDoc: any = null;
  @Input() modalDocId: string | null = null;
  @Input() mode: 'preview' | 'edit' = 'preview';
  @Input() initialContent = '';
  @Input() isSaving = false;
  @Input() isDeleting = false;
  @Input() savedStatus = '';

  @Input() modalTitle = 'Untitled';
  @Output() modalTitleChange = new EventEmitter<string>();

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();
  @Output() delete = new EventEmitter<void>();
  @Output() switchToEdit = new EventEmitter<void>();
  @Output() autoSave = new EventEmitter<void>();

  @ViewChild(ModalEditorComponent) editorRef?: ModalEditorComponent;

  getContent(): string {
    return this.editorRef?.getContent() ?? '';
  }

  onTitleInput(value: string): void {
    this.modalTitle = value;
    this.modalTitleChange.emit(value);
  }

  @HostListener('document:keydown', ['$event'])
  handleKeydown(e: KeyboardEvent): void {
    if ((e.ctrlKey || e.metaKey) && e.key === 's' && this.mode === 'edit') {
      e.preventDefault();
      this.save.emit();
    }
    if (e.key === 'Escape') {
      this.close.emit();
    }
  }

  formatDate(iso: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (date.toDateString() === now.toDateString()) return `Today, ${timeStr}`;
    if (date.toDateString() === yesterday.toDateString()) return `Yesterday, ${timeStr}`;
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  }
}