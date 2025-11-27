import React, { useEffect, useState, memo } from 'react';
import api from '../services/api';
import { ShoppingCart, Sparkles } from 'lucide-react';

interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
}

const SkeletonCard = () => (
    <div className="bg-white rounded-2xl shadow-soft overflow-hidden animate-pulse">
        <div className="w-full h-64 bg-gray-200"></div>
        <div className="p-6 space-y-3">
            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="flex justify-between items-center mt-4">
                <div className="h-8 bg-gray-200 rounded w-20"></div>
                <div className="h-10 bg-gray-200 rounded w-32"></div>
            </div>
        </div>
    </div>
);

const ProductCard = memo(({ product, onAddToCart }: { product: Product; onAddToCart: (id: number) => void }) => {
    const [isAdding, setIsAdding] = useState(false);

    const handleAddToCart = async () => {
        setIsAdding(true);
        await onAddToCart(product.id);
        setTimeout(() => setIsAdding(false), 1000);
    };

    return (
        <div className="group bg-white rounded-2xl shadow-soft overflow-hidden hover:shadow-glow transition-all duration-500 transform hover:-translate-y-2 animate-fade-in">
            {/* Image Container with Gradient Overlay */}
            <div className="relative overflow-hidden h-64">
                <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                    loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                {/* Quick Add Badge */}
                <div className="absolute top-4 right-4 bg-primary-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Sparkles size={14} />
                    New
                </div>
            </div>

            {/* Content */}
            <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1 group-hover:text-primary-600 transition-colors">
                    {product.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {product.description}
                </p>

                {/* Price and Action */}
                <div className="flex justify-between items-center">
                    <div>
                        <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                            ${product.price}
                        </span>
                    </div>
                    <button
                        onClick={handleAddToCart}
                        disabled={isAdding}
                        className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-5 py-2.5 rounded-xl hover:from-primary-600 hover:to-primary-700 transform hover:scale-105 transition-all duration-300 flex items-center gap-2 shadow-md hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isAdding ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <>
                                <ShoppingCart size={18} />
                                <span className="font-semibold">Add</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
});

ProductCard.displayName = 'ProductCard';

const ProductList = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get('/products');
                setProducts(response.data);
            } catch (error) {
                console.error('Error fetching products', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const addToCart = async (productId: number) => {
        try {
            await api.post('/cart/add', null, {
                params: { productId, quantity: 1 }
            });
        } catch (error) {
            console.error('Error adding to cart', error);
            alert('Failed to add to cart');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="container mx-auto px-4 py-12">
                {/* Header */}
                <div className="mb-12 text-center animate-slide-up">
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-600 via-accent-600 to-primary-600 bg-clip-text text-transparent mb-4">
                        Discover Amazing Products
                    </h1>
                    <p className="text-gray-600 text-lg">
                        Curated collection of premium items just for you
                    </p>
                </div>

                {/* Products Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {loading ? (
                        <>
                            {[...Array(6)].map((_, i) => (
                                <SkeletonCard key={i} />
                            ))}
                        </>
                    ) : products.length > 0 ? (
                        products.map((product) => (
                            <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
                        ))
                    ) : (
                        <div className="col-span-full text-center py-20">
                            <p className="text-gray-500 text-lg">No products available</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductList;

