import { useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import { useGetProductCatalog } from './useQueries';
import { CartItem } from '@/backend';
import { useCartStore } from '@/state/cartStore';

export function useCart() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { anonymousCart, addToAnonymousCart, removeFromAnonymousCart, updateAnonymousCart, clearAnonymousCart } = useCartStore();

  const isAuthenticated = !!identity;

  // Fetch authenticated cart from backend
  const { data: backendCart = [] } = useQuery<CartItem[]>({
    queryKey: ['cart'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCart();
    },
    enabled: !!actor && isAuthenticated,
  });

  // Mutations for backend cart
  const addToBackendCart = useMutation({
    mutationFn: async ({ productId, quantity }: { productId: bigint; quantity: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addToCart(productId, quantity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const removeFromBackendCart = useMutation({
    mutationFn: async (productId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeFromCart(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const clearBackendCart = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.clearCart();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  // Get current cart items
  const cartItems = isAuthenticated ? backendCart : anonymousCart;

  // Cart operations
  const addItem = async (productId: bigint, quantity: bigint = 1n) => {
    if (isAuthenticated) {
      await addToBackendCart.mutateAsync({ productId, quantity });
    } else {
      addToAnonymousCart(productId, quantity);
    }
  };

  const removeItem = async (productId: bigint) => {
    if (isAuthenticated) {
      await removeFromBackendCart.mutateAsync(productId);
    } else {
      removeFromAnonymousCart(productId);
    }
  };

  const updateQuantity = async (productId: bigint, newQuantity: number) => {
    if (newQuantity <= 0) {
      await removeItem(productId);
      return;
    }

    if (isAuthenticated) {
      const currentItem = backendCart.find((item) => item.productId === productId);
      if (currentItem) {
        const diff = BigInt(newQuantity) - currentItem.quantity;
        if (diff > 0) {
          await addToBackendCart.mutateAsync({ productId, quantity: diff });
        } else if (diff < 0) {
          // Remove and re-add with new quantity
          await removeFromBackendCart.mutateAsync(productId);
          await addToBackendCart.mutateAsync({ productId, quantity: BigInt(newQuantity) });
        }
      }
    } else {
      updateAnonymousCart(productId, BigInt(newQuantity));
    }
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      await clearBackendCart.mutateAsync();
    } else {
      clearAnonymousCart();
    }
  };

  const getItemQuantity = (productId: bigint): number => {
    const item = cartItems.find((item) => item.productId === productId);
    return item ? Number(item.quantity) : 0;
  };

  // Get products for cart items
  const { data: products = [] } = useGetProductCatalog();

  // Calculate totals
  const { totalAmount, cartItemCount } = useMemo(() => {
    let total = 0;
    let count = 0;

    cartItems.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (product) {
        total += Number(product.price) * Number(item.quantity);
        count += Number(item.quantity);
      }
    });

    return { totalAmount: total, cartItemCount: count };
  }, [cartItems, products]);

  return {
    cartItems,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getItemQuantity,
    totalAmount,
    cartItemCount,
    isAuthenticated,
  };
}
