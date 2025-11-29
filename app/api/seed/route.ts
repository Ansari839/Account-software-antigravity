import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import Warehouse from '@/models/Warehouse';

export async function GET() {
    try {
        await dbConnect();

        // Seed Categories
        const categories = [
            { name: 'Electronics', description: 'Electronic items' },
            { name: 'Furniture', description: 'Office furniture' },
            { name: 'Stationery', description: 'Office supplies' },
            { name: 'Beverages', description: 'Drinks and water' },
        ];

        for (const cat of categories) {
            await Category.findOneAndUpdate({ name: cat.name }, cat, { upsert: true });
        }

        // Seed Warehouses
        const warehouses = [
            { name: 'Main Warehouse', location: 'HQ' },
            { name: 'Store Room', location: 'Office' },
        ];

        for (const wh of warehouses) {
            await Warehouse.findOneAndUpdate({ name: wh.name }, wh, { upsert: true });
        }

        return NextResponse.json({ message: 'Seeding completed successfully' });
    } catch (error) {
        return NextResponse.json({ error: 'Seeding failed' }, { status: 500 });
    }
}
