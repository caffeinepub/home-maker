import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Minus } from 'lucide-react';
import { Product } from '@/backend';
import { useCart } from '@/hooks/useCart';
import CategoryIcon from './CategoryIcon';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { getItemQuantity, addItem, removeItem, updateQuantity } = useCart();
  const quantity = getItemQuantity(product.id);

  const handleAdd = () => {
    addItem(product.id);
  };

  const handleIncrement = () => {
    updateQuantity(product.id, quantity + 1);
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
    } else {
      removeItem(product.id);
    }
  };

  const categoryLabels = {
    groceries: 'Groceries',
    vegetables: 'Vegetables',
    dairy: 'Dairy',
    snacks: 'Snacks',
    beverages: 'Beverages',
    cleaning: 'Cleaning',
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-square relative bg-muted">
        <img
          src={product.imageUrl || '/assets/generated/catalog-item-placeholder.dim_512x512.png'}
          alt={product.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = '/assets/generated/catalog-item-placeholder.dim_512x512.png';
          }}
        />
        <Badge className="absolute top-2 right-2 gap-1" variant="secondary">
          <CategoryIcon category={product.category} className="h-3 w-3" />
          <span className="text-xs">{categoryLabels[product.category]}</span>
        </Badge>
      </div>

      <CardContent className="p-4">
        <h3 className="font-semibold text-base line-clamp-2 mb-1">{product.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-1 mb-2">{product.description}</p>
        <p className="text-lg font-bold text-primary">₹{Number(product.price)}</p>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        {quantity === 0 ? (
          <Button onClick={handleAdd} className="w-full gap-2" size="sm">
            <Plus className="h-4 w-4" />
            Add to Cart
          </Button>
        ) : (
          <div className="flex items-center justify-between w-full gap-2">
            <Button onClick={handleDecrement} variant="outline" size="icon" className="h-8 w-8">
              <Minus className="h-4 w-4" />
            </Button>
            <span className="font-semibold text-base min-w-[2rem] text-center">{quantity}</span>
            <Button onClick={handleIncrement} variant="outline" size="icon" className="h-8 w-8">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
