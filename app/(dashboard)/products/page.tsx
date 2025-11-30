'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { ProductList } from '@/components/products/product-list';
import { ProductAddForm } from '@/components/products/product-add-form';
import { ProductEditForm } from '@/components/products/product-edit-form';

export default function ProductsPage() {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<any>(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const handleAdd = () => {
        setEditingProduct(null);
        setIsAddOpen(true);
    };

    const handleEdit = (product: any) => {
        setEditingProduct(product);
        setIsAddOpen(false);
    };

    const handleSuccess = () => {
        setIsAddOpen(false);
        setEditingProduct(null);
        setRefreshTrigger((prev) => prev + 1);
    };

    const handleCancel = () => {
        setIsAddOpen(false);
        setEditingProduct(null);
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Products</h1>
                {!isAddOpen && !editingProduct && (
                    <Button onClick={handleAdd}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                    </Button>
                )}
            </div>

            {isAddOpen ? (
                <ProductAddForm
                    onSuccess={handleSuccess}
                    onCancel={handleCancel}
                />
            ) : editingProduct ? (
                <ProductEditForm
                    product={editingProduct}
                    onSuccess={handleSuccess}
                    onCancel={handleCancel}
                />
            ) : (
                <ProductList onEdit={handleEdit} refreshTrigger={refreshTrigger} />
            )}
        </div>
    );
}
