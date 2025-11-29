import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IWarehouse extends Document {
    name: string;
    code?: string;
    location?: string;
    contactPerson?: string;
    phoneNumber?: string;
    isDefault: boolean;
    description?: string;
    isActive: boolean;
}

const WarehouseSchema: Schema = new Schema({
    name: { type: String, required: true, unique: true },
    code: { type: String, unique: true, sparse: true }, // sparse allows multiple nulls if optional
    location: { type: String },
    contactPerson: { type: String },
    phoneNumber: { type: String },
    isDefault: { type: Boolean, default: false },
    description: { type: String },
    isActive: { type: Boolean, default: true },
}, {
    timestamps: true,
});

const Warehouse: Model<IWarehouse> = mongoose.models.Warehouse || mongoose.model<IWarehouse>('Warehouse', WarehouseSchema);

export default Warehouse;
