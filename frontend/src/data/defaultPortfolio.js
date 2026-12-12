// Clearly labelled placeholder copy used only when backend data is not yet seeded or reachable.
// The owner can replace every field dynamically from the private Admin Dashboard.

export const defaultPortfolioData = {
  profile: {
    name: 'Saurabh',
    greeting: "Hello, I'm Saurabh",
    headline: 'BCA Student & Aspiring Data Analyst building data-driven insights and clean web experiences.',
    introduction:
      'Placeholder bio: Currently pursuing my Bachelor of Computer Applications (BCA) with a focus on Data Analytics, Business Analytics, SQL, Python, Power BI, and modern web development. Update this introduction from the Admin Dashboard.',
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
  },
  education: [
    {
      _id: 'placeholder-edu-1',
      degree: 'Bachelor of Computer Applications (BCA)',
      institution: 'Institution Name (Update in Admin)',
      university: 'University Name (Update in Admin)',
      startYear: '2023',
      endYear: '2026',
      status: 'Pursuing',
      description:
        'Placeholder entry: Coursework covering database management systems, programming fundamentals, statistics, and web technologies. Edit or add entries from the Admin Dashboard.',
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
  projects: [
    {
      _id: 'placeholder-proj-1',
      title: 'Sample Sales & KPI Analytics Dashboard (Placeholder)',
      slug: 'sample-sales-kpi-analytics-dashboard',
      shortDescription:
        'Placeholder project card demonstrating how data analytics and dashboard projects appear once published from the Admin Dashboard.',
      description:
        'This is a placeholder project entry. Log in to the Admin Dashboard to replace it with your own real analytics case studies, GitHub repositories, live dashboards, and thumbnails.',
      image: { url: '', publicId: '' },
      technologies: ['Power BI', 'SQL', 'Excel'],
      category: 'Data Analytics',
      githubUrl: '',
      liveUrl: '',
      featured: true,
      displayOrder: 1,
    },
    {
      _id: 'placeholder-proj-2',
      title: 'Dynamic Portfolio CMS (Placeholder)',
      slug: 'dynamic-portfolio-cms',
      shortDescription:
        'Full-stack MERN portfolio platform featuring dynamic content management, resume handling, and dark/light theme support.',
      description:
        'This placeholder illustrates a web development project card. You can edit, reorder, feature, or remove projects anytime from the Admin Dashboard.',
      image: { url: '', publicId: '' },
      technologies: ['React.js', 'Tailwind CSS', 'Node.js', 'MongoDB'],
      category: 'Web Development',
      githubUrl: '',
      liveUrl: '',
      featured: true,
      displayOrder: 2,
    },
  ],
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
