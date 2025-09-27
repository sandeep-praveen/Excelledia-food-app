import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../core/services/cart';
import { LanguageService } from '../../core/services/language';
import { Cart } from '../../core/models/cart';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterModule],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class CartComponent implements OnInit, OnDestroy {
  cart$: Observable<Cart>;
  private destroy$ = new Subject<void>();

  constructor(
    private cartService: CartService,
    private languageService: LanguageService,
    private toastService: ToastService
  ) {
    this.cart$ = this.cartService.cart$;
  }

  ngOnInit(): void { }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getAddonTotal(item: any): number {
    return item.selectedAddons?.reduce((sum: number, addon: any) => sum + addon.price, 0) || 0;
  }

  updateQuantity(index: number, quantity: number): void {
    this.cartService.updateQuantity(index, quantity);
  }

  removeItem(index: number): void {
    this.toastService.show(this.translate('toast.removed_from_cart'), 'danger');
    this.cartService.removeFromCart(index);
  }

  clearCart(): void {
    this.cartService.clearCart();
  }

  checkOut(): void {
    this.toastService.show(this.translate('toast.payment_process'), 'info');
  }

  translate(key: string): string {
    return this.languageService.translate(key);
  }
}
