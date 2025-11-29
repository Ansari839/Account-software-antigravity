import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import VariantType from '@/models/VariantType';

export async function GET() {
    try {
        await dbConnect();
        const types = await VariantType.find();
        return NextResponse.json(types);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch variant types' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        await dbConnect();
        const body = await request.json();
        const type = await VariantType.create(body);
        return NextResponse.json(type, { status: 201 });
    } catch (error: any) {
        if (error.code === 11000) {
            return NextResponse.json({ error: 'Variant type name already exists' }, { status: 400 });
        }
        return NextResponse.json({ error: 'Failed to create variant type' }, { status: 500 });
    }
}
