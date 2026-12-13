export const DEFAULT_PORTFOLIO_DATA = {
  version: 7,
  updatedAt: '2026-12-12T00:00:00.000Z',
  profile: {
    name: 'Chandra Mouli K A',
    headline:
      'Computer Science Engineering Student | Local-First Systems, Backend & CAD Builder',
    location: 'Bengaluru, Karnataka, India',
    personalEmail: 'lathish2020m@gmail.com',
    academicEmail: 'mchandrabtech25@stu.alliance.edu.in',
    githubUrl: 'https://github.com/chandramouli2020m',
    linkedinUrl: 'https://www.linkedin.com/in/chandra-mouli-k-a-680942357/',
    summary:
      'B.Tech undergraduate in Computer Science and Engineering (Class of 2029) at Alliance School of Advanced Computing, Alliance University, focusing on local-first software architecture, distributed systems fundamentals, cryptographic security, backend engineering, and aerodynamic hardware design. Bridging computer science fundamentals—such as graph algorithms, priority scheduling, and object-oriented architectures—with structural 3D CAD engineering and prototyping.',
    photoUrl: '',
    photoFraming: {
      zoom: 1,
      offsetX: 50,
      offsetY: 50,
    },
    resumePdfUrl: '',
    resumePdfName: '',
  },
  sectionTitles: {
    education: 'Education',
    coursework: 'Verified Coursework & Certifications',
    projects: 'Projects & Hackathon Initiatives',
    technicalStack: 'Technical Stack',
  },
  sectionOrder: ['education', 'coursework', 'projects', 'technical-stack'],
  technicalStack: [
    {
      id: 'stack-languages',
      category: 'Languages',
      items: ['Python', 'Java', 'C++', 'C', 'MATLAB'],
    },
    {
      id: 'stack-frameworks',
      category: 'Frameworks',
      items: [
        'FastAPI',
        'Uvicorn',
        'Jetpack Compose',
        'React (Vite)',
        'Node.js',
        'Express',
        'JDBC',
        'Servlets',
        'JSP',
      ],
    },
    {
      id: 'stack-databases',
      category: 'Databases & Analytics',
      items: ['MySQL'],
    },
    {
      id: 'stack-cad',
      category: 'CAD & 3D Modeling',
      items: ['Autodesk Inventor (Shape Optimization)', 'Blender'],
    },
  ],
  projects: [
    {
      id: 'proj-network-routing',
      title: 'Optimal Network Routing Model',
      timeline: 'Sep – Oct 2026',
      category: 'Systems & Algorithms',
      imageUrl: '/projects/optimal-network-routing.jpg',
      imageAlt: 'Optimal Network Routing Model topology visualization',
      blueprintKind: 'graph',
      githubUrl: 'https://github.com/chandramouli2020m',
      showGithubIcon: true,
      deployUrl: '',
      showDeployIcon: false,
      tags: ['MATLAB', "Dijkstra's Algorithm", 'Network Simulation'],
      overview:
        "Graph-based network routing simulation in MATLAB implementing Dijkstra's shortest-path algorithm across interconnected network topologies with dynamic link-failure testing to evaluate path recalculation and routing efficiency when network edges drop.",
      theory:
        'Single-Source Shortest Path (SSSP) optimization, greedy edge relaxation using priority queues, topological graph representations, and fault-tolerant network convergence analysis under dynamic link outages.',
      practicalUse:
        'Demonstrates packet-switched routing resilience and recovery behavior in telecommunications and distributed infrastructures when nodes or transmission links suffer physical or logical failure.',
    },
    {
      id: 'proj-ev-charging',
      title: 'Intelligent EV Charging Slot Assignment Engine',
      timeline: 'Oct 2026',
      category: 'Systems & Algorithms',
      imageUrl: '/projects/ev-charging-scheduler.jpg',
      imageAlt: 'Intelligent EV Charging Slot Assignment Engine station',
      blueprintKind: 'scheduler',
      githubUrl: 'https://github.com/chandramouli2020m',
      showGithubIcon: true,
      deployUrl: '',
      showDeployIcon: false,
      tags: ['C++', 'Priority Scheduling', 'State Machine'],
      overview:
        'C++ scheduling engine that dynamically allocates electric vehicle charging slots based on vehicle priority classification (emergency, commercial, and standard fleets) combined with real-time battery state-of-charge (SoC) levels.',
      theory:
        'Multi-criteria priority queue scheduling, starvation-aware resource allocation, deterministic state-machine transitions, and queue preemption algorithms implemented in C++.',
      practicalUse:
        'Prevents charging station bottlenecks by guaranteeing priority access for critical service vehicles while optimizing slot utilization across standard consumer vehicles.',
    },
    {
      id: 'proj-payroll-system',
      title: 'Payroll Processing System',
      timeline: 'Oct 2026',
      category: 'Web & Security',
      imageUrl: '/projects/payroll-processing-system.jpg',
      imageAlt: 'Payroll Processing System web interface',
      blueprintKind: 'mvc',
      githubUrl: 'https://github.com/chandramouli2020m',
      showGithubIcon: true,
      deployUrl: '',
      showDeployIcon: false,
      tags: ['Java', 'MySQL', 'MVC', 'JDBC', 'Servlets', 'JSP'],
      overview:
        'Full-stack enterprise web application built using Java and MySQL following the Model-View-Controller (MVC) architectural pattern with JDBC, Servlets, and JSP for persistent employee payroll, tax, and allowance computations.',
      theory:
        'MVC separation of concerns, relational schema normalization, ACID-compliant SQL transaction management, and server-side request-response lifecycles.',
      practicalUse:
        'Automates organizational salary computation, statutory deductions, and persistent financial record-keeping within a maintainable, transactional relational backend.',
    },
    {
      id: 'proj-sih-document-screening',
      title:
        'AI-Based Fake Identity & Document Screening System — Smart India Hackathon 2026',
      timeline: 'Sep 2026',
      category: 'Web & Security',
      imageUrl: '/projects/ai-identity-screening.jpg',
      imageAlt: 'AI-Based Fake Identity and Document Screening System',
      blueprintKind: 'pipeline',
      githubUrl: 'https://github.com/chandramouli2020m',
      showGithubIcon: true,
      deployUrl: '',
      showDeployIcon: false,
      tags: ['SIH26188', 'Idea ID: 163136', 'Systems Architecture'],
      overview:
        'Systems architecture proposal (Idea ID: 163136, Problem Statement: SIH26188) for an automated document screening pipeline to detect forged, altered, or tampered identity credentials and certificates.',
      theory:
        'Multi-stage document integrity verification, structural and visual anomaly screening pipelines, credential authenticity validation, and adversarial spoofing threat modeling.',
      practicalUse:
        'Strengthens digital identity verification workflows, mitigates credential fraud during automated onboarding and public-service authentication, and reduces manual compliance review overhead.',
    },
    {
      id: 'proj-fpv-drone',
      title: 'Stretched-X Carbon Fiber FPV Drone Airframe',
      timeline: 'Nov 2026',
      category: 'CAD & Research',
      imageUrl: '/projects/stretched-x-fpv-drone.jpg',
      imageAlt: 'Stretched-X Carbon Fiber FPV Drone Airframe render',
      blueprintKind: 'airframe',
      githubUrl: 'https://github.com/chandramouli2020m',
      showGithubIcon: true,
      deployUrl: '',
      showDeployIcon: false,
      tags: ['Autodesk Inventor', 'FEA Topology Optimization', 'Aerodynamics'],
      overview:
        'Custom stretched-X racing drone airframe modeled in Autodesk Inventor featuring toroidal duct propeller guards and an aerodynamic F1-style S-duct nose intake for onboard electronics cooling.',
      theory:
        'Finite Element Analysis (FEA) load-path topology optimization, boundary-layer aerodynamic ducting, tip-vortex drag and acoustic suppression, and structural stiffness-to-mass ratio optimization.',
      practicalUse:
        'Increases airframe crash resilience, reduces tip-vortex efficiency losses, and directs high-velocity cooling airflow over internal flight electronics during high-G maneuvers.',
    },
    {
      id: 'proj-technosols',
      title: 'Urban Waste for Urban Soil (Technosols) — STHIRA 2026 Finalist',
      timeline: 'Oct 2026',
      category: 'CAD & Research',
      imageUrl: '/projects/urban-waste-technosols.jpg',
      imageAlt: 'Urban Waste for Urban Soil Technosols research samples',
      blueprintKind: 'sustainability',
      githubUrl: 'https://github.com/chandramouli2020m',
      showGithubIcon: true,
      deployUrl: '',
      showDeployIcon: false,
      tags: ['Technosols', 'STHIRA 2026 Finalist', 'Sustainability'],
      overview:
        'Applied sustainability research project co-developed with teammate Shreyas M H (Team URBAN WASTE AS URBAN SOIL), formulating engineered Technosol substrates from urban waste streams and advancing through semi-finals to the in-person Finale at the Bangalore International Centre, Domlur.',
      theory:
        'Pedogenic soil engineering (Technosols), circular material recovery, organic-inorganic substrate stabilization, and empirical soil composition modeling.',
      practicalUse:
        'Converts urban solid waste streams into fertile engineered soil mediums, mitigating landfill accumulation while supporting urban greening and land reclamation.',
    },
  ],
  education: [
    {
      id: 'edu-btech',
      degree: 'B.Tech in Computer Science and Engineering',
      institution:
        'Alliance School of Advanced Computing, Alliance University, Bengaluru',
      period: '2025 – 2029 (Expected)',
      details: 'CGPA: 8.5 / 10.0 | Semester I SGPA: 8.0, Semester II SGPA: 9.0',
    },
    {
      id: 'edu-puc',
      degree: 'Class 12 (Pre-University Course — PUC)',
      institution: 'St. Francis Composite PU College, Bengaluru',
      period: '2023 – 2025',
      details: '',
    },
  ],
  courseworkGroups: [
    {
      id: 'cw-core-cs',
      title: 'Core Computer Science & Mathematics Coursework',
      items: [
        {
          id: 'cw-discrete-math',
          title: 'Discrete Math for Computer Science – Algorithms & Recursion',
          provider: 'The Hong Kong University of Science and Technology',
          summary: '',
        },
        {
          id: 'cw-data-structures',
          title: 'Data Structures [E1CSA25479]',
          provider: 'Alliance University',
          summary: '',
        },
        {
          id: 'cw-oop-java',
          title: 'Object Oriented Programming in Java',
          provider: 'University of California San Diego',
          summary: '',
        },
      ],
    },
    {
      id: 'cw-security-distributed',
      title: 'Information Security & Distributed Systems (Coursera — Completed)',
      items: [
        {
          id: 'cw-crypto-1',
          title: 'Cryptography I',
          provider: 'Stanford University (Prof. Dan Boneh)',
          summary:
            'Stream/block ciphers (AES, DES), MACs, authenticated encryption, Diffie-Hellman key exchange, and RSA/ElGamal public-key cryptography.',
        },
        {
          id: 'cw-cloud-1',
          title: 'Cloud Computing Concepts, Part 1',
          provider:
            'University of Illinois Urbana-Champaign (Prof. Indranil Gupta)',
          summary:
            'MapReduce, gossip protocols, failure detectors, P2P/DHTs, key-value stores, CAP theorem, logical clocks, and Paxos consensus with C++ programming assignments.',
        },
      ],
    },
    {
      id: 'cw-hardware-semi',
      title: 'Hardware & Semiconductor Foundations (Coursera)',
      items: [
        {
          id: 'cw-arduino',
          title: 'Interfacing with the Arduino',
          provider: 'University of California, Irvine',
          summary: '',
        },
        {
          id: 'cw-rpi',
          title:
            'The Raspberry Pi Platform and Python Programming for the Raspberry Pi',
          provider: 'University of California, Irvine',
          summary: '',
        },
        {
          id: 'cw-semi',
          title: 'Fundamentals of Semiconductor Characterization',
          provider: 'Arizona State University',
          summary: '',
        },
      ],
    },
  ],
  customSections: [],
};
