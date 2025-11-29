'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Edit, Trash2, Settings } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// --- Types ---
interface VariantType {
    _id: string;
    name: string;
    description?: string;
    isActive: boolean;
}

interface VariantValue {
    _id: string;
    value: string;
    variantType: string | { _id: string; name: string };
    isActive: boolean;
}

// --- Schemas ---
const typeSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    description: z.string().optional(),
    isActive: z.boolean().default(true),
});

const valueSchema = z.object({
    value: z.string().min(1, 'Value is required'),
    variantType: z.string().min(1, 'Type is required'),
    isActive: z.boolean().default(true),
});

// --- Components ---

function VariantValueManager({ typeId, typeName }: { typeId: string, typeName: string }) {
    const [values, setValues] = useState<VariantValue[]>([]);
    const [editingValue, setEditingValue] = useState<VariantValue | null>(null);

    const form = useForm<z.infer<typeof valueSchema>>({
        resolver: zodResolver(valueSchema) as any,
        defaultValues: { value: '', variantType: typeId, isActive: true },
    });

    const fetchValues = async () => {
        const res = await fetch(`/api/variants/values?typeId=${typeId}`);
        const data = await res.json();
        setValues(data);
    };

    useEffect(() => {
        fetchValues();
    }, [typeId]);

    const onSubmit = async (data: z.infer<typeof valueSchema>) => {
        try {
            const url = editingValue ? `/api/variants/values/${editingValue._id}` : '/api/variants/values';
            const method = editingValue ? 'PUT' : 'POST';

            await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (editingValue) {
                setEditingValue(null);
            }

            form.setValue('value', ''); // Clear value for bulk entry
            fetchValues();
        } catch (error) {
            console.error(error);
        }
    };

    const handleEdit = (value: VariantValue) => {
        setEditingValue(value);
        form.reset({
            value: value.value,
            variantType: typeId,
            isActive: value.isActive
        });
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to deactivate this value?')) return;
        try {
            await fetch(`/api/variants/values/${id}`, { method: 'DELETE' });
            fetchValues();
        } catch (error) {
            console.error(error);
        }
    };

    const handleCancelEdit = () => {
        setEditingValue(null);
        form.reset({ value: '', variantType: typeId, isActive: true });
    };

    return (
        <div className="space-y-4">
            <div className="bg-muted/50 p-4 rounded-md">
                <h3 className="text-sm font-medium mb-2">{editingValue ? 'Edit Value' : 'Add New Value'}</h3>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2 items-end">
                        <FormField control={form.control} name="value" render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormControl><Input {...field} placeholder="Enter value (e.g. XL)" autoFocus /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        {editingValue ? (
                            <>
                                <Button type="submit" size="sm">Update</Button>
                                <Button type="button" variant="ghost" size="sm" onClick={handleCancelEdit}>Cancel</Button>
                            </>
                        ) : (
                            <Button type="submit" size="sm">Add</Button>
                        )}
                    </form>
                </Form>
            </div>

            <div className="border rounded-md">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th className="px-4 py-2">Value</th>
                            <th className="px-4 py-2">Status</th>
                            <th className="px-4 py-2 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {values.map((v) => (
                            <tr key={v._id} className="bg-white border-b last:border-0">
                                <td className="px-4 py-2">{v.value}</td>
                                <td className="px-4 py-2">
                                    <span className={`px-2 py-0.5 rounded text-xs ${v.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {v.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-4 py-2 text-right space-x-1">
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(v)}>
                                        <Edit className="w-3 h-3" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(v._id)}>
                                        <Trash2 className="w-3 h-3" />
                                    </Button>
                                </td>
                            </tr>
                        ))}
                        {values.length === 0 && (
                            <tr>
                                <td colSpan={3} className="px-4 py-4 text-center text-muted-foreground">No values found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default function VariantsPage() {
    const [types, setTypes] = useState<VariantType[]>([]);
    const [isTypeDialogOpen, setIsTypeDialogOpen] = useState(false);
    const [editingType, setEditingType] = useState<VariantType | null>(null);

    // For managing values
    const [selectedTypeForValues, setSelectedTypeForValues] = useState<VariantType | null>(null);

    const typeForm = useForm<z.infer<typeof typeSchema>>({
        resolver: zodResolver(typeSchema) as any,
        defaultValues: { name: '', description: '', isActive: true },
    });

    const fetchTypes = async () => {
        const res = await fetch('/api/variants/types');
        const data = await res.json();
        setTypes(data);
    };

    useEffect(() => {
        fetchTypes();
    }, []);

    const onTypeSubmit = async (values: z.infer<typeof typeSchema>) => {
        try {
            const url = editingType ? `/api/variants/types/${editingType._id}` : '/api/variants/types';
            const method = editingType ? 'PUT' : 'POST';

            await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(values),
            });
            setIsTypeDialogOpen(false);
            setEditingType(null);
            typeForm.reset();
            fetchTypes();
        } catch (error) {
            console.error(error);
        }
    };

    const handleEditType = (type: VariantType) => {
        setEditingType(type);
        typeForm.reset({
            name: type.name,
            description: type.description || '',
            isActive: type.isActive
        });
        setIsTypeDialogOpen(true);
    };

    const handleActivateType = async (id: string) => {
        try {
            await fetch(`/api/variants/types/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isActive: true }),
            });
            fetchTypes();
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteType = async (type: VariantType) => {
        if (type.isActive) {
            if (!confirm('Are you sure you want to deactivate this variant type?')) return;
            try {
                await fetch(`/api/variants/types/${type._id}`, { method: 'DELETE' });
                fetchTypes();
            } catch (error) {
                console.error(error);
            }
        } else {
            if (!confirm('Are you sure you want to PERMANENTLY delete this variant type? This cannot be undone.')) return;
            try {
                await fetch(`/api/variants/types/${type._id}?hardDelete=true`, { method: 'DELETE' });
                fetchTypes();
            } catch (error) {
                console.error(error);
            }
        }
    };

    const openTypeDialog = () => {
        setEditingType(null);
        typeForm.reset({ name: '', description: '', isActive: true });
        setIsTypeDialogOpen(true);
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Variants</h1>
                <Button onClick={openTypeDialog}>
                    <Plus className="w-4 h-4 mr-2" /> Add Variant Type
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {types.map((type) => (
                    <Card key={type._id} className={`flex flex-col ${!type.isActive ? 'opacity-70 bg-muted/30' : ''}`}>
                        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                            <CardTitle className="text-lg font-semibold">{type.name}</CardTitle>
                            <div className="flex space-x-1">
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditType(type)}>
                                    <Edit className="w-4 h-4" />
                                </Button>
                                {type.isActive ? (
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteType(type)} title="Deactivate">
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                ) : (
                                    <>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600" onClick={() => handleActivateType(type._id)} title="Activate">
                                            <Plus className="w-4 h-4 rotate-45" /> {/* Using Plus rotated as a check/restore icon equivalent for now, or just Plus */}
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteType(type)} title="Permanently Delete">
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 flex flex-col gap-4">
                            <p className="text-sm text-muted-foreground flex-1">{type.description || 'No description'}</p>
                            <div className="flex items-center justify-between">
                                <span className={`px-2 py-1 rounded text-xs ${type.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {type.isActive ? 'Active' : 'Inactive'}
                                </span>
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <Button variant="outline" size="sm" onClick={() => setSelectedTypeForValues(type)}>
                                            <Settings className="w-4 h-4 mr-2" /> Manage Values
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-2xl">
                                        <DialogHeader>
                                            <DialogTitle>Manage Values: {type.name}</DialogTitle>
                                        </DialogHeader>
                                        <VariantValueManager typeId={type._id} typeName={type.name} />
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Type Dialog */}
            <Dialog open={isTypeDialogOpen} onOpenChange={setIsTypeDialogOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>{editingType ? 'Edit Variant Type' : 'Add Variant Type'}</DialogTitle></DialogHeader>
                    <Form {...typeForm}>
                        <form onSubmit={typeForm.handleSubmit(onTypeSubmit)} className="space-y-4">
                            <FormField control={typeForm.control} name="name" render={({ field }) => (
                                <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={typeForm.control} name="description" render={({ field }) => (
                                <FormItem><FormLabel>Description</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <Button type="submit">{editingType ? 'Update' : 'Save'}</Button>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
