import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Observable, Subject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Cart } from '../../../core/models/cart';
import { Language, LanguageService } from '../../../core/services/language';
import { AuthService } from '../../../core/services/auth';
import { CartService } from '../../../core/services/cart';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterModule],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {
  cart$: Observable<Cart>;
  currentLanguage$: Observable<Language>;
  isAuthenticated = false;
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private languageService: LanguageService,
    private router: Router
  ) {
    this.cart$ = this.cartService.cart$;
    this.currentLanguage$ = this.languageService.currentLanguage$;
  }

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.isAuthenticated = !!user;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleLanguage(): void {
    const currentLang = this.languageService.currentLanguage;
    const newLang = currentLang === 'en' ? 'ar' : 'en';
    this.languageService.setLanguage(newLang).subscribe();
  }

  navigateToCart(): void {
    this.router.navigate(['/cart']);
  }

  logout(): void {
    this.authService.logout();
    this.cartService.clearCart();
    this.router.navigate(['/auth/login']);
  }

  translate(key: string): string {
    return this.languageService.translate(key);
  }
}
