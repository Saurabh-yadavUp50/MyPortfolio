import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import About from '../models/About.js';
import Education from '../models/Education.js';
import Profile from '../models/Profile.js';
import Project from '../models/Project.js';
import Settings from '../models/Settings.js';
import Skill from '../models/Skill.js';

async function seedPortfolio() {
  await connectDB();

  if ((await Profile.countDocuments()) === 0) {
    await Profile.create({
      name: 'Saurabh',
      greeting: "Hello, I'm Saurabh",
      headline:
        'BCA Student & Aspiring Data Analyst building data-driven insights and clean web experiences.',
      introduction:
        'Placeholder bio: Currently pursuing my Bachelor of Computer Applications (BCA) with a focus on Data Analytics, Business Analytics, SQL, Python, Power BI, and modern web development. Update this introduction from the Admin Dashboard.',
      animatedRoles: [
        'BCA Student',
        'Aspiring Data Analyst',
        'Business Analyst',
        'Data Enthusiast',
        'React Developer',
      ],
    });
    console.log('[Seed] Created placeholder Profile.');
  }

  if ((await About.countDocuments()) === 0) {
    await About.create({
      heading: 'Turning Raw Data Into Clear Decisions',
      description:
        'Placeholder summary: I am a BCA student passionate about uncovering patterns in structured data, building interactive dashboards, and developing clean full-stack applications.',
      objective:
        'Placeholder career objective: Seeking entry-level Data Analyst or Business Analyst opportunities where I can apply SQL, Excel, Python, and BI visualization tools to solve practical business problems.',
      learningJourney:
        'Placeholder learning journey: Combining foundational computer science coursework in BCA with hands-on analytics projects, data cleaning workflows, and dashboard storytelling.',
      interests: [
        'Data Analytics',
        'Business Intelligence',
        'SQL & Data Modeling',
        'Dashboard Visualization',
        'Full-Stack Web Apps',
      ],
    });
    console.log('[Seed] Created placeholder About.');
  }

  if ((await Education.countDocuments()) === 0) {
    await Education.create({
      degree: 'Bachelor of Computer Applications (BCA)',
      institution: 'Institution Name (Update in Admin)',
      university: 'University Name (Update in Admin)',
      startYear: '2023',
      endYear: '2026',
      status: 'Pursuing',
      description:
        'Placeholder entry: Coursework covering database management systems, programming fundamentals, statistics, and web technologies.',
      displayOrder: 1,
    });
    console.log('[Seed] Created placeholder Education.');
  }

  if ((await Skill.countDocuments()) === 0) {
    await Skill.insertMany([
      { name: 'Excel', category: 'Analytics', icon: 'FileSpreadsheet', proficiency: 'Core Focus', displayOrder: 1 },
      { name: 'SQL', category: 'Analytics', icon: 'Database', proficiency: 'Core Focus', displayOrder: 2 },
      { name: 'Python', category: 'Analytics', icon: 'Code2', proficiency: 'Core Focus', displayOrder: 3 },
      { name: 'Power BI', category: 'Analytics', icon: 'BarChart3', proficiency: 'Core Focus', displayOrder: 4 },
      { name: 'Tableau', category: 'Analytics', icon: 'PieChart', proficiency: 'Exploring', displayOrder: 5 },
      { name: 'HTML', category: 'Development', icon: 'Globe', proficiency: 'Core Focus', displayOrder: 6 },
      { name: 'CSS', category: 'Development', icon: 'Palette', proficiency: 'Core Focus', displayOrder: 7 },
      { name: 'JavaScript', category: 'Development', icon: 'Braces', proficiency: 'Core Focus', displayOrder: 8 },
      { name: 'React.js', category: 'Development', icon: 'Atom', proficiency: 'Core Focus', displayOrder: 9 },
      { name: 'Git', category: 'Development', icon: 'GitBranch', proficiency: 'Core Focus', displayOrder: 10 },
      { name: 'GitHub', category: 'Development', icon: 'Code2', proficiency: 'Core Focus', displayOrder: 11 },
    ]);
    console.log('[Seed] Created suggested Skills.');
  }

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany([
      {
        title: 'Sample Sales & KPI Analytics Dashboard (Placeholder)',
        slug: 'sample-sales-kpi-analytics-dashboard',
        shortDescription:
          'Placeholder project card demonstrating how data analytics and dashboard projects appear once published from the Admin Dashboard.',
        description:
          'This is a placeholder project entry. Log in to the Admin Dashboard to replace it with your own real analytics case studies, GitHub repositories, live dashboards, and thumbnails.',
        technologies: ['Power BI', 'SQL', 'Excel'],
        category: 'Data Analytics',
        featured: true,
        displayOrder: 1,
      },
      {
        title: 'Dynamic Portfolio CMS (Placeholder)',
        slug: 'dynamic-portfolio-cms',
        shortDescription:
          'Full-stack MERN portfolio platform featuring dynamic content management, resume handling, and dark/light theme support.',
        description:
          'This placeholder illustrates a web development project card. You can edit, reorder, feature, or remove projects anytime from the Admin Dashboard.',
        technologies: ['React.js', 'Tailwind CSS', 'Node.js', 'MongoDB'],
        category: 'Web Development',
        featured: true,
        displayOrder: 2,
      },
    ]);
    console.log('[Seed] Created placeholder Projects.');
  }

  if ((await Settings.countDocuments()) === 0) {
    await Settings.create({
      contactEmail: process.env.ADMIN_EMAIL || '',
      whatsappNumber: '',
      socialLinks: {},
      footerText: '© 2026 Saurabh Portfolio. Built with MERN Stack.',
    });
    console.log('[Seed] Created placeholder Settings.');
  }

  console.log('[Seed] Portfolio data check complete.');
}

seedPortfolio()
  .catch((err) => {
    console.error('[Seed Error]', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
