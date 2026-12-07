export interface ExperienceEntry {
  role: string
  company: string
  year: string
  period: string
  summary: string
}

export interface SkillGroup {
  category: string
  items: string[]
}

/** An external link (video demo, GitHub), or `chat`: a button that opens the chat widget. */
export type ProjectLink =
  | { kind: 'demo' | 'github'; label: string; href: string }
  | { kind: 'chat'; label: string }

export interface ProjectEntry {
  /** Stable URL-safe id; used as the anchor on the /projects page. */
  slug: string
  title: string
  /** Short type label shown under the title on the /projects page, e.g. "IoT / Embedded". */
  category: string
  stack: string[]
  description: string
  image?: string
  links: ProjectLink[]
}

export interface AboutField {
  label: string
  value: string
}

export interface PlayContent {
  subtitle: string
  /** Label shown above the board for the visitor's pieces (X). */
  playerLabel: string
  /** Label shown above the board for the computer's pieces (O). */
  aiLabel: string
  thinkingMessage: string
  yourTurnMessage: string
  winMessage: string
  loseMessage: string
  drawMessage: string
  resetLabel: string
}

export interface ChatContent {
  /** Accessible label of the floating button that opens the chat. */
  launcherLabel: string
  /** Short text on the pill next to the floating button. */
  launcherBadge: string
  title: string
  subtitle: string
  /** First bubble shown in a new chat (UI only — never sent to the model). */
  greeting: string
  suggestedQuestions: string[]
  placeholder: string
  sendLabel: string
  newChatLabel: string
  closeLabel: string
  thinkingLabel: string
  limitReachedMessage: string
  /** Shown when the request fails before the server could answer (e.g. offline). */
  errorMessage: string
  disclaimer: string
}

export interface SiteContent {
  name: string
  initials: string
  heroGreeting: string
  heroRoleLines: string[]
  aboutFields: AboutField[]
  experience: ExperienceEntry[]
  skills: SkillGroup[]
  projects: ProjectEntry[]
  play: PlayContent
  chat: ChatContent
  social: {
    github: string
    linkedin: string
    email: string
  }
}

export const siteContent: SiteContent = {
  name: 'Chee Jia Qian',
  initials: 'CJQ',
  heroGreeting: "Hello! I'm",
  heroRoleLines: ['IT Graduate', 'Software, Network', '& Product'],
  aboutFields: [
    { label: 'Name', value: 'Chee Jia Qian' },
    { label: 'Role', value: 'IT Graduate — Software, Networking & Product' },
    { label: 'Education', value: 'B.IT (Hons), Software Systems Development ( TAR UMT )' },
    { label: 'Focus', value: 'Software Development, Networking & IoT, Requirements & Product Thinking' },
    { label: 'Languages', value: 'English, Mandarin, Malay' },
    { label: 'Hobby', value: 'Gym, Swimming, Badminton' },
  ],
  experience: [
    {
      role: 'IT Intern – Software Development',
      company: 'Current Tech Industries Sdn. Bhd.',
      year: '2026',
      period: 'Jan 2026 – Jul 2026',
      summary:
        'Analysed business requirements and delivered technical solutions for an enterprise CRM system; designed ERDs and relational schemas; built full-stack features (backend logic, RESTful APIs, database ops, responsive UI); conducted software testing and technical documentation.',
    },
    {
      role: 'IT Intern – Software Development',
      company: 'eHub IT Solutions Sdn Bhd',
      year: '2023',
      period: 'Nov 2023 – Jan 2024',
      summary:
        'Maintained and enhanced POS system features for retail/F&B clients; enhanced web and mobile interfaces; implemented automated tax calculation and backend analytics support.',
    },
  ],
  skills: [
    {
      category: 'Languages',
      items: ['PHP', 'Java', 'Python', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'C++', 'C'],
    },
    {
      category: 'Frontend',
      items: ['Vue.js', 'React.js', 'Inertia.js', 'Flutter (Dart)', 'Ant Design', 'PrimeVue', 'Tailwind'],
    },
    {
      category: 'Backend',
      items: ['Laravel', 'Spring Boot', 'Flask', 'FastAPI', 'RESTful API'],
    },
    {
      category: 'Database',
      items: ['MySQL', 'Microsoft SQL Server', 'PostgreSQL', 'MongoDB', 'Supabase', 'Firebase'],
    },
    {
      category: 'Tools',
      items: ['Git', 'Postman', 'VS Code', 'Android Studio', 'Figma', 'Playwright', 'Claude Code', 'ClickUp'],
    },
    { category: 'Platforms', items: ['Linux', 'AWS', 'Vercel'] },
    { category: 'Networking', items: ['Cisco Packet Tracer', 'VLAN & Routing', 'MQTT'] },
  ],
  projects: [
    {
      slug: 'crm-system',
      title: 'Enterprise Customer Relationship Management (CRM) System',
      category: 'Web / Enterprise',
      stack: ['Laravel', 'Vue.js', 'MySQL', 'RESTful API'],
      description:
        'Developed an enterprise CRM system with integrated business modules product, order, commission, settlement, dashboard, and sales management. Designed ERDs and relational database schemas, and implemented full-stack features from requirement analysis through testing and technical documentation.',
      image: '/img/crmSystem.webp',
      links: [],
    },
    {
      slug: 'ai-chatbot',
      title: '"Ask Jia Qian" AI Chatbot',
      category: 'AI / LLM',
      stack: ['Claude API', 'TypeScript', 'React', 'Vercel Serverless', 'Prompt Caching'],
      description:
        'An AI assistant on this site that answers recruiters’ questions about me, streaming each answer as it is written. A serverless function calls the Claude API with my knowledge base as its only source of facts, with guardrails against made-up answers and prompt injection, prompt caching, rate limiting and a 22-question evaluation set to test accuracy.',
      image: '/img/ai-chatbot.webp',
      links: [
        { label: 'Try it', kind: 'chat' },
        { label: 'GitHub', href: 'https://github.com/jiaqian2004/cheejiaqian', kind: 'github' },
      ],
    },
    {
      slug: 'food-recipe-app',
      title: 'Food Recipe & Cooking Assistant Application (FYP)',
      category: 'Mobile / AI',
      stack: ['Flutter', 'Supabase', 'Flask', 'YOLO', 'Spoonacular API'],
      description:
        'Cross-platform mobile app integrating AI-powered ingredient recognition, personalized recipe recommendation, meal planning, and grocery management. Integrated Supabase authentication, real-time database services, and RESTful APIs.',
      image: '/img/foodta.webp',
      links: [
        {
          label: 'Video Demo',
          href: 'https://drive.google.com/file/d/140iJUbrzZavc5SEUodFXjRh0l-s_BcAj/view?usp=sharing',
          kind: 'demo',
        },
        {
          label: 'GitHub',
          href: 'https://github.com/jiaqian2004/Food_Recipe_Cooking_Assistant_App_FYP',
          kind: 'github',
        },
      ],
    },
    {
      slug: 'smart-home-iot',
      title: 'Smart Home System (IoT)',
      category: 'IoT / Embedded',
      stack: ['Node-RED', 'C++', 'Python', 'MQTT', 'GPIO', 'Arduino IDE', 'Sensors', 'ESP32', 'Raspberry Pi', 'Firebase'],
      description:
        'IoT-based smart home system integrating automated lighting, smart window control, smoke detection, automatic door opening, and fingerprint-based door access. Designed to improve home automation, safety, security, and convenience through interconnected sensors and smart devices.',
      image: '/img/iot.webp',
      links: [
        {
          label: 'Video Demo',
          href: 'https://drive.google.com/file/d/1uMeN2ZMc9QFrxumhcND2qV0PdY6DiM_e/view?usp=sharing',
          kind: 'demo',
        },
      ],
    },
    {
      slug: 'fashion-ecommerce',
      title: 'Fashion E-Commerce Website - Frontend Design',
      category: 'Web / Frontend',
      stack: ['HTML', 'CSS', 'JavaScript'],
      description:
        'Designed and developed a fashion e-commerce website frontend featuring product browsing, category navigation, search, wishlist, and shopping cart interactions. Focused on creating a clean, playful, and engaging shopping experience through responsive layouts and interactive UI components.',
      image: '/img/anyplex.webp',
      links: [
        {
          label: 'Video Demo',
          href: 'https://drive.google.com/file/d/1c4NylmdAx_GbsN6JFIXWKeE8mPnuB8mJ/view?usp=sharing',
          kind: 'demo',
        },
      ],
    },
    {
      slug: 'c-pos-system',
      title: 'C POS System — Console Application',
      category: 'Desktop / Console',
      stack: ['C', 'Data Structures', 'File Handling', 'Console Application'],
      description:
        'Developed a console-based Point-of-Sale system in C featuring menu management, sales order processing, transaction handling, and user input validation. Implemented core programming concepts including functions, arrays, file handling, and structured data management.',
      image: '/img/console.webp',
      links: [
        {
          label: 'Video Demo',
          href: 'https://drive.google.com/file/d/1JWCduj0WaeOr30-cVmA2xJzmu2N3IcLz/view?usp=sharing',
          kind: 'demo',
        },
      ],
    },
  ],
  play: {
    subtitle: "I'm playing Tic-Tac-Toe — think you can beat me?",
    playerLabel: 'You',
    aiLabel: 'Me',
    thinkingMessage: 'Thinking…',
    yourTurnMessage: 'Your move',
    winMessage: 'Wait, you actually beat me? Respect. 🤝',
    loseMessage: 'Nice try — I win this one! 😎',
    drawMessage: "We're evenly matched. Draw!",
    resetLabel: 'Play Again',
  },
  chat: {
    launcherLabel: 'Ask Jia Qian — open chat',
    launcherBadge: 'Ask me anything',
    title: 'Ask Jia Qian',
    subtitle: 'AI assistant · answers from my resume',
    greeting:
      "Hi! 👋 I'm Jia Qian's AI assistant. Ask me about Jia Qian's projects, skills, experience or the roles Jia Qian is looking for.",
    suggestedQuestions: [
      'What projects has Jia Qian built?',
      "What's Jia Qian's tech stack?",
      'Tell me about the internships',
      'Which roles is Jia Qian applying for?',
    ],
    placeholder: 'Ask a question…',
    sendLabel: 'Send',
    newChatLabel: 'New chat',
    closeLabel: 'Close chat',
    thinkingLabel: 'Thinking…',
    limitReachedMessage: "That's the question limit for one chat — start a new chat to keep going.",
    errorMessage: "I couldn't reach the server. Please check your connection, or contact Jia Qian directly.",
    disclaimer: 'AI can make mistakes. Please confirm important details with Jia Qian.',
  },
  social: {
    github: 'https://github.com/jiaqian2004',
    linkedin: 'https://www.linkedin.com/in/jia-qian-chee-972675291/',
    email: 'jiaqian0711@gmail.com',
  },
}
