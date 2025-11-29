import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import VariantValue from '@/models/VariantValue';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await dbConnect();
        const body = await request.json();

        const value = await VariantValue.findByIdAndUpdate(id, body, { new: true });

        if (!value) {
            return NextResponse.json({ error: 'Variant Value not found' }, { status: 404 });
        }

        return NextResponse.json(value);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update variant value' }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await dbConnect();

        // Soft delete
        const value = await VariantValue.findByIdAndUpdate(id, { isActive: false }, { new: true });

        if (!value) {
            return NextResponse.json({ error: 'Variant Value not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Variant Value deactivated' });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete variant value' }, { status: 500 });
    }
}
