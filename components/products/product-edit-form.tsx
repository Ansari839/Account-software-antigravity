'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';

const productSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    category: z.string().min(1, 'Category is required'),
    uom: z.string().min(1, 'UOM is required'),
    description: z.string().optional(),
    openingStock: z.coerce.number().min(0),
    defaultWarehouse: z.string().min(1, 'Warehouse is required'),
    isActive: z.boolean().default(true),
    variants: z.array(z.any()).optional(),
});

interface ProductEditFormProps {
    product: any;
    onSuccess: () => void;
    onCancel: () => void;
}

export function ProductEditForm({ product, onSuccess, onCancel }: ProductEditFormProps) {
    const [categories, setCategories] = useState<any[]>([]);
    const [warehouses, setWarehouses] = useState<any[]>([]);
    const [variantTypes, setVariantTypes] = useState<any[]>([]);
    const [variantValues, setVariantValues] = useState<any[]>([]);
    const [selectedVariants, setSelectedVariants] = useState<any[]>([]);

    const form = useForm<z.infer<typeof productSchema>>({
        resolver: zodResolver(productSchema) as any,
        defaultValues: {
            name: '',
            category: '',
            uom: '',
            description: '',
            openingStock: 0,
            defaultWarehouse: '',
            isActive: true,
            variants: [],
        },
    });

    // Load lookup data
    useEffect(() => {
        const fetchData = async () => {
            const catRes = await fetch('/api/categories');
            if (catRes.ok) setCategories(await catRes.json());

            const whRes = await fetch('/api/warehouses');
            if (whRes.ok) setWarehouses(await whRes.json());

            const typeRes = await fetch('/api/variants/types');
            if (typeRes.ok) setVariantTypes(await typeRes.json());

            const valRes = await fetch('/api/variants/values');
            if (valRes.ok) setVariantValues(await valRes.json());
        };

        fetchData();
    }, []);

    // Reset form ONLY when product + categories + warehouses loaded
    useEffect(() => {
        if (
            product &&
            categories.length > 0 &&
            warehouses.length > 0
        ) {
            const categoryId =
                typeof product.category === 'object'
                    ? product.category?._id
                    : product.category;

            const warehouseId =
                typeof product.defaultWarehouse === 'object'
                    ? product.defaultWarehouse?._id
                    : product.defaultWarehouse;

            form.reset({
                name: product.name || '',
                category: categoryId || '',
                uom: product.uom || '',
                description: product.description || '',
                openingStock: product.openingStock || 0,
                defaultWarehouse: warehouseId || '',
                isActive: product.isActive ?? true,
                variants: product.variants || [],
            });

            setSelectedVariants(product.variants || []);
        }
    }, [product, categories, warehouses, form]);

    const handleAddVariant = () => {
        setSelectedVariants([...selectedVariants, { sku: '', attributes: [], price: 0, stock: 0 }]);
    };

    const handleRemoveVariant = (index: number) => {
        const newVariants = [...selectedVariants];
        newVariants.splice(index, 1);
        setSelectedVariants(newVariants);
        form.setValue('variants', newVariants);
    };

    const handleVariantChange = (index: number, field: string, value: any) => {
        const newVariants = [...selectedVariants];
        newVariants[index] = { ...newVariants[index], [field]: value };

        // auto SKU
        if (field === 'attributes') {
            const productName = form.getValues('name').toUpperCase().replace(/\s+/g, '-');

            const attrString = value
                .map((attr: any) => {
                    const val = variantValues.find(v => v._id === attr.value);
                    return val ? val.value.toUpperCase() : '';
                })
                .join('-');

            newVariants[index].sku = `${productName}-${attrString}`;
        }

        setSelectedVariants(newVariants);
        form.setValue('variants', newVariants);
    };

    const handleAttributeChange = (variantIndex: number, typeId: string, valueId: string) => {
        const curr = selectedVariants[variantIndex].attributes || [];

        const existing = curr.findIndex((a: any) => a.type === typeId);

        let newAttributes;

        if (existing >= 0) {
            newAttributes = [...curr];
            newAttributes[existing] = { type: typeId, value: valueId };
        } else {
            newAttributes = [...curr, { type: typeId, value: valueId }];
        }

        handleVariantChange(variantIndex, 'attributes', newAttributes);
    };

    const onSubmit = async (values: z.infer<typeof productSchema>) => {
        try {
            const payload = { ...values, variants: selectedVariants };

            const res = await fetch(`/api/products/${product._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error('Failed to update product');

            onSuccess();
        } catch (err) {
            console.error(err);
            alert('Failed to update product');
        }
    };

    return (
        <Card className="w-full max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>Edit Product</CardTitle>
            </CardHeader>

            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                        {/* Debug */}
                        {/* <div className="bg-slate-100 p-4 rounded text-xs font-mono overflow-auto max-h-40">
                            <p className="font-bold">Debug Info:</p>
                            <p>Product Data: {JSON.stringify(product, null, 2)}</p>
                            <p>Form Values: {JSON.stringify(form.watch(), null, 2)}</p>
                        </div> */}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Product Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Enter product name" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="category"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Category</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select category" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {categories.map(cat => (
                                                    <SelectItem key={cat._id} value={cat._id}>
                                                        {cat.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="uom"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>UOM</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select UOM" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="pcs">pcs</SelectItem>
                                                <SelectItem value="kg">kg</SelectItem>
                                                <SelectItem value="liter">liter</SelectItem>
                                                <SelectItem value="box">box</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="defaultWarehouse"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Default Warehouse</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select warehouse" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {warehouses.map(wh => (
                                                    <SelectItem key={wh._id} value={wh._id}>
                                                        {wh.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="openingStock"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Opening Stock (Base)</FormLabel>
                                        <FormControl>
                                            <Input type="number" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="isActive"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 h-full">
                                        <FormControl>
                                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel>Active</FormLabel>
                                        </div>
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Optional notes" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Variants */}
                        <div className="border rounded-md p-4 space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-medium">Variants</h3>
                                <Button type="button" variant="outline" size="sm" onClick={handleAddVariant}>
                                    <Plus className="w-4 h-4 mr-2" /> Add Variant
                                </Button>
                            </div>

                            {selectedVariants.map((variant, index) => (
                                <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end border-b pb-4 last:border-0">

                                    {variantTypes.map(type => (
                                        <div key={type._id} className="space-y-2">
                                            <FormLabel>{type.name}</FormLabel>
                                            <Select
                                                onValueChange={val => handleAttributeChange(index, type._id, val)}
                                                value={variant.attributes?.find((a: any) => a.type === type._id)?.value}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder={`Select ${type.name}`} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {variantValues
                                                        .filter(v => v.variantType?._id === type._id || v.variantType === type._id)
                                                        .map(v => (
                                                            <SelectItem key={v._id} value={v._id}>
                                                                {v.value}
                                                            </SelectItem>
                                                        ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    ))}

                                    <div className="space-y-2">
                                        <FormLabel>SKU</FormLabel>
                                        <Input
                                            value={variant.sku}
                                            onChange={e => handleVariantChange(index, 'sku', e.target.value)}
                                            placeholder="Generated SKU"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <FormLabel>Stock</FormLabel>
                                        <Input
                                            type="number"
                                            value={variant.stock}
                                            onChange={e => handleVariantChange(index, 'stock', Number(e.target.value))}
                                        />
                                    </div>

                                    <Button type="button" variant="destructive" size="icon" onClick={() => handleRemoveVariant(index)}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                            <Button type="submit">Update Product</Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
