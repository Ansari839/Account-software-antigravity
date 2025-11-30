import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Warehouse from '@/models/Warehouse';

export async function GET() {
    try {
        await dbConnect();
        const warehouses = await Warehouse.find({}).sort({ createdAt: -1 });
        return NextResponse.json(warehouses);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch warehouses' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        await dbConnect();
        const body = await request.json();

        // Validation
        if (!body.name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        // Check for unique name
        const existing = await Warehouse.findOne({ name: body.name });
        if (existing) {
            return NextResponse.json({ error: 'Warehouse name already exists' }, { status: 400 });
        }

        // If setting as default, unset other defaults
        if (body.isDefault) {
            await Warehouse.updateMany({ isDefault: true }, { isDefault: false });
        }

        const warehouse = await Warehouse.create(body);
        return NextResponse.json(warehouse, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Failed to create warehouse' }, { status: 500 });
    }
}
