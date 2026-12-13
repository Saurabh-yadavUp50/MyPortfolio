import About from '../models/About.js';
import Education from '../models/Education.js';
import Profile from '../models/Profile.js';
import Project from '../models/Project.js';
import Resume from '../models/Resume.js';
import Settings from '../models/Settings.js';
import Skill from '../models/Skill.js';

export async function getPortfolioBundle(_req, res) {
  const [profile, about, education, skills, projects, resume, settings] =
    await Promise.all([
      Profile.findOne().lean(),
      About.findOne().lean(),
      Education.find().sort({ displayOrder: 1, createdAt: -1 }).lean(),
      Skill.find().sort({ displayOrder: 1, createdAt: 1 }).lean(),
      Project.find()
        .sort({ featured: -1, displayOrder: 1, createdAt: -1 })
        .limit(50)
        .lean(),
      Resume.findOne().sort({ uploadedAt: -1 }).lean(),
      Settings.findOne().lean(),
    ]);

  res.setHeader('Cache-Control', 'no-cache');
  return res.json({
    success: true,
    data: {
      profile: profile || null,
      about: about || null,
      education: education || [],
      skills: skills || [],
      projects: projects || [],
      resume: resume || null,
      settings: settings || null,
    },
  });
}
