import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Warehouse from '@/models/Warehouse';

export async function GET() {
    try {
        await dbConnect();
        // Ensure models are registered
        console.log('Models registered:', {
            Warehouse: Warehouse.modelName,
            Category: Category.modelName,
            Product: Product.modelName
        });
        const products = await Product.find({ isActive: true })
            .populate('category', 'name')
            .populate('defaultWarehouse', 'name');
        return NextResponse.json(products);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch products', details: (error as Error).message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        await dbConnect();
        const body = await request.json();

        // Basic validation
        if (!body.name || !body.category || !body.uom || !body.defaultWarehouse) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const product = await Product.create(body);
        return NextResponse.json(product, { status: 201 });
    } catch (error: any) {
        if (error.code === 11000) {
            return NextResponse.json({ error: 'Product name already exists' }, { status: 400 });
        }
        return NextResponse.json({ error: error.message || 'Failed to create product' }, { status: 500 });
    }
}
