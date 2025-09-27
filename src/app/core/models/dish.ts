export interface Dish {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  addonCat?: AddonCategory[];
  dishType: 'veg' | 'nonveg';
  isVegetarian: boolean;
  calories?: number;
}

export interface AddonCategory {
  id: string;
  name: string;
  addons: Addon[];
}

export interface Addon {
  id: string;
  name: string;
  price: number;
}

export interface DishCategory {
  id: string;
  name: string;
  dishes: Dish[];
}

export interface ApiResponse {
  categories: DishCategory[];
}