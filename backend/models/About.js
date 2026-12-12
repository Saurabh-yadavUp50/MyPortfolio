import mongoose from 'mongoose';

const aboutSchema = new mongoose.Schema(
  {
    heading: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2500,
    },
    objective: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1500,
    },
    learningJourney: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1500,
    },
    interests: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

const About = mongoose.model('About', aboutSchema);
export default About;
