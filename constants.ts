
import { MenuItem, AppSettings } from './types';

export const INITIAL_MENU: MenuItem[] = [
  {
    id: '1',
    name: 'Truffle Mushroom Risotto',
    price: 850,
    category: 'Main Course',
    description: 'Creamy arborio rice with seasonal wild mushrooms and black truffle oil.',
    images: ['https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&q=80&w=800'],
    isVeg: true,
    spiceLevel: 'No Spice'
  },
  {
    id: '2',
    name: 'Spiced Pumpkin Soup',
    price: 350,
    category: 'Starters',
    description: 'A warm, velvety soup with roasted pumpkin and a hint of ginger.',
    images: ['https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=800'],
    isVeg: true,
    spiceLevel: 'Mild'
  },
  {
    id: '3',
    name: 'Classic Margherita Pizza',
    price: 550,
    category: 'Main Course',
    description: 'San Marzano tomatoes, fresh buffalo mozzarella, and basil.',
    images: ['https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&q=80&w=800'],
    isVeg: true,
    spiceLevel: 'No Spice'
  },
  {
    id: '4',
    name: 'Fiery Peri-Peri Wings',
    price: 450,
    category: 'Starters',
    description: 'Crispy chicken wings tossed in our signature extra-spicy peri-peri sauce.',
    images: ['https://images.unsplash.com/photo-1567620905732-2d1ec7bb7445?auto=format&fit=crop&q=80&w=800'],
    spiceLevel: 'Spicy',
    isVeg: false
  },
  {
    id: '5',
    name: 'Belgian Chocolate Lava',
    price: 420,
    category: 'Desserts',
    description: 'Warm dark chocolate cake with a molten center and vanilla bean scoop.',
    images: ['https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&q=80&w=800'],
    isVeg: true,
    spiceLevel: 'No Spice'
  }
];

export const DEFAULT_SETTINGS: AppSettings = {
  kitchenName: "Aarna's Cloud Kitchen",
  logoUrl: null,
  heroImageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=1200",
  upiId: "aarna@upi",
  categories: [
    { name: 'Starters', spiceEnabled: true, dietaryEnabled: true },
    { name: 'Main Course', spiceEnabled: true, dietaryEnabled: true },
    { name: 'Snacks', spiceEnabled: true, dietaryEnabled: true },
    { name: 'Desserts', spiceEnabled: false, dietaryEnabled: true },
    { name: 'Drinks', spiceEnabled: false, dietaryEnabled: false }
  ]
};
