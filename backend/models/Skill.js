import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    icon: {
      type: String,
      default: 'Sparkles',
      trim: true,
      maxlength: 60,
    },
    proficiency: {
      type: String,
      default: '',
      trim: true,
      maxlength: 40,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

skillSchema.index({ category: 1, displayOrder: 1 });

const Skill = mongoose.model('Skill', skillSchema);
export default Skill;
