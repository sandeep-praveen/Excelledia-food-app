import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Addon, Dish } from '../models/dish';
import { Cart, CartItem } from '../models/cart';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartSubject = new BehaviorSubject<Cart>({
    items: [],
    totalItems: 0,
    totalPrice: 0
  });

  public cart$ = this.cartSubject.asObservable();

  get currentCart(): Cart {
    return this.cartSubject.value;
  }

  addToCart(dish: Dish, quantity: number = 1, selectedAddons: Addon[] = []): void {
    const cart = this.currentCart;
    const existingItemIndex = cart.items.findIndex(item => 
      item.dish.id === dish.id && 
      JSON.stringify(item.selectedAddons) === JSON.stringify(selectedAddons)
    );

    const addonPrice = selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
    const totalPrice = (dish.price + addonPrice) * quantity;

    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += quantity;
      cart.items[existingItemIndex].totalPrice += totalPrice;
    } else {
      const newItem: CartItem = {
        dish,
        quantity,
        selectedAddons,
        totalPrice
      };
      cart.items.push(newItem);
    }

    this.updateCart(cart);
  }

  removeFromCart(itemIndex: number): void {
    const cart = this.currentCart;
    cart.items.splice(itemIndex, 1);
    this.updateCart(cart);
  }

  updateQuantity(itemIndex: number, quantity: number): void {
    const cart = this.currentCart;
    if (quantity <= 0) {
      this.removeFromCart(itemIndex);
      return;
    }

    const item = cart.items[itemIndex];
    const unitPrice = item.dish.price + 
      item.selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
    
    cart.items[itemIndex].quantity = quantity;
    cart.items[itemIndex].totalPrice = unitPrice * quantity;
    
    this.updateCart(cart);
  }

  private updateCart(cart: Cart): void {
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.totalPrice = cart.items.reduce((sum, item) => sum + item.totalPrice, 0);
    this.cartSubject.next(cart);
  }

  clearCart(): void {
    this.cartSubject.next({
      items: [],
      totalItems: 0,
      totalPrice: 0
    });
  }
}