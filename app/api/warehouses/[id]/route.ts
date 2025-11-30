import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Warehouse from '@/models/Warehouse';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await dbConnect();
        const body = await request.json();

        // If setting as default, unset other defaults
        if (body.isDefault) {
            await Warehouse.updateMany({ _id: { $ne: id }, isDefault: true }, { isDefault: false });
        }

        const warehouse = await Warehouse.findByIdAndUpdate(id, body, { new: true });

        if (!warehouse) {
            return NextResponse.json({ error: 'Warehouse not found' }, { status: 404 });
        }

        return NextResponse.json(warehouse);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update warehouse' }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await dbConnect();

        // Check if warehouse has stock (Mock check for now as we don't have stock ledger yet)
        // In real implementation: const hasStock = await Stock.exists({ warehouse: id, quantity: { $gt: 0 } });
        // if (hasStock) return NextResponse.json({ error: 'Cannot delete warehouse with stock' }, { status: 400 });

        // Soft delete
        const warehouse = await Warehouse.findByIdAndUpdate(id, { isActive: false }, { new: true });

        if (!warehouse) {
            return NextResponse.json({ error: 'Warehouse not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Warehouse deactivated' });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete warehouse' }, { status: 500 });
    }
}
