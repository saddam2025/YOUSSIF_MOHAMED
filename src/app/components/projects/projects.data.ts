export interface CaseStudyStat {
  label: string;
  value: string;
}

export interface CaseStudyArchLayer {
  layer: string;
  items: string[];
  note?: string;
}

export interface CaseStudyFeature {
  title: string;
  description: string;
}

export interface CaseStudyChallenge {
  title: string;
  description: string;
}

export interface CaseStudy {
  tagline: string;
  overview: string;
  stats: CaseStudyStat[];
  problem: string[];
  approach: string[];
  architecture: CaseStudyArchLayer[];
  features: CaseStudyFeature[];
  challenges: CaseStudyChallenge[];
  outcome: string[];
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  description: string;
  tech: string[];
  images: string[];
  color: string;
  liveUrl: string;
  githubUrl: string;
  githubBackendUrl?: string;
  year?: string;
  role?: string;
  caseStudy?: CaseStudy;
}

export const PROJECTS: Project[] = [
  {
    id: 1,
    slug: 'adventureworks-sales-analysis',
    title: 'AdventureWorks Sales Analysis',
    description:
      'Prepared and modeled AdventureWorks sales data from 2020–2022 in Power Query, joining sales, product, customer, returns, category, and territory tables before building an interactive Power BI dashboard.',
    tech: ['Power BI', 'Power Query', 'Data Modeling', 'Sales Analysis'],
    images: ['/assets/images/projects/data-analysis.svg'],
    color: '#f2c811',
    liveUrl: '',
    githubUrl: '',
    role: 'Data Analyst',
  },
  {
    id: 2,
    slug: 'wide-world-sales-analysis',
    title: 'Wide World Sales Analysis',
    description:
      'Built a SQL Server star-schema warehouse from WideWorldImporters: 228K invoice lines across five dimensions. Wrote 18 analytical queries covering sales trends, customer and regional performance, profitability, data quality, and loss-making products; paired the analysis with a Power BI report.',
    tech: ['SQL Server', 'Data Warehouse', 'Star Schema', 'CTEs', 'Window Functions', 'Power BI'],
    images: ['/assets/images/projects/sql-warehouse.svg'],
    color: '#0d9488',
    liveUrl: '',
    githubUrl: '',
    role: 'Data Analyst',
  },
  {
    id: 3,
    slug: 'google-play-store-exploration',
    title: 'Google Play Store Exploration',
    description:
      'Cleaned and explored Google Play Store data in Python using Google Colab, examining app categories, ratings, and market distribution to identify useful patterns.',
    tech: ['Python', 'Google Colab', 'Data Cleaning', 'Exploratory Data Analysis'],
    images: ['/assets/images/projects/python-analysis.svg'],
    color: '#4285f4',
    liveUrl: '',
    githubUrl: '',
    role: 'Data Analyst',
  },
  {
    id: 4,
    slug: 'marketing-campaign-performance',
    title: 'Marketing Campaign Performance',
    description:
      'Cleaned campaign and customer data in Power Query, then built linked Power BI and Excel dashboards. Compared CTR, conversion rate, CPC, CPA, and ROAS across channels, campaigns, demographics, and months; the written analysis highlights Shop & Share at 2.70x ROAS and August as the conversion peak.',
    tech: ['Power BI', 'Excel', 'Power Query', 'ROAS', 'Campaign Analytics'],
    images: ['/assets/images/projects/marketing-dashboard.svg'],
    color: '#c084fc',
    liveUrl: '',
    githubUrl: '',
    role: 'Data Analyst',
  },
  {
    id: 5,
    slug: 'netflix-catalog-analysis',
    title: 'Netflix Movies & TV Shows',
    description:
      'Cleaned and explored the Netflix catalog in Python: handled missing and inconsistent fields, standardized country and date values, and examined content type, ratings, countries, and release timing with pandas and visualization libraries.',
    tech: ['Python', 'Pandas', 'Seaborn', 'Plotly', 'Exploratory Data Analysis'],
    images: ['/assets/images/projects/python-analysis.svg'],
    color: '#e50914',
    liveUrl: '',
    githubUrl: '',
    role: 'Data Analyst',
  },
  {
    id: 6,
    slug: 'verbo-booking-analysis',
    title: 'Verbo Booking Data Analysis',
    description:
      'Prepared a booking dataset for exploration by addressing missing values and duplicate rows, converting price and stay fields to numeric types, and examining reservation attributes with Python and visualizations.',
    tech: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn'],
    images: ['/assets/images/projects/booking-analysis.svg'],
    color: '#f97316',
    liveUrl: '',
    githubUrl: '',
    role: 'Data Analyst',
  },
  {
    id: 7,
    slug: 'sales-excel-dashboard',
    title: 'Sales Performance Dashboard',
    description:
      'Created an Excel sales dashboard backed by dedicated sales, customer, and product tables, with pivot tables and eight charts for interactive performance exploration.',
    tech: ['Microsoft Excel', 'Pivot Tables', 'Data Visualization', 'Sales Analytics'],
    images: ['/assets/images/projects/data-analysis.svg'],
    color: '#21a366',
    liveUrl: '',
    githubUrl: '',
    role: 'Data Analyst',
  },
];
