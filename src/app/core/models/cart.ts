import { Addon, Dish } from "./dish";

export interface CartItem {
  dish: Dish;
  quantity: number;
  selectedAddons: Addon[];
  totalPrice: number;
}

export interface Cart {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}