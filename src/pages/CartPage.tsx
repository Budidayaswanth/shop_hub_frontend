import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Trash2, ShoppingBag, CreditCard, Package } from 'lucide-react';

interface CartItem {
    id: number;
    product: {
        id: number;
        name: string;
        price: number;
        imageUrl: string;
    };
    quantity: number;
}

interface Cart {
    id: number;
    items: CartItem[];
}

const CartPage = () => {
    const [cart, setCart] = useState<Cart | null>(null);
    const [loading, setLoading] = useState(true);
    const [removingId, setRemovingId] = useState<number | null>(null);

    const fetchCart = async () => {
        try {
            const response = await api.get('/cart');
            setCart(response.data);
        } catch (error) {
            console.error('Error fetching cart', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const removeFromCart = async (itemId: number) => {
        setRemovingId(itemId);
        try {
            await api.delete(`/cart/remove/${itemId}`);
            await fetchCart();
        } catch (error) {
            console.error('Error removing item', error);
        } finally {
            setRemovingId(null);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!cart || cart.items.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
                <div className="text-center animate-scale-in">
                    <div className="bg-gradient-to-br from-primary-100 to-accent-100 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-6">
                        <ShoppingBag className="w-16 h-16 text-primary-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800 mb-3">Your cart is empty</h2>
                    <p className="text-gray-600 mb-8">Start adding some amazing products!</p>
                    <a
                        href="/"
                        className="inline-block bg-gradient-to-r from-primary-500 to-primary-600 text-white px-8 py-3 rounded-xl hover:from-primary-600 hover:to-primary-700 transform hover:scale-105 transition-all duration-300 shadow-md hover:shadow-glow"
                    >
                        Continue Shopping
                    </a>
                </div>
            </div>
        );
    }

    const total = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="mb-8 animate-slide-up">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent mb-2">
                        Shopping Cart
                    </h1>
                    <p className="text-gray-600">{cart.items.length} {cart.items.length === 1 ? 'item' : 'items'} in your cart</p>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-4">
                        {cart.items.map((item, index) => (
                            <div
                                key={item.id}
                                className="bg-white rounded-2xl shadow-soft p-6 hover:shadow-glow transition-all duration-300 animate-fade-in"
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                <div className="flex items-center gap-6">
                                    {/* Product Image */}
                                    <div className="relative group">
                                        <img
                                            src={item.product.imageUrl}
                                            alt={item.product.name}
                                            className="w-24 h-24 object-cover rounded-xl"
                                        />
                                        <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                            <Package className="w-8 h-8 text-white" />
                                        </div>
                                    </div>

                                    {/* Product Info */}
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold text-gray-800 mb-1">{item.product.name}</h3>
                                        <p className="text-gray-600 text-sm mb-2">
                                            ${item.product.price.toFixed(2)} × {item.quantity}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs bg-primary-100 text-primary-700 px-3 py-1 rounded-full font-semibold">
                                                Qty: {item.quantity}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Price and Actions */}
                                    <div className="text-right">
                                        <p className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent mb-3">
                                            ${(item.product.price * item.quantity).toFixed(2)}
                                        </p>
                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            disabled={removingId === item.id}
                                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-all duration-300 disabled:opacity-50"
                                        >
                                            {removingId === item.id ? (
                                                <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                                            ) : (
                                                <Trash2 size={20} />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-soft p-6 sticky top-24 animate-slide-up">
                            <h3 className="text-2xl font-bold text-gray-800 mb-6">Order Summary</h3>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span className="font-semibold">${total.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Shipping</span>
                                    <span className="font-semibold text-green-600">Free</span>
                                </div>
                                <div className="border-t pt-4">
                                    <div className="flex justify-between text-xl font-bold">
                                        <span>Total</span>
                                        <span className="bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                                            ${total.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <button className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white py-4 rounded-xl hover:from-primary-600 hover:to-primary-700 transform hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-glow font-semibold text-lg">
                                <CreditCard size={22} />
                                Proceed to Checkout
                            </button>

                            <p className="text-xs text-gray-500 text-center mt-4">
                                Secure checkout powered by Stripe
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;

