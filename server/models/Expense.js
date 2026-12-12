import mongoose from 'mongoose';

export const CATEGORIES = [
  'Decoration', 'Flowers', 'Catering', 'Lighting and sound', 'Photography and video',
  'Staff and labour', 'Transport', 'Venue', 'Tent and furniture', 'Marketing',
  'Office rent', 'Salary', 'Other',
];

// event diya ho to us event ka kharcha, nahi to office ka general kharcha
const expenseSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    category: { type: String, enum: CATEGORIES, default: 'Other' },
    amount: { type: Number, required: true, min: 0 },
    vendor: { type: String, trim: true, maxlength: 120 },
    note: { type: String, trim: true, maxlength: 300 },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Expense', expenseSchema);
