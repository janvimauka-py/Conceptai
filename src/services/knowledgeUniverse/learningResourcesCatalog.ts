export interface LearningResource {
  id: string;
  name: string;
  category: 'platform' | 'youtube';
  subject: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  cost: '100% Free' | 'Free with optional certificate' | 'Free with optional courses' | 'Free & Open Source';
  officialUrl: string;
  tagline: string;
  description: string;
  bestFor: string;
  topRecommendations: string[];
}

export const VERIFIED_PLATFORMS: LearningResource[] = [
  {
    id: 'mit_ocw',
    name: 'MIT OpenCourseWare (MIT OCW)',
    category: 'platform',
    subject: ['Physics', 'Mathematics', 'Computer Science', 'Engineering'],
    difficulty: 'Intermediate',
    cost: '100% Free',
    officialUrl: 'https://ocw.mit.edu',
    tagline: 'Unlocking knowledge from the Massachusetts Institute of Technology.',
    description:
      'MIT OpenCourseWare is a web-based publication of virtually all MIT course content. Offers complete lecture videos, syllabus notes, problem sets, and exams directly taught by world-class MIT professors.',
    bestFor: 'Rigorous university-level mastery of Classical Mechanics, Electromagnetism, Quantum Physics, Algorithms, and Linear Algebra.',
    topRecommendations: [
      'Physics I: Classical Mechanics (8.01)',
      'Physics II: Electricity and Magnetism (8.02)',
      'Linear Algebra (18.06 by Prof. Gilbert Strang)',
      'Introduction to Algorithms (6.006)',
    ],
  },
  {
    id: 'khan_academy',
    name: 'Khan Academy',
    category: 'platform',
    subject: ['Mathematics', 'Physics', 'Computing'],
    difficulty: 'Beginner',
    cost: '100% Free',
    officialUrl: 'https://www.khanacademy.org',
    tagline: 'A free, world-class education for anyone, anywhere.',
    description:
      'Founded by Sal Khan, Khan Academy offers thousands of interactive exercises, step-by-step instructional videos, and personalized learning dashboards covering math from arithmetic through differential calculus and AP Physics.',
    bestFor: 'Building bulletproof foundations from scratch in algebra, trigonometry, calculus, and high school/introductory college physics.',
    topRecommendations: [
      'Precalculus & Differential Calculus',
      'AP Physics 1 & 2',
      'Linear Algebra Basics',
      'Intro to Algorithms',
    ],
  },
  {
    id: 'nptel',
    name: 'NPTEL (IITs & IISc)',
    category: 'platform',
    subject: ['Engineering', 'Computer Science', 'Physics', 'Mathematics'],
    difficulty: 'Intermediate',
    cost: 'Free with optional certificate',
    officialUrl: 'https://nptel.ac.in',
    tagline: 'Curated university courses by premier Indian Institutes of Technology (IITs).',
    description:
      'National Programme on Technology Enhanced Learning (NPTEL) is an initiative by seven Indian Institutes of Technology (IIT Bombay, Delhi, Kanpur, Kharagpur, Madras, Guwahati, Roorkee) and IISc Bangalore providing comprehensive semester-long engineering video lecture series.',
    bestFor: 'In-depth semester curriculum for computer science (Data Structures, Compilers, OS), mechanical and civil engineering, and higher mathematics.',
    topRecommendations: [
      'Data Structures & Algorithms by IIT Kharagpur',
      'Quantum Mechanics by IIT Madras',
      'Computer Architecture by IIT Delhi',
      'Advanced Engineering Mathematics by IIT Roorkee',
    ],
  },
  {
    id: 'openstax',
    name: 'OpenStax (Rice University)',
    category: 'platform',
    subject: ['Physics', 'Mathematics', 'Chemistry', 'Biology'],
    difficulty: 'Beginner',
    cost: '100% Free',
    officialUrl: 'https://openstax.org',
    tagline: 'Peer-reviewed, openly licensed college textbooks.',
    description:
      'Based at Rice University, OpenStax publishes 100% free, peer-reviewed, high-quality college textbooks with complete problem sets, solution guides, and digital reading experiences.',
    bestFor: 'Reading structured, comprehensive textbook chapters for College Physics, Calculus Volumes 1-3, and University Physics.',
    topRecommendations: [
      'University Physics Volumes 1, 2, and 3',
      'Calculus Volumes 1, 2, and 3',
      'College Algebra & Trigonometry',
    ],
  },
  {
    id: 'feynman_lectures',
    name: 'The Feynman Lectures on Physics',
    category: 'platform',
    subject: ['Physics'],
    difficulty: 'Intermediate',
    cost: '100% Free',
    officialUrl: 'https://www.feynmanlectures.caltech.edu',
    tagline: 'Caltech’s official online publication of Richard Feynman’s legendary lectures.',
    description:
      'Co-published by Caltech and the Feynman Lectures website, this is the definitive, beautifully formatted HTML5 edition of the three legendary volumes of physics delivered by Nobel laureate Richard Feynman at the California Institute of Technology.',
    bestFor: 'Gaining unparalleled physical intuition and profound insight into the beauty and interconnectedness of physics.',
    topRecommendations: [
      'Volume I: Mainly Mechanics, Radiation, and Heat',
      'Volume II: Mainly Electromagnetism and Matter',
      'Volume III: Quantum Mechanics',
    ],
  },
  {
    id: 'harvard_cs50',
    name: 'Harvard CS50',
    category: 'platform',
    subject: ['Computer Science', 'Programming'],
    difficulty: 'Beginner',
    cost: '100% Free',
    officialUrl: 'https://cs50.harvard.edu',
    tagline: 'Harvard University’s world-renowned introduction to computer science.',
    description:
      'Led by Prof. David J. Malan, CS50 is an entry-level course teaching students how to think algorithmically and solve problems efficiently using C, Python, SQL, HTML/CSS, and JavaScript.',
    bestFor: 'Anyone learning computer science and C programming for the first time with high production value and engaging real-world problem sets.',
    topRecommendations: [
      'CS50x: Introduction to Computer Science',
      'CS50P: Programming with Python',
      'CS50W: Web Programming with Python and JavaScript',
    ],
  },
  {
    id: 'freecodecamp',
    name: 'freeCodeCamp',
    category: 'platform',
    subject: ['Computer Science', 'Programming', 'Web Development'],
    difficulty: 'Beginner',
    cost: '100% Free',
    officialUrl: 'https://www.freecodecamp.org',
    tagline: 'Learn to code with thousands of interactive coding challenges and projects.',
    description:
      'A non-profit community that has helped millions master coding through interactive coding environments, full-length video courses on YouTube, and real-world certification projects.',
    bestFor: 'Practical programming practice, full courses in C, C++, Python, JavaScript, and data structures.',
    topRecommendations: [
      'C Programming Full Course for Beginners (4 hours)',
      'C++ Full Course: 31 Hours from Zero to Hero',
      'Data Structures & Algorithms Course',
    ],
  },
  {
    id: 'learncpp',
    name: 'LearnCpp.com',
    category: 'platform',
    subject: ['Programming', 'Computer Science'],
    difficulty: 'All Levels',
    cost: '100% Free',
    officialUrl: 'https://www.learncpp.com',
    tagline: 'The gold-standard free comprehensive tutorial website for modern C++.',
    description:
      'Widely regarded as the single most comprehensive, up-to-date, and accurate guide to C++ in existence, continuously updated to include C++11, C++14, C++17, and C++20 standards.',
    bestFor: 'Mastering modern C++, pointers, memory management, object-oriented programming, templates, and best coding practices.',
    topRecommendations: [
      'Chapter 1-3: C++ Basics and Functions',
      'Chapter 9: Compound Types (Pointers & References)',
      'Chapter 12-14: Classes and Object-Oriented Programming',
      'Chapter 17: Inheritance and Virtual Functions',
    ],
  },
  {
    id: 'geeksforgeeks',
    name: 'GeeksforGeeks (GFG)',
    category: 'platform',
    subject: ['Computer Science', 'Programming', 'Algorithms'],
    difficulty: 'All Levels',
    cost: 'Free with optional courses',
    officialUrl: 'https://www.geeksforgeeks.org',
    tagline: 'A computer science portal for geeks with millions of articles and code examples.',
    description:
      'Provides code examples, algorithm breakdowns, interview question archives, and language references across C, C++, Java, Python, Operating Systems, DBMS, and Computer Networks.',
    bestFor: 'Quick reference for syntax, standard library functions, algorithm implementations, and interview problem practice.',
    topRecommendations: [
      'Complete DSA Roadmap & Implementations in C/C++',
      'Operating Systems & DBMS Core Subject Guides',
      'C & C++ Standard Library Reference Guides',
    ],
  },
];

export const VERIFIED_YOUTUBE_CHANNELS: LearningResource[] = [
  {
    id: 'yt_3blue1brown',
    name: '3Blue1Brown (Grant Sanderson)',
    category: 'youtube',
    subject: ['Mathematics', 'Physics', 'Computer Science'],
    difficulty: 'All Levels',
    cost: '100% Free',
    officialUrl: 'https://www.youtube.com/c/3blue1brown',
    tagline: 'Animated visual mathematics that makes difficult concepts click instantly.',
    description:
      'Created by Grant Sanderson using the custom open-source Python library Manim, 3Blue1Brown provides stunning animated visual explanations of linear algebra, calculus, neural networks, and quantum mechanics.',
    bestFor: 'Building geometric and visual intuition for eigenvalues, derivatives, Fourier transforms, and neural networks.',
    topRecommendations: [
      'Essence of Linear Algebra Series (16 episodes)',
      'Essence of Calculus Series (12 episodes)',
      'Neural Networks & Backpropagation Visualized',
      'Fourier Transform: What is it and how does it work?',
    ],
  },
  {
    id: 'yt_veritasium',
    name: 'Veritasium (Derek Muller)',
    category: 'youtube',
    subject: ['Physics', 'Science', 'Mathematics'],
    difficulty: 'All Levels',
    cost: '100% Free',
    officialUrl: 'https://www.youtube.com/@veritasium',
    tagline: 'An element of truth: thought-provoking science experiments and deep investigations.',
    description:
      'Dr. Derek Muller explores scientific paradoxes, physics experiments, counterintuitive mathematical theorems, and cutting-edge engineering through on-location demonstrations.',
    bestFor: 'Understanding counterintuitive physics: electricity propagation, Gödel’s Incompleteness, quantum entanglement, and the speed of light.',
    topRecommendations: [
      'The Big Misconception About Electricity',
      'How Quantum Entanglement Actually Works',
      'Why Turbines Can Drive Faster Than the Wind Powering Them',
      'Noether’s Theorem: The Most Beautiful Idea in Physics',
    ],
  },
  {
    id: 'yt_pbs_spacetime',
    name: 'PBS Space Time (Matt O’Dowd)',
    category: 'youtube',
    subject: ['Physics', 'Cosmology', 'Quantum Mechanics'],
    difficulty: 'Intermediate',
    cost: '100% Free',
    officialUrl: 'https://www.youtube.com/@pbsspacetime',
    tagline: 'Explores the outer reaches of space, the craziness of quantum mechanics, and the nature of time.',
    description:
      'Hosted by astrophysicist Dr. Matt O’Dowd, PBS Space Time dives into university-level physics concepts without dumbing them down: General Relativity, Quantum Field Theory, Black Holes, and Spacetime Geometry.',
    bestFor: 'Deep academic dives into relativity, quantum mechanics, the Higgs field, and black hole physics.',
    topRecommendations: [
      'General Relativity & Spacetime Curvature Series',
      'Quantum Field Theory & The Vacuum',
      'What Happens at the Event Horizon?',
      'Is Spacetime an Illusion?',
    ],
  },
  {
    id: 'yt_walter_lewin',
    name: 'Walter Lewin (Lectures)',
    category: 'youtube',
    subject: ['Physics'],
    difficulty: 'All Levels',
    cost: '100% Free',
    officialUrl: 'https://www.youtube.com/@LecturesbyWalterLewin.theywill',
    tagline: 'For the love of physics: legendary MIT physics demonstrations with passion.',
    description:
      'Former MIT professor Dr. Walter Lewin is world-famous for making physics unforgettable through daring live demonstrations (swinging from a wrecking ball pendulum, electric shocks, rainbow experiments).',
    bestFor: 'Experiencing classical mechanics, electromagnetism, and waves through visceral, mathematically grounded physical demonstrations.',
    topRecommendations: [
      '8.01 Physics I: Classical Mechanics (Complete 35 Lectures)',
      '8.02 Physics II: Electricity and Magnetism (Complete 36 Lectures)',
      '8.03 Physics III: Vibrations and Waves',
    ],
  },
  {
    id: 'yt_kurzgesagt',
    name: 'Kurzgesagt – In a Nutshell',
    category: 'youtube',
    subject: ['Science', 'Physics', 'Biology'],
    difficulty: 'Beginner',
    cost: '100% Free',
    officialUrl: 'https://www.youtube.com/@kurzgesagt',
    tagline: 'Videos explaining things with optimistic nihilism and brilliant animation.',
    description:
      'Munich-based studio creating peer-reviewed, meticulously researched animated videos on nuclear fusion, black holes, the immune system, and cosmic questions.',
    bestFor: 'High-level conceptual overviews and visual excitement for black holes, nuclear energy, and astrophysics.',
    topRecommendations: [
      'The Ultimate Limits of Humanity: Kardashev Scale',
      'True Monster Black Holes: Size Comparison',
      'How Nuclear Energy Works and Is It Safe?',
    ],
  },
  {
    id: 'yt_abdul_bari',
    name: 'Abdul Bari (Algorithms)',
    category: 'youtube',
    subject: ['Computer Science', 'Algorithms', 'Data Structures'],
    difficulty: 'All Levels',
    cost: '100% Free',
    officialUrl: 'https://www.youtube.com/@abdul_bari',
    tagline: 'The undisputed master of whiteboard algorithm explanations.',
    description:
      'Abdul Bari is revered worldwide by university students and software engineers for crystal-clear whiteboard walkthroughs of Data Structures, Dynamic Programming, Graph Algorithms, and Greedy Approaches.',
    bestFor: 'Understanding how complex algorithms work step-by-step: Dynamic Programming (0/1 Knapsack, LCS), Dijkstra, Bellman-Ford, and QuickSort.',
    topRecommendations: [
      'Algorithms Playlist (Complete Masterclass)',
      'Dynamic Programming: 0/1 Knapsack Problem',
      'Dijkstra’s Algorithm on Graph',
      'Divide and Conquer: QuickSort & MergeSort',
    ],
  },
  {
    id: 'yt_jennys_lectures',
    name: 'Jenny’s Lectures CS / IT',
    category: 'youtube',
    subject: ['Computer Science', 'Programming', 'C Language', 'DSA'],
    difficulty: 'Beginner',
    cost: '100% Free',
    officialUrl: 'https://www.youtube.com/@JennyslecturesCSIT',
    tagline: 'Crystal-clear foundational computer engineering lectures from zero.',
    description:
      'Jenny delivers step-by-step whiteboard and handwritten tutorials on C Programming, Data Structures, Operating Systems, and Design and Analysis of Algorithms (DAA).',
    bestFor: 'Beginners building rock-solid foundations in C programming, pointers, linked lists, trees, and operating systems.',
    topRecommendations: [
      'C Programming Full Course for Beginners',
      'Data Structures & Algorithms Course (Linked Lists, Stacks, Trees)',
      'Operating Systems Complete Playlist',
    ],
  },
  {
    id: 'yt_codewithharry',
    name: 'CodeWithHarry (Haris Khan)',
    category: 'youtube',
    subject: ['Programming', 'Computer Science', 'Web Development'],
    difficulty: 'Beginner',
    cost: '100% Free',
    officialUrl: 'https://www.youtube.com/@CodeWithHarry',
    tagline: 'Comprehensive, student-friendly programming courses in Hindi and English.',
    description:
      'Haris Khan (IIT Kharagpur alumnus) provides complete, project-based video courses on C, C++, Python, Web Development, and DSA with comprehensive notes and cheat sheets.',
    bestFor: 'Learning C, C++, and DSA from scratch with relatable, accessible, and thorough explanations.',
    topRecommendations: [
      'C Language Complete Course with Notes (One Shot & Playlist)',
      'C++ Full Course for Beginners (with DSA)',
      '100 Days of Code Challenge',
    ],
  },
  {
    id: 'yt_professor_leonard',
    name: 'Professor Leonard',
    category: 'youtube',
    subject: ['Mathematics'],
    difficulty: 'All Levels',
    cost: '100% Free',
    officialUrl: 'https://www.youtube.com/@ProfessorLeonard',
    tagline: 'Full university classroom lectures making calculus feel straightforward.',
    description:
      'Full-length classroom recorded lectures covering College Algebra, Calculus 1 (Differential), Calculus 2 (Integral & Series), and Calculus 3 (Multivariable Vector Calculus).',
    bestFor: 'Anyone wanting complete, authentic, engaging university-length math lectures that leave zero gaps in knowledge.',
    topRecommendations: [
      'Calculus 1 (Limits, Derivatives, Integrals)',
      'Calculus 2 (Techniques of Integration, Infinite Sequences & Series)',
      'Calculus 3 (Multivariable Calculus & Vector Fields)',
    ],
  },
  {
    id: 'yt_numberphile',
    name: 'Numberphile (Brady Haran)',
    category: 'youtube',
    subject: ['Mathematics'],
    difficulty: 'All Levels',
    cost: '100% Free',
    officialUrl: 'https://www.youtube.com/@numberphile',
    tagline: 'Videos about numbers and mathematics by leading mathematicians.',
    description:
      'Brady Haran interviews world-renowned mathematicians on brown butcher paper, exploring fascinating prime number conjectures, infinity paradoxes, topology, and Euler’s equations.',
    bestFor: 'Inspiring a love of pure mathematics, number theory, primes, and bizarre mathematical curiosities.',
    topRecommendations: [
      'The Riemann Hypothesis Explained',
      'Why Pi is Irrational (Proof)',
      'Graham’s Number: How Big Is It?',
      'Euler’s Identity and the Magic of e^(i*pi)',
    ],
  },
];
