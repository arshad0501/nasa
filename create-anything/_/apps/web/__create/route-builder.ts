import { Hono } from 'hono';
import updatedFetch from '../src/__create/fetch';

const API_BASENAME = '/api';
const api = new Hono();

if (globalThis.fetch) {
  globalThis.fetch = updatedFetch;
}

// Mock data for publications
const mockPublications = [
  {
    id: 1,
    title: "Advanced Propulsion Systems for Deep Space Exploration",
    authors: "Dr. Sarah Johnson, Dr. Michael Chen",
    publication_year: 2024,
    abstract: "This paper presents novel propulsion technologies for long-duration space missions, including ion propulsion and nuclear thermal systems.",
    research_area: "Propulsion Systems",
    keywords: ["propulsion", "deep space", "ion drive", "nuclear thermal"],
    nasa_publication_id: "NASA-TP-2024-001",
    created_at: "2024-01-15T10:30:00Z"
  },
  {
    id: 2,
    title: "Machine Learning Applications in Space Weather Prediction",
    authors: "Dr. Emily Rodriguez, Dr. James Wilson",
    publication_year: 2024,
    abstract: "We demonstrate the effectiveness of neural networks in predicting solar flares and geomagnetic storms using satellite data.",
    research_area: "Space Weather",
    keywords: ["machine learning", "space weather", "solar flares", "prediction"],
    nasa_publication_id: "NASA-TP-2024-002",
    created_at: "2024-02-20T14:45:00Z"
  },
  {
    id: 3,
    title: "Sustainable Life Support Systems for Mars Colonies",
    authors: "Dr. Robert Kim, Dr. Lisa Thompson",
    publication_year: 2023,
    abstract: "Development of closed-loop life support systems using advanced recycling technologies for long-term Mars habitation.",
    research_area: "Life Support Systems",
    keywords: ["life support", "Mars", "recycling", "sustainability"],
    nasa_publication_id: "NASA-TP-2023-015",
    created_at: "2023-11-10T09:15:00Z"
  },
  {
    id: 4,
    title: "Quantum Computing Applications in Space Navigation",
    authors: "Dr. David Park, Dr. Maria Garcia",
    publication_year: 2023,
    abstract: "Exploring quantum algorithms for autonomous spacecraft navigation and communication in deep space environments.",
    research_area: "Quantum Computing",
    keywords: ["quantum computing", "navigation", "spacecraft", "algorithms"],
    nasa_publication_id: "NASA-TP-2023-028",
    created_at: "2023-09-05T16:20:00Z"
  },
  {
    id: 5,
    title: "Advanced Materials for Space Radiation Shielding",
    authors: "Dr. Jennifer Lee, Dr. Thomas Brown",
    publication_year: 2023,
    abstract: "Development of lightweight, high-strength materials for protecting astronauts from cosmic radiation during long-duration missions.",
    research_area: "Materials Science",
    keywords: ["materials", "radiation", "shielding", "astronauts"],
    nasa_publication_id: "NASA-TP-2023-042",
    created_at: "2023-07-18T11:30:00Z"
  },
  {
    id: 6,
    title: "Autonomous Robotic Systems for Lunar Construction",
    authors: "Dr. Alex Chen, Dr. Sarah Williams",
    publication_year: 2022,
    abstract: "Design and testing of robotic systems for automated construction of lunar bases using in-situ resources.",
    research_area: "Robotics",
    keywords: ["robotics", "lunar", "construction", "autonomous"],
    nasa_publication_id: "NASA-TP-2022-035",
    created_at: "2022-12-03T13:45:00Z"
  },
  {
    id: 7,
    title: "Bioastronautics: Human Adaptation to Microgravity",
    authors: "Dr. Rachel Green, Dr. Mark Davis",
    publication_year: 2022,
    abstract: "Comprehensive study of physiological changes in astronauts during extended space missions and countermeasures.",
    research_area: "Bioastronautics",
    keywords: ["bioastronautics", "microgravity", "physiology", "countermeasures"],
    nasa_publication_id: "NASA-TP-2022-018",
    created_at: "2022-08-22T14:10:00Z"
  },
  {
    id: 8,
    title: "Advanced Telescope Technologies for Exoplanet Detection",
    authors: "Dr. Kevin Zhang, Dr. Amanda Taylor",
    publication_year: 2022,
    abstract: "Next-generation telescope designs incorporating adaptive optics and coronagraphy for direct exoplanet imaging.",
    research_area: "Astrophysics",
    keywords: ["telescopes", "exoplanets", "adaptive optics", "imaging"],
    nasa_publication_id: "NASA-TP-2022-051",
    created_at: "2022-05-14T10:25:00Z"
  },
  {
    id: 9,
    title: "Space Debris Mitigation Strategies",
    authors: "Dr. Patricia Moore, Dr. Steven Johnson",
    publication_year: 2021,
    abstract: "Comprehensive analysis of space debris accumulation and proposed mitigation strategies for sustainable space operations.",
    research_area: "Space Debris",
    keywords: ["space debris", "mitigation", "sustainability", "orbital mechanics"],
    nasa_publication_id: "NASA-TP-2021-033",
    created_at: "2021-10-30T15:40:00Z"
  },
  {
    id: 10,
    title: "Advanced Communication Systems for Deep Space",
    authors: "Dr. Michael Anderson, Dr. Lisa Wang",
    publication_year: 2021,
    abstract: "Development of high-bandwidth communication systems for maintaining contact with spacecraft in the outer solar system.",
    research_area: "Communications",
    keywords: ["communications", "deep space", "bandwidth", "spacecraft"],
    nasa_publication_id: "NASA-TP-2021-047",
    created_at: "2021-06-12T12:15:00Z"
  },
  {
    id: 11,
    title: "In-Situ Resource Utilization on Mars",
    authors: "Dr. Christopher Lee, Dr. Nicole Brown",
    publication_year: 2021,
    abstract: "Technologies for extracting and processing Martian resources to support human exploration and settlement.",
    research_area: "ISRU",
    keywords: ["ISRU", "Mars", "resources", "extraction"],
    nasa_publication_id: "NASA-TP-2021-022",
    created_at: "2021-03-08T09:50:00Z"
  },
  {
    id: 12,
    title: "Advanced Thermal Management for Spacecraft",
    authors: "Dr. Daniel Kim, Dr. Jessica White",
    publication_year: 2020,
    abstract: "Innovative thermal control systems for maintaining optimal temperatures in spacecraft during extreme space environments.",
    research_area: "Thermal Systems",
    keywords: ["thermal", "spacecraft", "temperature", "control"],
    nasa_publication_id: "NASA-TP-2020-039",
    created_at: "2020-11-25T16:30:00Z"
  }
];

const mockResearchAreas = [
  "Propulsion Systems", "Space Weather", "Life Support Systems", "Quantum Computing",
  "Materials Science", "Robotics", "Bioastronautics", "Astrophysics", "Space Debris",
  "Communications", "ISRU", "Thermal Systems"
];

// Mock analytics data
const mockAnalytics = {
  overview: {
    totalPublications: 12,
    totalAreas: 12,
    totalAuthors: 24,
    averageYear: 2022,
    recentPublications: 5
  },
  charts: {
    publicationsByYear: [
      { year: 2020, count: 1 },
      { year: 2021, count: 3 },
      { year: 2022, count: 4 },
      { year: 2023, count: 3 },
      { year: 2024, count: 2 }
    ],
    publicationsByArea: [
      { area: "Propulsion Systems", count: 1 },
      { area: "Space Weather", count: 1 },
      { area: "Life Support Systems", count: 1 },
      { area: "Quantum Computing", count: 1 },
      { area: "Materials Science", count: 1 },
      { area: "Robotics", count: 1 },
      { area: "Bioastronautics", count: 1 },
      { area: "Astrophysics", count: 1 },
      { area: "Space Debris", count: 1 },
      { area: "Communications", count: 1 },
      { area: "ISRU", count: 1 },
      { area: "Thermal Systems", count: 1 }
    ],
    topKeywords: [
      { keyword: "spacecraft", count: 3 },
      { keyword: "deep space", count: 2 },
      { keyword: "navigation", count: 2 },
      { keyword: "materials", count: 2 },
      { keyword: "propulsion", count: 2 },
      { keyword: "Mars", count: 2 },
      { keyword: "robotics", count: 1 },
      { keyword: "quantum", count: 1 },
      { keyword: "thermal", count: 1 },
      { keyword: "communications", count: 1 },
      { keyword: "space debris", count: 1 },
      { keyword: "telescopes", count: 1 },
      { keyword: "bioastronautics", count: 1 },
      { keyword: "life support", count: 1 },
      { keyword: "space weather", count: 1 }
    ],
    topAuthors: [
      { author: "Dr. Sarah Johnson", count: 2 },
      { author: "Dr. Michael Chen", count: 2 },
      { author: "Dr. Emily Rodriguez", count: 1 },
      { author: "Dr. James Wilson", count: 1 },
      { author: "Dr. Robert Kim", count: 1 },
      { author: "Dr. Lisa Thompson", count: 1 },
      { author: "Dr. David Park", count: 1 },
      { author: "Dr. Maria Garcia", count: 1 },
      { author: "Dr. Jennifer Lee", count: 1 },
      { author: "Dr. Thomas Brown", count: 1 }
    ],
    chatActivity: [
      { month: "2024-01", messages: 45, sessions: 12 },
      { month: "2024-02", messages: 52, sessions: 15 },
      { month: "2024-03", messages: 38, sessions: 10 },
      { month: "2024-04", messages: 61, sessions: 18 },
      { month: "2024-05", messages: 47, sessions: 14 },
      { month: "2024-06", messages: 55, sessions: 16 },
      { month: "2024-07", messages: 42, sessions: 13 },
      { month: "2024-08", messages: 49, sessions: 15 },
      { month: "2024-09", messages: 58, sessions: 17 },
      { month: "2024-10", messages: 44, sessions: 12 },
      { month: "2024-11", messages: 51, sessions: 16 },
      { month: "2024-12", messages: 39, sessions: 11 }
    ],
    popularTopics: [
      { topic: "Propulsion Systems", mentions: 15 },
      { topic: "Space Weather", mentions: 12 },
      { topic: "Life Support Systems", mentions: 10 },
      { topic: "Quantum Computing", mentions: 8 },
      { topic: "Materials Science", mentions: 7 },
      { topic: "Robotics", mentions: 6 },
      { topic: "Bioastronautics", mentions: 5 },
      { topic: "Astrophysics", mentions: 4 },
      { topic: "Space Debris", mentions: 3 },
      { topic: "Communications", mentions: 2 }
    ]
  },
  insights: {
    researchGaps: [
      { area: "Space Debris", publicationCount: 1 },
      { area: "Communications", publicationCount: 1 },
      { area: "ISRU", publicationCount: 1 },
      { area: "Thermal Systems", publicationCount: 1 }
    ],
    trends: {
      growingAreas: ["Propulsion Systems", "Space Weather", "Life Support Systems"],
      underResearched: ["Space Debris", "Communications", "ISRU", "Thermal Systems", "Bioastronautics"]
    }
  }
};

// Publications API
api.get('/publications', async (c) => {
  try {
    const search = c.req.query('search') || '';
    const researchArea = c.req.query('researchArea') || '';
    const yearFrom = c.req.query('yearFrom') || '';
    const yearTo = c.req.query('yearTo') || '';
    const page = parseInt(c.req.query('page') || '1');
    const limit = parseInt(c.req.query('limit') || '12');
    const offset = (page - 1) * limit;

    // Filter mock data
    let filteredPublications = [...mockPublications];

    if (search) {
      const searchLower = search.toLowerCase();
      filteredPublications = filteredPublications.filter(pub => 
        pub.title.toLowerCase().includes(searchLower) ||
        pub.abstract.toLowerCase().includes(searchLower) ||
        pub.authors.toLowerCase().includes(searchLower) ||
        pub.keywords.some(keyword => keyword.toLowerCase().includes(searchLower))
      );
    }

    if (researchArea) {
      filteredPublications = filteredPublications.filter(pub => 
        pub.research_area.toLowerCase() === researchArea.toLowerCase()
      );
    }

    if (yearFrom) {
      filteredPublications = filteredPublications.filter(pub => 
        pub.publication_year >= parseInt(yearFrom)
      );
    }

    if (yearTo) {
      filteredPublications = filteredPublications.filter(pub => 
        pub.publication_year <= parseInt(yearTo)
      );
    }

    // Sort by year and date
    filteredPublications.sort((a, b) => {
      if (b.publication_year !== a.publication_year) {
        return b.publication_year - a.publication_year;
      }
      return new Date(b.created_at) - new Date(a.created_at);
    });

    const total = filteredPublications.length;
    const paginatedPublications = filteredPublications.slice(offset, offset + limit);

    // Get year range
    const years = mockPublications.map(p => p.publication_year);
    const yearRange = {
      min_year: Math.min(...years),
      max_year: Math.max(...years)
    };

    return c.json({
      publications: paginatedPublications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      filters: {
        researchAreas: mockResearchAreas,
        yearRange
      }
    });

    } catch (error) {
    console.error('Error fetching publications:', error);
    return c.json({ error: 'Failed to fetch publications' }, 500);
  }
});

// Analytics API
api.get('/analytics', async (c) => {
  try {
    // Simulate a small delay to mimic real API behavior
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return c.json(mockAnalytics);

  } catch (error) {
    console.error('Error fetching analytics:', error);
    return c.json({ error: 'Failed to fetch analytics' }, 500);
  }
});

export { api, API_BASENAME };
