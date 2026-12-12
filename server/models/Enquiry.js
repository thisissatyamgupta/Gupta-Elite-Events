import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true, maxlength: 120 },
    eventType: { type: String, required: true, trim: true, maxlength: 60 },
    eventDate: { type: String, trim: true, maxlength: 20 },
    city: { type: String, trim: true, maxlength: 80 },
    guests: { type: Number, min: 1, max: 100000 },
    message: { type: String, trim: true, maxlength: 2000 },
    status: { type: String, enum: ['new', 'contacted', 'booked', 'closed'], default: 'new' },
    adminNote: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

export default mongoose.model('Enquiry', enquirySchema);
