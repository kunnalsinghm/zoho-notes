import {
  Component, Input, Output, EventEmitter,
  AfterViewInit, OnDestroy, OnChanges, SimpleChanges,
  ChangeDetectorRef, ViewEncapsulation
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal-editor',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule],
  template: `
    <div class="modal-save-status">
      <span class="save-status saved" *ngIf="savedStatus === 'saved'">✓ Saved</span>
      <span class="save-status error" *ngIf="savedStatus === 'error'">✗ Failed</span>
      <span class="modal-word-count">
        Words: {{ wordCount }} &nbsp; Characters: {{ charCount }}
      </span>
    </div>
    <div class="modal-editor-wrapper">
      <div id="modal-rte-container"></div>
    </div>
  `
})
export class ModalEditorComponent implements AfterViewInit, OnDestroy, OnChanges {
  @Input() initialContent = '';
  @Input() savedStatus = '';
  @Output() autoSave = new EventEmitter<void>();

  wordCount = 0;
  charCount = 0;

  private editorInstance: any;
  private autoSaveTimer: any;
  private countTimer: any;

  constructor(private cdr: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    this.initEditor(this.initialContent);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialContent'] && !changes['initialContent'].firstChange) {
      this.initEditor(this.initialContent);
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.autoSaveTimer);
    clearTimeout(this.countTimer);
    this.destroyEditor();
  }

  getContent(): string {
    const ev = this.editorInstance?.editorView;
    return ev?.getHTMLContent?.() ?? ev?.getContent?.() ?? ev?.dom?.innerHTML ?? '';
  }

  updateWordCount(): void {
    const text = this.getContent().replace(/<[^>]*>/g, '').trim();
    this.wordCount = text ? text.split(/\s+/).length : 0;
    this.charCount = text.length;
    this.cdr.detectChanges();
  }

  private initEditor(content = ''): void {
    setTimeout(() => {
      const RTE = (window as any).RichTextEditor;
      if (!RTE) return;
      const container = document.getElementById('modal-rte-container');
      if (!container) return;

      this.destroyEditor();
      container.innerHTML = '';

      try {
        this.editorInstance = RTE.init(container, {
          formats: [
            'strong', 'em', 'underline', 'strikeThrough', 'link',
            'fontColor', 'backgroundColor', 'font', 'fontSize',
            'superscript', 'subscript', 'alignment', 'direction',
            'lineSpacing', 'indent', 'heading', 'formatPainter', 'clearFormatting',
          ],
          features: [
            'hr', 'list', 'checklist', 'tables', 'image', 'video',
            'embed', 'code', 'codeSnippet', 'quote', 'insertHtml', 'anchor', 'emoji',
          ]
        });

        // Set content first
        if (content) this.setContent(content);

        // Wait for RTE to fully render then count + attach listeners
        setTimeout(() => {
          // Count immediately after content loads
          this.updateWordCount();

          const editorDom = this.editorInstance?.editorView?.dom;
          if (editorDom) {
            editorDom.addEventListener('input', () => {
              this.updateWordCount();
              this.triggerAutoSave();
            });
            editorDom.addEventListener('keyup', () => {
              this.updateWordCount();
            });
            // Keep recounting for 2s after init in case RTE renders content late
            this.pollWordCount();

            // Scroll to top after RTE fully settles (multiple passes to beat RTE's own cursor placement)
            const scrollToTop = () => {
              const rteContainer = document.getElementById('modal-rte-container');
              if (rteContainer) rteContainer.scrollTop = 0;
              editorDom.scrollTop = 0;
              // Also scroll any inner scrollable RTE wrapper
              const inner = editorDom.closest('[style*="overflow"]') as HTMLElement;
              if (inner) inner.scrollTop = 0;
            };
            // Run at 100ms, 300ms, 600ms — last one wins over RTE's cursor placement
            setTimeout(scrollToTop, 100);
            setTimeout(scrollToTop, 300);
            setTimeout(scrollToTop, 600);
          }
        }, 300);

        // Also listen on container as fallback
        container.addEventListener('input', () => {
          this.updateWordCount();
          this.triggerAutoSave();
        });

      } catch (err) {
        console.error('RTE init failed:', err);
      }
    }, 100);
  }

  // Poll a few times after init to catch late-rendered content
  private pollWordCount(): void {
    let ticks = 0;
    const poll = () => {
      this.updateWordCount();
      ticks++;
      if (ticks < 6) this.countTimer = setTimeout(poll, 300);
    };
    poll();
  }

  private destroyEditor(): void {
    clearTimeout(this.countTimer);
    if (this.editorInstance?.destroy) {
      try { this.editorInstance.destroy(); } catch {}
    }
    this.editorInstance = null;
  }

  private setContent(html: string): void {
    const ev = this.editorInstance?.editorView;
    if (ev?.setHTMLContent) ev.setHTMLContent(html);
    else if (ev?.setContent) ev.setContent(html);
    else if (ev?.dom) ev.dom.innerHTML = html;
  }

  private triggerAutoSave(): void {
    clearTimeout(this.autoSaveTimer);
    this.autoSaveTimer = setTimeout(() => this.autoSave.emit(), 3000);
  }
}