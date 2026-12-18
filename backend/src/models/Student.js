import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  age: { type: Number, required: true, min: 16, max: 100, validate: Number.isInteger },
  course: { type: String, required: true, trim: true },
  gpa: { type: Number, min: 0, max: 4, default: null }
}, { versionKey: false });

export default mongoose.model('Student', studentSchema);
