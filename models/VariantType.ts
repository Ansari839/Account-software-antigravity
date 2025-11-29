import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IVariantType extends Document {
    name: string;
    description?: string;
    isActive: boolean;
}

const VariantTypeSchema: Schema = new Schema({
    name: { type: String, required: true, unique: true },
    description: { type: String },
    isActive: { type: Boolean, default: true },
}, {
    timestamps: true,
});

const VariantType: Model<IVariantType> = mongoose.models.VariantType || mongoose.model<IVariantType>('VariantType', VariantTypeSchema);

export default VariantType;
