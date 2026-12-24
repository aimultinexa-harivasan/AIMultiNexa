export interface YouTubeShortItem {
  id: string;
  part: string;
  series: string;
  title: string;
  url: string;
  embedUrl: string;
  thumbnailUrl: string;
  channelUrl: string;
  channelHandle: string;
}

export interface TechnicalDocumentItem {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  author: string;
  pages: number;
  category: string;
  fileUrl: string;
  fileName: string;
  summary: string;
  stack: string[];
  highlightsLabel: string;
  highlights: string[];
}

export interface VisualBlueprintItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  creator: string;
  category: string;
  fileUrl: string;
  fileName: string;
  alt: string;
  summary: string;
  budgetNote: string;
  sections: string[];
}

export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@AIMultiNexa';
export const YOUTUBE_CHANNEL_HANDLE = '@AIMultiNexa';

export const YOUTUBE_SHORTS: YouTubeShortItem[] = [
  {
    id: 'w-c1V-sckkM',
    part: 'Part 11',
    series: 'Google Cloud Series',
    title: 'Google Cloud Series – Part 11: Cloud Logging',
    url: 'https://youtube.com/shorts/w-c1V-sckkM?si=r05HU7PgRZwcaZzL',
    embedUrl: 'https://www.youtube-nocookie.com/embed/w-c1V-sckkM',
    thumbnailUrl: 'https://i.ytimg.com/vi/w-c1V-sckkM/hq2.jpg',
    channelUrl: YOUTUBE_CHANNEL_URL,
    channelHandle: YOUTUBE_CHANNEL_HANDLE,
  },
  {
    id: 'fiN5kxdzoSU',
    part: 'Part 12',
    series: 'Google Cloud Series',
    title: 'Google Cloud Series – Part 12: Cloud DNS',
    url: 'https://youtube.com/shorts/fiN5kxdzoSU?si=YmbUiQWR84w335TS',
    embedUrl: 'https://www.youtube-nocookie.com/embed/fiN5kxdzoSU',
    thumbnailUrl: 'https://i.ytimg.com/vi/fiN5kxdzoSU/hq2.jpg',
    channelUrl: YOUTUBE_CHANNEL_URL,
    channelHandle: YOUTUBE_CHANNEL_HANDLE,
  },
  {
    id: 'MV8oRGGKMzg',
    part: 'Part 14',
    series: 'Google Cloud Series',
    title: 'Google Cloud Series – Part 14: Cloud Functions',
    url: 'https://youtube.com/shorts/MV8oRGGKMzg?si=6ek3BPFick7ecu25',
    embedUrl: 'https://www.youtube-nocookie.com/embed/MV8oRGGKMzg',
    thumbnailUrl: 'https://i.ytimg.com/vi/MV8oRGGKMzg/hq2.jpg',
    channelUrl: YOUTUBE_CHANNEL_URL,
    channelHandle: YOUTUBE_CHANNEL_HANDLE,
  },
];

export const TECHNICAL_DOCUMENTS: TechnicalDocumentItem[] = [
  {
    id: 'doc-journal-search-mcp',
    slug: 'journal-search-mcp-server',
    title: 'Journal Search MCP Server — Secure Technical Documentation',
    shortTitle: 'Journal Search MCP Server',
    subtitle: 'Engineering Reference Edition · Version 1.0',
    author: 'Harivasan K',
    pages: 18,
    category: 'MCP & Backend Security',
    fileUrl:
      '/assets/aistudio/Journal_Search_MCP_Expanded_Visual_Technical_Documentation_Harivasan_K_d5bd195b.pdf',
    fileName: 'Journal_Search_MCP_Expanded_Visual_Technical_Documentation_Harivasan_K.pdf',
    summary:
      'Architecture, API reference, security audit findings, testing strategy, and container deployment guide for a Python MCP server unifying OpenAlex, Crossref, and Semantic Scholar with SQLite TTL caching and a FastAPI HTTP gateway.',
    stack: [
      'Python 3.12+',
      'FastMCP 1.x',
      'FastAPI',
      'Pydantic v2',
      'SQLite TTL Cache',
      'OpenAlex',
      'Crossref',
      'Semantic Scholar',
      'Docker & Kubernetes',
    ],
    highlightsLabel: '9 MCP tools & 14 REST endpoints documented',
    highlights: [
      'search_papers',
      'paper_details',
      'search_author',
      'search_journal',
      'get_citations',
      'related_papers',
      'export_citation',
      'summarize_paper',
      'open_access_pdf',
    ],
  },
  {
    id: 'doc-multi-agent-rag-mcp',
    slug: 'multi-agent-ai-assistant-rag-mcp',
    title:
      'Design and Development of an Intelligent Multi-Agent AI Assistant Using RAG and Model Context Protocol (MCP)',
    shortTitle: 'Multi-Agent AI Assistant (RAG & MCP)',
    subtitle: '20-Module Engineering Handbook',
    author: 'Harivasan K',
    pages: 112,
    category: 'AI Agents & RAG',
    fileUrl:
      '/assets/aistudio/Design_and_Development_of_an_Intelligent_Multi-Agent_AI_Assistant_Using_Retrieval-Augmented_Generation__RAG__and_Model_Context_Protocol__MCP__8676316f.pdf',
    fileName:
      'Design_and_Development_of_an_Intelligent_Multi-Agent_AI_Assistant_Using_RAG_and_MCP.pdf',
    summary:
      'Comprehensive 20-module handbook progressing from AI foundations, tokens, embeddings, and the RTCFR prompt framework through Retrieval-Augmented Generation, AI automation, multi-agent orchestration, MCP architecture, project builds, and AI career roadmaps.',
    stack: [
      'LLMs & Transformers',
      'RTCFR Prompting',
      'RAG & Vector Search',
      'Multi-Agent Systems',
      'Model Context Protocol',
      'AI Automation (n8n, Make, Zapier)',
      'AI APIs & SDKs',
    ],
    highlightsLabel: '20 structured handbook modules',
    highlights: [
      '1. Introduction to AI',
      '2. AI Foundation',
      '3. AI Tools',
      '4. Prompt Engineering',
      '5. RTCFR Prompt Framework',
      '6. How ChatGPT Works',
      '7. RAG',
      '8. LLMs',
      '9. Simple Gen AI Flow',
      '10. AI Foundation Roadmap',
      '11. AI Success Framework',
      '12. AI Team as a Digital Company',
      '13. AI Automation',
      '14. AI Agents',
      '15. MCP',
      '16. AI Development',
      '17. AI Projects',
      '18. AI Business Applications',
      '19. AI Career Roadmap',
      '20. Future of AI',
    ],
  },
];

export const VISUAL_BLUEPRINTS: VisualBlueprintItem[] = [
  {
    id: 'bp-personal-cloud-server',
    slug: 'personal-cloud-server-raspberry-pi',
    title: 'Personal Cloud Server',
    subtitle: 'Raspberry Pi 3 Model B+ · Nextcloud · Linux',
    creator: 'Harivasan K',
    category: 'Self-Hosted Infrastructure',
    fileUrl: '/assets/aistudio/professional_Personal_Cloud_Server_d726e12c.png',
    fileName: 'Personal_Cloud_Server_Raspberry_Pi_Nextcloud_Linux.png',
    alt: 'Personal Cloud Server architecture diagram created by Harivasan K covering Raspberry Pi 3 Model B+, Nextcloud, Linux, server stack, networking, security management, monitoring, storage, remote access, and future upgrades.',
    summary:
      'Visual self-hosted cloud blueprint built on a Raspberry Pi 3 Model B+ running Linux and Nextcloud. Covers hardware selection, server stack, WireGuard VPN networking, UFW and Fail2Ban hardening, monitoring, backups, and future upgrades.',
    budgetNote: 'Approx. budget shown on blueprint: ₹7,750 INR',
    sections: [
      'Hardware Setup',
      'Operating System (Raspberry Pi OS)',
      'Server Stack (Apache/Nginx, MariaDB, PHP, Nextcloud, Samba, Docker, Portainer)',
      'Nextcloud Features',
      'Networking (Static IP, Dynamic DNS, HTTPS, WireGuard VPN)',
      'Security Management (UFW, Fail2Ban, SSH Keys, ClamAV)',
      'System Monitoring',
      'Display Options',
      'Storage System',
      'Security Dashboard (Web Console)',
      'Remote Access',
      'Future Upgrades (Grafana + Prometheus, Home Assistant, Local LLM, RAID/NAS, Kubernetes)',
    ],
  },
];
