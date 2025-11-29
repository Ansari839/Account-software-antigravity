export type AccountType = 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';

export interface Account {
    id: string;
    code: string;
    name: string;
    type: AccountType;
    parentId: string | null;
    isControlAccount: boolean;
    isPostingAllowed: boolean;
    isActive: boolean;
    openingBalance: number;
    children?: Account[];
}

export const initialAccounts: Account[] = [
    {
        id: '1',
        code: '10000',
        name: 'Assets',
        type: 'Asset',
        parentId: null,
        isControlAccount: true,
        isPostingAllowed: false,
        isActive: true,
        openingBalance: 0,
        children: [
            {
                id: '11',
                code: '11000',
                name: 'Current Assets',
                type: 'Asset',
                parentId: '1',
                isControlAccount: true,
                isPostingAllowed: false,
                isActive: true,
                openingBalance: 0,
                children: [
                    {
                        id: '111',
                        code: '11100',
                        name: 'Cash & Bank',
                        type: 'Asset',
                        parentId: '11',
                        isControlAccount: true,
                        isPostingAllowed: false,
                        isActive: true,
                        openingBalance: 0,
                        children: [
                            {
                                id: '1111',
                                code: '11101',
                                name: 'Cash in Hand',
                                type: 'Asset',
                                parentId: '111',
                                isControlAccount: false,
                                isPostingAllowed: true,
                                isActive: true,
                                openingBalance: 5000,
                            },
                            {
                                id: '1112',
                                code: '11102',
                                name: 'Meezan Bank',
                                type: 'Asset',
                                parentId: '111',
                                isControlAccount: false,
                                isPostingAllowed: true,
                                isActive: true,
                                openingBalance: 150000,
                            }
                        ]
                    }
                ]
            },
        ],
    },
    {
        id: '2',
        code: '20000',
        name: 'Liabilities',
        type: 'Liability',
        parentId: null,
        isControlAccount: true,
        isPostingAllowed: false,
        isActive: true,
        openingBalance: 0,
        children: [],
    },
    {
        id: '3',
        code: '30000',
        name: 'Equity',
        type: 'Equity',
        parentId: null,
        isControlAccount: true,
        isPostingAllowed: false,
        isActive: true,
        openingBalance: 0,
        children: [],
    },
    {
        id: '4',
        code: '40000',
        name: 'Revenue',
        type: 'Revenue',
        parentId: null,
        isControlAccount: true,
        isPostingAllowed: false,
        isActive: true,
        openingBalance: 0,
        children: [],
    },
    {
        id: '5',
        code: '50000',
        name: 'Expenses',
        type: 'Expense',
        parentId: null,
        isControlAccount: true,
        isPostingAllowed: false,
        isActive: true,
        openingBalance: 0,
        children: [],
    },
];
