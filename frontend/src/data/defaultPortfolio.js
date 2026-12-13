// Baseline portfolio copy rendered immediately while live CMS data loads or if offline.
// The owner can update every field dynamically from the private Admin Dashboard.

export const defaultPortfolioData = {
  profile: {
    name: 'Saurabh',
    greeting: "Hello, I'm Saurabh",
    headline: 'BCA Student & Aspiring Data Analyst building data-driven insights and clean web experiences.',
    introduction:
      'Motivated BCA undergraduate focused on Data Analytics, MIS Reporting, Business Intelligence, SQL, Python, Power BI, and modern web development.',
    profileImage: {
      url: '',
      publicId: '',
    },
    animatedRoles: [
      'BCA Student',
      'Aspiring Data Analyst',
      'Business Analyst',
      'Data Enthusiast',
      'React Developer',
    ],
    socialLinks: {
      github: '',
      linkedin: '',
      twitter: '',
      instagram: '',
      kaggle: '',
    },
  },
  about: {
    heading: 'Turning Raw Data Into Clear Decisions',
    description:
      'I am a BCA student passionate about uncovering patterns in structured data, building interactive dashboards, and developing clean full-stack applications.',
    objective:
      'Seeking entry-level Data Analyst or Business Analyst opportunities where I can apply SQL, Excel, Python, and BI visualization tools to solve practical business problems.',
    learningJourney:
      'Combining foundational computer science coursework in BCA with hands-on analytics projects, data cleaning workflows, and dashboard storytelling.',
    interests: [
      'Data Analytics',
      'Business Intelligence',
      'SQL & Data Modeling',
      'Dashboard Visualization',
      'Python Programming',
    ],
  },
  education: [
    {
      _id: 'default-edu-1',
      degree: 'Bachelor of Computer Applications (BCA)',
      institution: 'Allenhouse Business School Kanpur',
      university: 'Chhatrapati Sahu Ji Maharaj University, Kanpur UP',
      startYear: '2024',
      endYear: '2027',
      status: 'Pursuing',
      description:
        'Coursework covering database management systems, programming fundamentals, statistics, and web technologies.',
      logo: '',
      displayOrder: 1,
    },
  ],
  skills: [
    { _id: 'skill-1', name: 'Excel', category: 'Analytics', icon: 'FileSpreadsheet', proficiency: 'Core Focus', displayOrder: 1 },
    { _id: 'skill-2', name: 'SQL', category: 'Analytics', icon: 'Database', proficiency: 'Core Focus', displayOrder: 2 },
    { _id: 'skill-3', name: 'Python', category: 'Analytics', icon: 'Code2', proficiency: 'Core Focus', displayOrder: 3 },
    { _id: 'skill-4', name: 'Power BI', category: 'Analytics', icon: 'BarChart3', proficiency: 'Core Focus', displayOrder: 4 },
    { _id: 'skill-5', name: 'Tableau', category: 'Analytics', icon: 'PieChart', proficiency: 'Exploring', displayOrder: 5 },
    { _id: 'skill-6', name: 'HTML', category: 'Development', icon: 'Globe', proficiency: 'Core Focus', displayOrder: 6 },
    { _id: 'skill-7', name: 'CSS', category: 'Development', icon: 'Palette', proficiency: 'Core Focus', displayOrder: 7 },
    { _id: 'skill-8', name: 'JavaScript', category: 'Development', icon: 'Braces', proficiency: 'Core Focus', displayOrder: 8 },
    { _id: 'skill-9', name: 'React.js', category: 'Development', icon: 'Atom', proficiency: 'Core Focus', displayOrder: 9 },
    { _id: 'skill-10', name: 'Git', category: 'Development', icon: 'GitBranch', proficiency: 'Core Focus', displayOrder: 10 },
    { _id: 'skill-11', name: 'GitHub', category: 'Development', icon: 'Github', proficiency: 'Core Focus', displayOrder: 11 },
  ],
  projects: [],
  resume: null,
  settings: {
    contactEmail: '',
    whatsappNumber: '',
    socialLinks: {
      github: '',
      linkedin: '',
      twitter: '',
      instagram: '',
      kaggle: '',
    },
    footerText: '© 2026 Saurabh Portfolio. Built with MERN Stack.',
  },
};
