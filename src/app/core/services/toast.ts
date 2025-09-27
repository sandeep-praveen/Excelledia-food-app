import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';

type ToastType = 'success' | 'info' | 'warning' | 'danger';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private renderer: Renderer2;
  private container: HTMLElement | null = null;

  constructor(rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
  }

  private ensureContainer(): void {
    if (this.container) return;
    this.container = this.renderer.createElement('div');
    this.renderer.addClass(this.container, 'toast-container');
    this.renderer.appendChild(document.body, this.container);
  }

  show(message: string, type: ToastType = 'info', duration = 2000): void {
    this.ensureContainer();

    const toast = this.renderer.createElement('div');
    this.renderer.addClass(toast, 'toast');
    this.renderer.addClass(toast, type); // 👈 apply variant class
    this.renderer.setProperty(toast, 'textContent', message);

    this.renderer.appendChild(this.container!, toast);

    requestAnimationFrame(() => {
      this.renderer.addClass(toast, 'show');
    });

    setTimeout(() => {
      this.renderer.removeClass(toast, 'show');
      setTimeout(() => {
        if (toast.parentNode) {
          this.renderer.removeChild(this.container!, toast);
        }
      }, 320);
    }, duration);
  }
}
