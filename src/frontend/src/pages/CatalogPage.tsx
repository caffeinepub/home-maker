import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, X } from 'lucide-react';
import ProductCard from '@/components/catalog/ProductCard';
import CategoryIcon from '@/components/catalog/CategoryIcon';
import { useGetProductCatalog } from '@/hooks/useQueries';
import { ProductCategory } from '@/backend';

export default function CatalogPage() {
  const { data: products, isLoading, error } = useGetProductCatalog();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);

  const categories = [
    { value: ProductCategory.groceries, label: 'Groceries' },
    { value: ProductCategory.vegetables, label: 'Vegetables' },
    { value: ProductCategory.dairy, label: 'Dairy' },
    { value: ProductCategory.snacks, label: 'Snacks' },
    { value: ProductCategory.beverages, label: 'Beverages' },
    { value: ProductCategory.cleaning, label: 'Cleaning' },
  ];

  const filteredProducts = useMemo(() => {
    if (!products) return [];

    let filtered = products;

    if (selectedCategory) {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <section className="relative bg-gradient-to-br from-primary/10 via-accent/5 to-background">
        <div className="container-custom py-12 md:py-16">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                Fresh Essentials,
                <br />
                <span className="text-primary">Delivered Fast</span>
              </h1>
              <p className="text-lg text-muted-foreground">
                Get groceries, vegetables, and household items delivered to your doorstep in minutes.
              </p>
            </div>
            <div className="hidden md:block">
              <img
                src="/assets/generated/home-maker-hero.dim_1600x600.png"
                alt="Fresh groceries and household essentials"
                className="w-full h-auto rounded-lg shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="border-b bg-card">
        <div className="container-custom py-6">
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search for products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCategory === null ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(null)}
              >
                All
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.value}
                  variant={selectedCategory === cat.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(cat.value)}
                  className="gap-2"
                >
                  <CategoryIcon category={cat.value} className="h-4 w-4" />
                  {cat.label}
                </Button>
              ))}
            </div>

            {/* Active Filters */}
            {(selectedCategory || searchQuery) && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Showing {filteredProducts.length} products</span>
                {selectedCategory && (
                  <Badge variant="secondary" className="gap-1">
                    <CategoryIcon category={selectedCategory} className="h-3 w-3" />
                    {categories.find((c) => c.value === selectedCategory)?.label}
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className="ml-1 hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {searchQuery && (
                  <Badge variant="secondary" className="gap-1">
                    "{searchQuery}"
                    <button
                      onClick={() => setSearchQuery('')}
                      className="ml-1 hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="container-custom py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-square w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-destructive">Failed to load products. Please try again.</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No products found.</p>
            {(selectedCategory || searchQuery) && (
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedCategory(null);
                  setSearchQuery('');
                }}
                className="mt-4"
              >
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={Number(product.id)} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
