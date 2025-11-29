import dbConnect from '@/lib/db';
import Account, { IAccount } from '@/models/Account';

export async function getAccounts() {
    await dbConnect();
    // Fetch all accounts
    const accounts = await Account.find({}).lean();

    // Build tree structure
    const accountMap: { [key: string]: any } = {};
    const rootAccounts: any[] = [];

    // First pass: Create map and initialize children array
    accounts.forEach((account) => {
        accountMap[account._id.toString()] = { ...account, children: [], id: account._id.toString() };
    });

    // Second pass: Link children to parents
    accounts.forEach((account) => {
        const mappedAccount = accountMap[account._id.toString()];
        if (account.parentId) {
            const parent = accountMap[account.parentId.toString()];
            if (parent) {
                parent.children.push(mappedAccount);
            } else {
                // Handle orphan accounts if necessary, or push to root
                rootAccounts.push(mappedAccount);
            }
        } else {
            rootAccounts.push(mappedAccount);
        }
    });

    return rootAccounts;
}

export async function createAccount(data: Partial<IAccount>) {
    await dbConnect();
    const account = await Account.create(data);
    return account;
}

export async function updateAccount(id: string, data: Partial<IAccount>) {
    await dbConnect();
    const account = await Account.findByIdAndUpdate(id, data, { new: true });
    return account;
}

export async function deleteAccount(id: string) {
    await dbConnect();
    // Check if account has children
    const children = await Account.findOne({ parentId: id });
    if (children) {
        throw new Error("Cannot delete account with children.");
    }
    await Account.findByIdAndDelete(id);
    return { success: true };
}
