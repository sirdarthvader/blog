import type { GraphSource } from './siteGraph';

// Made-up content that shows how the graph looks with a few dozen pieces.
// None of these pages exist, so the demo graph is built with linkable: false.
export const demoSources: GraphSource[] = [
  // Frameworks: the Fluffy series
  { kind: 'blog', slug: 'fluffy-1', title: 'Building Fluffy, Part 1: Routing and SSR', description: 'File-based routing, server rendering and hydration in a framework small enough to read.', tags: ['react', 'frameworks'] },
  { kind: 'blog', slug: 'fluffy-2', title: 'Building Fluffy, Part 2: Data loading', description: 'Loaders, caching and why data fetching shapes the whole framework.', tags: ['react', 'frameworks'], story: ['blog/fluffy-1'] },
  { kind: 'blog', slug: 'fluffy-3', title: 'Building Fluffy, Part 3: Streaming', description: 'Sending HTML in chunks, and what Suspense does on the server.', tags: ['react', 'frameworks'], story: ['blog/fluffy-2'], links: ['blog/queues-and-backpressure'] },
  { kind: 'blog', slug: 'fluffy-4', title: 'Building Fluffy, Part 4: Client navigation', description: 'Moving between pages without a full reload.', tags: ['react', 'frameworks'], story: ['blog/fluffy-3'] },
  { kind: 'blog', slug: 'how-hydration-works', title: 'How hydration actually works', description: 'What React does when it takes over HTML the server already sent.', tags: ['react'], links: ['blog/fluffy-1', 'blog/react-server-components'] },
  { kind: 'blog', slug: 'react-server-components', title: 'React Server Components from scratch', description: 'A tiny RSC implementation to see what the protocol carries.', tags: ['react', 'frameworks'] },
  { kind: 'notes', slug: 'router-dead-ends', title: 'Router dead ends', description: 'Three router designs I tried and dropped.', tags: ['frameworks'], links: ['blog/fluffy-4'] },
  { kind: 'projects', slug: 'fluffy-ts', title: 'fluffy-ts', description: 'A small React framework for learning routing, SSR and hydration.', tags: ['frameworks', 'react'], links: ['blog/fluffy-1', 'blog/fluffy-2', 'blog/fluffy-3', 'blog/fluffy-4'] },

  // Build tools and platform
  { kind: 'blog', slug: 'what-a-bundler-does', title: 'What a bundler actually does', description: 'Resolving, transforming and joining modules, step by step.', tags: ['build-tools', 'platform'] },
  { kind: 'blog', slug: 'nx-task-graph', title: 'Nx and the task graph', description: 'How a monorepo tool decides what to build, and in what order.', tags: ['build-tools', 'platform'] },
  { kind: 'blog', slug: 'module-federation', title: 'Microfrontends with module federation', description: 'Sharing code between apps that deploy on their own.', tags: ['platform', 'frameworks'], links: ['blog/what-a-bundler-does', 'blog/infra-with-cdk'] },
  { kind: 'blog', slug: 'infra-with-cdk', title: 'Infrastructure as code with AWS CDK', description: 'Describing servers and queues in TypeScript.', tags: ['platform', 'backend'] },
  { kind: 'notes', slug: 'monorepo-cache-misses', title: 'Monorepo cache misses', description: 'Why the remote cache missed, and the three fixes that worked.', tags: ['build-tools'], links: ['blog/nx-task-graph'] },

  // Graphs and algorithms series
  { kind: 'blog', slug: 'why-graphs-exist', title: 'Why graphs exist', description: 'The problems that lists and trees cannot model.', tags: ['graphs', 'algorithms'] },
  { kind: 'blog', slug: 'graphs-in-code', title: 'Representing graphs in code', description: 'Edge lists, adjacency lists and matrices.', tags: ['graphs'], story: ['blog/why-graphs-exist'] },
  { kind: 'blog', slug: 'bfs-and-dfs', title: 'Walking graphs: BFS and DFS', description: 'Two ways to visit every node, and when each wins.', tags: ['graphs', 'algorithms'], story: ['blog/why-graphs-exist'] },
  { kind: 'blog', slug: 'topological-sort', title: 'Topological sort and build order', description: 'Ordering work so every dependency comes first.', tags: ['graphs', 'algorithms'], story: ['blog/why-graphs-exist'], links: ['blog/nx-task-graph', 'blog/what-a-bundler-does'] },
  { kind: 'blog', slug: 'shortest-paths', title: 'Weighted graphs and shortest paths', description: "Dijkstra's algorithm with real distances.", tags: ['graphs', 'algorithms'], story: ['blog/why-graphs-exist'] },

  // Backend and systems
  { kind: 'blog', slug: 'caching-layers', title: 'Caching from the CPU to the CDN', description: 'The same idea at every layer of the stack.', tags: ['systems', 'backend'], links: ['blog/database-indexes', 'blog/http-from-scratch', 'notes/monorepo-cache-misses'] },
  { kind: 'blog', slug: 'queues-and-backpressure', title: 'Queues and backpressure', description: 'What happens when producers outrun consumers.', tags: ['systems', 'backend'] },
  { kind: 'blog', slug: 'database-indexes', title: 'How database indexes work', description: 'B-trees, and why some queries stay slow anyway.', tags: ['backend', 'databases'] },
  { kind: 'blog', slug: 'http-from-scratch', title: 'An HTTP server from scratch', description: 'Sockets, parsing and the response bytes.', tags: ['backend', 'systems'], links: ['blog/fluffy-1'] },
  { kind: 'notes', slug: 'consistency-models', title: 'Consistency models cheat sheet', description: 'Strong, eventual and the ones in between.', tags: ['databases', 'systems'], links: ['blog/queues-and-backpressure', 'blog/database-indexes'] },

  // Chess
  { kind: 'projects', slug: 'chess-engine', title: 'chess-engine', description: 'A small chess engine written to learn search.', tags: ['chess', 'algorithms'], links: ['blog/move-generation', 'blog/minimax', 'notes/perft-testing'] },
  { kind: 'blog', slug: 'move-generation', title: 'Chess move generation', description: 'Producing every legal move, fast.', tags: ['chess'], links: ['notes/perft-testing'] },
  { kind: 'blog', slug: 'minimax', title: 'Minimax and alpha-beta pruning', description: 'Searching a game tree without visiting all of it.', tags: ['chess', 'algorithms'], links: ['blog/bfs-and-dfs'] },
  { kind: 'notes', slug: 'perft-testing', title: 'Perft testing', description: 'Counting moves to catch generator bugs.', tags: ['chess'] },

  // Mathematics and physics
  { kind: 'blog', slug: 'why-study-physics', title: 'Why programmers should study physics', description: 'Models, approximations and knowing what you ignored.', tags: ['physics'], links: ['notes/feynman-notes'] },
  { kind: 'blog', slug: 'springs-and-easing', title: 'Springs, damping and UI motion', description: 'Spring physics behind animations that feel right.', tags: ['physics', 'motion'], links: ['blog/why-study-physics', 'blog/linear-algebra-for-ui'] },
  { kind: 'blog', slug: 'linear-algebra-for-ui', title: 'Linear algebra for UI animation', description: 'Matrices behind every CSS transform.', tags: ['math', 'motion'] },
  { kind: 'blog', slug: 'force-directed-graphs', title: 'How this graph lays itself out', description: 'Springs and repulsion turn a list of links into a map.', tags: ['graphs', 'physics', 'motion'], links: ['blog/springs-and-easing', 'blog/graphs-in-code', 'projects/personal-site'] },
  { kind: 'notes', slug: 'feynman-notes', title: "Notes on Feynman's lectures", description: 'Chapters I keep coming back to.', tags: ['physics', 'math'] },

  // Tools and learning
  { kind: 'notes', slug: 'neovim-setup', title: 'My Neovim setup', description: 'Plugins I kept, and the ones I removed.', tags: ['tooling'] },
  { kind: 'notes', slug: 'learning-in-public', title: 'Learning in public', description: 'Why I write down what I do not know yet.', tags: ['writing'] },
  { kind: 'blog', slug: 'engineering-diary', title: 'Keeping an engineering diary', description: 'A daily log that turned into this site.', tags: ['writing', 'tooling'], links: ['notes/learning-in-public', 'notes/neovim-setup'] },
  { kind: 'projects', slug: 'personal-site', title: 'This site', description: 'The Astro site you are reading, and this graph.', tags: ['writing', 'frameworks'], links: ['blog/engineering-diary'] },
];
