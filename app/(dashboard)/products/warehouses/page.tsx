'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Edit, Trash2, MapPin, Phone, User } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
// import { Textarea } from '@/components/ui/textarea'; // Assuming we have this, if not I'll use Input

const warehouseSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    code: z.string().optional(),
    location: z.string().optional(),
    contactPerson: z.string().optional(),
    phoneNumber: z.string().optional(),
    description: z.string().optional(),
    isDefault: z.boolean().default(false),
    isActive: z.boolean().default(true),
});

export default function WarehousesPage() {
    const [warehouses, setWarehouses] = useState<any[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingWarehouse, setEditingWarehouse] = useState<any>(null);

    const form = useForm<z.infer<typeof warehouseSchema>>({
        resolver: zodResolver(warehouseSchema) as any,
        defaultValues: {
            name: '',
            code: '',
            location: '',
            contactPerson: '',
            phoneNumber: '',
            description: '',
            isDefault: false,
            isActive: true,
        },
    });

    const fetchWarehouses = async () => {
        const res = await fetch('/api/warehouses');
        const data = await res.json();
        setWarehouses(data);
    };

    useEffect(() => {
        fetchWarehouses();
    }, []);

    const onSubmit = async (values: z.infer<typeof warehouseSchema>) => {
        try {
            const url = editingWarehouse ? `/api/warehouses/${editingWarehouse._id}` : '/api/warehouses';
            const method = editingWarehouse ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(values),
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || 'Failed to save warehouse');
            }

            setIsDialogOpen(false);
            setEditingWarehouse(null);
            form.reset();
            fetchWarehouses();
        } catch (error: any) {
            console.error(error);
            alert(error.message);
        }
    };

    const handleEdit = (warehouse: any) => {
        setEditingWarehouse(warehouse);
        form.reset({
            name: warehouse.name,
            code: warehouse.code || '',
            location: warehouse.location || '',
            contactPerson: warehouse.contactPerson || '',
            phoneNumber: warehouse.phoneNumber || '',
            description: warehouse.description || '',
            isDefault: warehouse.isDefault,
            isActive: warehouse.isActive,
        });
        setIsDialogOpen(true);
    };

    const handleAddNew = () => {
        setEditingWarehouse(null);
        form.reset({
            name: '',
            code: '',
            location: '',
            contactPerson: '',
            phoneNumber: '',
            description: '',
            isDefault: false,
            isActive: true,
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to deactivate this warehouse?')) return;
        try {
            await fetch(`/api/warehouses/${id}`, { method: 'DELETE' });
            fetchWarehouses();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Warehouses</h1>
                <Button onClick={handleAddNew}>
                    <Plus className="w-4 h-4 mr-2" /> Add Warehouse
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {warehouses.map((wh) => (
                    <Card key={wh._id} className={`flex flex-col ${!wh.isActive ? 'opacity-70 bg-muted/30' : ''}`}>
                        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                            <div>
                                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                                    {wh.name}
                                    {wh.isDefault && <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">Default</span>}
                                </CardTitle>
                                {wh.code && <p className="text-sm text-muted-foreground font-mono">{wh.code}</p>}
                            </div>
                            <div className="flex space-x-1">
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(wh)}>
                                    <Edit className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(wh._id)}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 space-y-3 text-sm">
                            {wh.location && (
                                <div className="flex items-start gap-2 text-muted-foreground">
                                    <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                                    <span>{wh.location}</span>
                                </div>
                            )}
                            {(wh.contactPerson || wh.phoneNumber) && (
                                <div className="flex flex-col gap-1 text-muted-foreground">
                                    {wh.contactPerson && (
                                        <div className="flex items-center gap-2">
                                            <User className="w-4 h-4 shrink-0" />
                                            <span>{wh.contactPerson}</span>
                                        </div>
                                    )}
                                    {wh.phoneNumber && (
                                        <div className="flex items-center gap-2">
                                            <Phone className="w-4 h-4 shrink-0" />
                                            <span>{wh.phoneNumber}</span>
                                        </div>
                                    )}
                                </div>
                            )}
                            {wh.description && (
                                <p className="text-muted-foreground italic border-t pt-2 mt-2">{wh.description}</p>
                            )}
                            <div className="pt-2">
                                <span className={`px-2 py-1 rounded text-xs ${wh.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {wh.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editingWarehouse ? 'Edit Warehouse' : 'Add Warehouse'}</DialogTitle>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField control={form.control} name="name" render={({ field }) => (
                                    <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="code" render={({ field }) => (
                                    <FormItem><FormLabel>Code</FormLabel><FormControl><Input {...field} placeholder="e.g. WH-01" /></FormControl><FormMessage /></FormItem>
                                )} />
                            </div>

                            <FormField control={form.control} name="location" render={({ field }) => (
                                <FormItem><FormLabel>Address / Location</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField control={form.control} name="contactPerson" render={({ field }) => (
                                    <FormItem><FormLabel>Contact Person</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                                    <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                            </div>

                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem><FormLabel>Description</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />

                            <div className="flex gap-6">
                                <FormField control={form.control} name="isDefault" render={({ field }) => (
                                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel>Default Warehouse</FormLabel>
                                            <FormDescription>Auto-selected in transactions</FormDescription>
                                        </div>
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name="isActive" render={({ field }) => (
                                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        <FormLabel>Active</FormLabel>
                                    </FormItem>
                                )} />
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                                <Button type="submit">Save</Button>
                            </div>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
