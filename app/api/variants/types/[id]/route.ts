import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import VariantType from '@/models/VariantType';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await dbConnect();
        const body = await request.json();

        const type = await VariantType.findByIdAndUpdate(id, body, { new: true });

        if (!type) {
            return NextResponse.json({ error: 'Variant Type not found' }, { status: 404 });
        }

        return NextResponse.json(type);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update variant type' }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const { searchParams } = new URL(request.url);
        const hardDelete = searchParams.get('hardDelete') === 'true';

        await dbConnect();

        if (hardDelete) {
            const type = await VariantType.findByIdAndDelete(id);
            if (!type) {
                return NextResponse.json({ error: 'Variant Type not found' }, { status: 404 });
            }
            return NextResponse.json({ message: 'Variant Type permanently deleted' });
        } else {
            // Soft delete
            const type = await VariantType.findByIdAndUpdate(id, { isActive: false }, { new: true });
            if (!type) {
                return NextResponse.json({ error: 'Variant Type not found' }, { status: 404 });
            }
            return NextResponse.json({ message: 'Variant Type deactivated' });
        }
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete variant type' }, { status: 500 });
    }
}
