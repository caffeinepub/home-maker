import { ShoppingBasket, Carrot, Milk, Cookie, Coffee, Sparkles } from 'lucide-react';
import { ProductCategory } from '@/backend';

interface CategoryIconProps {
  category: ProductCategory;
  className?: string;
}

export default function CategoryIcon({ category, className = 'h-5 w-5' }: CategoryIconProps) {
  const icons = {
    [ProductCategory.groceries]: ShoppingBasket,
    [ProductCategory.vegetables]: Carrot,
    [ProductCategory.dairy]: Milk,
    [ProductCategory.snacks]: Cookie,
    [ProductCategory.beverages]: Coffee,
    [ProductCategory.cleaning]: Sparkles,
  };

  const Icon = icons[category];
  return <Icon className={className} />;
}
