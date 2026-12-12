import mongoose from 'mongoose';

const socialLinksSchema = new mongoose.Schema(
  {
    github: { type: String, default: '', trim: true },
    linkedin: { type: String, default: '', trim: true },
    twitter: { type: String, default: '', trim: true },
    instagram: { type: String, default: '', trim: true },
    kaggle: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    greeting: {
      type: String,
      default: "Hello, I'm Saurabh",
      trim: true,
      maxlength: 140,
    },
    headline: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    introduction: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1500,
    },
    profileImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    animatedRoles: {
      type: [String],
      default: [
        'BCA Student',
        'Aspiring Data Analyst',
        'Business Analyst',
        'Data Enthusiast',
        'React Developer',
      ],
    },
    socialLinks: {
      type: socialLinksSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

const Profile = mongoose.model('Profile', profileSchema);
export default Profile;
