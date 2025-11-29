import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProduct extends Document {
    name: string;
    category: mongoose.Types.ObjectId;
    uom: string;
    description?: string;
    openingStock: number;
    defaultWarehouse: mongoose.Types.ObjectId;
    isActive: boolean;
    purchasePrice: number;
    tax: number;
    discount: number;
}

const ProductSchema: Schema = new Schema({
    name: { type: String, required: true, unique: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    uom: { type: String, required: true },
    description: { type: String },
    openingStock: { type: Number, default: 0 },
    defaultWarehouse: { type: Schema.Types.ObjectId, ref: 'Warehouse', required: true },
    isActive: { type: Boolean, default: true },
    purchasePrice: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    variants: [{
        sku: { type: String, required: true },
        attributes: [{
            type: { type: Schema.Types.ObjectId, ref: 'VariantType' },
            value: { type: Schema.Types.ObjectId, ref: 'VariantValue' }
        }],
        price: { type: Number },
        stock: { type: Number, default: 0 }
    }]
}, {
    timestamps: true,
});

const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;
