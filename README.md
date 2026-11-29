# ConceptAI — Understand. Visualize. Master.

ConceptAI is a premium-quality, AI-powered interactive learning platform designed to help students and engineers master difficult logical, mathematical, computer science, AI/ML, programming, and engineering concepts through interactive 3D visualizations, AI-generated storyboards, practical experiments, and reasoning challenges.

---

## 🌟 Key Features

### 1. Home Dashboard & AI Learning Input
- **Large Educational Prompt Field:** Accept natural questions such as *"How does recursion work?"*, *"Why do we use binary search?"*, *"How does a neural network learn?"*, and *"Why does deadlock occur?"*.
- **Polite Heuristic Filter:** Automatically accepts academic, technical, mathematical, and reasoning inquiries while filtering out non-educational prompts.
- **3-Slide "How It Works" Carousel:** Fluid carousel illustrating the three steps: **Ask**, **Visualize**, and **Master**.
- **Daily Challenges:** Seeded by calendar date and user session — persists without random resets upon page refresh.
- **Personalized Recommendations:** Dynamically generated based on user attempt accuracy and weak topics.

### 2. Logic Arena (Reasoning Playground)
Features genuine, deterministic interactive mechanics:
- **Night Bridge Crossing (3D):** 4 animated characters with speeds (1, 2, 5, 10 min) + 1 flashlight. Bridge holds max 2 people. Full Undo, Reset, Hint, and time validation (≤ 17 min).
- **Water Jug Riddle (3D):** 2 transparent 3D containers (5L and 3L) with animated water shader volumes. Target: exactly 4L in 5L jug.
- **Switch & Bulb Puzzle (3D):** 3 outside switches with thermal simulation. One inspection trip inside the closed room to deduce the controlling switch.
- **3D Cube Rotation:** Freely manipulatable 3D cube with numbered faces to inspect opposite/adjacent geometry and net unfoldings.
- **Ascending 3D Number Blocks:** Spatial sequence blocks with height proportional to values, test deductions, and mathematical formula explanations.
- **AI Question Generator:** Integration with Grok / xAI API to produce original reasoning questions across 6 categories with adaptive difficulty and Zod validation.

### 3. 3D Learn (Technical Learning Studio)
Comprehensive curriculum across 5 technical disciplines:
1. **Computer Science:** Operating Systems (Deadlocks, Scheduling), DBMS (B+ Trees, Transactions), Computer Networks (URL journey, 3-Way Handshake), Compilers (Lexing to AST).
2. **Data Structures & Algorithms:** Arrays, Linked Lists, Stacks & Queues, Trees & Graphs, Binary Search, Sorting Algorithms, Recursion Call Stacks.
3. **Artificial Intelligence & Machine Learning:** Neural Networks, Backpropagation, Gradient Descent, Decision Trees, Transformers, Overfitting/Underfitting.
4. **Programming:** C/C++ Pointers, Memory Management (Stack vs Heap), Functions, Loops.
5. **Electronics and Engineering:** Diodes, Transistors, Transformers, Electric Motors, Semiconductors.

Each concept provides all 7 required educational elements:
1. Simple intuitive explanation
2. Detailed technical analysis
3. Interactive 3D visualization
4. Synchronized SpeechSynthesis narration
5. Interactive experiment guide
6. Knowledge-check quiz
7. Real-world engineering application

### 4. 3D Storyboard & Rendering Engine
- **Fixed Declarative Renderer:** Three.js + React Three Fiber + Drei.
- **Zod Schema Validation:** Validates scene count (4–6 scenes), durations (6–12s), camera choreography (orbit, zoom_in, pan, static), object coordinates, and action primitives (move, glow, split, scale, fade_in, rotate).
- **Camera-Facing Billboard Labels:** High-contrast text badges that stay readable and face the camera from all angles.
- **4 Visual Styles:** Cartoon (default), Minimal, Chalkboard, Realistic.
- **Safety First:** Zero execution of arbitrary AI-generated code.

### 5. My Progress & Real Analytics
- **Genuine Database Tracking:** Total questions attempted, correct answers, accuracy percentage, average solving time, current streak, category breakdowns, and difficulty metrics.
- **Weak & Strong Topics:** Automatically tags topics with <60% accuracy as weak and ≥75% as strong.
- **Customizable Daily Goals:** Configurable targets for daily logic puzzles, technical concepts, and 3D lessons.
- **Mistake Log:** Detailed record of incorrect moves and explanations for targeted review.

### 6. Narration & Video Export
- **SpeechSynthesis Integration:** Synchronizes narration with active scene progression and audio controls.
- **WebM Visual Export:** HTML5 Canvas `captureStream()` + `MediaRecorder` export with transparent UI notification stating visual-only capture.

---

## 🛠️ Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS
- **3D Graphics:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Animations:** Framer Motion, canvas-confetti
- **Validation:** Zod
- **Backend API:** Node.js, Express, tsx
- **AI Engine:** Grok API (`xai-beta`) via secure backend proxy
- **Database & Auth:** Supabase (PostgreSQL with Row Level Security) + Guest Local Storage fallback

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your `GROK_API_KEY`, and optionally `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. (If left empty, the application seamlessly runs in resilient local storage guest mode).

### 3. Start the Development Servers
In one terminal, start the secure backend proxy:
```bash
npm run server
```

In another terminal, start the frontend Vite server:
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for Production
```bash
npm run build
```
