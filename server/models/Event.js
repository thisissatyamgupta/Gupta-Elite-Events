import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  amount: { type: Number, required: true, min: 0 },
  mode: { type: String, enum: ['Cash', 'UPI', 'Bank transfer', 'Cheque', 'Other'], default: 'Cash' },
  note: { type: String, trim: true, maxlength: 200 },
});

// Ek event = ek kaam jo aapne kiya ya karna hai. Poora hisaab isi mein.
const eventSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, trim: true, maxlength: 20 },
    eventType: { type: String, required: true, trim: true, maxlength: 60 },
    eventDate: { type: Date, required: true },
    venue: { type: String, trim: true, maxlength: 150 },
    city: { type: String, trim: true, maxlength: 80 },
    guests: { type: Number, min: 0 },
    menu: { type: String, trim: true, maxlength: 2000 },
    decoration: { type: String, trim: true, maxlength: 2000 },
    notes: { type: String, trim: true, maxlength: 2000 },
    status: { type: String, enum: ['upcoming', 'completed', 'cancelled'], default: 'upcoming' },
    totalAmount: { type: Number, default: 0, min: 0 }, // client se tay hua poora paisa
    payments: [paymentSchema], // client se mila hua paisa
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);
