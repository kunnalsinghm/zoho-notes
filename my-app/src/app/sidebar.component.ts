import { Component, Input, Output, EventEmitter, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DocItemComponent } from './doc-item.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule, FormsModule, DocItemComponent],
  templateUrl: './sidebar.component.html'
})
export class SidebarComponent {
  @Input() documents: any[] = [];
  @Input() currentDocId: string | null = null;
  @Output() newDoc = new EventEmitter<void>();
  @Output() openDoc = new EventEmitter<any>();
  @Output() pinDoc = new EventEmitter<any>();
  @Output() collapse = new EventEmitter<void>();

  searchQuery = '';

  get pinnedDocs(): any[] {
    return this.documents.filter(d =>
      d.pinned && d.title.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  }

  get allDocs(): any[] {
    return this.documents.filter(d =>
      !d.pinned && d.title.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  }
}