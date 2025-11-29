import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IVariantValue extends Document {
    value: string;
    variantType: mongoose.Types.ObjectId;
    isActive: boolean;
}

const VariantValueSchema: Schema = new Schema({
    value: { type: String, required: true },
    variantType: { type: Schema.Types.ObjectId, ref: 'VariantType', required: true },
    isActive: { type: Boolean, default: true },
}, {
    timestamps: true,
});

// Compound index to ensure unique values per type
VariantValueSchema.index({ value: 1, variantType: 1 }, { unique: true });

const VariantValue: Model<IVariantValue> = mongoose.models.VariantValue || mongoose.model<IVariantValue>('VariantValue', VariantValueSchema);

export default VariantValue;
