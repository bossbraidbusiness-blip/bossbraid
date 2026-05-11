import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Cart, CartItem, Product } from '../types';

export const cartService = {
  async getCart(): Promise<Cart | null> {
    if (!auth.currentUser) return null;
    const cartDoc = await getDoc(doc(db, 'carts', auth.currentUser.uid));
    if (cartDoc.exists()) {
      return cartDoc.data() as Cart;
    }
    return { uid: auth.currentUser.uid, items: [], updatedAt: new Date().toISOString() };
  },

  async addToCart(product: Product, quantity: number = 1, skuId?: string) {
    if (!auth.currentUser) throw new Error('Must be logged in to add to cart');
    
    const cartRef = doc(db, 'carts', auth.currentUser.uid);
    const cartDoc = await getDoc(cartRef);
    
    if (!cartDoc.exists()) {
      const newCart: Cart = {
        uid: auth.currentUser.uid,
        items: [{ productId: product.id, skuId, quantity, product }],
        updatedAt: new Date().toISOString()
      };
      await setDoc(cartRef, newCart);
      return;
    }

    const cartData = cartDoc.data() as Cart;
    const existingItemIndex = cartData.items.findIndex(item => 
      item.productId === product.id && item.skuId === skuId
    );

    if (existingItemIndex > -1) {
      const newItems = [...cartData.items];
      newItems[existingItemIndex].quantity += quantity;
      await updateDoc(cartRef, { items: newItems, updatedAt: new Date().toISOString() });
    } else {
      await updateDoc(cartRef, {
        items: arrayUnion({ productId: product.id, skuId, quantity, product }),
        updatedAt: new Date().toISOString()
      });
    }
  },

  async updateQuantity(productId: string, quantity: number, skuId?: string) {
    if (!auth.currentUser) return;
    const cartRef = doc(db, 'carts', auth.currentUser.uid);
    const cartDoc = await getDoc(cartRef);
    if (!cartDoc.exists()) return;

    const cartData = cartDoc.data() as Cart;
    const newItems = cartData.items.map(item => {
      if (item.productId === productId && item.skuId === skuId) {
        return { ...item, quantity: Math.max(1, quantity) };
      }
      return item;
    });

    await updateDoc(cartRef, { items: newItems, updatedAt: new Date().toISOString() });
  },

  async removeFromCart(productId: string, skuId?: string) {
    if (!auth.currentUser) return;
    const cartRef = doc(db, 'carts', auth.currentUser.uid);
    const cartDoc = await getDoc(cartRef);
    if (!cartDoc.exists()) return;

    const cartData = cartDoc.data() as Cart;
    const newItems = cartData.items.filter(item => 
      !(item.productId === productId && item.skuId === skuId)
    );
    await updateDoc(cartRef, { items: newItems, updatedAt: new Date().toISOString() });
  }
};
