import { NextResponse } from 'next/server';
import { getAccounts, createAccount } from '@/controllers/accountController';

export async function GET() {
    try {
        const accounts = await getAccounts();
        return NextResponse.json(accounts);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const account = await createAccount(data);
        return NextResponse.json(account);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
