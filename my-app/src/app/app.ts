import {
  Component, AfterViewInit, OnDestroy,
  ChangeDetectorRef, ViewChild, ViewEncapsulation
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpService } from './http.service';
import { SidebarComponent } from './sidebar.component';
import { TopbarComponent } from './topbar.component';
import { EmptyEditorComponent } from './empty-editor.component';
import { DocumentModalComponent } from './document-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule, SidebarComponent, TopbarComponent, EmptyEditorComponent, DocumentModalComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements AfterViewInit, OnDestroy {

  @ViewChild(DocumentModalComponent) modalRef?: DocumentModalComponent;

  isSaving = false;
  isDeleting = false;
  sidebarOpen = true;
  darkMode = false;
  documents: any[] = [];
  currentDocId: string | null = null;

  showModal = false;
  modalMode: 'preview' | 'edit' = 'preview';
  modalDoc: any = null;
  modalDocId: string | null = null;
  modalTitle = 'Untitled';
  modalInitialContent = '';
  modalSavedStatus = '';

  private STORE_ENDPOINT = 'api/document/store';
  private DELETE_ENDPOINT = 'api/document/delete';
  private LIST_ENDPOINT = 'api/document/list';
  private PIN_ENDPOINT = 'api/document/pin';

  constructor(private httpService: HttpService, private cdr: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    setTimeout(() => this.loadDocuments(), 500);
  }

  ngOnDestroy(): void {}

  openNewModal(): void {
    this.modalDoc = null;
    this.modalDocId = null;
    this.modalTitle = 'Untitled';
    this.modalInitialContent = '';
    this.modalSavedStatus = '';
    this.modalMode = 'edit';
    this.showModal = true;
    this.cdr.detectChanges();
  }

  previewDocument(doc: any): void {
    this.modalDoc = doc;
    this.modalDocId = doc.id;
    this.modalTitle = doc.title;
    this.modalMode = 'preview';
    this.showModal = true;
    this.cdr.detectChanges();
  }

  onSwitchToEdit(): void {
    this.modalInitialContent = this.modalDoc?.content ?? '';
    this.modalMode = 'edit';
    this.modalSavedStatus = '';
    this.cdr.detectChanges();
  }

  closeModal(): void {
    this.showModal = false;
    this.modalDoc = null;
    this.cdr.detectChanges();
  }

  onSave(auto = false): void {
    const content = this.modalRef?.getContent() ?? '';
    const textOnly = content.replace(/<[^>]*>/g, '').trim();
    if (!textOnly) {
      if (!auto) this.modalSavedStatus = 'error';
      return;
    }

    this.isSaving = true;
    const payload: any = {
      title: this.modalTitle?.trim() || 'Untitled',
      content
    };
    if (this.modalDocId) payload.id = this.modalDocId;

    this.httpService.postData(this.STORE_ENDPOINT, payload)
      .then((response: any) => {
        const doc = response?.body?.data ?? response?.data;
        if (doc?.id) {
          this.modalDocId = doc.id;
          this.currentDocId = doc.id;
          this.modalDoc = doc;
          this.modalTitle = doc.title;
          const idx = this.documents.findIndex(d => d.id === doc.id);
          if (idx > -1) this.documents[idx] = doc;
          else this.documents.unshift(doc);
          this.documents = [...this.documents];
        }
        this.isSaving = false;
        this.modalSavedStatus = 'saved';
        this.cdr.detectChanges();
        setTimeout(() => { this.modalSavedStatus = ''; this.cdr.detectChanges(); }, 3000);
      })
      .catch(() => {
        this.isSaving = false;
        this.modalSavedStatus = 'error';
        this.cdr.detectChanges();
        setTimeout(() => { this.modalSavedStatus = ''; this.cdr.detectChanges(); }, 3000);
      });
  }

  onAutoSave(): void {
    this.onSave(true);
  }

  onDelete(): void {
    const id = this.modalDocId;
    if (!id) { this.closeModal(); return; }
    if (!window.confirm('Are you sure you want to delete this document?')) return;

    this.documents = this.documents.filter(d => d.id !== id);
    this.documents = [...this.documents];
    if (this.currentDocId === id) this.currentDocId = null;
    this.closeModal();

    this.httpService.deleteData(`${this.DELETE_ENDPOINT}/${id}`)
      .catch(() => this.loadDocuments());
  }

  onTogglePin(doc: any): void {
    const idx = this.documents.findIndex(d => d.id === doc.id);
    if (idx > -1) {
      this.documents[idx] = { ...this.documents[idx], pinned: !this.documents[idx].pinned };
      this.documents = [...this.documents];
      this.cdr.detectChanges();
    }
    this.httpService.patchData(`${this.PIN_ENDPOINT}/${doc.id}`)
      .catch(() => this.loadDocuments());
  }

  loadDocuments(): void {
    this.httpService.getData(this.LIST_ENDPOINT)
      .then((res: any) => {
        this.documents = res?.data ?? res?.body?.data ?? [];
        this.cdr.detectChanges();
      })
      .catch(() => {});
  }

  toggleSidebar(): void { this.sidebarOpen = !this.sidebarOpen; }
  toggleDarkMode(): void { this.darkMode = !this.darkMode; }
}