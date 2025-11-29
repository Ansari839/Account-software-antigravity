import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import VariantValue from '@/models/VariantValue';

export async function GET(request: Request) {
    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const typeId = searchParams.get('typeId');

        const query = typeId ? { variantType: typeId } : {};
        const values = await VariantValue.find(query).populate('variantType', 'name');

        return NextResponse.json(values);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch variant values' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        await dbConnect();
        const body = await request.json();
        const value = await VariantValue.create(body);
        return NextResponse.json(value, { status: 201 });
    } catch (error: any) {
        if (error.code === 11000) {
            return NextResponse.json({ error: 'Variant value already exists for this type' }, { status: 400 });
        }
        return NextResponse.json({ error: 'Failed to create variant value' }, { status: 500 });
    }
}
