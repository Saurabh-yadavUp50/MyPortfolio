import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 4000,
    },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    technologies: {
      type: [String],
      default: [],
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true,
    },
    liveUrl: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      default: 'Data Analytics',
      trim: true,
      maxlength: 80,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

projectSchema.index({ featured: -1, displayOrder: 1, createdAt: -1 });

const Project = mongoose.model('Project', projectSchema);
export default Project;
