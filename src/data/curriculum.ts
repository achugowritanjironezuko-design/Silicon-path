import {
  CareerRoleGuide,
  GlossaryTerm,
  GradeLevel,
  GradeProfile,
  Lesson,
  SimulationId,
  TrackId,
} from '../types';

export interface TrackMeta {
  id: TrackId;
  label: string;
  shortLabel: string;
  description: string;
}

export const TRACKS: TrackMeta[] = [
  {
    id: 'math-physics',
    label: 'Math & Physics',
    shortLabel: 'Math',
    description: 'Coordinates, vectors, dot products, linear algebra, electromagnetism, and optics.',
  },
  {
    id: 'graphics',
    label: 'Graphics & Ray Tracing',
    shortLabel: 'Graphics',
    description: 'Pixels, shaders, rasterization, triangle meshes, BVH trees, and real-time light transport.',
  },
  {
    id: 'parallel-cuda',
    label: 'Parallel Systems & CUDA',
    shortLabel: 'CUDA',
    description: 'Splitting massive workloads across thousands of threads, warps, blocks, and shared memory.',
  },
  {
    id: 'ai-tensor',
    label: 'AI & Tensor Compute',
    shortLabel: 'AI Compute',
    description: 'Matrix multiplication, mixed precision, quantization, and low-latency inference kernels.',
  },
  {
    id: 'robotics-hardware',
    label: 'Robotics & Silicon',
    shortLabel: 'Silicon',
    description: 'Logic gates, CMOS transistors, Verilog RTL, HBM memory hierarchy, LIDAR, and Jetson robotics.',
  },
];

export const TRACK_LABEL_MAP: Record<TrackId, string> = TRACKS.reduce(
  (acc, item) => ({ ...acc, [item.id]: item.label }),
  {} as Record<TrackId, string>,
);

export const SIMULATION_LABELS: Record<
  SimulationId,
  { title: string; subtitle: string; grades: string; roleNote: string }
> = {
  parallelism: {
    title: 'CPU vs. GPU Race',
    subtitle: 'Compare serial cores against massively parallel pixel shading waves.',
    grades: 'Grades 5–6',
    roleNote: 'Hardware: core count & clock trade-offs · Software: parallel workload scaling',
  },
  raytracing: {
    title: 'Ray Tracer Chamber',
    subtitle: 'Inspect incident rays, surface normals, reflection vectors, and shadow hits.',
    grades: 'Grades 7–9',
    roleNote: 'Hardware: RT core ray-box math · Software: vector reflection & shader lighting',
  },
  'cuda-matrix': {
    title: 'CUDA Matrix Kernel',
    subtitle: 'Step through warp-level thread blocks computing C = A × B.',
    grades: 'Grades 10–11',
    roleNote: 'Hardware: SM shared memory & Tensor Cores · Software: CUDA grid & block indexing',
  },
  robotics: {
    title: 'LIDAR Path Planner',
    subtitle: 'Draw obstacles and watch an autonomous rover scan and route in real time.',
    grades: 'Grades 8 & 12',
    roleNote: 'Hardware: LIDAR time-of-flight sensors · Software: A* heuristic path planning',
  },
  'vlsi-floorplan': {
    title: 'VLSI Chip Floorplanner',
    subtitle: 'Place ALUs, Tensor Cores, L2 caches, and HBM memory controllers on a GPU silicon die.',
    grades: 'Grades 10–12',
    roleNote: 'Hardware: die area, thermal hotspots & timing closure · Software: memory locality impact',
  },
};

export const GRADE_PROFILES: GradeProfile[] = [
  {
    grade: 5,
    stageLabel: 'Elementary Foundation',
    title: 'Pixels, Switches & Grids',
    focus: 'Turn multiplication, coordinates, and simple circuits into images and logical machine decisions.',
    mathMilestone: 'X/Y coordinates, area grids, factors, place value',
    hardwareFocus: 'How switches (0 and 1), AND/OR gates, and voltage build simple decision circuits.',
    softwareFocus: 'How screens store RGB color grids and follow step-by-step coordinate instructions.',
    schoolCourses: ['5th Grade Math (Fractions & Grids)', 'Intro Science Circuits', 'Typing & Block Logic'],
    hardwareProject: 'Paper or Snap-Circuits AND/OR Door Alarm',
    softwareProject: '16×16 RGB Pixel Painter Grid',
    booksAndTools: [
      { title: 'Scratch (MIT)', kind: 'Tool', note: 'Practice loops, coordinates, and events visually.' },
      { title: 'Turing Tumble / Logic Puzzles', kind: 'Tool', note: 'Hands-on mechanical binary switches.' },
      { title: 'Lauren Ipsum by Carlos Bueno', kind: 'Book', note: 'Storybook introduction to computer science thinking.' },
    ],
    capstoneProject: '16×16 RGB Pixel Painter + Binary Switch Table',
    recommendedSim: 'parallelism',
  },
  {
    grade: 6,
    stageLabel: 'Middle School Foundation',
    title: 'Thinking in Parallel & Clocks',
    focus: 'Discover why GPUs combine thousands of simpler cores and how clock ticks govern chip work.',
    mathMilestone: 'Ratios, unit rates (FPS, GHz), scaling area by k²',
    hardwareFocus: 'Clock cycles, watts vs. speed, and why 1 ultra-fast core overheats faster than many efficient cores.',
    softwareFocus: 'Splitting independent tasks (like brightening pixels) across parallel workers for 60–120 FPS.',
    schoolCourses: ['6th Grade Ratios & Rates', 'Physical Science (Energy & Heat)', 'Intro Python or Scratch'],
    hardwareProject: 'Clock Rate vs. Core Count Heat & Power Worksheet',
    softwareProject: 'CPU vs. GPU Frame-Rate Comparison Sheet',
    booksAndTools: [
      { title: 'Python (Turtle & Loops)', kind: 'Tool', note: 'Transition from blocks to typed loops and functions.' },
      { title: 'Code.org CS Discoveries', kind: 'Course', note: 'Binary representation and problem solving.' },
      { title: 'FIRST LEGO League', kind: 'Competition', note: 'Build teamwork, sensors, and iterative testing.' },
    ],
    capstoneProject: 'Parallel Frame-Rate Budget Calculator',
    recommendedSim: 'parallelism',
  },
  {
    grade: 7,
    stageLabel: 'Middle School Foundation',
    title: 'Math of 3D Worlds & Adders',
    focus: 'Build 3D geometry with triangles and reflection symmetry while learning how chips add binary numbers.',
    mathMilestone: 'Angles, reflection symmetry, triangle properties, integers',
    hardwareFocus: 'Half-adders and full-adders: wiring XOR and AND gates so silicon can add numbers.',
    softwareFocus: 'Representing 3D objects as flat triangles and tracing mirror bounce angles and shadow rays.',
    schoolCourses: ['Pre-Algebra & Geometry Foundations', 'Optics & Waves Science', 'Python Graphics / Processing'],
    hardwareProject: '4-Bit Binary Adder Truth Table & Gate Diagram',
    softwareProject: '2D Mirror Bounce & Shadow Ray Sketcher',
    booksAndTools: [
      { title: 'CircuitVerse Simulator', kind: 'Tool', note: 'Free browser logic-gate builder for adders and latches.' },
      { title: 'Khan Academy Geometry', kind: 'Course', note: 'Angles, reflections, and triangle geometry.' },
      { title: 'Science Olympiad (Optics / Circuits)', kind: 'Competition', note: 'Test laser mirrors and circuit math.' },
    ],
    capstoneProject: 'Interactive Mirror Reflection & Binary Adder Notebook',
    recommendedSim: 'raytracing',
  },
  {
    grade: 8,
    stageLabel: 'Middle School Foundation',
    title: 'Sensors, Loops & Autonomous Motion',
    focus: 'Combine Pythagorean distance, LIDAR timing, and memory basics so robots and chips sense the world.',
    mathMilestone: 'Linear equations, Pythagorean distance, scientific notation',
    hardwareFocus: 'How LIDAR time-of-flight lasers, wheel encoders, and microcontroller pins read physical signals.',
    softwareFocus: 'Writing sensor loops and A* shortest-path search to steer a rover safely around obstacles.',
    schoolCourses: ['Algebra 1', 'Physical Science (Forces & Light)', 'Python Programming'],
    hardwareProject: 'Ultrasonic / LIDAR Range Budget & Sensor Wiring Plan',
    softwareProject: 'Grid Maze A* Pathfinding Rover in Python',
    booksAndTools: [
      { title: 'Pygame / Python A* Lab', kind: 'Tool', note: 'Simulate 2D robotics grid navigation in Python.' },
      { title: 'Arduino / Micro:bit Starter Kit', kind: 'Tool', note: 'Read real distance sensors and control motors.' },
      { title: 'FIRST Tech Challenge (FTC)', kind: 'Competition', note: 'Real robot hardware + autonomous Java/Python code.' },
    ],
    capstoneProject: 'Obstacle-Avoiding Autonomous Rover Path Planner',
    recommendedSim: 'robotics',
  },
  {
    grade: 9,
    stageLabel: 'High School Engineering',
    title: 'Optics, Vectors, C++ & Verilog',
    focus: 'Step right down to silicon gates and high-speed C++ memory layout using vector dot products.',
    mathMilestone: '2D/3D vectors, dot product, normalization, trigonometry',
    hardwareFocus: 'CMOS transistors, flip-flops, and writing your first Verilog module for a hardware multiplexer.',
    softwareFocus: 'Row-major C++ arrays, cache locality, Lambert lighting, and exact vector reflection shaders.',
    schoolCourses: ['Geometry / Algebra 2', 'AP Computer Science Principles', 'Physics 1 (Mechanics & Optics)'],
    hardwareProject: '4-to-1 Multiplexer & Register File in Verilog',
    softwareProject: 'Console Vector Lighting & Ray Bounce Calculator in C++',
    booksAndTools: [
      { title: 'Nand2Tetris (Part 1)', kind: 'Course', note: 'Build an entire computer from NAND gates up to an ALU.' },
      { title: 'HDLBits', kind: 'Tool', note: 'Interactive Verilog hardware design practice problems.' },
      { title: 'Ray Tracing in One Weekend', kind: 'Book', note: 'Classic hands-on C++ ray tracer project.' },
    ],
    capstoneProject: 'C++ Vector Shader + Verilog ALU Module',
    recommendedSim: 'raytracing',
  },
  {
    grade: 10,
    stageLabel: 'High School Engineering',
    title: 'CUDA Kernels & Memory Walls',
    focus: 'Write parallel GPU kernel logic with threads, warps, and blocks while respecting memory bandwidth.',
    mathMilestone: 'Matrices, logarithms, scaling laws, Big-O analysis',
    hardwareFocus: 'Why DRAM bandwidth bottlenecks ALUs, how SRAM/L1 caches work, and arithmetic intensity.',
    softwareFocus: 'CUDA thread/block indexing (`blockIdx.x * blockDim.x + threadIdx.x`) and branchless warp execution.',
    schoolCourses: ['Pre-Calculus / Trigonometry', 'AP Computer Science A', 'Chemistry / Semiconductor Basics'],
    hardwareProject: 'SRAM vs. HBM Bandwidth & Roofline Bottleneck Calculator',
    softwareProject: 'Parallel CUDA Vector Add & Image Blur Kernel',
    booksAndTools: [
      { title: 'NVIDIA Deep Learning Institute (DLI)', kind: 'Course', note: 'Free fundamentals of CUDA C++ and accelerated computing.' },
      { title: 'USACO (Bronze → Silver)', kind: 'Competition', note: 'Sharpen C++ algorithms and complexity intuition.' },
      { title: 'Programming Massively Parallel Processors', kind: 'Book', note: 'The gold-standard textbook on GPU architecture & CUDA.' },
    ],
    capstoneProject: 'CUDA Vector Add & Warp Divergence Benchmark',
    recommendedSim: 'cuda-matrix',
  },
  {
    grade: 11,
    stageLabel: 'High School Engineering',
    title: 'Tensor Cores, AI Compute & Pipelining',
    focus: 'Connect neural network math to tiled matrix multiplication and pipelined silicon datapaths.',
    mathMilestone: 'Matrix multiplication, derivatives/gradients, probability',
    hardwareFocus: 'Systolic/Tensor Core MAC arrays, FP16/BF16 precision hardware, and 5-stage instruction pipelines.',
    softwareFocus: 'Shared-memory tiled matrix multiply, gradient descent training steps, and PyTorch/TensorRT profiling.',
    schoolCourses: ['AP Calculus AB/BC', 'AP Physics C (Mechanics / E&M)', 'Statistics or Linear Algebra'],
    hardwareProject: 'FP16 Multiply-Accumulate (MAC) Pipeline Timing Diagram',
    softwareProject: 'Tiled Matrix Multiply & Gradient Descent Notebook',
    booksAndTools: [
      { title: '3Blue1Brown Essence of Linear Algebra', kind: 'Course', note: 'Visual mastery of matrices, dot products, and transforms.' },
      { title: 'PyTorch + Google Colab T4 GPU', kind: 'Tool', note: 'Profile real GPU matrix operations for free.' },
      { title: 'Digital Design and Computer Architecture (Harris)', kind: 'Book', note: 'Bridge Verilog RTL directly to processor pipelines.' },
    ],
    capstoneProject: 'Tiled MatMul Roofline Study + Pipelined MAC Design',
    recommendedSim: 'cuda-matrix',
  },
  {
    grade: 12,
    stageLabel: 'High School Engineering',
    title: 'Silicon Hierarchy, BVH & Capstone',
    focus: 'Integrate transistor-to-HBM architecture, BVH ray tracing, and autonomous systems into a shippable portfolio.',
    mathMilestone: 'Linear algebra, multivariable gradients, probability & error bounds',
    hardwareFocus: 'Full GPU die layout (SMs, L2 cache, HBM stacks, NVLink), power budgets, and Jetson edge deployment.',
    softwareFocus: 'O(log N) BVH acceleration structures, kernel profiling, and reproducible technical documentation.',
    schoolCourses: ['Multivariable Calc / Linear Algebra', 'AP Physics C: Electricity & Magnetism', 'Robotics / Senior Capstone'],
    hardwareProject: 'GPU Die Block Diagram + Power/Bandwidth Budget Analysis',
    softwareProject: 'End-to-End Ray Tracer (BVH) or Autonomous Robotics Stack',
    booksAndTools: [
      { title: 'FIRST Robotics Competition (FRC)', kind: 'Competition', note: 'Lead electrical/CAD hardware or vision/autonomous software.' },
      { title: 'NVIDIA Jetson Orin Nano Guides', kind: 'Tool', note: 'Deploy real-time vision and path planning on edge GPU hardware.' },
      { title: 'Computer Architecture: A Quantitative Approach', kind: 'Book', note: 'College-level foundation for NVIDIA hardware & systems teams.' },
    ],
    capstoneProject: 'Shippable Hardware Architecture or GPU Software Capstone',
    recommendedSim: 'vlsi-floorplan',
  },
];

export const LESSONS: Lesson[] = [
  // ---- GRADE 5 (4 lessons: Hardware + Software + Math) ----
  {
    id: 'g5-pixels',
    grade: 5,
    track: 'graphics',
    roleFocus: 'software',
    title: 'How Screens Turn Numbers into Pictures',
    durationMin: 12,
    summary:
      'Every video game frame is a giant grid of tiny squares called pixels. Software engineers store three numbers from 0 to 255 for Red, Green, and Blue light in every square.',
    keyTakeaways: [
      'A pixel sits at coordinate (column x, row y) just like on a math graph grid.',
      'Mixing Red, Green, and Blue brightness values creates 16.7 million colors.',
      'A 1080p screen holds over 2 million pixels refreshed dozens of times every second.',
    ],
    artifactTitle: 'Pixel Color Recipe',
    artifactLanguage: 'pseudocode',
    artifactBody: `pixel(x = 4, y = 2) -> (R: 118, G: 185, B: 0)   // bright leaf green
pixel(x = 5, y = 2) -> (R: 255, G: 255, B: 255) // pure white
pixel(x = 6, y = 2) -> (R: 0,   G: 0,   B: 0)   // black (lights off)

Total pixels in a 10 x 10 mini-screen = 10 * 10 = 100 pixels
Total color numbers needed             = 100 * 3  = 300 numbers`,
    milestonePrompt: 'Draw a simple 8×8 icon on graph paper and write the RGB triple for at least 3 squares.',
    schoolSubjects: ['Coordinate Grids', 'Multiplication Arrays'],
    studyResources: [
      { title: 'Scratch Coordinate Painter', kind: 'Tool', note: 'Move sprites with (x, y) blocks.' },
    ],
    linkedSimulation: 'parallelism',
    quiz: {
      question: 'How many total color numbers (R, G, and B) does a 4×5 grid of pixels need?',
      options: ['20 numbers', '40 numbers', '60 numbers', '12 numbers'],
      correctIndex: 2,
      explanation: 'A 4×5 grid has 20 pixels. Each pixel needs 3 numbers (R, G, B), so 20 × 3 = 60 numbers.',
    },
  },
  {
    id: 'g5-binary',
    grade: 5,
    track: 'robotics-hardware',
    roleFocus: 'hardware',
    title: 'Binary Switches & Logic Gates (Hardware)',
    durationMin: 12,
    summary:
      'Inside every NVIDIA chip sit billions of microscopic switches called transistors. Hardware engineers wire switches into AND, OR, and NOT logic gates so electricity can make decisions.',
    keyTakeaways: [
      'One switch holds one bit (0 = OFF, 1 = ON); 8 bits make a byte (0 to 255).',
      'An AND gate outputs 1 only when BOTH input switches are 1.',
      'An OR gate outputs 1 if AT LEAST ONE input switch is 1.',
    ],
    artifactTitle: 'Two-Switch Hardware Truth Table',
    artifactLanguage: 'pseudocode',
    artifactBody: `AND gate (both switches must be ON):
  0 AND 0 -> 0
  0 AND 1 -> 0
  1 AND 0 -> 0
  1 AND 1 -> 1

OR gate (either switch is ON):
  0 OR 0 -> 0
  0 OR 1 -> 1
  1 OR 0 -> 1
  1 OR 1 -> 1`,
    milestonePrompt: 'Design a real-life safety circuit (like a microwave door + start button) using an AND gate.',
    schoolSubjects: ['Basic Electricity', 'Logical Reasoning'],
    studyResources: [
      { title: 'CircuitVerse Gate Sandbox', kind: 'Tool', note: 'Click switches and watch AND/OR LEDs light up.' },
    ],
    quiz: {
      question: 'A robot arm can move ONLY if powerOn = 1 AND safetyDoorClosed = 1. Which gate matches this circuit?',
      options: ['NOT gate', 'OR gate', 'AND gate', 'Buffer gate'],
      correctIndex: 2,
      explanation: 'An AND gate outputs 1 only when both conditions are ON at the same time.',
    },
  },
  {
    id: 'g5-algorithms',
    grade: 5,
    track: 'math-physics',
    roleFocus: 'software',
    title: 'Coordinates & Step-by-Step Algorithms',
    durationMin: 10,
    summary:
      'An algorithm is an exact recipe that tells software what to do next. Using coordinate math, you can move shapes across a screen without guessing.',
    keyTakeaways: [
      'Adding +2 to x shifts right; subtracting moves left.',
      'Computers follow steps literally—order matters.',
      'Testing on a small example catches bugs early.',
    ],
    artifactTitle: 'Moving a Square Across a Grid',
    artifactLanguage: 'pseudocode',
    artifactBody: `start: x = 2, y = 3
repeat 4 times:
  drawSquare(x, y)
  x = x + 3        // shift 3 columns right each frame

positions visited: (2,3), (5,3), (8,3), (11,3)`,
    milestonePrompt: 'Write a 4-step recipe that moves a sprite from (1,1) to (7,5) avoiding a rock at (4,3).',
    schoolSubjects: ['Geometry Grids', 'Sequential Thinking'],
    studyResources: [
      { title: 'Code.org Sprite Lab', kind: 'Course', note: 'Practice exact step ordering.' },
    ],
    quiz: {
      question: 'A robot starts at (2, 4). It adds +3 to x and subtracts 1 from y. Where does it land?',
      options: ['(5, 3)', '(1, 5)', '(5, 5)', '(3, 1)'],
      correctIndex: 0,
      explanation: 'New x = 2 + 3 = 5, and new y = 4 − 1 = 3, giving (5, 3).',
    },
  },
  {
    id: 'g5-hardware-voltage',
    grade: 5,
    track: 'robotics-hardware',
    roleFocus: 'hardware',
    title: 'Inside a Chip: Conductors, Insulators & Circuits',
    durationMin: 11,
    summary:
      'Why are chips made from silicon instead of plain plastic or pure copper? Silicon is a semiconductor—hardware engineers can control whether it lets electricity flow or blocks it.',
    keyTakeaways: [
      'Copper conducts electricity freely; glass/plastic insulate and block it.',
      'Silicon sits in the middle: tiny electrical signals flip it from blocker to conductor.',
      'A complete circuit needs a path from power (+) through the switch back to ground (−).',
    ],
    artifactTitle: 'How a Silicon Switch Controls Current',
    artifactLanguage: 'pseudocode',
    artifactBody: `Gate Voltage = 0 V  -> silicon channel CLOSED -> output = 0 (OFF)
Gate Voltage = 1 V  -> silicon channel OPEN   -> output = 1 (ON)

1 modern GPU packs ~80,000,000,000+ of these tiny switches onto one die.`,
    milestonePrompt: 'List 3 conductors and 3 insulators in your kitchen or classroom and explain why chips need semiconductors.',
    schoolSubjects: ['States of Matter', 'Simple Circuits'],
    studyResources: [
      { title: 'PhET Circuit Construction Kit', kind: 'Tool', note: 'Test batteries, switches, and conductors safely.' },
    ],
    quiz: {
      question: 'Why do hardware engineers build computer chips out of silicon instead of plain copper everywhere?',
      options: [
        'Silicon can act as both a conductor and an insulator depending on a control signal',
        'Silicon is heavier than copper',
        'Copper cannot carry electricity at all',
        'Silicon glows green without power',
      ],
      correctIndex: 0,
      explanation: 'As a semiconductor, silicon lets engineers turn microscopic paths ON and OFF electronically to build transistors.',
    },
  },

  // ---- GRADE 6 ----
  {
    id: 'g6-cpu-gpu',
    grade: 6,
    track: 'parallel-cuda',
    roleFocus: 'both',
    title: 'One Chef vs. One Thousand Prep Cooks',
    durationMin: 12,
    summary:
      'A CPU has a few super-fast cores great at tricky, step-by-step decisions. A GPU has thousands of simpler cores built by hardware engineers so software can shade millions of pixels at once.',
    keyTakeaways: [
      'Sequential work (each step waiting on the last) favors a CPU.',
      'Independent work (every pixel brightening by +10) favors a GPU.',
      'Parallelism unlocks smooth 60–240 frames per second in 3D worlds.',
    ],
    artifactTitle: 'Task Splitting Comparison',
    artifactLanguage: 'pseudocode',
    artifactBody: `Suppose 100 pixels need shading (each takes 1 unit of work):

4-core CPU  (runs 4 at a time):  100 / 4  = 25 rounds
64-core GPU (runs 64 at a time): ceil(100 / 64) = 2 rounds`,
    milestonePrompt: 'Open the CPU vs. GPU Race lab and test when doubling GPU cores helps most.',
    schoolSubjects: ['Ratios & Division', 'Rate Comparison'],
    studyResources: [
      { title: 'Silicon Path Parallelism Lab', kind: 'Tool', note: 'Race 4 CPU cores against up to 96 GPU cores.' },
    ],
    linkedSimulation: 'parallelism',
    quiz: {
      question: 'Which task is the BEST match for a GPU with thousands of cores?',
      options: [
        'Reading a single story book aloud from page 1 to page 200',
        'Applying a brightness filter to 2,000,000 independent photo pixels',
        'Waiting for a user to type their password',
        'Solving one puzzle where every clue unlocks the next',
      ],
      correctIndex: 1,
      explanation: 'GPUs excel when millions of independent items need the exact same calculation simultaneously.',
    },
  },
  {
    id: 'g6-clocks-watts',
    grade: 6,
    track: 'robotics-hardware',
    roleFocus: 'hardware',
    title: 'Clock Speed, Heat & Power Budgets (Hardware)',
    durationMin: 12,
    summary:
      'Every time billions of transistors flip between 0 and 1, they release tiny bursts of heat. Hardware engineers must balance clock frequency (GHz) against cooling and power limits (Watts).',
    keyTakeaways: [
      '1 Hertz = 1 tick per second; 2 GHz = 2 billion clock ticks every second.',
      'Pushing one core twice as fast uses far more power and gets way hotter.',
      'Using many steady cores at moderate clock speed gives huge performance per watt.',
    ],
    artifactTitle: 'Power vs. Parallel Cores',
    artifactLanguage: 'math',
    artifactBody: `Option A: 1 core running super hot at 5.0 GHz  -> high heat per mm²
Option B: 100 cores running cool at 1.5 GHz   -> 150 GHz total throughput!

Hardware goal: maximize useful math per Watt without overheating.`,
    milestonePrompt: 'Check the cooling fan or heatsink inside a desktop or laptop photo and trace where heat escapes.',
    schoolSubjects: ['Energy & Thermal Transfer', 'Unit Conversion'],
    studyResources: [
      { title: 'Thermal & Power Basics', kind: 'Course', note: 'Notice how laptops throttle speed when vents are blocked.' },
    ],
    quiz: {
      question: 'Why do GPU hardware engineers prefer thousands of moderate-speed cores instead of one super-fast 20 GHz core?',
      options: [
        'One ultra-fast core would generate too much heat and waste power in one tiny spot',
        'Electricity cannot travel in straight lines',
        'Moderate-speed cores cannot do multiplication',
        'Screens only work with odd numbers of cores',
      ],
      correctIndex: 0,
      explanation: 'Power rises sharply with clock speed; spreading work across many efficient cores delivers far more compute within safe thermal limits.',
    },
  },
  {
    id: 'g6-fps',
    grade: 6,
    track: 'graphics',
    roleFocus: 'software',
    title: 'Frame Rates, Budgets & Milliseconds',
    durationMin: 11,
    summary:
      'Animation looks silky smooth when software replaces the image 60 times every second. That gives the GPU a strict time budget of only 16.67 milliseconds per frame.',
    keyTakeaways: [
      'Frame budget (ms) = 1000 ÷ target FPS.',
      'At 60 FPS you have 16.7 ms; at 120 FPS you only have 8.3 ms.',
      'Software engineers profile which step takes the longest millisecond slice.',
    ],
    artifactTitle: 'Frame Budget Ratios',
    artifactLanguage: 'math',
    artifactBody: `30 FPS  ->  1000 / 30  = 33.33 ms per frame
60 FPS  ->  1000 / 60  = 16.67 ms per frame
120 FPS ->  1000 / 120 =  8.33 ms per frame
240 FPS ->  1000 / 240 =  4.17 ms per frame`,
    milestonePrompt: 'Calculate how many milliseconds remain for physics if shadows use 6.5 ms at 60 FPS.',
    schoolSubjects: ['Decimals & Division', 'Time Units'],
    studyResources: [
      { title: 'FPS Frame-Time Calculator', kind: 'Tool', note: 'Practice converting between FPS and milliseconds.' },
    ],
    quiz: {
      question: 'If a game targets 120 FPS, roughly how much time does the GPU have to build each frame?',
      options: ['33.3 ms', '16.7 ms', '8.3 ms', '2.1 ms'],
      correctIndex: 2,
      explanation: '1000 ms divided by 120 frames equals 8.33 milliseconds per frame.',
    },
  },
  {
    id: 'g6-resolution',
    grade: 6,
    track: 'math-physics',
    roleFocus: 'both',
    title: 'Why 4K Is Four Times Harder Than 1080p',
    durationMin: 10,
    summary:
      'Doubling the width AND height of a screen multiplies total pixels by four! That ratio explains why smart hardware Tensor Cores and AI upscaling software matter so much.',
    keyTakeaways: [
      '1080p = 1920 × 1080 ≈ 2.07 million pixels.',
      '4K = 3840 × 2160 ≈ 8.29 million pixels (exactly 4× more).',
      'Scaling both sides by factor k multiplies area by k².',
    ],
    artifactTitle: 'Resolution Scaling Math',
    artifactLanguage: 'math',
    artifactBody: `1920 × 1080 = 2,073,600 pixels
3840 × 2160 = 8,294,400 pixels

Ratio = (3840 / 1920) × (2160 / 1080) = 2 × 2 = 4× workload`,
    milestonePrompt: 'Compute the pixel count ratio between a 500×500 render and a 1500×1500 render.',
    schoolSubjects: ['Area Scaling', 'Ratios'],
    studyResources: [
      { title: 'Khan Academy Scale Copies', kind: 'Course', note: 'Understand why area grows by the square of scale factor.' },
    ],
    quiz: {
      question: 'If you triple both the width and height of a game window, how many times more pixels must be shaded?',
      options: ['3 times', '6 times', '9 times', '12 times'],
      correctIndex: 2,
      explanation: 'Area scales by the square of the side ratio: 3 × 3 = 9 times as many pixels.',
    },
  },

  // ---- GRADE 7 ----
  {
    id: 'g7-triangles',
    grade: 7,
    track: 'graphics',
    roleFocus: 'software',
    title: 'Everything 3D Is Built from Triangles',
    durationMin: 13,
    summary:
      'From mountains to race cars, 3D graphics software slices objects into flat triangles. Why triangles? Because any three points always lie on a single flat plane—never warped.',
    keyTakeaways: [
      'A square needs 2 triangles; a cube needs 12 triangles (2 per face).',
      'Three vertex points define a triangle; a flat surface never twists.',
      'More triangles create smoother curves at a higher compute cost.',
    ],
    artifactTitle: 'Mesh Triangle Count Formula',
    artifactLanguage: 'pseudocode',
    artifactBody: `Cube faces            = 6
Triangles per face    = 2
Cube total triangles  = 6 * 2 = 12

1,000 cubes in a city = 12,000 triangles to transform per frame`,
    milestonePrompt: 'Sketch a low-poly tree or house on grid paper and count every triangle needed.',
    schoolSubjects: ['Geometry Polygons', '3D Nets'],
    studyResources: [
      { title: 'Blender Low-Poly Intro', kind: 'Tool', note: 'Inspect wireframe triangles on simple 3D shapes.' },
    ],
    quiz: {
      question: 'Why do graphics chips prefer triangles over 4-sided squares (quads) for 3D geometry?',
      options: [
        'Triangles always lie perfectly flat on one plane',
        'Squares cannot store color values',
        'Triangles have four corners',
        'GPUs can only draw green triangles',
      ],
      correctIndex: 0,
      explanation: 'Any three non-collinear points guarantee a single flat plane, making lighting and intersection math unambiguous.',
    },
  },
  {
    id: 'g7-binary-adder',
    grade: 7,
    track: 'robotics-hardware',
    roleFocus: 'hardware',
    title: 'Building Math in Silicon: Binary Adders (Hardware)',
    durationMin: 14,
    summary:
      'How does a GPU actually compute 1 + 1 inside hardware? Engineers combine an XOR gate (to get the Sum digit) with an AND gate (to compute the Carry bit) into a Half Adder.',
    keyTakeaways: [
      'In binary, 1 + 1 = 10 (Sum = 0, Carry = 1).',
      'XOR outputs 1 when the two input bits are different (0+1 or 1+0).',
      'Chaining Half Adders and Full Adders lets hardware add 32-bit or 64-bit numbers in one step.',
    ],
    artifactTitle: 'Half-Adder Hardware Logic',
    artifactLanguage: 'verilog',
    artifactBody: `// A Half-Adder takes two 1-bit wires (a, b) and outputs sum & carry
assign sum   = a ^ b;   // XOR gate: 1 when inputs differ
assign carry = a & b;   // AND gate: 1 only when both are 1

// Check a=1, b=1 -> sum=0, carry=1 -> binary 10 (decimal 2!)`,
    milestonePrompt: 'Write out the 4-row truth table for a Half Adder (a, b -> carry, sum) and verify 0+0, 0+1, 1+0, and 1+1.',
    schoolSubjects: ['Binary Numbers', 'Logic Puzzles'],
    studyResources: [
      { title: 'CircuitVerse Half-Adder Lab', kind: 'Tool', note: 'Wire one XOR and one AND gate to add two switches.' },
    ],
    quiz: {
      question: 'In a hardware Half Adder with inputs a = 1 and b = 1, what are the carry and sum outputs?',
      options: ['carry = 0, sum = 1', 'carry = 1, sum = 0', 'carry = 1, sum = 1', 'carry = 0, sum = 0'],
      correctIndex: 1,
      explanation: '1 + 1 in binary equals 10: the sum bit is 0 (1 XOR 1) and the carry bit is 1 (1 AND 1).',
    },
  },
  {
    id: 'g7-reflection',
    grade: 7,
    track: 'math-physics',
    roleFocus: 'both',
    title: 'Light Bounces: Law of Reflection',
    durationMin: 12,
    summary:
      'When a light ray hits a mirror, the bounce angle equals the incoming angle measured from an invisible line standing straight up from the surface—the surface normal.',
    keyTakeaways: [
      'The surface normal stands at 90° (perpendicular) to a mirror or sphere.',
      'Angle of incidence (θi) equals angle of reflection (θr).',
      'Matte surfaces scatter light in many angles; mirrors reflect cleanly.',
    ],
    artifactTitle: 'Mirror Reflection Check',
    artifactLanguage: 'math',
    artifactBody: `Surface normal angle = 90° to the mirror
Incoming ray hits at 35° from the normal
Reflected ray leaves at 35° on the opposite side of the normal

Total angle between incoming and outgoing ray = 35° + 35° = 70°`,
    milestonePrompt: 'Test 3 light angles in the Ray Tracer Chamber and record the reflected angle.',
    schoolSubjects: ['Angle Measurement', 'Optics'],
    studyResources: [
      { title: 'Silicon Path Ray Tracer Chamber', kind: 'Tool', note: 'Inspect normal vectors and mirror angles live.' },
    ],
    linkedSimulation: 'raytracing',
    quiz: {
      question: 'A light ray strikes a flat mirror at 28° from the surface normal. What angle does it reflect off at from the normal?',
      options: ['14°', '28°', '56°', '62°'],
      correctIndex: 1,
      explanation: 'By the law of reflection, the outgoing angle equals the incoming angle relative to the surface normal: 28°.',
    },
  },
  {
    id: 'g7-shadows',
    grade: 7,
    track: 'graphics',
    roleFocus: 'software',
    title: 'Shadow Rays: How GPUs Know What Is Lit',
    durationMin: 11,
    summary:
      'To test if a point on the floor is in shadow, ray-tracing software fires a straight line toward the light bulb. If another object blocks the line, the point stays dark.',
    keyTakeaways: [
      'Primary rays leave the camera; shadow rays race toward each light.',
      'If a shadow ray hits an obstacle first, the light is blocked (occluded).',
      'Multiple light sources require separate shadow checks.',
    ],
    artifactTitle: 'Shadow Ray Logic',
    artifactLanguage: 'pseudocode',
    artifactBody: `function isInShadow(hitPoint, lightPos, objects):
  ray = makeRay(from: hitPoint, toward: lightPos)
  distToLight = distance(hitPoint, lightPos)
  for each obj in objects:
    if ray hits obj at distance d < distToLight:
      return true   // blocked -> shadow
  return false      // clear -> lit`,
    milestonePrompt: 'Toggle surface normals in the Ray Tracer Chamber and observe which spots stay blocked by the sphere.',
    schoolSubjects: ['Line Segments', 'Conditional Logic'],
    studyResources: [
      { title: 'Pixar in a Box (Rendering)', kind: 'Course', note: 'Visual lessons on light rays and shadows.' },
    ],
    linkedSimulation: 'raytracing',
    quiz: {
      question: 'When testing a shadow ray from a floor point to a lamp 10 meters away, when is the point in shadow?',
      options: [
        'When the ray hits an object 4 meters away',
        'When the ray hits an object 15 meters away behind the lamp',
        'When the ray hits nothing at all',
        'When the floor is bright white',
      ],
      correctIndex: 0,
      explanation: 'An obstacle closer than the lamp (4 m < 10 m) blocks the light beam, putting the point in shadow.',
    },
  },

  // ---- GRADE 8 ----
  {
    id: 'g8-distance',
    grade: 8,
    track: 'math-physics',
    roleFocus: 'software',
    title: 'Distance Formulas for Sensors & Collision',
    durationMin: 12,
    summary:
      'Both video game collision detectors and self-driving cars measure how far apart two points are using the Pythagorean theorem—hundreds of thousands of times per second.',
    keyTakeaways: [
      'Distance d = √((x2 − x1)² + (y2 − y1)²).',
      'Comparing squared distance d² < r² avoids the slower square root.',
      'Small math optimizations add up fast on real-time systems.',
    ],
    artifactTitle: 'Fast Circle Hit Test in Python',
    artifactLanguage: 'python',
    artifactBody: `def is_inside_circle(px, py, cx, cy, radius):
    dx = px - cx
    dy = py - cy
    dist_sq = dx * dx + dy * dy
    return dist_sq <= radius * radius   # avoids slow sqrt()`,
    milestonePrompt: 'Write a quick check determining whether a rover at (3,4) is within 6 meters of (0,0).',
    schoolSubjects: ['Pythagorean Theorem', 'Algebra 1'],
    studyResources: [
      { title: 'Python IDLE / Trinket', kind: 'Tool', note: 'Run collision tests directly in Python.' },
    ],
    linkedSimulation: 'robotics',
    quiz: {
      question: 'A robot is at (0, 0) and a wall point is at (3, 4). What is the straight-line distance between them?',
      options: ['3.5 units', '5 units', '7 units', '12 units'],
      correctIndex: 1,
      explanation: '√(3² + 4²) = √(9 + 16) = √25 = 5 units.',
    },
  },
  {
    id: 'g8-lidar',
    grade: 8,
    track: 'robotics-hardware',
    roleFocus: 'hardware',
    title: 'How Autonomous Robots See with LIDAR (Hardware)',
    durationMin: 13,
    summary:
      'A spinning LIDAR hardware sensor fires harmless laser pulses around a robot and times how quickly each echo returns. Light speed turns nanoseconds into a live map.',
    keyTakeaways: [
      'Distance = (speed of light × round-trip time) ÷ 2.',
      'Dividing by 2 accounts for the beam traveling out AND back.',
      'Hardware timing precision to nanoseconds translates directly to centimeter accuracy.',
    ],
    artifactTitle: 'LIDAR Echo Calculation',
    artifactLanguage: 'python',
    artifactBody: `SPEED_OF_LIGHT = 299_792_458  # meters / second

def echo_distance_meters(round_trip_ns):
    seconds = round_trip_ns * 1e-9
    return (SPEED_OF_LIGHT * seconds) / 2.0

# 20 nanoseconds round-trip ≈ 3.0 meters away`,
    milestonePrompt: 'Open the LIDAR Path Planner lab, draw a maze wall, and compare short vs. long sensor range.',
    schoolSubjects: ['Speed of Light', 'Scientific Notation'],
    studyResources: [
      { title: 'Silicon Path LIDAR Lab', kind: 'Tool', note: 'Inspect sensor radius and detected obstacle cells.' },
    ],
    linkedSimulation: 'robotics',
    quiz: {
      question: 'Why does the LIDAR distance formula divide by 2?',
      options: [
        'Because lasers move at half speed in air',
        'Because the measured time includes the trip to the wall and back',
        'Because only half the beams return',
        'To convert meters to centimeters',
      ],
      correctIndex: 1,
      explanation: 'The pulse travels to the obstacle and returns to the sensor, covering twice the one-way distance.',
    },
  },
  {
    id: 'g8-flipflop',
    grade: 8,
    track: 'robotics-hardware',
    roleFocus: 'hardware',
    title: 'How Silicon Remembers: Latches & Registers (Hardware)',
    durationMin: 13,
    summary:
      'Logic gates calculate answers right away, but computers also need memory to hold numbers between clock ticks. Hardware engineers loop gates back on themselves to build flip-flops and registers.',
    keyTakeaways: [
      'Combinational logic reacts instantly; sequential logic remembers state.',
      'A D-Flip-Flop captures 1 bit of data on every rising edge of the clock signal.',
      'Grouping 32 flip-flops together makes one 32-bit hardware register.',
    ],
    artifactTitle: 'D-Flip-Flop Register Behavior',
    artifactLanguage: 'verilog',
    artifactBody: `// Hardware memory updates only when the clock ticks upward
always @(posedge clock) begin
    stored_bit <= input_bit;
end`,
    milestonePrompt: 'Explain the difference between an AND gate (no memory) and a D-Flip-Flop (remembers until next clock edge).',
    schoolSubjects: ['Algebra Sequences', 'Digital Logic'],
    studyResources: [
      { title: 'Nand2Tetris Sequential Logic', kind: 'Course', note: 'See how feedback loops store bits.' },
    ],
    quiz: {
      question: 'What is the job of a D-Flip-Flop inside a GPU hardware pipeline?',
      options: [
        'To store a bit reliably until the next clock edge arrives',
        'To draw triangles onto the monitor',
        'To slow down the power supply',
        'To convert pixels into sound',
      ],
      correctIndex: 0,
      explanation: 'A flip-flop acts as a 1-bit hardware memory element synchronized to the chip clock.',
    },
  },
  {
    id: 'g8-astar',
    grade: 8,
    track: 'robotics-hardware',
    roleFocus: 'software',
    title: 'Heuristic Search: Planning the Shortest Path',
    durationMin: 14,
    summary:
      'Once a robot maps obstacles, autonomous driving software needs a smart route around them. A* combines the steps already traveled with a smart estimate of what remains.',
    keyTakeaways: [
      'f(n) = g(n) + h(n): cost so far plus estimated distance to goal.',
      'Manhattan distance |Δx| + |Δy| works cleanly on 4-way grid maps.',
      'Good heuristics let robots skip searching dead-end hallways.',
    ],
    artifactTitle: 'A* Priority Score',
    artifactLanguage: 'python',
    artifactBody: `def heuristic(node, goal):
    return abs(node.x - goal.x) + abs(node.y - goal.y)

def priority(node, goal, g_cost):
    return g_cost[node] + heuristic(node, goal)`,
    milestonePrompt: 'Place a U-shaped barrier in the LIDAR Path Planner and count how many steps the shortest route takes.',
    schoolSubjects: ['Absolute Value', 'Graph Thinking'],
    studyResources: [
      { title: 'Red Blob Games A* Guide', kind: 'Course', note: 'Interactive visual guide to grid pathfinding.' },
    ],
    linkedSimulation: 'robotics',
    quiz: {
      question: 'In A* search, what does the heuristic h(n) represent?',
      options: [
        'The estimated remaining cost from the current cell to the goal',
        'The battery voltage of the robot',
        'The exact time spent spinning the wheels',
        'The number of walls on the entire map',
      ],
      correctIndex: 0,
      explanation: 'h(n) estimates the remaining distance to the target, guiding search toward promising cells first.',
    },
  },

  // ---- GRADE 9 ----
  {
    id: 'g9-dotproduct',
    grade: 9,
    track: 'math-physics',
    roleFocus: 'both',
    title: 'The Dot Product: Heart of 3D Lighting & AI',
    durationMin: 15,
    summary:
      'Nearly every graphics shader and AI neuron computes dot products. For two unit vectors, A · B tells you immediately how tightly aligned a surface is with light—or two signals with each other.',
    keyTakeaways: [
      'Dot product A · B = AxBx + AyBy + AzBz returns a single scalar number.',
      'For unit vectors: +1 means aligned, 0 means perpendicular, −1 means opposite.',
      'Diffuse Lambert shading uses brightness = max(0, normal · lightDir).',
    ],
    artifactTitle: 'Lambert Diffuse Shader Math',
    artifactLanguage: 'cpp',
    artifactBody: `struct Vec3 { float x, y, z; };

float dot(Vec3 a, Vec3 b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

float diffuseBrightness(Vec3 normal, Vec3 toLight) {
    float alignment = dot(normal, toLight);
    return alignment > 0.0f ? alignment : 0.0f;
}`,
    milestonePrompt: 'Compute the dot product of surface normal (0, 1) with light direction (0.6, 0.8).',
    schoolSubjects: ['Vectors & Trigonometry', 'Physics Forces'],
    studyResources: [
      { title: '3Blue1Brown Dot Products', kind: 'Course', note: 'Intuitive geometric meaning of dot products.' },
    ],
    linkedSimulation: 'raytracing',
    quiz: {
      question: 'Two unit vectors point straight at right angles (90°) to each other. What is their dot product?',
      options: ['1.0', '0.5', '0.0', '−1.0'],
      correctIndex: 2,
      explanation: 'For unit vectors, A · B = cos(θ). Since cos(90°) = 0, perpendicular surfaces receive zero direct diffuse light.',
    },
  },
  {
    id: 'g9-cpp-memory',
    grade: 9,
    track: 'parallel-cuda',
    roleFocus: 'software',
    title: 'C++ Arrays & Contiguous Memory Layout (Software)',
    durationMin: 15,
    summary:
      'NVIDIA software engineers write C++ because memory layout controls speed. Storing numbers side-by-side lets processors grab whole cache lines instead of hunting around RAM.',
    keyTakeaways: [
      'Contiguous arrays sit next to each other in physical memory addresses.',
      'Cache lines pull nearby bytes together automatically—spatial locality.',
      'Striding through memory out of order stalls compute units waiting for data.',
    ],
    artifactTitle: 'Row-Major Pixel Buffer Indexing',
    artifactLanguage: 'cpp',
    artifactBody: `// Flatten a 2D image into one fast contiguous C++ array
int index = y * width + x;
pixels[index] = colorValue;

// Adjacent pixels (x, y) and (x+1, y) sit right beside each other in RAM.`,
    milestonePrompt: 'Calculate the flat index of pixel (x = 3, y = 2) inside an image of width 10.',
    schoolSubjects: ['AP CS Principles', 'Indexing'],
    studyResources: [
      { title: 'learncpp.com', kind: 'Course', note: 'Master pointers, arrays, and structs step by step.' },
    ],
    quiz: {
      question: 'In a flat row-major array of width 8, which 1D index stores coordinate (x = 5, y = 2)?',
      options: ['13', '16', '21', '42'],
      correctIndex: 2,
      explanation: 'Using index = y × width + x: 2 × 8 + 5 = 16 + 5 = 21.',
    },
  },
  {
    id: 'g9-verilog-mux',
    grade: 9,
    track: 'robotics-hardware',
    roleFocus: 'hardware',
    title: 'Writing Hardware with Verilog RTL (Hardware)',
    durationMin: 15,
    summary:
      'Hardware engineers at NVIDIA do not draw 80 billion transistors by hand—they write Hardware Description Languages (Verilog / SystemVerilog) that describe how data routes on every clock tick.',
    keyTakeaways: [
      'Verilog describes parallel hardware wires and registers—not sequential software lines.',
      'A Multiplexer (MUX) uses a select wire to choose which input signal passes forward.',
      'Synthesis tools translate verified Verilog into physical silicon standard cells.',
    ],
    artifactTitle: '2-to-1 Hardware Multiplexer in Verilog',
    artifactLanguage: 'verilog',
    artifactBody: `module mux2 (
    input  wire a,
    input  wire b,
    input  wire sel,
    output wire out
);
    assign out = sel ? b : a; // Hardware switch selecting between b and a
endmodule`,
    milestonePrompt: 'Sketch a 4-to-1 multiplexer using three 2-to-1 multiplexers and trace which wires win when sel = 2.',
    schoolSubjects: ['Boolean Algebra', 'Digital Electronics'],
    studyResources: [
      { title: 'HDLBits Verilog Practice', kind: 'Tool', note: 'Write and auto-test real Verilog modules online.' },
    ],
    quiz: {
      question: 'How is Verilog fundamentally different from Python or C++?',
      options: [
        'Verilog describes physical hardware blocks operating simultaneously in parallel',
        'Verilog only runs inside web browsers',
        'Verilog cannot represent numbers',
        'Verilog runs one line per hour',
      ],
      correctIndex: 0,
      explanation: 'Hardware description languages model physical circuits and wires that are all active simultaneously on silicon.',
    },
  },
  {
    id: 'g9-reflect-vec',
    grade: 9,
    track: 'graphics',
    roleFocus: 'software',
    title: 'Vector Reflection Formula in Real Shaders',
    durationMin: 14,
    summary:
      'Protractors are great in geometry class, but GPUs bounce millions of rays using a single elegant vector formula that works identically in 2D and 3D.',
    keyTakeaways: [
      'Reflection formula: r = d − 2(d · n)n (where n is unit normal).',
      'No slow sine/cosine/arctangent calls needed—just multiplies and adds.',
      'This exact equation powers ray-traced mirrors and glossy puddles.',
    ],
    artifactTitle: 'Exact Reflection Vector',
    artifactLanguage: 'cpp',
    artifactBody: `// d: incoming ray direction, n: unit surface normal
Vec3 reflect(Vec3 d, Vec3 n) {
    float k = 2.0f * dot(d, n);
    return { d.x - k * n.x, d.y - k * n.y, d.z - k * n.z };
}`,
    milestonePrompt: 'Watch how the normal vector shifts each bounce inside the Ray Tracer Chamber.',
    schoolSubjects: ['Vectors', 'Geometry Transformations'],
    studyResources: [
      { title: 'Ray Tracing in One Weekend', kind: 'Book', note: 'Build your own C++ ray tracer in one weekend.' },
    ],
    linkedSimulation: 'raytracing',
    quiz: {
      question: 'In r = d − 2(d · n)n, why does a ray hitting straight down d = (0, −1) onto a flat floor n = (0, 1) bounce straight up (0, 1)?',
      options: [
        'Because d · n = −1, so d − 2(−1)n = (0, −1) + (0, 2) = (0, 1)',
        'Because the normal cancels out to zero',
        'Because the formula ignores the y component',
        'Because light cannot travel downward',
      ],
      correctIndex: 0,
      explanation: 'Substituting d·n = −1 flips the vertical component from −1 to +1, reflecting the beam directly back upward.',
    },
  },

  // ---- GRADE 10 ----
  {
    id: 'g10-cuda-threads',
    grade: 10,
    track: 'parallel-cuda',
    roleFocus: 'software',
    title: 'CUDA Threads, Blocks & Grids (Software)',
    durationMin: 16,
    summary:
      'CUDA lets software engineers write one small function—a kernel—and launch it on thousands of GPU threads at once. Every thread computes its own unique ID to know which slice of data it owns.',
    keyTakeaways: [
      'Threads group into Blocks; Blocks organize into a Grid.',
      'Each thread calculates global ID: blockIdx.x * blockDim.x + threadIdx.x.',
      'Always include a bounds check (if i < N) for leftover threads.',
    ],
    artifactTitle: 'Your First CUDA Vector Add Kernel',
    artifactLanguage: 'cuda',
    artifactBody: `__global__ void vecAdd(const float* A, const float* B, float* C, int N) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < N) {
        C[i] = A[i] + B[i];
    }
}

// Launch 256 threads per block covering N elements
int blocks = (N + 255) / 256;
vecAdd<<<blocks, 256>>>(d_A, d_B, d_C, N);`,
    milestonePrompt: 'Trace which element index threadIdx.x = 7 in blockIdx.x = 3 handles when blockDim.x = 32.',
    schoolSubjects: ['AP Computer Science A', 'Modular Arithmetic'],
    studyResources: [
      { title: 'NVIDIA DLI CUDA C++ Fundamentals', kind: 'Course', note: 'Hands-on GPU coding exercises.' },
    ],
    linkedSimulation: 'cuda-matrix',
    quiz: {
      question: 'With blockDim.x = 64, which global index is assigned to threadIdx.x = 5 in blockIdx.x = 2?',
      options: ['69', '133', '128', '325'],
      correctIndex: 1,
      explanation: 'i = blockIdx.x × blockDim.x + threadIdx.x = 2 × 64 + 5 = 133.',
    },
  },
  {
    id: 'g10-warps',
    grade: 10,
    track: 'parallel-cuda',
    roleFocus: 'software',
    title: 'Warps & Branch Divergence (Software)',
    durationMin: 15,
    summary:
      'GPUs schedule threads in squads of 32 called warps that march in lockstep. If half of a warp takes an "if" branch and the other half takes "else", the GPU runs both paths sequentially.',
    keyTakeaways: [
      'A CUDA warp executes 32 threads together under SIMT execution.',
      'Warp divergence happens when threads in the same warp take different branches.',
      'Uniform branchless math keeps every lane of the warp busy.',
    ],
    artifactTitle: 'Branchless Kernel Pattern',
    artifactLanguage: 'cuda',
    artifactBody: `// Divergent (may serialize half the warp):
if (x > 0.0f) out = x;
else          out = 0.0f;

// Uniform ReLU (all 32 threads run the same instruction):
out = fmaxf(x, 0.0f);`,
    milestonePrompt: 'Rewrite a simple clamp-between-0-and-1 check without using an if/else branch.',
    schoolSubjects: ['Control Flow', 'Piecewise Functions'],
    studyResources: [
      { title: 'CUDA C++ Programming Guide', kind: 'Book', note: 'Read the SIMT Architecture section.' },
    ],
    quiz: {
      question: 'How many threads run together inside a standard NVIDIA CUDA warp?',
      options: ['8 threads', '16 threads', '32 threads', '128 threads'],
      correctIndex: 2,
      explanation: 'Standard CUDA architectures schedule and execute threads in lockstep groups of 32 called warps.',
    },
  },
  {
    id: 'g10-sram-cache',
    grade: 10,
    track: 'robotics-hardware',
    roleFocus: 'hardware',
    title: 'Inside an SM: SRAM vs. DRAM Hardware (Hardware)',
    durationMin: 15,
    summary:
      'Why can’t a whole GPU be built out of ultra-fast SRAM? Because 1 bit of SRAM takes 6 transistors while 1 bit of DRAM needs only 1 tiny capacitor + 1 transistor—a classic silicon area trade-off.',
    keyTakeaways: [
      'SRAM (6 transistors/bit) is ultra-fast and sits on-die as L1/Shared Memory & L2.',
      'DRAM / HBM (1 transistor + 1 capacitor/bit) packs gigabytes off-die.',
      'Hardware architects budget square millimeters carefully between compute ALUs and SRAM.',
    ],
    artifactTitle: 'Silicon Area & Speed Trade-off',
    artifactLanguage: 'math',
    artifactBody: `SRAM (on-chip L1 / Shared Memory):
  6 transistors per bit -> huge speed, high area cost -> measured in MB

HBM / GDDR DRAM (off-chip stacked/board memory):
  1 transistor + 1 capacitor per bit -> measured in tens of GB`,
    milestonePrompt: 'Calculate how many transistors 1 kilobyte (8,192 bits) of 6T SRAM requires.',
    schoolSubjects: ['Physics Electricity & Capacitance', 'Scaling Ratios'],
    studyResources: [
      { title: 'Computer Organization & Design (Patterson/Hennessy)', kind: 'Book', note: 'Clear diagrams of SRAM vs. DRAM cells.' },
    ],
    linkedSimulation: 'vlsi-floorplan',
    quiz: {
      question: 'Why do GPU hardware architects reserve fast SRAM for small on-chip caches instead of main 80 GB memory?',
      options: [
        'Each SRAM bit needs about 6 transistors, taking too much silicon area for tens of gigabytes',
        'SRAM only works at freezing temperatures',
        'DRAM is faster than SRAM',
        'SRAM cannot store zeros',
      ],
      correctIndex: 0,
      explanation: '6-transistor SRAM is fast but physically large and power-hungry per bit, so high-capacity memory uses denser DRAM/HBM.',
    },
  },
  {
    id: 'g10-bandwidth',
    grade: 10,
    track: 'robotics-hardware',
    roleFocus: 'both',
    title: 'Arithmetic Intensity & Memory Walls',
    durationMin: 15,
    summary:
      'Modern GPUs compute faster than memory chips can feed them. Both hardware and software engineers measure arithmetic intensity—math operations per byte moved—to locate the bottleneck.',
    keyTakeaways: [
      'Arithmetic Intensity = FLOPs ÷ Bytes transferred from main memory.',
      'Vector addition (1 FLOP / 12 bytes) is memory-bound.',
      'Matrix multiplication reuses loaded values many times, becoming compute-bound.',
    ],
    artifactTitle: 'Compute vs. Memory Bound',
    artifactLanguage: 'math',
    artifactBody: `Vector Add (C[i] = A[i] + B[i], 32-bit float = 4 bytes):
  Work:  1 FLOP
  Bytes: read A (4) + read B (4) + write C (4) = 12 bytes
  Intensity = 1 / 12 ≈ 0.083 FLOP/byte  (memory-bound!)`,
    milestonePrompt: 'Step through the CUDA Matrix Kernel lab to see how many times each row value is reused.',
    schoolSubjects: ['Algebraic Ratios', 'Rates'],
    studyResources: [
      { title: 'Roofline Model Primer', kind: 'Course', note: 'Understand how peak bandwidth and peak FLOPs meet.' },
    ],
    linkedSimulation: 'cuda-matrix',
    quiz: {
      question: 'Why does vector addition usually run limited by memory bandwidth rather than peak math speed?',
      options: [
        'Addition is too hard for floating-point units',
        'It performs only 1 math operation for every 12 bytes moved',
        'GPUs cannot add two arrays of the same length',
        'Arrays must be sorted first',
      ],
      correctIndex: 1,
      explanation: 'Because it fetches two numbers and writes one for a single addition, threads spend most of their time waiting on memory.',
    },
  },

  // ---- GRADE 11 ----
  {
    id: 'g11-matmul',
    grade: 11,
    track: 'ai-tensor',
    roleFocus: 'software',
    title: 'Matrix Multiplication: The Engine of AI (Software)',
    durationMin: 16,
    summary:
      'Every linear layer and attention head inside modern AI models reduces to multiplying giant matrices. Each output cell C[row, col] is the dot product of a row of A and a column of B.',
    keyTakeaways: [
      'Multiplying an (M×K) matrix by (K×N) creates an (M×N) output.',
      'Total multiply-add operations scale roughly as 2·M·K·N.',
      'Each output cell can be computed independently on its own GPU thread.',
    ],
    artifactTitle: '2D CUDA Matrix Multiply Kernel',
    artifactLanguage: 'cuda',
    artifactBody: `__global__ void matMul(const float* A, const float* B, float* C, int N) {
    int row = blockIdx.y * blockDim.y + threadIdx.y;
    int col = blockIdx.x * blockDim.x + threadIdx.x;
    if (row < N && col < N) {
        float acc = 0.0f;
        for (int k = 0; k < N; ++k)
            acc += A[row * N + k] * B[k * N + col];
        C[row * N + col] = acc;
    }
}`,
    milestonePrompt: 'Run the CUDA Matrix Kernel simulation on a 4×4 matrix and verify cell C[1,2] by hand.',
    schoolSubjects: ['Pre-Calculus Matrices', 'Summation Notation'],
    studyResources: [
      { title: '3Blue1Brown Matrix Multiplication', kind: 'Course', note: 'Master matrix transforms visually.' },
    ],
    linkedSimulation: 'cuda-matrix',
    quiz: {
      question: 'To compute entry C[row, col] in C = A × B, which values do you multiply and sum?',
      options: [
        'Column `row` of A with Row `col` of B',
        'Row `row` of A with Column `col` of B',
        'Only the diagonal entries of A and B',
        'All entries of A added to all entries of B',
      ],
      correctIndex: 1,
      explanation: 'Matrix multiplication pairs each entry across row `row` of A with the matching entry down column `col` of B.',
    },
  },
  {
    id: 'g11-tensor-hardware',
    grade: 11,
    track: 'ai-tensor',
    roleFocus: 'hardware',
    title: 'Tensor Cores & Pipelined MAC Arrays (Hardware)',
    durationMin: 16,
    summary:
      'Instead of executing one scalar multiply-add at a time, NVIDIA Tensor Core hardware computes an entire 4×4 matrix multiply-accumulate (D = A × B + C) in a single clock-pipelined operation.',
    keyTakeaways: [
      'A MAC (Multiply-Accumulate) unit computes a × b + c directly in silicon.',
      'FP16 / BF16 inputs save wires and area while FP32 accumulation keeps training accurate.',
      'Hardware pipelining lets new matrix tiles enter every cycle while prior tiles finish.',
    ],
    artifactTitle: 'Mixed-Precision Tensor Core Math',
    artifactLanguage: 'math',
    artifactBody: `Standard scalar FMA:    1 multiply + 1 add per instruction
4×4 Tensor Core MMA:    4×4×4 = 64 multiplies + 64 adds in one matrix op!

Precision trick: Multiply in 16-bit (FP16/BF16) -> Accumulate in 32-bit (FP32)`,
    milestonePrompt: 'Compare how many bits of bandwidth are saved per weight when switching from 32-bit FP32 to 16-bit BF16.',
    schoolSubjects: ['Binary Floating Point', 'Hardware Pipelining'],
    studyResources: [
      { title: 'Digital Design & Computer Architecture (Harris)', kind: 'Book', note: 'Learn pipelining and ALU datapaths.' },
    ],
    linkedSimulation: 'cuda-matrix',
    quiz: {
      question: 'Why do Tensor Cores commonly multiply in FP16/BF16 while accumulating sums in FP32?',
      options: [
        '16-bit inputs double memory/area efficiency while 32-bit sums avoid losing small decimal updates',
        '32-bit numbers cannot be stored in memory',
        '16-bit numbers cannot be multiplied',
        'Hardware pipelines only understand 16-bit addition',
      ],
      correctIndex: 0,
      explanation: 'Mixed precision shrinks multiplier size and memory traffic while preserving wide dynamic range during accumulation.',
    },
  },
  {
    id: 'g11-tensor-tiling',
    grade: 11,
    track: 'parallel-cuda',
    roleFocus: 'software',
    title: 'Shared Memory Tiling Optimization (Software)',
    durationMin: 16,
    summary:
      'Instead of repeatedly fetching the same numbers from slow off-chip DRAM, GPU software engineers load small square tiles into ultra-fast on-chip Shared Memory so every thread in a block reuses them.',
    keyTakeaways: [
      'On-chip shared memory is orders of magnitude faster than HBM/DRAM.',
      'Threads collaborate using __syncthreads() after loading a tile before computing.',
      'Tiling by factor T cuts global DRAM traffic by T×.',
    ],
    artifactTitle: 'Tiled Matrix Traffic Savings',
    artifactLanguage: 'math',
    artifactBody: `Naive N×N matmul reads from global memory per output:  2N values
Tiled (tile size T) reads from global memory per output: 2N / T values

With T = 16: global memory traffic drops by 16×!`,
    milestonePrompt: 'Compare a naive 64×64 matrix multiply with a 16×16 tiled approach for global memory reads.',
    schoolSubjects: ['Factorization', 'Efficiency Analysis'],
    studyResources: [
      { title: 'Programming Massively Parallel Processors (Ch. 5)', kind: 'Book', note: 'Walk through tiled matrix multiplication in CUDA.' },
    ],
    linkedSimulation: 'cuda-matrix',
    quiz: {
      question: 'What is the primary purpose of tiling matrices into on-chip Shared Memory?',
      options: [
        'To reduce the number of slow global memory reads by reusing data locally',
        'To change the mathematical result of the matrix product',
        'To turn parallel threads into a single CPU thread',
        'To make matrices larger than the GPU RAM',
      ],
      correctIndex: 0,
      explanation: 'Sharing loaded sub-tiles among nearby threads drastically cuts expensive off-chip memory traffic.',
    },
  },
  {
    id: 'g11-gradients',
    grade: 11,
    track: 'math-physics',
    roleFocus: 'both',
    title: 'Gradients & Learning by Nudging Weights',
    durationMin: 15,
    summary:
      'Training an AI model means measuring how wrong its prediction is (the loss), computing the calculus slope (gradient), and nudging millions of weights slightly downhill.',
    keyTakeaways: [
      'The derivative dLoss/dw tells both direction and steepness of the error.',
      'Weight update rule: w_new = w_old − learningRate × gradient.',
      'Too big a step overshoots the minimum; too small learns painfully slowly.',
    ],
    artifactTitle: 'Gradient Descent Step',
    artifactLanguage: 'python',
    artifactBody: `def train_step(weight, grad, lr=0.05):
    # Subtracting moves opposite the upward slope -> downhill
    return weight - lr * grad

# Example: w = 3.0, grad = 6.0, lr = 0.1
# w_new = 3.0 - 0.1 * 6.0 = 2.4`,
    milestonePrompt: 'Trace 3 update steps by hand for loss(w) = w² starting at w = 4 with lr = 0.25.',
    schoolSubjects: ['AP Calculus Derivatives', 'Optimization'],
    studyResources: [
      { title: 'PyTorch Autograd Tutorial', kind: 'Course', note: 'See automatic derivatives run on GPU tensors.' },
    ],
    quiz: {
      question: 'Suppose the gradient dLoss/dw is positive (+4.0). To make the loss smaller, how should you update weight w?',
      options: ['Increase w', 'Decrease w', 'Multiply w by 4', 'Leave w unchanged'],
      correctIndex: 1,
      explanation: 'A positive slope means loss rises as w increases, so moving downhill requires decreasing w (subtracting lr × gradient).',
    },
  },

  // ---- GRADE 12 ----
  {
    id: 'g12-silicon-hierarchy',
    grade: 12,
    track: 'robotics-hardware',
    roleFocus: 'hardware',
    title: 'Inside a Modern GPU Die & Memory Hierarchy (Hardware)',
    durationMin: 18,
    summary:
      'Trace data from stacked HBM high-bandwidth memory, across silicon interposers, through a massive shared L2 cache, into Streaming Multiprocessors (SMs) and register files.',
    keyTakeaways: [
      'Every level closer to the ALU is smaller, lower latency, and more energy efficient.',
      'HBM stacks vertical memory dies for multi-terabyte/sec bandwidth.',
      'NVLink connects multiple GPUs together far faster than PCIe motherboard slots.',
    ],
    artifactTitle: 'Memory Latency Hierarchy',
    artifactLanguage: 'pseudocode',
    artifactBody: `Registers         -> fastest  (directly inside each SM)
Shared Mem / L1   -> very fast (per-SM on-chip SRAM)
L2 Cache          -> fast      (shared across all SMs)
HBM / GDDR        -> large     (stacked/board memory)
Host RAM via PCIe -> slowest   (across motherboard bus)`,
    milestonePrompt: 'Diagram the path of a single tensor tile from host CPU RAM to a GPU Streaming Multiprocessor.',
    schoolSubjects: ['AP Physics C: E&M', 'System Architecture'],
    studyResources: [
      { title: 'NVIDIA Architecture Whitepapers', kind: 'Book', note: 'Study real SM, L2, HBM, and NVLink block diagrams.' },
    ],
    linkedSimulation: 'vlsi-floorplan',
    quiz: {
      question: 'Which memory level sits closest to the GPU compute cores with the lowest access latency?',
      options: ['Host RAM over PCIe', 'HBM / GDDR DRAM', 'Shared L2 Cache', 'On-SM Register File'],
      correctIndex: 3,
      explanation: 'Registers reside directly inside each Streaming Multiprocessor right beside the arithmetic pipelines.',
    },
  },
  {
    id: 'g12-bvh',
    grade: 12,
    track: 'graphics',
    roleFocus: 'software',
    title: 'BVH Trees: Real-Time Ray Tracing Software (Software)',
    durationMin: 17,
    summary:
      'Checking a ray against 10 million triangles one-by-one is impossibly slow. A Bounding Volume Hierarchy (BVH) wraps clusters inside nested boxes so rays skip whole regions in one test.',
    keyTakeaways: [
      'BVH reduces per-ray triangle tests from O(N) to roughly O(log N).',
      'If a ray misses a parent bounding box, every child triangle inside is skipped instantly.',
      'Dedicated RT cores accelerate box and triangle intersection checks directly in silicon.',
    ],
    artifactTitle: 'Recursive BVH Skip Rule',
    artifactLanguage: 'cpp',
    artifactBody: `bool hitBVH(const Ray& r, const BVHNode* node) {
    if (!intersectsBox(r, node->bounds)) return false; // skip subtree!
    if (node->isLeaf()) return intersectsTriangles(r, node);
    return hitBVH(r, node->left) || hitBVH(r, node->right);
}`,
    milestonePrompt: 'Estimate how many checks a balanced binary BVH needs for 1,048,576 triangles vs. brute force.',
    schoolSubjects: ['Logarithms', 'Trees & Recursion'],
    studyResources: [
      { title: 'Ray Tracing: The Next Week', kind: 'Book', note: 'Implement a working BVH acceleration tree in C++.' },
    ],
    linkedSimulation: 'raytracing',
    quiz: {
      question: 'Approximately how does a balanced BVH change the number of tests per ray as triangle count N grows?',
      options: [
        'From O(N) linear to roughly O(log N) logarithmic',
        'From O(N) linear to O(N²) quadratic',
        'It checks every triangle twice as often',
        'It removes the need for ray directions',
      ],
      correctIndex: 0,
      explanation: 'Bounding boxes prune large branches of the scene tree at once, dropping traversal cost to roughly logarithmic in N.',
    },
  },
  {
    id: 'g12-rtl-timing',
    grade: 12,
    track: 'robotics-hardware',
    roleFocus: 'hardware',
    title: 'Timing Closure, Verification & Physical Silicon (Hardware)',
    durationMin: 17,
    summary:
      'Before taping out a chip costing millions to fabricate, hardware engineers verify every corner case in simulation and ensure signals arrive between flip-flops within a single clock period.',
    keyTakeaways: [
      'Setup time check: a signal must travel through logic gates before the next clock tick.',
      'Formal verification and testbenches catch rare bugs before silicon manufacturing.',
      'Physical design engineers place and route millions of standard cells while minimizing wire delay.',
    ],
    artifactTitle: 'Clock Period Timing Budget',
    artifactLanguage: 'math',
    artifactBody: `At 2.0 GHz clock frequency:
  1 clock cycle = 1 / 2,000,000,000 s = 0.50 nanoseconds (500 picoseconds!)

All logic delay + wire delay between registers MUST finish in < 500 ps.`,
    milestonePrompt: 'Calculate the cycle period in picoseconds for a GPU running at 2.5 GHz.',
    schoolSubjects: ['Physics Wave Speed', 'Calculus Optimization'],
    studyResources: [
      { title: 'Tiny Tapeout', kind: 'Tool', note: 'Students can design and fabricate real mini ASICs on open silicon.' },
    ],
    linkedSimulation: 'vlsi-floorplan',
    quiz: {
      question: 'What happens if signals through a combinational circuit take longer than one clock period to reach the next flip-flop?',
      options: [
        'A timing violation occurs and the chip captures corrupt data',
        'The chip automatically doubles its memory size',
        'The monitor increases screen resolution',
        'Nothing changes',
      ],
      correctIndex: 0,
      explanation: 'If logic paths miss setup timing before the clock edge, flip-flops latch unstable values, forcing lower clock speeds or logic redesign.',
    },
  },
  {
    id: 'g12-portfolio-capstone',
    grade: 12,
    track: 'ai-tensor',
    roleFocus: 'both',
    title: 'Shipping a Hardware or Software Capstone',
    durationMin: 16,
    summary:
      'Top hardware and software teams hire builders who measure, profile, and explain trade-offs clearly. Turn your best Verilog, graphics, CUDA, or robotics work into a reproducible portfolio piece.',
    keyTakeaways: [
      'Measure real bottlenecks before optimizing (clock/area or CPU vs. GPU latency).',
      'Document architecture diagrams, ablations, and failure modes honestly.',
      'Target college majors: EE / Computer Engineering for Hardware; CS / Applied Math for Software.',
    ],
    artifactTitle: 'Engineering README Checklist',
    artifactLanguage: 'pseudocode',
    artifactBody: `1. Problem statement & measurable target (e.g., 60 FPS, <10 ms latency, or 200 MHz timing)
2. Baseline design (simple CPU reference or unpipelined RTL)
3. Optimized design (CUDA kernel, BVH, sensor fusion, or pipelined RTL)
4. Quantitative benchmark chart (throughput, speedup, or LUT/power cost)
5. What broke & what I would test next`,
    milestonePrompt: 'Log your capstone plan inside the Portfolio tab with concrete measurable goals.',
    schoolSubjects: ['Technical Writing', 'Capstone Engineering'],
    studyResources: [
      { title: 'NVIDIA Internships Prep Checklist', kind: 'Course', note: 'Review C++/CUDA or Verilog/ASIC interview fundamentals.' },
    ],
    linkedSimulation: 'robotics',
    quiz: {
      question: 'What makes a high-school or college engineering portfolio project stand out most to NVIDIA recruiters?',
      options: [
        'Long marketing buzzwords without working code or schematics',
        'A clean baseline compared quantitatively against a profiled optimization',
        'Copying a tutorial verbatim with no benchmarks',
        'Hiding mistakes and skipping documentation',
      ],
      correctIndex: 1,
      explanation: 'Engineers value measured thinking: starting from a clean baseline, identifying a bottleneck, optimizing it, and documenting real results.',
    },
  },
];

export const STAGE_GROUPS = [
  {
    stage: 'Stage 01',
    grades: 'Grade 5',
    title: 'Pixels, Switches & Logic',
    description: 'Build intuition for coordinates, RGB colors, semiconductors, binary switches, and step-by-step algorithms.',
    image: '/src/assets/images/track_silicon_wafer_1797774815873.jpg',
    imageAlt: 'Macro studio photograph of a patterned silicon microchip wafer next to precision calipers.',
    targetGrade: 5 as GradeLevel,
  },
  {
    stage: 'Stage 02',
    grades: 'Grades 6–8',
    title: 'Parallel Math, Adders & Motion',
    description: 'Move from serial problem solving into GPU parallelism, binary adders, 3D reflection angles, and LIDAR pathfinding.',
    image: '/src/assets/images/track_robotics_lidar_1797774817235.jpg',
    imageAlt: 'Compact anodized aluminum autonomous robot rover with optical lidar turret on a concrete studio floor.',
    targetGrade: 6 as GradeLevel,
  },
  {
    stage: 'Stage 03',
    grades: 'Grades 9–12',
    title: 'Verilog, CUDA, Tensor Cores & Silicon',
    description: 'Master C++ memory layout, Verilog RTL, warp-level CUDA kernels, Tensor Core pipelines, and BVH ray tracing.',
    image: '/src/assets/images/track_graphics_raytracing_1797774814501.jpg',
    imageAlt: 'Minimalist studio physics render of crisp white and emerald light rays bouncing through glass prism and chrome sphere.',
    targetGrade: 10 as GradeLevel,
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Transistor',
    role: 'hardware',
    grade: 5,
    plainSummary: 'A microscopic semiconductor switch turned ON or OFF by a tiny electrical voltage.',
    whyItMatters: 'Tens of billions of transistors combine to form every logic gate, register, and ALU on a GPU.',
  },
  {
    term: 'Logic Gate (AND / OR / XOR)',
    role: 'hardware',
    grade: 5,
    plainSummary: 'A small circuit of transistors that outputs 0 or 1 based on simple rules.',
    whyItMatters: 'Wiring XOR and AND gates together builds adders, multiplexers, and arithmetic units.',
  },
  {
    term: 'Pixel & RGB Buffer',
    role: 'software',
    grade: 5,
    plainSummary: 'A grid cell holding Red, Green, and Blue intensity numbers (0–255) that form one dot on screen.',
    whyItMatters: 'Every 3D frame ends as a giant 2D numeric buffer written in parallel by GPU shaders.',
  },
  {
    term: 'Parallelism',
    role: 'both',
    grade: 6,
    plainSummary: 'Running thousands of independent calculations at the exact same instant instead of one after another.',
    whyItMatters: 'Parallel hardware cores + parallel CUDA/shader software are the core identity of a GPU.',
  },
  {
    term: 'Half Adder & Full Adder',
    role: 'hardware',
    grade: 7,
    plainSummary: 'Gate circuits that add binary bits together and produce a Sum wire and Carry wire.',
    whyItMatters: 'Every score, coordinate, and matrix multiply on silicon reduces to fast binary adders.',
  },
  {
    term: 'Surface Normal',
    role: 'software',
    grade: 7,
    plainSummary: 'A unit vector pointing perpendicular (90°) straight out from a surface at a hit point.',
    whyItMatters: 'Normals determine mirror reflection angles, shadows, and diffuse lighting brightness.',
  },
  {
    term: 'LIDAR Time-of-Flight',
    role: 'hardware',
    grade: 8,
    plainSummary: 'A laser distance sensor that calculates obstacle depth from the nanosecond echo return time.',
    whyItMatters: 'Provides reliable 3D spatial sensing for autonomous vehicles and warehouse robots.',
  },
  {
    term: 'A* Pathfinding',
    role: 'software',
    grade: 8,
    plainSummary: 'A graph search algorithm combining traveled cost g(n) with goal estimate h(n).',
    whyItMatters: 'Lets robots compute collision-free routes rapidly on real-time sensor maps.',
  },
  {
    term: 'Verilog RTL',
    role: 'hardware',
    grade: 9,
    plainSummary: 'A Hardware Description Language defining registers and combinational logic between clock edges.',
    whyItMatters: 'NVIDIA ASIC and GPU architecture engineers write and verify RTL before chips are manufactured.',
  },
  {
    term: 'Dot Product',
    role: 'both',
    grade: 9,
    plainSummary: 'Multiplying matching components of two vectors and summing them into one number.',
    whyItMatters: 'Powers 3D shading, reflection vectors, and every neuron inside neural networks.',
  },
  {
    term: 'CUDA Kernel & Warp',
    role: 'software',
    grade: 10,
    plainSummary: 'A GPU function launched across grids of thread blocks, executed in lockstep groups of 32 threads (warps).',
    whyItMatters: 'Writing divergence-free CUDA kernels unlocks massive throughput across Streaming Multiprocessors.',
  },
  {
    term: 'SRAM vs. HBM',
    role: 'hardware',
    grade: 10,
    plainSummary: 'Fast on-die cache memory (SRAM) versus stacked high-capacity off-die memory (HBM).',
    whyItMatters: 'Balancing memory bandwidth with compute ALUs decides real-world chip performance.',
  },
  {
    term: 'Tensor Core',
    role: 'both',
    grade: 11,
    plainSummary: 'Specialized hardware unit computing whole matrix multiply-accumulate tiles in one operation.',
    whyItMatters: 'Accelerates AI training and inference orders of magnitude beyond scalar math.',
  },
  {
    term: 'Shared Memory Tiling',
    role: 'software',
    grade: 11,
    plainSummary: 'Loading small sub-matrices into fast on-chip SRAM so threads reuse data without hitting main DRAM.',
    whyItMatters: 'Turns memory-starved matrix loops into near-peak silicon utilization.',
  },
  {
    term: 'BVH & RT Core',
    role: 'both',
    grade: 12,
    plainSummary: 'Nested bounding boxes (BVH) accelerated by dedicated ray-intersection hardware (RT Cores).',
    whyItMatters: 'Makes cinematic ray-traced lighting run smoothly in real time.',
  },
  {
    term: 'Timing Closure',
    role: 'hardware',
    grade: 12,
    plainSummary: 'Verifying every signal travels between flip-flops faster than one clock tick across temperature corners.',
    whyItMatters: 'Mandatory sign-off gate before sending a multi-billion-transistor GPU design to the foundry.',
  },
];

export const CAREER_ROLES: CareerRoleGuide[] = [
  {
    title: 'GPU Architecture & ASIC Design Engineer',
    category: 'hardware',
    teamFocus: 'Streaming Multiprocessors, Tensor Cores, RT Cores, and memory subsystems',
    dailyWork: 'Write SystemVerilog/Verilog RTL, build cycle-accurate C++ performance models, and balance silicon area, power, and clocks.',
    collegeMajors: ['Electrical & Computer Engineering (ECE)', 'Computer Engineering'],
    keySkills: ['Verilog / SystemVerilog', 'Computer Architecture', 'Digital Logic', 'C++ Modeling'],
  },
  {
    title: 'Physical Design & Silicon Verification Engineer',
    category: 'hardware',
    teamFocus: 'Turning verified RTL into physical nanometer transistor layouts & catching bugs pre-tapeout',
    dailyWork: 'Run timing closure, design power/clock trees, and write constrained-random verification testbenches.',
    collegeMajors: ['Electrical Engineering', 'VLSI / Microelectronics'],
    keySkills: ['Static Timing Analysis', 'CMOS Physics', 'UVM / Verification', 'Python / Tcl'],
  },
  {
    title: 'Embedded Robotics & Jetson Hardware Engineer',
    category: 'hardware',
    teamFocus: 'Edge AI boards, camera/LIDAR interfaces, PCB signal integrity, and thermal design',
    dailyWork: 'Design high-speed sensor boards, validate power delivery, and bring up real-time autonomous platforms.',
    collegeMajors: ['Electrical Engineering', 'Mechatronics / Robotics'],
    keySkills: ['PCB Layout', 'Sensors & I/O Buses', 'Thermal Design', 'Embedded C'],
  },
  {
    title: 'CUDA & GPU Systems Software Engineer',
    category: 'software',
    teamFocus: 'CUDA compiler, parallel libraries (cuBLAS, cuDNN), drivers, and multi-GPU scaling',
    dailyWork: 'Profile warp occupancy, eliminate memory bottlenecks, and ship high-throughput C++ and CUDA kernels.',
    collegeMajors: ['Computer Science', 'Computer Engineering'],
    keySkills: ['C++', 'CUDA', 'Parallel Algorithms', 'Memory Systems'],
  },
  {
    title: 'Real-Time Graphics & Ray Tracing Engineer',
    category: 'software',
    teamFocus: 'Physically based rendering, Vulkan/DirectX shaders, DLSS upscaling, and game engine SDKs',
    dailyWork: 'Implement BVH traversal, denoising filters, and frame-time optimizations under strict 8–16 ms budgets.',
    collegeMajors: ['Computer Science', 'Applied Math & Graphics'],
    keySkills: ['Linear Algebra', 'HLSL / GLSL / Vulkan', 'C++', 'Optics & Shading'],
  },
  {
    title: 'AI Inference & Autonomous Driving Software Engineer',
    category: 'software',
    teamFocus: 'TensorRT quantization, transformer kernels, sensor fusion, and real-time path planning',
    dailyWork: 'Optimize neural networks for low latency and connect perception models safely to vehicle control.',
    collegeMajors: ['Computer Science', 'Robotics / Applied Math'],
    keySkills: ['PyTorch / TensorRT', 'C++ / Python', 'Linear Algebra & Calculus', 'Graph Search'],
  },
];
