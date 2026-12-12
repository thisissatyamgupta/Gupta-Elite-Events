import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true, trim: true, maxlength: 1200 },
    work: { type: mongoose.Schema.Types.ObjectId, ref: 'Work', default: null },
    // Pehle 'pending'. Aap approve karoge tabhi website par dikhega.
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

export default mongoose.model('Review', reviewSchema);
