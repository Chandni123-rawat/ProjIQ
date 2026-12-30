// PHASE 1 MOCK DATA
// All data in this file is static mock data for frontend development.
// In later phases, projects and questions will come from the backend API.

export const MOCK_EXTRACTED_PROJECTS = [
  {
    id: 'proj-campus-cart',
    title: 'CampusCart — Multi-Vendor Student Marketplace',
    duration: 'Aug 2025 – Nov 2025',
    summary:
      'Full-stack web application enabling university students to list, search, and reserve second-hand textbooks and electronics within campus.',
    techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'JWT', 'REST API'],
    features: [
      'Role-based access for buyers and student sellers using JWT authentication',
      'Paginated listing search with category, price range, and condition filters',
      'Atomic item reservation flow preventing double-booking of limited stock',
      'Image upload pipeline with size and MIME-type validation',
    ],
  },
  {
    id: 'proj-pulse-api',
    title: 'PulseWatch — API Uptime & Latency Monitor',
    duration: 'Jan 2026 – Mar 2026',
    summary:
      'Automated health-check service that polls registered HTTP endpoints on a schedule, records response times, and flags downtime incidents.',
    techStack: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker'],
    features: [
      'Configurable health-check intervals per endpoint stored in PostgreSQL',
      'Redis-backed job queue for dispatching periodic HTTP probes',
      'Incident state tracking (UP, DEGRADED, DOWN) with consecutive-failure threshold',
      'REST endpoints returning 24-hour p95 latency and uptime percentage',
    ],
  },
  {
    id: 'proj-syncboard',
    title: 'SyncBoard — Real-Time Study Group Task Tracker',
    duration: 'Apr 2026 – Jun 2026',
    summary:
      'Collaborative Kanban board for small project teams with live task status updates and activity history.',
    techStack: ['React', 'Node.js', 'Socket.IO', 'MongoDB', 'Tailwind CSS'],
    features: [
      'Room-based WebSocket channels scoped to individual study boards',
      'Optimistic UI updates when moving cards across Todo, In Progress, and Done',
      'Persisted board activity log recording who moved or edited each task',
      'Input sanitization and board-membership checks on socket events',
    ],
  },
]

export const QUESTION_CATEGORIES = [
  {
    id: 'technical-fundamentals',
    title: 'Technical Fundamentals',
    shortLabel: 'Fundamentals',
    description:
      'Core concepts, protocols, runtime behavior, and data-layer principles behind the technologies used in your selected project.',
    focusPoints: [
      'How the chosen frameworks, databases, and protocols actually work under the hood',
      'Trade-offs of data models, indexing, state management, and auth mechanisms',
    ],
  },
  {
    id: 'backend-implementation',
    title: 'Backend Implementation',
    shortLabel: 'Backend',
    description:
      'Concrete implementation decisions, API contracts, concurrency handling, validation, and how specific project features work.',
    focusPoints: [
      'Endpoint design, status codes, error handling, and request validation',
      'Race conditions, transactions, background jobs, and authorization checks',
    ],
  },
  {
    id: 'system-architecture',
    title: 'System Architecture',
    shortLabel: 'Architecture',
    description:
      'End-to-end architecture, component boundaries, scaling bottlenecks, trade-offs, and clearly labelled hypothetical improvements.',
    focusPoints: [
      'Why components are structured the way they are and where bottlenecks appear',
      'Clearly labelled hypothetical improvements for higher traffic or reliability',
    ],
  },
]

export const MOCK_QUESTIONS_BY_PROJECT_AND_CATEGORY = {
  'proj-campus-cart': {
    'technical-fundamentals': [
      {
        id: 'cc-tf-1',
        focus: 'JWT & Stateless Auth',
        isHypothetical: false,
        question:
          'In CampusCart, you used JWTs for authentication. What happens inside the token verification step on each request, and why is revoking a compromised JWT harder than revoking a server-side session?',
      },
      {
        id: 'cc-tf-2',
        focus: 'MongoDB Indexing',
        isHypothetical: false,
        question:
          'Your listing search filters by category, price range, and condition. How would you design a compound index in MongoDB for these fields, and how does field order (Equality, Sort, Range) affect query performance?',
      },
      {
        id: 'cc-tf-3',
        focus: 'HTTP Semantics & REST',
        isHypothetical: false,
        question:
          'When a student reserves an item, why is POST or PATCH preferred over GET, and how do idempotency and HTTP status codes (such as 409 Conflict) apply if two buyers click Reserve at the same time?',
      },
      {
        id: 'cc-tf-4',
        focus: 'React State & Rendering',
        isHypothetical: false,
        question:
          'When pagination and multiple search filters change in React, how do you avoid stale closures or out-of-order API responses overwriting newer filter results?',
      },
    ],
    'backend-implementation': [
      {
        id: 'cc-bi-1',
        focus: 'Atomic Reservation',
        isHypothetical: false,
        question:
          'How did you implement the item reservation flow in Express and MongoDB so that two concurrent requests cannot reserve the same single-quantity textbook?',
      },
      {
        id: 'cc-bi-2',
        focus: 'Pagination Design',
        isHypothetical: false,
        question:
          'Compare offset-based pagination (skip/limit) versus cursor-based pagination for your marketplace listings. Which did you use, and what breaks when new listings are added while a user is paging?',
      },
      {
        id: 'cc-bi-3',
        focus: 'File Upload Validation',
        isHypothetical: false,
        question:
          'In your image upload pipeline, why is checking the file extension or Content-Type header alone insufficient for security, and how do you enforce size limits before exhausting server memory?',
      },
      {
        id: 'cc-bi-4',
        focus: 'Authorization Checks',
        isHypothetical: false,
        question:
          'How does your Express middleware verify not just that a user is logged in, but that the authenticated student actually owns the listing before allowing an edit or delete?',
      },
    ],
    'system-architecture': [
      {
        id: 'cc-sa-1',
        focus: 'Architecture & Boundaries',
        isHypothetical: false,
        question:
          'Walk through the request lifecycle of creating a listing with images in CampusCart. What are the main coupling points between your Express API, MongoDB, and image storage?',
      },
      {
        id: 'cc-sa-2',
        focus: 'Database Choice Trade-off',
        isHypothetical: false,
        question:
          'CampusCart uses MongoDB for listings and reservations. What trade-offs did this introduce compared to a relational database like PostgreSQL when enforcing strict inventory consistency?',
      },
      {
        id: 'cc-sa-3',
        focus: 'Hypothetical Improvement — Direct-to-Object-Storage Uploads',
        isHypothetical: true,
        question:
          '[Hypothetical Improvement] If CampusCart grew to 10x daily active sellers, routing image uploads through your Express server would bottleneck bandwidth. How would you redesign the upload flow using pre-signed URLs and object storage?',
      },
      {
        id: 'cc-sa-4',
        focus: 'Hypothetical Improvement — Expiring Reservations',
        isHypothetical: true,
        question:
          '[Hypothetical Improvement] Suppose buyers frequently reserve items and never complete pickup. How would you introduce an automatic reservation expiry mechanism without polling the entire MongoDB collection every second?',
      },
    ],
  },
  'proj-pulse-api': {
    'technical-fundamentals': [
      {
        id: 'pw-tf-1',
        focus: 'FastAPI Async Execution',
        isHypothetical: false,
        question:
          'FastAPI supports both `async def` and standard `def` route handlers. What happens to the Python event loop if you run a blocking synchronous database call inside an `async def` endpoint?',
      },
      {
        id: 'pw-tf-2',
        focus: 'PostgreSQL Percentiles',
        isHypothetical: false,
        question:
          'Why is p95 latency a better indicator of endpoint health than average latency, and how can PostgreSQL compute percentiles over 24-hour probe records?',
      },
      {
        id: 'pw-tf-3',
        focus: 'Redis Data Structures',
        isHypothetical: false,
        question:
          'Which Redis data structures are best suited for a periodic job queue versus caching the latest endpoint status, and what happens to queued jobs if Redis restarts without persistence?',
      },
      {
        id: 'pw-tf-4',
        focus: 'HTTP Probe Timeouts',
        isHypothetical: false,
        question:
          'When probing external URLs, why must you distinguish between connection timeout, read timeout, and DNS resolution failure?',
      },
    ],
    'backend-implementation': [
      {
        id: 'pw-bi-1',
        focus: 'Incident State Transitions',
        isHypothetical: false,
        question:
          'Walk through how your worker updates an endpoint from UP to DEGRADED to DOWN using a consecutive-failure threshold. How do you prevent duplicate incident rows when multiple workers run?',
      },
      {
        id: 'pw-bi-2',
        focus: 'Scheduled Probe Dispatch',
        isHypothetical: false,
        question:
          'Endpoints have different check intervals. How does your scheduler decide which endpoints are due for a probe without drifting or starving slower intervals?',
      },
      {
        id: 'pw-bi-3',
        focus: 'SSRF Protection',
        isHypothetical: false,
        question:
          'Since users register arbitrary HTTP URLs for PulseWatch to probe, what prevents a user from registering `http://127.0.0.1:5432` or cloud metadata IPs (SSRF), and how would you validate target URLs?',
      },
      {
        id: 'pw-bi-4',
        focus: 'Time-Window Aggregation',
        isHypothetical: false,
        question:
          'How does your REST endpoint calculate 24-hour uptime percentage accurately when an endpoint had gaps in probing or was newly created 6 hours ago?',
      },
    ],
    'system-architecture': [
      {
        id: 'pw-sa-1',
        focus: 'Control Plane vs. Worker Separation',
        isHypothetical: false,
        question:
          'Why is separating the FastAPI web server from the Redis-backed probe workers important for reliability, and how do they communicate through PostgreSQL and Redis?',
      },
      {
        id: 'pw-sa-2',
        focus: 'Docker Service Dependencies',
        isHypothetical: false,
        question:
          'In your Docker setup, how do you ensure the API and worker containers handle startup ordering if PostgreSQL or Redis takes a few extra seconds to accept connections?',
      },
      {
        id: 'pw-sa-3',
        focus: 'Hypothetical Improvement — Data Retention & Partitioning',
        isHypothetical: true,
        question:
          '[Hypothetical Improvement] After 6 months of probing thousands of endpoints every minute, your probe-logs table in PostgreSQL will grow to tens of millions of rows. How would you partition or roll up historical data to keep 24-hour queries fast?',
      },
      {
        id: 'pw-sa-4',
        focus: 'Hypothetical Improvement — Multi-Region Probing',
        isHypothetical: true,
        question:
          '[Hypothetical Improvement] Currently a single worker region might report an endpoint as DOWN due to local network issues. How would you architect quorum-based multi-region probing?',
      },
    ],
  },
  'proj-syncboard': {
    'technical-fundamentals': [
      {
        id: 'sb-tf-1',
        focus: 'WebSockets vs. HTTP Polling',
        isHypothetical: false,
        question:
          'How does Socket.IO upgrade an initial HTTP connection to a WebSocket, and what trade-offs does keeping persistent connections open introduce on the server compared to stateless REST?',
      },
      {
        id: 'sb-tf-2',
        focus: 'Optimistic UI Updates',
        isHypothetical: false,
        question:
          'When a user drags a card from Todo to In Progress, how does optimistic UI updating work in React, and how do you roll back cleanly if the server rejects the move?',
      },
      {
        id: 'sb-tf-3',
        focus: 'MongoDB Document Design',
        isHypothetical: false,
        question:
          'In SyncBoard, would you embed tasks and activity logs inside a single Board document or store them in separate collections? Explain the 16MB document limit and write-contention implications.',
      },
      {
        id: 'sb-tf-4',
        focus: 'XSS & Input Sanitization',
        isHypothetical: false,
        question:
          'Why is input sanitization still necessary on the server even though React escapes text by default during rendering?',
      },
    ],
    'backend-implementation': [
      {
        id: 'sb-bi-1',
        focus: 'Socket Event Authorization',
        isHypothetical: false,
        question:
          'How do you verify board membership both during the initial Socket.IO handshake and on every subsequent `move_card` event so a user cannot emit events to another team’s room?',
      },
      {
        id: 'sb-bi-2',
        focus: 'Concurrent Card Moves',
        isHypothetical: false,
        question:
          'If two students move or edit the same card at almost the same instant, how does your backend resolve the final order/status and keep all connected clients consistent?',
      },
      {
        id: 'sb-bi-3',
        focus: 'Activity Log Consistency',
        isHypothetical: false,
        question:
          'How do you ensure a card status update in MongoDB and its corresponding entry in the board activity log stay in sync if one write fails?',
      },
      {
        id: 'sb-bi-4',
        focus: 'Reconnection & Missed Events',
        isHypothetical: false,
        question:
          'If a student briefly loses Wi-Fi and Socket.IO reconnects 15 seconds later, how does the client catch up on card moves that happened while they were offline?',
      },
    ],
    'system-architecture': [
      {
        id: 'sb-sa-1',
        focus: 'Room-Based Broadcast Architecture',
        isHypothetical: false,
        question:
          'Describe how room-based Socket.IO channels isolate traffic per study board and how data flows between React, Node.js, and MongoDB on a card update.',
      },
      {
        id: 'sb-sa-2',
        focus: 'Single-Instance Stateful Limitation',
        isHypothetical: false,
        question:
          'Why do in-memory Socket.IO rooms break if you run two Node.js server instances behind a load balancer?',
      },
      {
        id: 'sb-sa-3',
        focus: 'Hypothetical Improvement — Redis Pub/Sub Adapter',
        isHypothetical: true,
        question:
          '[Hypothetical Improvement] To scale SyncBoard horizontally across multiple Node.js instances, how would you introduce a Redis Pub/Sub adapter for Socket.IO so users connected to different servers still receive live updates?',
      },
      {
        id: 'sb-sa-4',
        focus: 'Hypothetical Improvement — Presence & Rate Limiting',
        isHypothetical: true,
        question:
          '[Hypothetical Improvement] If a misbehaving client floods a board room with rapid drag-and-drop socket events, how would you add per-socket rate limiting and backpressure?',
      },
    ],
  },
}
