import type { CoreModule, DifficultyLevel, LearningPath } from './schema.ts';

export const BRAND = {
  name: 'AIMultiNexa',
  tagline: 'AI • CODE • IMPACT',
  founder: 'K. Harivasan',
  founderRole: 'AI & Coding Content Creator | Full-Stack Developer & Builder of AIMultiNexa',
  githubUsername: 'harivasan1',
  githubUrl: 'https://github.com/harivasan1',
  mission:
    'Make AIMultiNexa a trusted global destination where students, developers and technology enthusiasts learn, experiment, build and innovate.',
} as const;

export const CORE_MODULES: CoreModule[] = [
  {
    id: 'mod-01',
    number: 1,
    slug: 'ai-machine-learning',
    title: 'AI & Machine Learning',
    shortTitle: 'AI & ML',
    summary:
      'Build grounded intuition for supervised and unsupervised learning, model evaluation, neural networks, and reproducible training workflows.',
    focusAreas: ['Foundations', 'Classical ML', 'Neural Networks', 'Evaluation'],
    status: 'In progress',
  },
  {
    id: 'mod-02',
    number: 2,
    slug: 'generative-ai-llms-rag-agents',
    title: 'Generative AI, LLMs, RAG and AI Agents',
    shortTitle: 'GenAI & Agents',
    summary:
      'Understand transformer architectures, prompt engineering, retrieval-augmented generation, structured outputs, tool calling, and agent safety.',
    focusAreas: ['Transformers', 'RAG', 'Tool Calling', 'Evaluation'],
    status: 'In progress',
  },
  {
    id: 'mod-03',
    number: 3,
    slug: 'full-stack-web-development',
    title: 'Full-Stack Web Development',
    shortTitle: 'Full-Stack Web',
    summary:
      'Design and ship accessible, type-safe web applications spanning semantic HTML, React, Node.js APIs, data modeling, and automated testing.',
    focusAreas: ['React & TypeScript', 'REST APIs', 'Databases', 'Testing'],
    status: 'In progress',
  },
  {
    id: 'mod-04',
    number: 4,
    slug: 'python-and-programming',
    title: 'Python and Programming',
    shortTitle: 'Python',
    summary:
      'Master core programming logic, data structures, clean Python idioms, asynchronous I/O, packaging, and problem-solving discipline.',
    focusAreas: ['Core Syntax', 'Data Structures', 'Testing', 'Async Python'],
    status: 'In progress',
  },
  {
    id: 'mod-05',
    number: 5,
    slug: 'cloud-computing-and-devops',
    title: 'Cloud Computing and DevOps',
    shortTitle: 'Cloud & DevOps',
    summary:
      'Learn Linux fundamentals, containerization, CI/CD pipelines, infrastructure as code, observability, and cost-aware cloud deployments.',
    focusAreas: ['Docker', 'CI/CD', 'Cloud Services', 'Observability'],
    status: 'In progress',
  },
  {
    id: 'mod-06',
    number: 6,
    slug: 'cybersecurity',
    title: 'Cybersecurity',
    shortTitle: 'Cybersecurity',
    summary:
      'Apply defensive engineering practices including threat modeling, authentication design, OWASP mitigations, secrets hygiene, and security testing.',
    focusAreas: ['Threat Modeling', 'Web Security', 'IAM', 'Auditing'],
    status: 'In progress',
  },
  {
    id: 'mod-07',
    number: 7,
    slug: 'data-science',
    title: 'Data Science',
    shortTitle: 'Data Science',
    summary:
      'Turn raw datasets into defensible decisions through SQL querying, data cleaning, exploratory analysis, statistical inference, and clear visualization.',
    focusAreas: ['Pandas & NumPy', 'SQL', 'Statistics', 'Visualization'],
    status: 'In progress',
  },
  {
    id: 'mod-08',
    number: 8,
    slug: 'ai-automation-and-developer-tools',
    title: 'AI Automation and Developer Tools',
    shortTitle: 'AI Automation',
    summary:
      'Streamline engineering workflows with CLI utilities, Git automation, webhook pipelines, structured extraction scripts, and developer integrations.',
    focusAreas: ['CLIs', 'Webhooks', 'Workflows', 'Git Automation'],
    status: 'In progress',
  },
  {
    id: 'mod-09',
    number: 9,
    slug: 'real-world-projects-github-portfolio',
    title: 'Real-World Projects and GitHub Portfolio',
    shortTitle: 'Projects & GitHub',
    summary:
      'Move from isolated exercises to documented, deployable software with crisp READMEs, issue tracking, pull requests, and architecture notes.',
    focusAreas: ['Scoping', 'Documentation', 'Code Review', 'Deployment'],
    status: 'In progress',
  },
  {
    id: 'mod-10',
    number: 10,
    slug: 'technology-blog-learning-resources',
    title: 'Technology Blog and Learning Resources',
    shortTitle: 'Blog & Resources',
    summary:
      'Write clear technical explanations, maintain curated reference guides, and verify documentation so engineering knowledge stays durable and sharable.',
    focusAreas: ['Technical Writing', 'Guides', 'Diagrams', 'Research'],
    status: 'In progress',
  },
];

interface PathTemplate {
  level: DifficultyLevel;
  title: string;
  summary: string;
  prerequisites: string[];
  outcomes: string[];
  lessons: Array<{ title: string; summary: string }>;
  project: {
    title: string;
    summary: string;
    deliverables: string[];
  };
  featured?: boolean;
}

const MODULE_PATH_TEMPLATES: Record<string, PathTemplate[]> = {
  'ai-machine-learning': [
    {
      level: 'Beginner',
      title: 'Machine Learning Foundations',
      summary: 'Learn how datasets, features, loss functions, and baseline models fit together.',
      prerequisites: ['Basic Python syntax', 'High-school algebra and mean/variance'],
      outcomes: [
        'Split datasets cleanly without leakage',
        'Train and inspect linear and tree-based baselines',
        'Interpret accuracy, precision, recall, and RMSE',
      ],
      lessons: [
        { title: 'What machine learning solves and when to skip it', summary: 'Framing problems, labels, and honest success criteria.' },
        { title: 'Exploratory analysis and feature hygiene', summary: 'Handling missing values, types, and train/validation splits.' },
        { title: 'Linear regression and classification baselines', summary: 'Interpreting weights, residuals, and decision boundaries.' },
        { title: 'Error analysis and metric trade-offs', summary: 'Choosing metrics aligned with real-world cost.' },
      ],
      project: {
        title: 'Tabular Baseline Predictor',
        summary: 'Build a reproducible notebook that cleans a public dataset, trains two baselines, and documents errors.',
        deliverables: ['Reproducible script or notebook', 'Train/validation evaluation table', 'Short error-analysis memo'],
      },
      featured: true,
    },
    {
      level: 'Intermediate',
      title: 'Applied Neural Networks & Evaluation',
      summary: 'Move into gradient descent, PyTorch fundamentals, regularization, and experiment tracking.',
      prerequisites: ['Machine Learning Foundations', 'Comfort with NumPy arrays and derivatives'],
      outcomes: [
        'Implement training and validation loops in PyTorch',
        'Diagnose overfitting, underfitting, and learning-rate issues',
        'Compare runs using deterministic seeds and clear logs',
      ],
      lessons: [
        { title: 'Tensors, autograd, and clean training loops', summary: 'Structuring datasets, loaders, and loss backpropagation.' },
        { title: 'Regularization, normalization, and optimization', summary: 'Dropout, weight decay, and AdamW behavior.' },
        { title: 'Convolutional and sequence model patterns', summary: 'Matching architecture biases to data modalities.' },
        { title: 'Cross-validation and calibration checks', summary: 'Measuring confidence reliability beyond raw accuracy.' },
      ],
      project: {
        title: 'Image or Text Classifier Pipeline',
        summary: 'Train, evaluate, and package a compact PyTorch model with CLI inference and confusion-matrix reporting.',
        deliverables: ['Modular training script', 'Evaluation report', 'Inference CLI'],
      },
    },
    {
      level: 'Advanced',
      title: 'Production ML Systems',
      summary: 'Engineer repeatable pipelines, model monitoring, quantization, and latency-aware serving.',
      prerequisites: ['Applied Neural Networks & Evaluation', 'Docker and REST API fundamentals'],
      outcomes: [
        'Version data, features, and model artifacts together',
        'Serve quantized models behind typed APIs',
        'Detect drift and define rollback playbooks',
      ],
      lessons: [
        { title: 'Feature consistency between training and serving', summary: 'Preventing skew through shared transformation specs.' },
        { title: 'Profiling, batching, and quantization basics', summary: 'Balancing throughput, latency, and quality.' },
        { title: 'Shadow deployments and drift monitoring', summary: 'Watching input distributions and outcome lag.' },
        { title: 'Incident runbooks for degraded models', summary: 'Safe fallbacks and deterministic rollbacks.' },
      ],
      project: {
        title: 'Versioned Inference Service',
        summary: 'Containerize a model service with health checks, input validation, and structured evaluation logging.',
        deliverables: ['Dockerfile and API contract', 'Latency benchmark report', 'Rollback runbook'],
      },
    },
  ],
  'generative-ai-llms-rag-agents': [
    {
      level: 'Beginner',
      title: 'LLMs & Structured Prompting',
      summary: 'Understand tokens, context windows, sampling controls, and reliable schema-validated outputs.',
      prerequisites: ['Basic JavaScript/TypeScript or Python', 'HTTP and JSON fundamentals'],
      outcomes: [
        'Design prompts with clear constraints and grounding rules',
        'Validate LLM JSON outputs with schemas',
        'Recognize hallucination patterns and mitigate them',
      ],
      lessons: [
        { title: 'How modern language models predict text', summary: 'Tokens, attention intuition, and temperature trade-offs.' },
        { title: 'Prompt structure and grounding strategies', summary: 'Separating instructions, context, and untrusted user input.' },
        { title: 'Schema-validated structured outputs', summary: 'Parsing model output defensively with retries.' },
        { title: 'Handling refusal, uncertainty, and rate limits', summary: 'Designing honest failure states for end users.' },
      ],
      project: {
        title: 'Document Summarizer with Cited Quotes',
        summary: 'Create a server-side script that summarizes technical notes and verifies quotes against source text.',
        deliverables: ['Backend endpoint', 'Zod output schema', 'Quote verification check'],
      },
      featured: true,
    },
    {
      level: 'Intermediate',
      title: 'Retrieval-Augmented Generation (RAG)',
      summary: 'Build accurate document search using chunking, embeddings, hybrid retrieval, and citations.',
      prerequisites: ['LLMs & Structured Prompting', 'SQL or document database basics'],
      outcomes: [
        'Chunk and index Markdown/PDF docs with source metadata',
        'Combine keyword and vector retrieval cleanly',
        'Measure retrieval recall and answer faithfulness',
      ],
      lessons: [
        { title: 'Chunking strategies and metadata design', summary: 'Preserving headings, code blocks, and citation anchors.' },
        { title: 'Embeddings and hybrid search ranking', summary: 'Pairing lexical matching with semantic similarity.' },
        { title: 'Grounded synthesis with strict citations', summary: 'Ensuring answers stay within retrieved context.' },
        { title: 'Evaluating retrieval quality systematically', summary: 'Building a small golden question set.' },
      ],
      project: {
        title: 'Grounded Docs Q&A Service',
        summary: 'Index a documentation folder and answer questions strictly with cited file paths and line ranges.',
        deliverables: ['Ingestion script', 'Retrieval API', 'Golden-set evaluation script'],
      },
      featured: true,
    },
    {
      level: 'Advanced',
      title: 'Safe AI Agents & Tool Use',
      summary: 'Design bounded multi-step tool workflows with permission scopes, tracing, and prompt-injection defense.',
      prerequisites: ['Retrieval-Augmented Generation (RAG)', 'Web security fundamentals'],
      outcomes: [
        'Define strict tool schemas and execution budgets',
        'Defend tool callers against indirect prompt injection',
        'Trace every step for reproducibility and cost control',
      ],
      lessons: [
        { title: 'Tool calling contracts and bounded loops', summary: 'Max steps, timeouts, and idempotent side effects.' },
        { title: 'Defending against prompt injection', summary: 'Treating retrieved text and user messages as untrusted.' },
        { title: 'Human-in-the-loop approval checkpoints', summary: 'Pausing before destructive or external actions.' },
        { title: 'Agent evaluation harnesses', summary: 'Testing multi-step reliability without brittle assertions.' },
      ],
      project: {
        title: 'Read-Only Research Workflow Agent',
        summary: 'Build a tool-using assistant with explicit allowlists, step budgets, and inspectable trace logs.',
        deliverables: ['Tool schema definitions', 'Injection test cases', 'Step-trace viewer'],
      },
    },
  ],
  'full-stack-web-development': [
    {
      level: 'Beginner',
      title: 'Modern Frontend Foundations',
      summary: 'Build responsive, accessible web interfaces with semantic HTML, Tailwind CSS, and React.',
      prerequisites: ['Basic HTML tags and CSS selectors', 'Curiosity for building UIs'],
      outcomes: [
        'Author semantic, keyboard-friendly layouts',
        'Manage local component state cleanly in React',
        'Build responsive light and dark mode themes',
      ],
      lessons: [
        { title: 'Semantic HTML, landmarks, and accessibility', summary: 'Forms, headings, focus rings, and screen-reader labels.' },
        { title: 'Responsive layout systems with CSS and Tailwind', summary: 'Grid, flexbox, spacing rhythm, and fluid typography.' },
        { title: 'React components, props, and state', summary: 'Thinking in unidirectional data flow.' },
        { title: 'Data fetching, loading, and empty states', summary: 'Building resilient UIs for slow or failed requests.' },
      ],
      project: {
        title: 'Accessible Resource Tracker',
        summary: 'Ship a responsive React catalog with search, filters, keyboard navigation, and saved theme preference.',
        deliverables: ['Responsive React app', 'Keyboard accessibility audit', 'README with setup instructions'],
      },
      featured: true,
    },
    {
      level: 'Intermediate',
      title: 'Type-Safe Full-Stack APIs',
      summary: 'Connect React frontends to validated Node.js/Express APIs with shared TypeScript schemas.',
      prerequisites: ['Modern Frontend Foundations', 'Async/await and HTTP status codes'],
      outcomes: [
        'Share Zod validation contracts across client and server',
        'Structure REST routes with consistent error payloads',
        'Cache server state reliably with TanStack Query',
      ],
      lessons: [
        { title: 'Designing predictable REST endpoints', summary: 'Resources, status codes, pagination, and error envelopes.' },
        { title: 'Request validation with Zod schemas', summary: 'Rejecting malformed payloads at the boundary.' },
        { title: 'Server state caching with TanStack Query', summary: 'Invalidation, retries, and optimistic updates.' },
        { title: 'Integration testing API routes', summary: 'Verifying happy paths and failure cases automatically.' },
      ],
      project: {
        title: 'Full-Stack Issue & Learning Board',
        summary: 'Build an Express API and React client sharing schemas, filters, and automated route tests.',
        deliverables: ['Shared schema module', 'Express REST API', 'Vitest test suite'],
      },
    },
    {
      level: 'Advanced',
      title: 'Scalable Web Architecture & Perf',
      summary: 'Optimize Core Web Vitals, caching, security headers, authentication boundaries, and E2E reliability.',
      prerequisites: ['Type-Safe Full-Stack APIs', 'Git branching and CI familiarity'],
      outcomes: [
        'Profile and cut bundle size with code splitting',
        'Apply CSP, CORS allowlists, and rate limiting',
        'Automate critical user-flow tests with Playwright',
      ],
      lessons: [
        { title: 'Code splitting, lazy routes, and Web Vitals', summary: 'Improving LCP, CLS, and interaction responsiveness.' },
        { title: 'Browser security headers and auth boundaries', summary: 'Mitigating XSS, CSRF, and misconfigured CORS.' },
        { title: 'Observability and structured request logging', summary: 'Tracing errors cleanly without leaking secrets.' },
        { title: 'End-to-end verification with Playwright', summary: 'Reliable selectors and CI test isolation.' },
      ],
      project: {
        title: 'Hardened Multi-Route Web Platform',
        summary: 'Audit and harden a full-stack app with CSP headers, lazy routes, and automated Playwright checks.',
        deliverables: ['Security headers checklist', 'Bundle breakdown', 'Playwright E2E suite'],
      },
    },
  ],
  'python-and-programming': [
    {
      level: 'Beginner',
      title: 'Python Core & Problem Solving',
      summary: 'Write clean, readable Python covering types, control flow, collections, functions, and files.',
      prerequisites: ['No prior programming required'],
      outcomes: [
        'Break problems down into small pure functions',
        'Choose between lists, dicts, sets, and tuples accurately',
        'Read and write JSON/CSV files safely',
      ],
      lessons: [
        { title: 'Variables, types, and control flow', summary: 'Expressions, conditions, loops, and readable naming.' },
        { title: 'Lists, dictionaries, sets, and comprehensions', summary: 'Core collections and when each fits best.' },
        { title: 'Functions, modules, and virtual environments', summary: 'Isolating dependencies and organizing scripts.' },
        { title: 'Working with files and handling errors', summary: 'Context managers and explicit exception messages.' },
      ],
      project: {
        title: 'Command-Line Study Log',
        summary: 'Build a zero-dependency Python CLI that tracks daily coding notes in local JSON storage.',
        deliverables: ['CLI script', 'Input validation', 'Usage examples in README'],
      },
      featured: true,
    },
    {
      level: 'Intermediate',
      title: 'Data Structures, OOP & Testing',
      summary: 'Level up with type hints, dataclasses, algorithmic complexity, pytest, and clean architecture.',
      prerequisites: ['Python Core & Problem Solving'],
      outcomes: [
        'Annotate code with modern Python type hints',
        'Analyze time and space complexity for common tasks',
        'Write unit tests and fixtures with pytest',
      ],
      lessons: [
        { title: 'Dataclasses, protocols, and type checking', summary: 'Making invariants explicit before runtime.' },
        { title: 'Essential data structures and Big-O', summary: 'Stacks, queues, trees, hash maps, and trade-offs.' },
        { title: 'Testing strategies with pytest', summary: 'Parametrized tests, fixtures, and edge cases.' },
        { title: 'Packaging Python libraries cleanly', summary: 'pyproject.toml layout and repeatable installs.' },
      ],
      project: {
        title: 'Typed Bookmark & Link Validator Package',
        summary: 'Create a tested Python package that parses Markdown files and flags broken or duplicate links.',
        deliverables: ['Typed Python package', 'Pytest suite', 'pyproject.toml configuration'],
      },
    },
    {
      level: 'Advanced',
      title: 'Async Python & Performance',
      summary: 'Build concurrent I/O services, profile bottlenecks, and design maintainable Python backends.',
      prerequisites: ['Data Structures, OOP & Testing', 'Basic networking concepts'],
      outcomes: [
        'Use asyncio safely with timeouts and cancellation',
        'Profile CPU vs I/O-bound Python workloads',
        'Structure resilient API workers and retries',
      ],
      lessons: [
        { title: 'Event loops, tasks, and backpressure', summary: 'Avoiding blocked loops and unbounded concurrency.' },
        { title: 'Profiling memory and CPU hotspots', summary: 'Measuring first before optimizing.' },
        { title: 'Concurrency patterns for HTTP clients', summary: 'Semaphores, retries with jitter, and timeouts.' },
        { title: 'Structured logging and configuration', summary: 'Validating runtime env variables at startup.' },
      ],
      project: {
        title: 'Concurrent Feed & Metadata Fetcher',
        summary: 'Ship an async Python tool with bounded concurrency, exponential backoff, and structured reports.',
        deliverables: ['Async client module', 'Benchmark notes', 'Failure-mode tests'],
      },
    },
  ],
  'cloud-computing-and-devops': [
    {
      level: 'Beginner',
      title: 'Linux, Git & Deployment Basics',
      summary: 'Understand terminals, processes, SSH, DNS, TLS, and shipping your first static or API app.',
      prerequisites: ['Comfort creating files and installing software'],
      outcomes: [
        'Navigate Linux filesystems, permissions, and logs confidently',
        'Use Git branches, diffs, and pull requests cleanly',
        'Explain DNS, reverse proxies, and environment variables',
      ],
      lessons: [
        { title: 'Shell fundamentals and process inspection', summary: 'Pipes, permissions, exit codes, and journal logs.' },
        { title: 'Git workflows beyond add/commit/push', summary: 'Branching, rebasing safely, and writing useful commits.' },
        { title: 'HTTP, DNS, and HTTPS fundamentals', summary: 'Tracing a browser request to a running server.' },
        { title: 'Environment variables and secret separation', summary: 'Keeping config out of source control.' },
      ],
      project: {
        title: 'Automated Repository Health Checklist',
        summary: 'Document and script a local pre-deploy verification flow covering env checks, builds, and health probes.',
        deliverables: ['Shell verification script', 'Deployment checklist', 'Sample .env.example'],
      },
    },
    {
      level: 'Intermediate',
      title: 'Containers & CI/CD Pipelines',
      summary: 'Containerize applications with Docker, run multi-stage builds, and automate checks in CI.',
      prerequisites: ['Linux, Git & Deployment Basics', 'One Node.js or Python service'],
      outcomes: [
        'Write minimal, non-root multi-stage Dockerfiles',
        'Automate lint, typecheck, test, and build steps in CI',
        'Manage local multi-service stacks cleanly',
      ],
      lessons: [
        { title: 'Images, layers, and non-root containers', summary: 'Shrinking image size and improving container hygiene.' },
        { title: 'Health checks and graceful shutdown', summary: 'Handling SIGTERM cleanly during rollouts.' },
        { title: 'GitHub Actions workflow design', summary: 'Caching dependencies and gating merges on checks.' },
        { title: 'Rollback-safe release practices', summary: 'Tagging builds and verifying staging before production.' },
      ],
      project: {
        title: 'Containerized Web API + CI Pipeline',
        summary: 'Package an app in a hardened multi-stage container with automated build and test workflows.',
        deliverables: ['Multi-stage Dockerfile', 'CI workflow YAML', 'Health endpoint verification'],
      },
    },
    {
      level: 'Advanced',
      title: 'Infrastructure, SLOs & Observability',
      summary: 'Design reliable cloud systems with metrics, tracing, infrastructure as code, and cost controls.',
      prerequisites: ['Containers & CI/CD Pipelines'],
      outcomes: [
        'Define meaningful SLIs and error budgets',
        'Model reproducible cloud resources declaratively',
        'Diagnose latency spikes with structured logs and traces',
      ],
      lessons: [
        { title: 'Declarative infrastructure fundamentals', summary: 'State management, review diffs, and drift prevention.' },
        { title: 'Logs, metrics, and distributed traces', summary: 'Connecting symptoms to root causes rapidly.' },
        { title: 'Scaling, caching, and cost guardrails', summary: 'Avoiding runaway cloud bills and cold-start cliffs.' },
        { title: 'Post-incident reviews without blame', summary: 'Turning outages into durable safeguards.' },
      ],
      project: {
        title: 'Observable Service Blueprint',
        summary: 'Author an infrastructure template, dashboard spec, alert policy, and incident review guide.',
        deliverables: ['IaC module', 'Alerting threshold spec', 'Incident runbook'],
      },
    },
  ],
  cybersecurity: [
    {
      level: 'Beginner',
      title: 'Defensive Security Essentials',
      summary: 'Learn the core principles of least privilege, secrets hygiene, HTTPS, and common web risks.',
      prerequisites: ['Basic web and terminal familiarity'],
      outcomes: [
        'Identify exposed secrets, weak defaults, and injection risks',
        'Use password managers, MFA, and SSH keys properly',
        'Apply basic threat modeling to a side project',
      ],
      lessons: [
        { title: 'Assets, trust boundaries, and threat modeling', summary: 'Thinking structurally about what could go wrong.' },
        { title: 'Secrets management and Git hygiene', summary: 'Preventing key leaks and rotating compromised tokens.' },
        { title: 'Transport security and browser fundamentals', summary: 'HTTPS, cookies, same-origin policy, and CORS.' },
        { title: 'Supply-chain basics and dependency audits', summary: 'Keeping packages minimal and patched.' },
      ],
      project: {
        title: 'Personal Project Security Baseline',
        summary: 'Run a structured threat model and baseline hardening review on an open-source starter repository.',
        deliverables: ['Threat model diagram', 'Hardening checklist', 'Audit findings summary'],
      },
    },
    {
      level: 'Intermediate',
      title: 'OWASP & Application Hardening',
      summary: 'Defend web apps and APIs against XSS, SQL/NoSQL injection, SSRF, broken auth, and CSRF.',
      prerequisites: ['Defensive Security Essentials', 'Building REST APIs'],
      outcomes: [
        'Validate inputs and parameterize queries consistently',
        'Enforce server-side authorization on every resource',
        'Configure Helmet, CSP, and rate limiting accurately',
      ],
      lessons: [
        { title: 'Injection prevention and safe rendering', summary: 'Eliminating raw HTML sinks and string-built queries.' },
        { title: 'Authentication vs authorization pitfalls', summary: 'Stopping IDOR and client-trusted role checks.' },
        { title: 'SSRF, path traversal, and file upload safety', summary: 'Allowlisting URLs and normalizing resolved paths.' },
        { title: 'Security headers and abuse throttling', summary: 'Tuning CSP, CORS allowlists, and rate limiters.' },
      ],
      project: {
        title: 'API Security Remediation Lab',
        summary: 'Audit a sample vulnerable service, document each risk, patch it, and add regression tests.',
        deliverables: ['Remediation PR notes', 'Security headers config', 'Automated regression tests'],
      },
    },
    {
      level: 'Advanced',
      title: 'AI Security & Architecture Reviews',
      summary: 'Evaluate LLM applications, OAuth flows, cloud IAM policies, and zero-trust boundaries.',
      prerequisites: ['OWASP & Application Hardening'],
      outcomes: [
        'Design resilient prompt-injection and data-exfiltration defenses',
        'Audit cloud IAM roles for least privilege',
        'Lead actionable architecture security reviews',
      ],
      lessons: [
        { title: 'Threat modeling LLM and RAG pipelines', summary: 'Indirect injection, data leakage, and tool misuse.' },
        { title: 'OAuth 2.0, PKCE, and session hardening', summary: 'Validating state, redirects, and token storage.' },
        { title: 'Cloud IAM and network segmentation', summary: 'Reducing blast radius across environments.' },
        { title: 'Writing clear, prioritized security reviews', summary: 'Ranking findings by exploitability and impact.' },
      ],
      project: {
        title: 'End-to-End Platform Security Dossier',
        summary: 'Produce a complete review covering identity, data rules, AI endpoints, and monitoring triggers.',
        deliverables: ['Architecture threat model', 'IAM matrix', 'Remediation roadmap'],
      },
    },
  ],
  'data-science': [
    {
      level: 'Beginner',
      title: 'Data Analysis with SQL & Python',
      summary: 'Query structured tables, clean messy CSVs, summarize distributions, and communicate findings clearly.',
      prerequisites: ['Basic spreadsheet comfort or Python Core'],
      outcomes: [
        'Write SQL joins, aggregations, and filters accurately',
        'Clean missing values and duplicates with Pandas',
        'Plot honest charts without misleading axes',
      ],
      lessons: [
        { title: 'Relational thinking and core SQL queries', summary: 'SELECT, WHERE, GROUP BY, JOIN, and NULL traps.' },
        { title: 'Inspecting and cleaning real datasets', summary: 'Dates, encodings, outliers, and data dictionaries.' },
        { title: 'Summary statistics that match reality', summary: 'Medians vs means, variance, and sample size.' },
        { title: 'Clear visual communication', summary: 'Selecting bar, line, scatter, and distribution plots.' },
      ],
      project: {
        title: 'Public Dataset Insight Report',
        summary: 'Answer three concrete questions from an open dataset using SQL/Python and reproducible charts.',
        deliverables: ['SQL queries & script', 'Data cleaning log', 'Narrative report'],
      },
    },
    {
      level: 'Intermediate',
      title: 'Statistical Inference & Experimentation',
      summary: 'Go beyond charts with hypothesis testing, confidence intervals, A/B design, and SQL window functions.',
      prerequisites: ['Data Analysis with SQL & Python'],
      outcomes: [
        'Compute rolling metrics and cohorts with SQL window functions',
        'Estimate uncertainty using confidence intervals',
        'Spot peeking, bias, and confounding factors in tests',
      ],
      lessons: [
        { title: 'Window functions and cohort analysis', summary: 'Retention, rankings, and time-series deltas in SQL.' },
        { title: 'Probability distributions and sampling', summary: 'Connecting sample noise to decision confidence.' },
        { title: 'Experiment design and guardrail metrics', summary: 'Sample sizing, duration, and stopping rules.' },
        { title: 'Correlation vs causation in product data', summary: 'Avoiding premature causal claims.' },
      ],
      project: {
        title: 'Experiment Evaluation Notebook',
        summary: 'Analyze a simulated experiment, test assumptions, and write a go/no-go decision memo.',
        deliverables: ['Analysis notebook', 'Assumption checks', 'Executive summary memo'],
      },
    },
    {
      level: 'Advanced',
      title: 'Forecasting & Decision Systems',
      summary: 'Model time-series forecasts, Bayesian uncertainty, and reproducible analytics engineering workflows.',
      prerequisites: ['Statistical Inference & Experimentation'],
      outcomes: [
        'Evaluate time-series models with rolling-origin backtests',
        'Quantify forecast intervals honestly',
        'Build tested analytics transformation pipelines',
      ],
      lessons: [
        { title: 'Time-series decomposition and baselines', summary: 'Seasonality, trend, and naive benchmarks.' },
        { title: 'Rolling backtesting without leakage', summary: 'Preventing future values from leaking into splits.' },
        { title: 'Data quality contracts and lineage', summary: 'Catching silent schema drift before dashboards break.' },
        { title: 'Presenting uncertainty to stakeholders', summary: 'Translating intervals into practical trade-offs.' },
      ],
      project: {
        title: 'Backtested Forecast Pipeline',
        summary: 'Build a forecasting workflow comparing seasonal naive and statistical models with clear uncertainty bands.',
        deliverables: ['Backtest pipeline', 'Error comparison table', 'Decision briefing'],
      },
    },
  ],
  'ai-automation-and-developer-tools': [
    {
      level: 'Beginner',
      title: 'Scripting & Workflow Automation',
      summary: 'Automate repetitive coding and documentation tasks with Node.js/Python scripts and APIs.',
      prerequisites: ['Basic JavaScript or Python'],
      outcomes: [
        'Read local files, call REST APIs, and format outputs cleanly',
        'Schedule safe repeatable scripts with dry-run modes',
        'Document automation triggers and failure recovery',
      ],
      lessons: [
        { title: 'Spotting high-leverage repetitive work', summary: 'Deciding what deserves automation and what should stay manual.' },
        { title: 'Working with REST APIs and pagination', summary: 'Headers, rate limits, and resilient error handling.' },
        { title: 'Designing CLI flags and dry-run modes', summary: 'Testing destructive actions safely before execution.' },
        { title: 'Idempotency and run logs', summary: 'Ensuring re-runs never duplicate work.' },
      ],
      project: {
        title: 'Repo Digest CLI Utility',
        summary: 'Write a script that fetches commit or issue updates and outputs a clean Markdown digest.',
        deliverables: ['CLI utility', 'Dry-run mode', 'Usage docs'],
      },
    },
    {
      level: 'Intermediate',
      title: 'Webhooks, Integrations & AI Pipelines',
      summary: 'Chain Git events, webhooks, and structured AI extraction into reliable developer workflows.',
      prerequisites: ['Scripting & Workflow Automation', 'HTTP server basics'],
      outcomes: [
        'Verify webhook signatures securely before processing',
        'Queue retries cleanly for transient API outages',
        'Combine deterministic rules with structured LLM steps',
      ],
      lessons: [
        { title: 'Webhook verification and replay protection', summary: 'HMAC signatures and timestamp checks.' },
        { title: 'Schema-validated AI extraction steps', summary: 'Turning messy text into typed workflow actions.' },
        { title: 'Rate limits, backoff, and dead-letter logs', summary: 'Recovering gracefully from upstream failures.' },
        { title: 'Keeping humans in control of side effects', summary: 'Drafting PRs and issues instead of auto-merging.' },
      ],
      project: {
        title: 'Issue Triage Assistant Pipeline',
        summary: 'Build a webhook receiver that validates payloads, classifies sample issues, and outputs reviewable labels.',
        deliverables: ['Webhook server', 'Signature test', 'Classification schema'],
      },
    },
    {
      level: 'Advanced',
      title: 'Internal DevTools & Extensible CLIs',
      summary: 'Craft fast developer CLIs, code generators, lint rules, and team-ready automation platforms.',
      prerequisites: ['Webhooks, Integrations & AI Pipelines'],
      outcomes: [
        'Build modular plugin-friendly developer tooling',
        'Automate codebase checks in pre-commit and CI',
        'Measure workflow time saved and maintenance cost',
      ],
      lessons: [
        { title: 'Ergonomic CLI UX and error messages', summary: 'Actionable diagnostics, JSON mode, and exit codes.' },
        { title: 'AST basics and safe code transforms', summary: 'Replacing fragile regex scripts with syntax trees.' },
        { title: 'Custom lint rules and repo guardrails', summary: 'Enforcing team conventions automatically.' },
        { title: 'Versioning and maintaining internal tools', summary: 'Changelogs, deprecation notes, and telemetry ethics.' },
      ],
      project: {
        title: 'Developer Starter Scaffolder CLI',
        summary: 'Ship a TypeScript CLI that generates typed project modules with tests and validation checks.',
        deliverables: ['Published-style CLI package', 'Template tests', 'Contributor guide'],
      },
    },
  ],
  'real-world-projects-github-portfolio': [
    {
      level: 'Beginner',
      title: 'GitHub Craft & Documentation',
      summary: 'Organize clean repositories, write honest READMEs, and ship small complete projects publicly.',
      prerequisites: ['Basic Git commits and one completed small project'],
      outcomes: [
        'Structure repositories with readable folders and licenses',
        'Write concise READMEs with setup steps and screenshots',
        'Track tasks clearly with GitHub Issues and milestones',
      ],
      lessons: [
        { title: 'What makes an engineering repository trustworthy', summary: 'Clarity, honesty, reproducibility, and clean history.' },
        { title: 'Writing READMEs developers actually finish reading', summary: 'Problem, architecture, quick start, and known limits.' },
        { title: 'Issues, labels, and focused pull requests', summary: 'Small reviewable changes with clear context.' },
        { title: 'Choosing licenses and excluding secrets', summary: 'MIT/Apache basics and .gitignore hygiene.' },
      ],
      project: {
        title: 'Portfolio-Ready Repository Refresh',
        summary: 'Audit and polish a public repository with clean structure, tests, license, and reproducible setup steps.',
        deliverables: ['Refactored repo structure', 'Updated README', 'CI build check'],
      },
    },
    {
      level: 'Intermediate',
      title: 'End-to-End Capstone Execution',
      summary: 'Scope, build, test, and deploy a multi-layer product from architecture note to live URL.',
      prerequisites: ['GitHub Craft & Documentation', 'One full-stack or ML track'],
      outcomes: [
        'Scope an achievable MVP without feature sprawl',
        'Write lightweight ADRs documenting key trade-offs',
        'Ship a monitored deployment with automated tests',
      ],
      lessons: [
        { title: 'Scoping real projects into shippable slices', summary: 'Separating must-haves from future phases.' },
        { title: 'Architecture decision records (ADRs)', summary: 'Capturing why a stack or database was chosen.' },
        { title: 'Testing the critical user journey', summary: 'Unit, integration, and manual QA checklists.' },
        { title: 'Deployment, DNS, and post-launch review', summary: 'Verifying mobile, dark mode, and failure states.' },
      ],
      project: {
        title: 'Shipped Full-Stack or AI Capstone',
        summary: 'Launch an original application with live preview, documented architecture, and repeatable tests.',
        deliverables: ['Live deployed app', 'Architecture docs', 'Automated test suite'],
      },
    },
    {
      level: 'Advanced',
      title: 'Open-Source Leadership & Reviews',
      summary: 'Review external contributions, manage releases, write migration guides, and sustain long-lived repos.',
      prerequisites: ['End-to-End Capstone Execution'],
      outcomes: [
        'Run respectful, high-signal code reviews',
        'Manage semantic releases and changelogs cleanly',
        'Mentor contributors through clear issue specs',
      ],
      lessons: [
        { title: 'Contribution guides and issue templates', summary: 'Lowering friction for first-time contributors.' },
        { title: 'High-signal code review habits', summary: 'Focusing on correctness, clarity, and maintainability.' },
        { title: 'Release automation and semantic versioning', summary: 'Tags, release notes, and breaking-change notices.' },
        { title: 'Long-term maintenance and archiving gracefully', summary: 'Keeping public work honest and sustainable.' },
      ],
      project: {
        title: 'Maintainer Kit for an Open-Source Project',
        summary: 'Add contributor docs, automated release checks, and issue triage templates to a live repository.',
        deliverables: ['CONTRIBUTING.md', 'Release workflow', 'Triage templates'],
      },
    },
  ],
  'technology-blog-learning-resources': [
    {
      level: 'Beginner',
      title: 'Technical Writing Fundamentals',
      summary: 'Turn what you learn into crisp tutorials with runnable code, accurate diagrams, and clear structure.',
      prerequisites: ['Comfort explaining a concept you recently built'],
      outcomes: [
        'Outline tutorials around a concrete reader goal',
        'Verify every code snippet runs cleanly',
        'Write scannable headings and concise prose',
      ],
      lessons: [
        { title: 'Picking honest, useful engineering topics', summary: 'Writing from real bugs, builds, and experiments.' },
        { title: 'Structuring tutorials for clarity', summary: 'Context, prerequisites, steps, and verification.' },
        { title: 'Making code examples runnable and minimal', summary: 'Avoiding ellipsis gaps and outdated packages.' },
        { title: 'Self-editing for brevity and accuracy', summary: 'Cutting filler while keeping technical nuance.' },
      ],
      project: {
        title: 'Verified Technical Deep-Dive Post',
        summary: 'Publish or draft a step-by-step tutorial verified end to end with a companion example snippet.',
        deliverables: ['Markdown article', 'Runnable example code', 'Reference links list'],
      },
    },
    {
      level: 'Intermediate',
      title: 'Visual Explanations & Curated Guides',
      summary: 'Pair architecture diagrams, mental models, and curated references into durable learning resources.',
      prerequisites: ['Technical Writing Fundamentals'],
      outcomes: [
        'Create clean SVG architecture and flow diagrams',
        'Curate primary-source documentation without link rot',
        'Maintain update logs when frameworks evolve',
      ],
      lessons: [
        { title: 'Diagramming systems with restraint', summary: 'Showing data flow clearly without visual noise.' },
        { title: 'Sourcing authoritative technical references', summary: 'Preferring official docs, papers, and specs.' },
        { title: 'Building accessible resource indexes', summary: 'Alt text, clear titles, and semantic headings.' },
        { title: 'Keeping evergreen guides up to date', summary: 'Version stamps and revision notes.' },
      ],
      project: {
        title: 'Illustrated Concept Guide',
        summary: 'Author an accessible guide featuring at least two clear diagrams and checked official citations.',
        deliverables: ['Guide Markdown', 'SVG diagrams', 'Verified reference index'],
      },
    },
    {
      level: 'Advanced',
      title: 'Editorial Systems & Open Curriculum',
      summary: 'Design review pipelines, markdown sanitization, SEO metadata, and multi-author content standards.',
      prerequisites: ['Visual Explanations & Curated Guides'],
      outcomes: [
        'Design automated link and Markdown lint checks',
        'Author accurate OpenGraph and structured metadata',
        'Establish transparent editorial review workflows',
      ],
      lessons: [
        { title: 'Editorial style guides for technical platforms', summary: 'Consistent terminology, tone, and honesty rules.' },
        { title: 'Sanitizing Markdown and code blocks safely', summary: 'Preventing XSS in user-rendered articles.' },
        { title: 'Technical SEO and structured data', summary: 'Clean slugs, sitemaps, and semantic schema.' },
        { title: 'Measuring reader usefulness responsibly', summary: 'Favoring accuracy over vanity click metrics.' },
      ],
      project: {
        title: 'Curriculum Publishing Standard',
        summary: 'Deliver an editorial checklist, Markdown validation script, and structured-data template.',
        deliverables: ['Editorial guide', 'Validation script', 'Metadata template'],
      },
    },
  ],
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const LEARNING_PATHS: LearningPath[] = CORE_MODULES.flatMap((mod) => {
  const templates = MODULE_PATH_TEMPLATES[mod.slug] ?? [];
  return templates.map((tpl, idx) => {
    const levelSlug = tpl.level.toLowerCase();
    const pathSlug = `${mod.slug}-${levelSlug}`;
    return {
      id: `${mod.id}-${levelSlug}`,
      slug: pathSlug,
      moduleId: mod.id,
      moduleSlug: mod.slug,
      moduleTitle: mod.title,
      moduleNumber: mod.number,
      level: tpl.level,
      title: tpl.title,
      summary: tpl.summary,
      prerequisites: tpl.prerequisites,
      outcomes: tpl.outcomes,
      lessons: tpl.lessons.map((lesson, lessonIndex) => ({
        id: `${mod.id}-${levelSlug}-l${lessonIndex + 1}`,
        order: lessonIndex + 1,
        slug: `${pathSlug}-${slugify(lesson.title)}`,
        title: lesson.title,
        summary: lesson.summary,
        status: 'In progress' as const,
      })),
      project: {
        slug: `${pathSlug}-${slugify(tpl.project.title)}`,
        title: tpl.project.title,
        summary: tpl.project.summary,
        deliverables: tpl.project.deliverables,
        status: 'Planned' as const,
      },
      featured: Boolean(tpl.featured) && idx < 2,
      status: 'In progress' as const,
    };
  });
});

export function getFeaturedPaths(): LearningPath[] {
  return LEARNING_PATHS.filter((path) => path.featured);
}

export function getModuleBySlug(slug: string): CoreModule | undefined {
  return CORE_MODULES.find((mod) => mod.slug === slug);
}

export function getPathBySlug(slug: string): LearningPath | undefined {
  return LEARNING_PATHS.find((path) => path.slug === slug);
}

export function getPathsByModuleSlug(moduleSlug: string): LearningPath[] {
  return LEARNING_PATHS.filter((path) => path.moduleSlug === moduleSlug);
}

export const BUILD_PHASES = [
  {
    phase: 1,
    title: 'Foundation, Motion Hero & GitHub',
    status: 'Available' as const,
    summary: 'Design system, light/dark themes, interactive WebGL hero, navigation, 10-module roadmaps, and live GitHub repository API.',
  },
  {
    phase: 2,
    title: 'Database, Library & Lessons',
    status: 'Planned' as const,
    summary: 'Firebase Firestore schema and security rules, searchable lesson library, code playgrounds, and interactive project checklists.',
  },
  {
    phase: 3,
    title: 'Accounts, Dashboard & Progress',
    status: 'Planned' as const,
    summary: 'Authentication, email verification, password reset, personal dashboard, enrollments, and persisted lesson progress.',
  },
  {
    phase: 4,
    title: 'Admin Console & Technical Blog',
    status: 'Planned' as const,
    summary: 'Role-verified admin CRUD for courses, lessons, projects, and sanitized Markdown blog posts.',
  },
  {
    phase: 5,
    title: 'Lesson-Aware AI Assistant',
    status: 'Planned' as const,
    summary: 'Streaming server-side Gemini assistant with context grounding, uncertainty notices, and daily usage limits.',
  },
  {
    phase: 6,
    title: 'Testing, Accessibility & Launch',
    status: 'Planned' as const,
    summary: 'Playwright E2E tests, WCAG 2.2 AA audit, SEO sitemap/structured data, performance budgets, and deployment guide.',
  },
];
