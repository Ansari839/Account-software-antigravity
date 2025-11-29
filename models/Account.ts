import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAccount extends Document {
    code: string;
    name: string;
    type: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
    parentId: mongoose.Types.ObjectId | null;
    isControlAccount: boolean;
    isPostingAllowed: boolean;
    isActive: boolean;
    openingBalance: number;
    children?: IAccount[]; // Virtual for tree structure
}

const AccountSchema: Schema = new Schema({
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    type: {
        type: String,
        enum: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'],
        required: true
    },
    parentId: { type: Schema.Types.ObjectId, ref: 'Account', default: null },
    isControlAccount: { type: Boolean, default: false },
    isPostingAllowed: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    openingBalance: { type: Number, default: 0 },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual populate for children
AccountSchema.virtual('children', {
    ref: 'Account',
    localField: '_id',
    foreignField: 'parentId',
});

// Prevent overwriting the model if it already exists (hot reload fix)
const Account: Model<IAccount> = mongoose.models.Account || mongoose.model<IAccount>('Account', AccountSchema);

export default Account;
