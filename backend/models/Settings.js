import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    contactEmail: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
    whatsappNumber: {
      type: String,
      default: '',
      trim: true,
      maxlength: 30,
    },
    socialLinks: {
      github: { type: String, default: '', trim: true },
      linkedin: { type: String, default: '', trim: true },
      twitter: { type: String, default: '', trim: true },
      instagram: { type: String, default: '', trim: true },
      kaggle: { type: String, default: '', trim: true },
    },
    footerText: {
      type: String,
      default: '© 2026 Saurabh Portfolio. Built with MERN Stack.',
      trim: true,
      maxlength: 200,
    },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;
