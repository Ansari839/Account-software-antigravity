'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { ProductList } from '@/components/products/product-list';
import { ProductForm } from '@/components/products/product-form';

export default function ProductsPage() {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<any>(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const handleAdd = () => {
        setEditingProduct(null);
        setIsFormOpen(true);
    };

    const handleEdit = (product: any) => {
        setEditingProduct(product);
        setIsFormOpen(true);
    };

    const handleSuccess = () => {
        setIsFormOpen(false);
        setEditingProduct(null);
        setRefreshTrigger((prev) => prev + 1);
    };

    const handleCancel = () => {
        setIsFormOpen(false);
        setEditingProduct(null);
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Products</h1>
                {!isFormOpen && (
                    <Button onClick={handleAdd}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                    </Button>
                )}
            </div>

            {isFormOpen ? (
                <ProductForm
                    initialData={editingProduct}
                    onSuccess={handleSuccess}
                    onCancel={handleCancel}
                />
            ) : (
                <ProductList onEdit={handleEdit} refreshTrigger={refreshTrigger} />
            )}
        </div>
    );
}
