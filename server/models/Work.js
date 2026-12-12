import mongoose from 'mongoose';

// Website par dikhne wala "kaam": photos/videos ke saath
const workSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    eventType: { type: String, trim: true, maxlength: 60 },
    eventDate: { type: Date },
    city: { type: String, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 2000 },
    media: [
      {
        url: { type: String, required: true },
        kind: { type: String, enum: ['image', 'video'], required: true },
      },
    ],
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Work', workSchema);
