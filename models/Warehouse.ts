import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IWarehouse extends Document {
    name: string;
    location?: string;
    isActive: boolean;
}

const WarehouseSchema: Schema = new Schema({
    name: { type: String, required: true, unique: true },
    location: { type: String },
    isActive: { type: Boolean, default: true },
}, {
    timestamps: true,
});

const Warehouse: Model<IWarehouse> = mongoose.models.Warehouse || mongoose.model<IWarehouse>('Warehouse', WarehouseSchema);

export default Warehouse;
