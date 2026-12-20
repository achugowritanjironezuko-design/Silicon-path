import { QuizQuestion, SimulationId } from '../types';

export interface SimulationQuizItem extends QuizQuestion {
  id: string;
}

export const SIMULATION_QUIZZES: Record<SimulationId, SimulationQuizItem[]> = {
  'vlsi-floorplan': [
    {
      id: 'sim_vlsi_1',
      question:
        'Why should HBM Memory Controllers be placed along the outer perimeter edges of the GPU silicon die?',
      options: [
        'So short physical traces connect directly to the off-die HBM stacks without crossing compute cores',
        'Because perimeter tiles automatically run without electricity',
        'Because caches cannot sit near the center of a chip',
        'To block heat from leaving the package',
      ],
      correctIndex: 0,
      explanation:
        'Memory controllers interface with external HBM stacks via package micro-bumps at the die edge; placing them inside forces long, bandwidth-limiting wire detours.',
    },
    {
      id: 'sim_vlsi_2',
      question:
        'In the VLSI Floorplanner, if your design fails Timing Closure at 2.4 GHz (critical path > clock period), which physical change fixes it without lowering clock speed?',
      options: [
        'Move L2 SRAM Cache banks closer to your SM/ALU and Tensor Core blocks to shorten wire delay',
        'Remove all L2 SRAM Caches from the chip',
        'Move every Memory Controller into the middle of the die',
        'Double the cooling limit without moving any blocks',
      ],
      correctIndex: 0,
      explanation:
        'Critical path delay equals logic delay plus wire delay. Placing L2 SRAM adjacent to compute blocks shortens interconnect distance so signals arrive within the clock period.',
    },
    {
      id: 'sim_vlsi_3',
      question:
        'What happens when four high-power Tensor Core and ALU blocks are packed touching each other in the center of the die?',
      options: [
        'A severe thermal hotspot forms, pushing junction temperature past safe limits and throttling TFLOPS',
        'The chip runs cooler because blocks share power',
        'Memory bandwidth automatically doubles',
        'Clock period increases to 10 nanoseconds',
      ],
      correctIndex: 0,
      explanation:
        'Packing high-wattage blocks creates localized thermal coupling; interleaving cooler L2 SRAM cache banks spreads heat evenly across the silicon area.',
    },
  ],
  parallelism: [
    {
      id: 'sim_parallel_1',
      question:
        'In the CPU vs. GPU Race, why does a 64-core GPU finish shading 256 pixels faster than 4 fast CPU cores?',
      options: [
        'Each pixel is independent, so the GPU computes dozens of pixels simultaneously per cycle',
        'Each individual GPU core has a higher clock speed than a CPU core',
        'The GPU skips shading half of the pixels',
        'CPUs cannot perform addition on pixel numbers',
      ],
      correctIndex: 0,
      explanation:
        'Graphics workloads are embarrassingly parallel: trading single-thread clock speed for dozens of parallel execution lanes delivers huge frame-rate throughput.',
    },
    {
      id: 'sim_parallel_2',
      question:
        'If 128 independent pixels need shading and a GPU completes 32 pixels per cycle, how many cycles does it take?',
      options: ['2 cycles', '4 cycles', '8 cycles', '32 cycles'],
      correctIndex: 1,
      explanation: '128 total pixels divided by 32 pixels per cycle equals 4 cycles.',
    },
    {
      id: 'sim_parallel_3',
      question:
        'Which type of problem would NOT speed up much when moved from a 4-core CPU to a 64-core GPU?',
      options: [
        'Brightening 1 million pixels in a photo',
        'A strict step-by-step chain where step N depends on the exact result of step N−1',
        'Multiplying two 1024×1024 matrices',
        'Testing 50,000 rays against triangles',
      ],
      correctIndex: 1,
      explanation:
        'Sequential dependencies force cores to wait on the prior result, leaving extra parallel GPU lanes idle.',
    },
  ],
  raytracing: [
    {
      id: 'sim_raytrace_1',
      question:
        'In the Ray Tracer Chamber, what direction does the yellow dashed surface normal point at a hit point on the sphere?',
      options: [
        'Straight outward from the center of the sphere, perpendicular (90°) to the surface',
        'Parallel along the incoming light beam',
        'Always straight toward the emitter',
        'Always straight downward',
      ],
      correctIndex: 0,
      explanation:
        'On a sphere centered at C, the outward normal at hit point P is the normalized vector P − C, perpendicular to the tangent plane.',
    },
    {
      id: 'sim_raytrace_2',
      question:
        'What happens in the vector reflection equation r = d − 2(d · n)n if a ray hits a mirror at 0° head-on (d = −n)?',
      options: [
        'It bounces straight back along n',
        'It passes straight through unchanged',
        'It reflects at 90° sideways',
        'Its length shrinks to zero',
      ],
      correctIndex: 0,
      explanation:
        'When d = −n, d · n = −1, so r = −n − 2(−1)n = +n, reversing directly back along the normal.',
    },
    {
      id: 'sim_raytrace_3',
      question:
        'Why do real-time ray tracers cap Max Bounce Depth (for example, 2 to 4 bounces)?',
      options: [
        'Each extra bounce multiplies intersection tests and memory traffic inside a tight 8–16 ms frame budget',
        'Light physics forbids more than 4 reflections',
        'Mirrors stop reflecting after 3 hits in real life',
        'GPUs can only store 4 vectors at once',
      ],
      correctIndex: 0,
      explanation:
        'Most visible energy is captured in the first few bounces; capping depth keeps frame times predictable.',
    },
  ],
  'cuda-matrix': [
    {
      id: 'sim_cuda_1',
      question:
        'In a 4×4 matrix multiplication with 2×2 thread blocks, which Block (blockIdx.x, blockIdx.y) computes output cell C[3][1]?',
      options: ['Block (0, 1)', 'Block (1, 0)', 'Block (0, 0)', 'Block (1, 1)'],
      correctIndex: 0,
      explanation:
        'blockIdx.x = floor(col / blockDim.x) = floor(1 / 2) = 0, and blockIdx.y = floor(row / blockDim.y) = floor(3 / 2) = 1.',
    },
    {
      id: 'sim_cuda_2',
      question:
        'In the CUDA Matrix Kernel lab, how many multiply-and-add pairs does ONE thread perform to compute one cell C[row][col] of a 6×6 matrix?',
      options: ['6 multiply-adds', '12 multiply-adds', '36 multiply-adds', '216 multiply-adds'],
      correctIndex: 0,
      explanation:
        'One output cell is the dot product of one row of length 6 from A and one column of length 6 from B (6 multiplies + 6 adds).',
    },
    {
      id: 'sim_cuda_3',
      question:
        'Why do all threads in a 2×2 or 16×16 thread block cooperate to load tiles into Shared Memory?',
      options: [
        'Every entry loaded from A or B is reused by multiple threads in the block, cutting slow DRAM reads',
        'Shared memory increases the size of the matrices automatically',
        'Global DRAM cannot hold integers',
        'Shared memory lets threads skip the dot product',
      ],
      correctIndex: 0,
      explanation:
        'Tiling reuses each fetched element T times across the thread block, reducing global memory bandwidth demand by factor T.',
    },
  ],
  robotics: [
    {
      id: 'sim_robotics_1',
      question:
        'In the LIDAR Path Planner, why do walls turn amber only when inside the rover’s sensor radius?',
      options: [
        'Physical LIDAR pulses only detect obstacles within their maximum range before reflections become too weak',
        'Walls outside sensor range do not exist',
        'A* search deletes walls far from the rover',
        'Amber tiles speed up the rover wheels',
      ],
      correctIndex: 0,
      explanation:
        'Autonomous robots perceive only what lies within active sensor range and line of sight, updating their map dynamically as they move.',
    },
    {
      id: 'sim_robotics_2',
      question:
        'When you add a wall directly onto the green A* route, what does the planner do immediately?',
      options: [
        'Recomputes the shortest collision-free path around the new obstacle',
        'Drives straight through the wall anyway',
        'Stops all future planning permanently',
        'Increases LIDAR range to 100 tiles',
      ],
      correctIndex: 0,
      explanation:
        'Real-time planning loops re-evaluate f(n) = g(n) + h(n) whenever new obstacle cells appear.',
    },
    {
      id: 'sim_robotics_3',
      question:
        'If the rover completely seals off the Charging Dock with walls, what is the correct autonomous behavior?',
      options: [
        'Report "No clear route" instead of colliding with an obstacle',
        'Ignore the walls and teleport to the dock',
        'Spin forever without checking',
        'Erase the dock from the map',
      ],
      correctIndex: 0,
      explanation:
        'Safety-critical robotics software must detect unreachable goals cleanly and halt safely rather than commanding an unsafe move.',
    },
  ],
};
