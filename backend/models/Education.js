import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    degree: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    institution: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    university: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    startYear: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
    },
    endYear: {
      type: String,
      default: '',
      trim: true,
      maxlength: 20,
    },
    status: {
      type: String,
      enum: ['Pursuing', 'Completed'],
      default: 'Pursuing',
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1500,
    },
    logo: {
      type: String,
      default: '',
      trim: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

educationSchema.index({ displayOrder: 1, createdAt: 1 });

const Education = mongoose.model('Education', educationSchema);
export default Education;
