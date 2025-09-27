import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Loading } from '../../shared/components/loading/loading';
import { Dish, DishCategory } from '../../core/models/dish';
import { ApiService } from '../../core/services/api';
import { CartService } from '../../core/services/cart';
import { LanguageService } from '../../core/services/language';
import { Subject, takeUntil } from 'rxjs';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterModule, Loading],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit, OnDestroy {
  originalCategories: DishCategory[] = [];
  filteredCategories: DishCategory[] = [];
  activeCategory = 0;
  dishFilter: 'all' | 'veg' | 'nonveg' = 'all';
  loading = true;
  dishQuantities: { [key: string]: number } = {};
  private destroy$ = new Subject<void>();

  constructor(
    private apiService: ApiService,
    private cartService: CartService,
    private languageService: LanguageService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadData(): void {
    this.apiService.getDishes()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.originalCategories = response.categories || [];
          this.applyFilter();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading data:', error);
          this.loading = false;
        }
      });
  }

  selectCategory(index: number): void {
    this.activeCategory = index;
  }

  setDishFilter(filter: 'all' | 'veg' | 'nonveg'): void {
    this.dishFilter = filter;
    this.activeCategory = 0; // Reset to first category
    this.applyFilter();
  }

  applyFilter(): void {
    if (this.dishFilter === 'all') {
      this.filteredCategories = [...this.originalCategories];
    } else {
      const isVeg = this.dishFilter === 'veg';
      this.filteredCategories = this.originalCategories.map(category => ({
        ...category,
        dishes: category.dishes.filter(dish => dish.isVegetarian === isVeg)
      })).filter(category => category.dishes.length > 0);
    }
  }

  getDishQuantity(dishId: string): number {
    return this.dishQuantities[dishId] || 0;
  }

  updateQuantity(dishId: string, change: number): void {
    const currentQty = this.getDishQuantity(dishId);
    const newQty = Math.max(0, currentQty + change);

    if (newQty === 0) {
      delete this.dishQuantities[dishId];
    } else {
      this.dishQuantities[dishId] = newQty;
    }
  }

  addToCart(dish: Dish): void {
    this.toastService.show(this.translate('toast.added_to_cart'), 'success');
    const quantity = this.getDishQuantity(dish.id) || 1;
    this.cartService.addToCart(dish, quantity);
    this.dishQuantities[dish.id] = 0; // Reset quantity after adding
  }

  hasCustomizations(dish: Dish): boolean {
    return !!(dish.addonCat && dish.addonCat.length > 0);
  }

  translate(key: string): string {
    return this.languageService.translate(key);
  }
}