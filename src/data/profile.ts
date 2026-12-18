export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  stack: string;
  description: string;
  url: string;
  actionLabel: string;
  featured?: boolean;
}

export interface LanguageItem {
  name: string;
  level: string;
  note: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  timeframe: string;
  detail: string;
}

export const PROFILE = {
  displayName: 'Michael Balyan',
  legalName: 'Mikayel Balyan',
  role: 'Software Developer',
  specialty: 'Vibe Coding',
  location: 'Yerevan, Armenia',
  address: 'Armenia, Yerevan, Melkumov str.',
  email: 'balyan.michael@gmail.com',
  phone: '+374 99011989',
  phoneHref: 'tel:+37499011989',
  emailHref: 'mailto:balyan.michael@gmail.com',
  githubUrl: 'https://github.com/MichaelBalyan',
  linkedinUrl: 'https://www.linkedin.com/in/mikayel-balyan-285b9a413/',
  portraitPath: '/assets/aistudio/photo_2026-09-13_10-56-57_c562f035.jpg',
  cvPdfPath: '/assets/aistudio/Mikayel_Balyan_CV_Java_986fb697.pdf',
  cvFilename: 'Mikayel_Balyan_CV_Java.pdf',
  about:
    'Detail-oriented Software Developer with a strong foundation in Java, Object-Oriented Programming (OOP), and C#. Comfortable working independently or within teams to build clean, algorithmic solutions. Passionate about AI technologies and continuously expanding my technical stack through hands-on project development.',
  experienceNote:
    'Currently focused on academic foundations, algorithmic projects, and AI-assisted game development while pursuing my degree. Open to internships, junior roles, and collaborative builds.',
  education: {
    institution: 'Yerevan State College of Informatics (YSCI)',
    degree: 'Vocational Degree',
    period: '2023 – Present',
    graduation: 'Expected Graduation: 2027',
  },
  languages: [
    {
      name: 'Armenian',
      level: 'Native',
      note: 'First language',
    },
    {
      name: 'English',
      level: 'B1 Pre-Intermediate',
      note: 'Actively improving for technical documentation',
    },
    {
      name: 'Russian',
      level: 'Elementary',
      note: 'Actively improving for technical documentation',
    },
  ] as LanguageItem[],
  skills: [
    {
      label: 'Languages',
      items: ['Java', 'C#', 'HTML5', 'CSS3', 'JavaScript'],
    },
    {
      label: 'Frameworks & Libraries',
      items: ['Spring Boot (currently learning)'],
    },
    {
      label: 'Databases & Tools',
      items: ['MySQL', 'MongoDB', 'Git (learning)', 'GitHub', 'IntelliJ IDEA', 'VS Code', 'Visual Studio'],
    },
    {
      label: 'Core Engineering Concepts',
      items: [
        'Object-Oriented Programming (OOP)',
        'Relational Database Design',
        'Single Responsibility Principle',
        'Helper Methods & Clean Structure',
        'Guard Clauses (Early Return)',
        'Information Hiding',
        '"Tell, Don\'t Ask"',
        'Object Collaboration',
      ],
    },
  ] as SkillGroup[],
  projects: [
    {
      id: 'airslash',
      title: 'AirSlash',
      category: 'AI-Built Web Game',
      stack: 'Vibe Coding · Web Arcade',
      description:
        'Fast-paced browser arcade game built with AI-assisted iteration, designed for responsive slicing action and immediate playability.',
      url: 'https://airslash-game.netlify.app/',
      actionLabel: 'Play AirSlash',
      featured: true,
    },
    {
      id: '2048-flow',
      title: '2048 Flow',
      category: 'AI-Built Web Game',
      stack: 'Vibe Coding · Puzzle Game',
      description:
        'Fluid browser edition of the classic 2048 number-merging puzzle crafted through AI-assisted prototyping and polish.',
      url: 'https://2048-flow-game.netlify.app/',
      actionLabel: 'Play 2048 Flow',
      featured: true,
    },
    {
      id: 'tictactoe-java',
      title: 'Tic-Tac-Toe with Smart Engine',
      category: 'Java Repository',
      stack: 'Java · OOP · Clean Code',
      description:
        'Java-based Tic-Tac-Toe game featuring a strategic engine built with OOP, encapsulation, guard clauses, and reusable helper methods.',
      url: 'https://github.com/MichaelBalyan/TicTacToe_AI_Java',
      actionLabel: 'View on GitHub',
    },
    {
      id: '2048-java',
      title: '2048 Game Clone',
      category: 'Java Repository',
      stack: 'Java · Matrix Algorithms',
      description:
        'Java implementation of the 2048 game using OOP principles, matrix algorithms, 2D array manipulation, game logic, and user input handling.',
      url: 'https://github.com/MichaelBalyan/2048-Game-Java',
      actionLabel: 'View on GitHub',
    },
  ] as ProjectItem[],
  roadmap: [
    {
      id: 'spring',
      title: 'Spring Boot Backend Mastery',
      timeframe: 'Now',
      detail: 'Building REST APIs and connecting Java applications cleanly with MySQL and MongoDB.',
    },
    {
      id: 'git',
      title: 'Git Workflows & Team Collaboration',
      timeframe: 'Active',
      detail: 'Strengthening branching, pull requests, code reviews, and maintainable commit history.',
    },
    {
      id: 'ai',
      title: 'AI-Powered Vibe Coding Labs',
      timeframe: 'Ongoing',
      detail: 'Shipping interactive games and experimental web tools by pairing OOP fundamentals with modern AI workflows.',
    },
    {
      id: 'ysci-2027',
      title: 'Graduate from YSCI',
      timeframe: '2027',
      detail: 'Completing Vocational Degree at Yerevan State College of Informatics with a strong portfolio of Java and web builds.',
    },
  ] as RoadmapMilestone[],
} as const;
