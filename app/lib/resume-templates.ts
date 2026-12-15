
export type ResumeEducation = {
  degree: string;
  institution: string;
  year: string;
  details: string;
};

export type ResumeExperience = {
  role: string;
  company: string;
  duration: string;
  details: string;
};

export type ResumeProject = {
  name: string;
  technologies: string;
  details: string;
};

export type ResumeTemplate = {
  slug: string;
  title: string;
  category: string;
  skillsLabel: string;
  template: "classic" | "modern" | "minimal";
  templateName: string;
  accent: string;
  data: {
    name: string;
    role: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    github: string;
    summary: string;
    skills: string;
    experience: ResumeExperience[];
    projects: ResumeProject[];
    education: ResumeEducation[];
    certifications: string[];
  };
};

// All names, contact details, employers, qualifications and achievements
// below are fictional examples. Users should replace them with their own.

const sampleContact = {
  name: "Alex Morgan",
  email: "alex.morgan@example.com",
  phone: "+91 00000 00000",
  location: "New Delhi, India",
  linkedin: "linkedin.com/in/example-profile",
  github: "github.com/example-profile",
};

export const resumeTemplates: ResumeTemplate[] = [
  {
    slug: "frontend-developer",
    title: "Frontend Developer",
    category: "DEVELOPMENT",
    skillsLabel: "React · JavaScript · TypeScript",
    template: "modern",
    templateName: "Modern Professional",
    accent: "violet",
    data: {
      ...sampleContact,
      role: "Frontend Developer",
      summary:
        "Frontend Developer with experience building responsive, accessible and user-focused web applications. Skilled in React, TypeScript and modern CSS frameworks, with a strong understanding of reusable components, API integration and performance optimization.",
      skills:
        "React, JavaScript, TypeScript, HTML5, CSS3, Tailwind CSS, Next.js, REST APIs, Git, Responsive Design, Accessibility, Vite",
      experience: [
        {
          role: "Frontend Developer",
          company: "PixelForge Technologies (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Developed responsive React interfaces using reusable components and TypeScript.\n• Integrated REST APIs and managed application state for interactive user experiences.\n• Improved page performance through code splitting and optimized asset loading.\n• Collaborated with designers and backend developers to deliver production-ready features.",
        },
        {
          role: "Frontend Developer Intern",
          company: "WebNova Studio (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Built responsive landing pages using HTML, CSS and JavaScript.\n• Converted Figma designs into reusable frontend components.\n• Fixed UI bugs and improved cross-browser compatibility.\n• Used Git and code reviews to collaborate with the development team.",
        },
      ],
      projects: [
        {
          name: "CareerConnect Web Platform",
          technologies: "React, TypeScript, Tailwind CSS, Supabase",
          details:
            "Built a responsive career platform featuring authentication, profile management and job discovery. Created reusable UI components and connected frontend forms to backend services.",
        },
        {
          name: "E-Commerce Dashboard",
          technologies: "React, JavaScript, REST API, CSS",
          details:
            "Created a product dashboard with search, filtering, product details and responsive layouts. Integrated API data and designed reusable interface components.",
        },
      ],
      education: [
        {
          degree: "Bachelor of Technology in Computer Science",
          institution: "Example Institute of Technology",
          year: "2020 – 2024",
          details: "Coursework: Web Development, Data Structures, Database Systems and Software Engineering.",
        },
      ],
      certifications: [
        "React Development – Sample Certification",
        "JavaScript Programming – Sample Certification",
      ],
    },
  },

  {
    slug: "backend-developer",
    title: "Backend Developer",
    category: "DEVELOPMENT",
    skillsLabel: "Node.js · Python · APIs",
    template: "classic",
    templateName: "Classic Professional",
    accent: "blue",
    data: {
      ...sampleContact,
      role: "Backend Developer",
      summary:
        "Backend Developer focused on designing scalable server-side applications, REST APIs and database-driven systems. Experienced with Node.js, Python, SQL and authentication workflows, with an emphasis on reliable services and maintainable code.",
      skills:
        "Node.js, Express.js, Python, Django, PostgreSQL, MongoDB, REST APIs, JWT, Supabase, Redis, Git, Docker, SQL",
      experience: [
        {
          role: "Backend Developer",
          company: "CloudBridge Systems (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Designed and maintained REST API endpoints for web applications.\n• Implemented authentication and authorization using token-based workflows.\n• Developed database schemas and optimized SQL queries.\n• Improved API reliability through input validation and structured error handling.",
        },
        {
          role: "Software Developer Intern",
          company: "CodeHarbor Labs (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Built backend modules using Node.js and Express.\n• Connected application services with PostgreSQL and MongoDB.\n• Tested endpoints and documented API usage.\n• Assisted in debugging and maintaining existing services.",
        },
      ],
      projects: [
        {
          name: "Secure REST API Platform",
          technologies: "Node.js, Express, PostgreSQL, JWT",
          details:
            "Developed a REST API with user registration, login, role-based access and database-backed resource management. Added validation and consistent API error responses.",
        },
        {
          name: "Inventory Management API",
          technologies: "Python, Django, PostgreSQL",
          details:
            "Created backend services for product inventory, stock updates and reporting, with structured database models and API endpoints.",
        },
      ],
      education: [
        {
          degree: "Bachelor of Technology in Information Technology",
          institution: "Example Technical University",
          year: "2020 – 2024",
          details: "Coursework: Database Management, Operating Systems, Networking and Software Development.",
        },
      ],
      certifications: [
        "Node.js Backend Development – Sample Certification",
        "SQL Database Fundamentals – Sample Certification",
      ],
    },
  },

  {
    slug: "full-stack-developer",
    title: "Full Stack Developer",
    category: "DEVELOPMENT",
    skillsLabel: "React · Node.js · Databases",
    template: "minimal",
    templateName: "Compact ATS",
    accent: "indigo",
    data: {
      ...sampleContact,
      role: "Full Stack Developer",
      summary:
        "Full Stack Developer experienced in building complete web applications from responsive frontend interfaces to backend APIs and database integrations. Comfortable working with React, Node.js, TypeScript and modern deployment workflows.",
      skills:
        "React, TypeScript, JavaScript, Node.js, Express.js, PostgreSQL, MongoDB, Supabase, REST APIs, Tailwind CSS, Git, Docker",
      experience: [
        {
          role: "Full Stack Developer",
          company: "Nexora Digital (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Developed full-stack application features using React and Node.js.\n• Built API endpoints and connected them to PostgreSQL databases.\n• Implemented authentication, form validation and user dashboards.\n• Worked across frontend and backend codebases to resolve application issues.",
        },
        {
          role: "Junior Web Developer",
          company: "BrightStack Solutions (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Developed responsive web pages and interactive components.\n• Integrated frontend applications with backend APIs.\n• Assisted with database operations and application testing.\n• Used Git-based workflows to manage development tasks.",
        },
      ],
      projects: [
        {
          name: "Online Learning Platform",
          technologies: "React, Node.js, Express, MongoDB",
          details:
            "Created a learning platform with user authentication, course listings and student dashboards. Connected frontend components to backend APIs and database collections.",
        },
        {
          name: "Task Management Application",
          technologies: "React, TypeScript, Supabase",
          details:
            "Built a task management application with user accounts, task creation, status updates and persistent database storage.",
        },
      ],
      education: [
        {
          degree: "Bachelor of Computer Applications",
          institution: "Example College of Computing",
          year: "2020 – 2023",
          details: "Coursework: Programming, Web Technologies, Databases and Computer Applications.",
        },
      ],
      certifications: [
        "Full Stack Web Development – Sample Certification",
        "Modern JavaScript – Sample Certification",
      ],
    },
  },

  {
    slug: "java-developer",
    title: "Java Developer",
    category: "DEVELOPMENT",
    skillsLabel: "Java · Spring Boot · SQL",
    template: "classic",
    templateName: "Technical Classic",
    accent: "orange",
    data: {
      ...sampleContact,
      role: "Java Developer",
      summary:
        "Java Developer with knowledge of object-oriented programming, Spring Boot application development and relational database design. Interested in developing secure, maintainable backend services and enterprise applications.",
      skills:
        "Java, Spring Boot, Spring MVC, Hibernate, JPA, SQL, PostgreSQL, MySQL, REST APIs, Maven, JUnit, Git, OOP",
      experience: [
        {
          role: "Java Developer",
          company: "CoreLogic Systems (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Developed backend modules using Java and Spring Boot.\n• Created REST APIs for application services and data operations.\n• Used JPA and Hibernate to manage database interactions.\n• Wrote unit tests and resolved application defects.",
        },
        {
          role: "Java Developer Intern",
          company: "TechAxis Solutions (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Assisted with Java application development and debugging.\n• Practiced object-oriented programming and design principles.\n• Created SQL queries for application data retrieval.\n• Participated in code reviews and technical documentation.",
        },
      ],
      projects: [
        {
          name: "Employee Management System",
          technologies: "Java, Spring Boot, MySQL, Hibernate",
          details:
            "Developed a backend system to manage employee records, departments and employee information through REST endpoints.",
        },
        {
          name: "Library Management API",
          technologies: "Java, Spring Boot, PostgreSQL",
          details:
            "Built APIs for book records, member management and borrowing workflows with database persistence and validation.",
        },
      ],
      education: [
        {
          degree: "Bachelor of Technology in Computer Science",
          institution: "Example Engineering University",
          year: "2020 – 2024",
          details: "Coursework: Java Programming, OOP, Data Structures and Database Systems.",
        },
      ],
      certifications: [
        "Java Programming – Sample Certification",
        "Spring Boot Fundamentals – Sample Certification",
      ],
    },
  },

  {
    slug: "python-developer",
    title: "Python Developer",
    category: "DEVELOPMENT",
    skillsLabel: "Python · Django · APIs",
    template: "modern",
    templateName: "Modern Developer",
    accent: "cyan",
    data: {
      ...sampleContact,
      role: "Python Developer",
      summary:
        "Python Developer with experience developing application logic, automation scripts and backend services. Familiar with Django, Flask, REST APIs and relational databases, with an interest in clean architecture and practical problem-solving.",
      skills:
        "Python, Django, Flask, FastAPI, REST APIs, PostgreSQL, MySQL, Pandas, NumPy, Git, Docker, HTML, JavaScript",
      experience: [
        {
          role: "Python Developer",
          company: "DataCraft Technologies (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Developed Python-based application features and backend services.\n• Created REST endpoints using Django and Flask.\n• Integrated relational databases and improved data handling workflows.\n• Automated repetitive tasks using Python scripts.",
        },
        {
          role: "Python Developer Intern",
          company: "LogicSpring Labs (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Wrote Python scripts for data processing and automation.\n• Assisted in developing backend modules and API integrations.\n• Used Pandas to clean and organize structured datasets.\n• Tested application functionality and documented technical changes.",
        },
      ],
      projects: [
        {
          name: "Automated Reporting System",
          technologies: "Python, Pandas, PostgreSQL",
          details:
            "Built a reporting workflow that processes structured datasets, generates summaries and stores cleaned information for analysis.",
        },
        {
          name: "REST API Service",
          technologies: "Python, FastAPI, SQL",
          details:
            "Created an API service with request validation, database operations and structured responses for application integration.",
        },
      ],
      education: [
        {
          degree: "Bachelor of Science in Computer Science",
          institution: "Example Institute of Science",
          year: "2020 – 2023",
          details: "Coursework: Python Programming, Algorithms, Databases and Software Development.",
        },
      ],
      certifications: [
        "Python Programming – Sample Certification",
        "Django Web Development – Sample Certification",
      ],
    },
  },

  {
    slug: "data-analyst",
    title: "Data Analyst",
    category: "DATA & ANALYTICS",
    skillsLabel: "SQL · Python · Excel · Power BI",
    template: "minimal",
    templateName: "Data Professional",
    accent: "emerald",
    data: {
      ...sampleContact,
      role: "Data Analyst",
      summary:
        "Data Analyst skilled in collecting, cleaning, analyzing and visualizing data to support business decisions. Familiar with SQL, Python, Excel and Power BI, with an interest in turning complex datasets into clear, actionable insights.",
      skills:
        "SQL, Python, Pandas, NumPy, Microsoft Excel, Power BI, Tableau, Data Cleaning, Data Visualization, Statistics, Reporting, PostgreSQL",
      experience: [
        {
          role: "Data Analyst",
          company: "InsightMetrics Consulting (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Analyzed structured datasets using SQL and Python to identify business trends.\n• Built Power BI dashboards to communicate key performance indicators.\n• Cleaned and validated datasets before reporting.\n• Prepared recurring reports and presented findings to stakeholders.",
        },
        {
          role: "Data Analyst Intern",
          company: "AnalyticsPoint (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Used Excel to organize, filter and analyze business datasets.\n• Wrote SQL queries to extract information from relational databases.\n• Created charts and summary reports for internal teams.\n• Supported data quality checks and documentation.",
        },
      ],
      projects: [
        {
          name: "Retail Sales Analysis",
          technologies: "Python, Pandas, SQL, Power BI",
          details:
            "Analyzed sample retail sales data to identify product performance, revenue patterns and regional trends. Created an interactive dashboard for business reporting.",
        },
        {
          name: "Customer Insights Dashboard",
          technologies: "Excel, SQL, Power BI",
          details:
            "Prepared customer datasets, calculated key metrics and developed visual reports to explore customer segments and purchasing patterns.",
        },
      ],
      education: [
        {
          degree: "Bachelor of Commerce in Business Analytics",
          institution: "Example School of Business",
          year: "2020 – 2023",
          details: "Coursework: Statistics, Business Intelligence, Data Analysis and Financial Reporting.",
        },
      ],
      certifications: [
        "Microsoft Power BI – Sample Certification",
        "SQL for Data Analysis – Sample Certification",
      ],
    },
  },

  {
    slug: "data-scientist",
    title: "Data Scientist",
    category: "DATA & ANALYTICS",
    skillsLabel: "Python · Machine Learning · SQL",
    template: "classic",
    templateName: "Analytical Classic",
    accent: "blue",
    data: {
      ...sampleContact,
      role: "Data Scientist",
      summary:
        "Aspiring Data Scientist with a foundation in statistical analysis, machine learning and data preparation. Experienced with Python, SQL and common machine learning libraries, with an interest in building practical predictive models.",
      skills:
        "Python, SQL, Pandas, NumPy, Scikit-learn, Matplotlib, Seaborn, Machine Learning, Statistics, Data Cleaning, Jupyter, Model Evaluation",
      experience: [
        {
          role: "Junior Data Scientist",
          company: "PredictiveWorks (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Prepared datasets for exploratory data analysis and model development.\n• Built and evaluated machine learning models using Scikit-learn.\n• Used statistical techniques to explore patterns and relationships.\n• Documented model results and presented analytical findings.",
        },
        {
          role: "Data Science Intern",
          company: "ModelBridge Analytics (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Cleaned and transformed datasets using Python and Pandas.\n• Performed exploratory analysis and created visualizations.\n• Assisted with model training and evaluation workflows.\n• Prepared notebooks and technical summaries for project reviews.",
        },
      ],
      projects: [
        {
          name: "Customer Churn Prediction",
          technologies: "Python, Pandas, Scikit-learn",
          details:
            "Created a sample classification workflow to explore customer churn patterns, prepare features and evaluate predictive model performance.",
        },
        {
          name: "Sales Forecasting Model",
          technologies: "Python, NumPy, Matplotlib",
          details:
            "Explored historical sales data and developed a sample forecasting workflow with visualizations and model evaluation.",
        },
      ],
      education: [
        {
          degree: "Master of Science in Data Science",
          institution: "Example University of Technology",
          year: "2022 – 2024",
          details: "Coursework: Machine Learning, Statistical Modeling, Data Mining and Artificial Intelligence.",
        },
      ],
      certifications: [
        "Machine Learning Fundamentals – Sample Certification",
        "Python for Data Science – Sample Certification",
      ],
    },
  },

  {
    slug: "ui-ux-designer",
    title: "UI/UX Designer",
    category: "DESIGN",
    skillsLabel: "Figma · Wireframes · Prototypes",
    template: "modern",
    templateName: "Creative Professional",
    accent: "pink",
    data: {
      ...sampleContact,
      role: "UI/UX Designer",
      summary:
        "UI/UX Designer focused on creating intuitive digital experiences through user research, wireframing, prototyping and visual design. Skilled in Figma and design systems, with an emphasis on usability, accessibility and consistent interfaces.",
      skills:
        "Figma, Wireframing, Prototyping, User Research, UX Design, UI Design, Design Systems, Responsive Design, Usability Testing, Adobe XD, Information Architecture",
      experience: [
        {
          role: "UI/UX Designer",
          company: "StudioForm Creative (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Designed web and mobile interfaces using Figma.\n• Created wireframes, interactive prototypes and user flows.\n• Collaborated with developers to maintain design consistency.\n• Applied usability feedback to improve navigation and interface clarity.",
        },
        {
          role: "Product Design Intern",
          company: "InterfaceWorks (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Assisted in creating user journeys and low-fidelity wireframes.\n• Prepared visual components and design documentation.\n• Participated in design reviews and usability discussions.\n• Updated layouts based on stakeholder feedback.",
        },
      ],
      projects: [
        {
          name: "Mobile Banking App Concept",
          technologies: "Figma, Prototyping, UX Research",
          details:
            "Designed a sample mobile banking experience with account overview, transaction history and navigation flows. Created interactive prototypes to demonstrate key interactions.",
        },
        {
          name: "E-Commerce Website Redesign",
          technologies: "Figma, UI Design, Design Systems",
          details:
            "Redesigned a sample online shopping experience with improved product discovery, navigation and responsive layouts.",
        },
      ],
      education: [
        {
          degree: "Bachelor of Design in Communication Design",
          institution: "Example Design Institute",
          year: "2020 – 2024",
          details: "Coursework: Visual Communication, Interaction Design, Typography and Digital Product Design.",
        },
      ],
      certifications: [
        "Google UX Design – Sample Certification",
        "Figma Interface Design – Sample Certification",
      ],
    },
  },

  {
    slug: "devops-engineer",
    title: "DevOps Engineer",
    category: "CLOUD & INFRASTRUCTURE",
    skillsLabel: "AWS · Docker · CI/CD",
    template: "minimal",
    templateName: "Technical Compact",
    accent: "orange",
    data: {
      ...sampleContact,
      role: "DevOps Engineer",
      summary:
        "DevOps Engineer with practical knowledge of cloud infrastructure, containerization and deployment automation. Familiar with AWS, Docker, Linux and CI/CD pipelines, with a focus on reliable delivery and operational efficiency.",
      skills:
        "AWS, Docker, Kubernetes, Linux, GitHub Actions, Jenkins, CI/CD, Terraform, Bash, Python, Nginx, Monitoring, Git",
      experience: [
        {
          role: "DevOps Engineer",
          company: "InfraPilot Systems (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Maintained deployment pipelines using CI/CD tools.\n• Containerized application services using Docker.\n• Assisted with cloud resource configuration and monitoring.\n• Automated routine operational tasks using shell scripts.",
        },
        {
          role: "Cloud Operations Intern",
          company: "StackRoute Technologies (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Worked with Linux environments and basic server administration.\n• Assisted with application deployment and troubleshooting.\n• Practiced Docker container workflows and Git-based collaboration.\n• Documented infrastructure procedures and deployment steps.",
        },
      ],
      projects: [
        {
          name: "Automated Deployment Pipeline",
          technologies: "GitHub Actions, Docker, AWS",
          details:
            "Created a sample CI/CD workflow to build and package an application container and automate deployment steps.",
        },
        {
          name: "Containerized Web Application",
          technologies: "Docker, Nginx, Linux",
          details:
            "Configured a containerized web application with environment-based configuration and a reverse proxy.",
        },
      ],
      education: [
        {
          degree: "Bachelor of Technology in Computer Engineering",
          institution: "Example Engineering College",
          year: "2020 – 2024",
          details: "Coursework: Operating Systems, Computer Networks, Cloud Computing and Programming.",
        },
      ],
      certifications: [
        "AWS Cloud Practitioner – Sample Certification",
        "Docker Fundamentals – Sample Certification",
      ],
    },
  },

  {
    slug: "cloud-engineer",
    title: "Cloud Engineer",
    category: "CLOUD & INFRASTRUCTURE",
    skillsLabel: "AWS · Azure · Kubernetes",
    template: "classic",
    templateName: "Cloud Professional",
    accent: "cyan",
    data: {
      ...sampleContact,
      role: "Cloud Engineer",
      summary:
        "Cloud Engineer familiar with cloud infrastructure, virtual networking, storage and deployment services. Knowledgeable in AWS and Azure fundamentals, infrastructure automation and cloud security practices.",
      skills:
        "AWS, Microsoft Azure, EC2, S3, IAM, VPC, Azure Virtual Machines, Kubernetes, Docker, Terraform, Linux, Networking, Cloud Security",
      experience: [
        {
          role: "Cloud Engineer",
          company: "SkyGrid Infrastructure (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Assisted in provisioning and maintaining cloud infrastructure.\n• Configured virtual machines, storage and network resources.\n• Applied access management and basic cloud security practices.\n• Monitored infrastructure health and supported troubleshooting.",
        },
        {
          role: "Cloud Support Intern",
          company: "Nimbus Technology Group (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Supported cloud environment setup and configuration.\n• Worked with Linux servers and networking fundamentals.\n• Assisted with resource monitoring and documentation.\n• Practiced infrastructure deployment using cloud learning environments.",
        },
      ],
      projects: [
        {
          name: "Cloud Hosted Web Application",
          technologies: "AWS, EC2, S3, IAM",
          details:
            "Designed a sample cloud deployment architecture using compute, storage and access management services to host a web application.",
        },
        {
          name: "Infrastructure Automation",
          technologies: "Terraform, AWS, Git",
          details:
            "Created sample infrastructure configuration files to provision cloud resources consistently and document deployment settings.",
        },
      ],
      education: [
        {
          degree: "Bachelor of Technology in Information Technology",
          institution: "Example Institute of Technology",
          year: "2020 – 2024",
          details: "Coursework: Cloud Computing, Networking, Information Security and Operating Systems.",
        },
      ],
      certifications: [
        "AWS Solutions Architect – Sample Certification",
        "Microsoft Azure Fundamentals – Sample Certification",
      ],
    },
  },

  {
    slug: "business-analyst",
    title: "Business Analyst",
    category: "BUSINESS",
    skillsLabel: "Requirements · SQL · Reporting",
    template: "classic",
    templateName: "Business Classic",
    accent: "indigo",
    data: {
      ...sampleContact,
      role: "Business Analyst",
      summary:
        "Business Analyst with a foundation in requirements gathering, process analysis and stakeholder communication. Skilled in documenting business requirements, analyzing operational data and translating business needs into actionable project deliverables.",
      skills:
        "Business Analysis, Requirements Gathering, BRD, FRD, SQL, Microsoft Excel, Power BI, Process Mapping, User Stories, Agile, Jira, Stakeholder Management",
      experience: [
        {
          role: "Business Analyst",
          company: "StrategicEdge Consulting (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Gathered and documented business requirements from stakeholders.\n• Prepared user stories, process flows and functional documentation.\n• Analyzed operational data to identify process improvement opportunities.\n• Coordinated with technical teams during requirement clarification and testing.",
        },
        {
          role: "Business Analyst Intern",
          company: "BusinessBridge Solutions (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Assisted with stakeholder interviews and requirement documentation.\n• Prepared Excel reports and summarized business metrics.\n• Supported process mapping and workflow analysis.\n• Participated in Agile meetings and project documentation.",
        },
      ],
      projects: [
        {
          name: "Customer Onboarding Process Analysis",
          technologies: "Excel, Power BI, Process Mapping",
          details:
            "Reviewed a sample onboarding workflow, documented process stages and identified opportunities to simplify handoffs and improve visibility.",
        },
        {
          name: "Business Performance Reporting",
          technologies: "SQL, Excel, Power BI",
          details:
            "Prepared sample business datasets and created a dashboard to track operational metrics and performance trends.",
        },
      ],
      education: [
        {
          degree: "Bachelor of Business Administration",
          institution: "Example School of Management",
          year: "2020 – 2023",
          details: "Coursework: Business Management, Operations, Statistics and Information Systems.",
        },
      ],
      certifications: [
        "Business Analysis Fundamentals – Sample Certification",
        "Agile Project Management – Sample Certification",
      ],
    },
  },

  {
    slug: "digital-marketer",
    title: "Digital Marketer",
    category: "MARKETING",
    skillsLabel: "SEO · Google Ads · Analytics",
    template: "modern",
    templateName: "Marketing Professional",
    accent: "pink",
    data: {
      ...sampleContact,
      role: "Digital Marketer",
      summary:
        "Digital Marketing professional with knowledge of search engine optimization, paid advertising, content strategy and campaign analytics. Focused on improving online visibility, understanding audience behavior and measuring campaign performance.",
      skills:
        "SEO, Google Ads, Meta Ads, Google Analytics, Keyword Research, Content Marketing, Social Media Marketing, Email Marketing, SEM, Campaign Reporting, Canva",
      experience: [
        {
          role: "Digital Marketing Executive",
          company: "GrowthWave Media (Sample Company)",
          duration: "2024 – Present",
          details:
            "• Planned and supported digital marketing campaigns across online channels.\n• Conducted keyword research and optimized website content for search visibility.\n• Monitored campaign performance using analytics tools.\n• Prepared performance reports and identified improvement opportunities.",
        },
        {
          role: "Digital Marketing Intern",
          company: "MarketSpark Agency (Sample Company)",
          duration: "2023 – 2024",
          details:
            "• Assisted with social media content planning and publishing.\n• Supported SEO audits and on-page optimization tasks.\n• Researched competitor activity and audience trends.\n• Prepared campaign summaries and marketing materials.",
        },
      ],
      projects: [
        {
          name: "SEO Content Strategy",
          technologies: "SEO, Keyword Research, Google Analytics",
          details:
            "Developed a sample content plan based on keyword research, search intent and content optimization opportunities.",
        },
        {
          name: "Digital Campaign Performance Report",
          technologies: "Google Ads, Google Analytics, Excel",
          details:
            "Created a sample campaign reporting dashboard to review traffic, engagement and conversion metrics.",
        },
      ],
      education: [
        {
          degree: "Bachelor of Business Administration in Marketing",
          institution: "Example Business College",
          year: "2020 – 2023",
          details: "Coursework: Marketing Strategy, Consumer Behavior, Advertising and Business Communication.",
        },
      ],
      certifications: [
        "Google Analytics – Sample Certification",
        "Search Engine Optimization – Sample Certification",
      ],
    },
  },
];

export function getResumeTemplate(
  slug: string | null | undefined,
): ResumeTemplate | undefined {
  if (!slug) return undefined;

  return resumeTemplates.find((item) => item.slug === slug);
}
