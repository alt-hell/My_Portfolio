import sentineVisionImg from '../assets/images/sentine_vision_anime_1797665425210.jpg';
import dlStudioImg from '../assets/images/dl_studio_anime_1797665425729.jpg';
import aceifyImg from '../assets/images/aceify_anime_1797665428550.jpg';
import interviewIqImg from '../assets/images/interview_iq_anime_1797665430219.jpg';
import avatarImg from '../assets/images/sohail_portfolio_photo.jpeg';

export type ProjectCategory = 'All' | 'AI & Vision' | 'Data & ML' | 'Full-Stack' | 'SQL & BI';

export interface ProjectItem {
  id: string;
  title: string;
  repoName: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  language: string;
  impactLabel?: string;
  summary: string;
  details: string;
  stack: string[];
  githubUrl: string;
  liveUrl?: string;
  image?: string;
  featured?: boolean;
  highlights: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  summary: string;
  achievements: string[];
  stack: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  note: string;
}

export interface TechGroup {
  index: string;
  title: string;
  caption: string;
  items: string[];
}

export interface RoadmapPillar {
  index: string;
  title: string;
  description: string;
}

export const PROFILE = {
  name: 'Sohail Ansari',
  handle: 'alt-hell',
  role: 'Data Scientist & AI/ML Engineer',
  organization: 'Red & White Skill Education',
  location: 'Surat & Indore, India',
  availability: 'Open to full-time AI/ML & Data Science roles',
  experience: '3+ Years',
  education: 'BCA · ISBM',
  avatarUrl: avatarImg,
  githubAvatarFallback: 'https://avatars.githubusercontent.com/u/177674802?v=4',
  githubUrl: 'https://github.com/alt-hell',
  linkedinUrl: 'https://www.linkedin.com/in/sohail-ansari14581/',
  email: 'sohail14581@gmail.com',
  manifesto: 'Curiosity is the interface. Data is the language. Innovation is the output.',
  heroLead:
    'Data Scientist, AI/ML Engineer, and Faculty building production NLP pipelines, edge computer vision systems, and automated analytics platforms that save teams real time.',
  aboutParagraphs: [
    'At Sophos Knowledge Services, I built a no-code analytics platform for automated EDA, visualization, and machine learning predictions—cutting manual analysis effort by 60% for non-technical teams while lifting model accuracy by 12–15% through trained-model imputation.',
    'As Data Science Faculty at Red & White Skill Education, I translate research into clear, hands-on Python, statistics, neural networks, and Generative AI systems. I care deeply about measurable business impact, clean engineering, and shipping models that work beyond notebooks.',
  ],
};

export const HERO_METRICS = [
  { value: '60%', label: 'Manual Analysis Effort Reduced' },
  { value: '12–15%', label: 'Model Accuracy Gain' },
  { value: '4+ hrs', label: 'Saved Per Data Workflow' },
  { value: '10+', label: 'AI & ML Systems Shipped' },
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'rw-faculty',
    role: 'Data Science Faculty',
    organization: 'Red & White Skill Education',
    location: 'Surat, India',
    period: 'Current',
    summary:
      'Leading applied training in Python, statistical modeling, deep learning, computer vision, and Generative AI workflows for aspiring data professionals.',
    achievements: [
      'Translates production ML, NLP, and RAG pipelines into hands-on workshops and capstone reviews.',
      'Mentors learners on end-to-end engineering: SQL modeling, feature engineering, model evaluation, and FastAPI deployment.',
      'Designs interactive demos using PyTorch, TensorFlow, OpenCV, and Streamlit.',
    ],
    stack: ['Python', 'Statistics', 'Machine Learning', 'Deep Learning', 'GenAI', 'SQL'],
  },
  {
    id: 'sophos',
    role: 'Associate Data Scientist',
    organization: 'Sophos Knowledge Services',
    location: 'Indore, India',
    period: 'May 2025 – Present',
    summary:
      'Owned end-to-end data preprocessing, automated analytics tooling, and predictive modeling workflows for cross-functional teams.',
    achievements: [
      'Built a no-code analytics platform for automated EDA, visualization, and ML predictions—reducing manual analysis effort by 60% across non-technical teams.',
      'Improved model accuracy by 12–15% by replacing mean/median imputation with trained-model imputation.',
      'Engineered reusable preprocessing pipelines (missing values, outliers, encoding, feature engineering) cutting setup time by 4+ hours per workflow.',
      'Packaged modular Scikit-learn, Pandas, and SQL components to speed onboarding and improve reproducibility.',
    ],
    stack: ['Python', 'Scikit-learn', 'Pandas', 'SQL', 'Automated EDA', 'Feature Engineering'],
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    id: 'correlation',
    degree: 'Data Science & Data Analytics',
    institution: 'The Correlation Institute of Data Science and AI',
    period: 'Sep 2023 – Jan 2025',
    note: 'Certified specialization spanning statistical modeling, ML, NLP, and analytics.',
  },
  {
    id: 'bca',
    degree: 'Bachelor of Computer Applications (BCA)',
    institution: 'ISBM',
    period: 'Apr 2018 – Apr 2021',
    note: 'Core computer science, database management, and software engineering foundations.',
  },
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: 'sentine-vision',
    title: 'Sentine Vision',
    repoName: 'Sentine-Vision',
    category: 'AI & Vision',
    year: '2026',
    language: 'Python',
    impactLabel: 'CPU-Only Edge Inference',
    summary:
      'Edge video analytics powered by ONNX Runtime with motion-gated YOLOv8n/YuNet detection, appearance-aware tracking, and FastAPI alerts.',
    details:
      'Built for real-world deployment without dedicated GPUs. Sentine Vision couples motion gating with lightweight ONNX models to keep CPU utilization low, then routes tracked objects through a configurable YAML rule engine supporting tamper alerts, event logging, and a FastAPI operator interface.',
    stack: ['Python', 'ONNX Runtime', 'YOLOv8n', 'YuNet', 'OpenCV', 'FastAPI', 'YAML'],
    githubUrl: 'https://github.com/alt-hell/Sentine-Vision',
    image: sentineVisionImg,
    featured: true,
    highlights: [
      'Motion-gated inference pipeline eliminates unnecessary CPU frame processing.',
      'Appearance-aware multi-object tracking persists cleanly across occlusions.',
      'Declarative YAML rule engine powers tamper alerts and a live FastAPI dashboard.',
    ],
  },
  {
    id: 'dl-cv-studio',
    title: 'Deep Learning & CV Studio',
    repoName: 'Deep-Learning-Computer-Vision-Studio',
    category: 'AI & Vision',
    year: '2026',
    language: 'Jupyter · Streamlit',
    impactLabel: 'Multi-Architecture Lab',
    summary:
      'Interactive studio spanning ANN, CNN, RNN, OpenCV, and Transformer NLP experiments inside a unified Streamlit interface.',
    details:
      'A curated workbench bringing foundational and modern deep learning architectures into one interactive playground. Users can inspect optimized neural models, visualize feature maps and transformations, and compare classical computer vision pipelines against Transformer NLP workflows.',
    stack: ['TensorFlow', 'PyTorch', 'Keras', 'OpenCV', 'Transformers', 'Streamlit'],
    githubUrl: 'https://github.com/alt-hell/Deep-Learning-Computer-Vision-Studio',
    image: dlStudioImg,
    featured: true,
    highlights: [
      'Covers ANN, CNN, RNN, OpenCV processing, and Transformer NLP demonstrations.',
      'Optimized model weights packaged for fast real-time walkthroughs.',
      'Interactive Streamlit diagnostics make architecture behavior intuitive.',
    ],
  },
  {
    id: 'aceify',
    title: 'Aceify',
    repoName: 'Aceify',
    category: 'Full-Stack',
    year: '2026',
    language: 'JavaScript',
    impactLabel: 'Real-Time Audio + Vision',
    summary:
      'Floating Windows AI interview companion analyzing live screen context and audio to surface structured answers and code snippets.',
    details:
      'Designed as a low-friction desktop overlay for live technical conversations. Aceify captures contextual screen cues and real-time audio streams to generate structured talking points, algorithmic reasoning, and clean code references on demand.',
    stack: ['JavaScript', 'Desktop Overlay', 'Speech Capture', 'Real-Time AI', 'Screen Context'],
    githubUrl: 'https://github.com/alt-hell/Aceify',
    image: aceifyImg,
    featured: true,
    highlights: [
      'Minimal unobtrusive floating window architecture on Windows.',
      'Dual-channel context blending live screen inspection and audio transcription.',
      'Instant synthesis of concise talking points and formatted code snippets.',
    ],
  },
  {
    id: 'interview-iq',
    title: 'InterviewIQ',
    repoName: 'InterviewIQ',
    category: 'Full-Stack',
    year: '2026',
    language: 'LangChain · FastAPI',
    impactLabel: '40% Fewer Malformed Outputs',
    summary:
      'Voice-based LLM mock interview platform generating role-specific questions and structured rubrics across 60+ test sessions.',
    details:
      'InterviewIQ recreates the cadence of real-world technical interviews. Candidates upload resumes and speak answers naturally while schema-validated LLM prompts evaluate accuracy, clarity, and depth—cutting malformed outputs by 40% across 60+ test sessions.',
    stack: ['LangChain', 'LLMs', 'Prompt Engineering', 'Speech Recognition', 'FastAPI', 'Vercel'],
    githubUrl: 'https://github.com/alt-hell/InterviewIQ',
    image: interviewIqImg,
    featured: true,
    highlights: [
      'Generated personalized role-specific questions directly from uploaded resumes.',
      'Scored responses across accuracy, clarity, and relevance over 60+ test sessions.',
      'Reduced malformed LLM outputs by 40% via strict output-schema prompting.',
    ],
  },
];

export const ARCHIVE_PROJECTS: ProjectItem[] = [
  {
    id: 'ai-resume-rec',
    title: 'SkillSync — AI Resume Analyzer',
    repoName: 'ai-resume-recommendation-system',
    category: 'Data & ML',
    year: '2026',
    language: 'Python · React',
    impactLabel: '~85% Classification Accuracy',
    summary:
      'NLP skill analyzer and career recommender parsing 50+ skill indicators across 500+ test resumes with XGBoost, spaCy, and FastAPI.',
    details:
      'Parses raw resumes to extract 50+ normalized skill indicators and classify candidates across 10+ career domains at ~85% accuracy. Combines TF-IDF + cosine similarity scoring with live job recommendations and a skill-gap engine that reduced role-mismatch by ~30% in testing.',
    stack: ['Python', 'FastAPI', 'spaCy', 'XGBoost', 'TF-IDF', 'MongoDB', 'React.js'],
    githubUrl: 'https://github.com/alt-hell/ai-resume-recommendation-system',
    liveUrl: 'https://ai-resume-recommendation-system.vercel.app',
    highlights: [
      'Processed 500+ test resumes extracting 50+ normalized skill indicators.',
      'Classified across 10+ career domains at ~85% accuracy; cut mismatch by ~30%.',
    ],
  },
  {
    id: 'mxpertz',
    title: 'Mxpertz Smart Screening',
    repoName: 'mxpertz',
    category: 'Data & ML',
    year: '2026',
    language: 'Python · Llama 3.3',
    impactLabel: 'Automated Candidate Scoring',
    summary:
      'Recruitment screening system powered by FastAPI, Streamlit, and Groq Llama 3.3 for rapid candidate-to-JD fit analysis.',
    details:
      'Streamlines high-volume screening by comparing multiple resumes against structured job descriptions simultaneously. Extracts skills and experience signals, surfaces match rationale, and highlights missing competencies using fast LLM inference.',
    stack: ['Python', 'FastAPI', 'Streamlit', 'Groq Llama 3.3', 'NLP'],
    githubUrl: 'https://github.com/alt-hell/mxpertz',
    highlights: [
      'Batch-scores multiple resumes against target role requirements in seconds.',
      'Surfaces extracted experience signals and concrete candidate skill gaps.',
    ],
  },
  {
    id: 'ecommerce-mysql',
    title: 'E-Commerce Order Management',
    repoName: 'Ecommerce-order-management-MySQL',
    category: 'SQL & BI',
    year: '2026',
    language: 'MySQL',
    impactLabel: 'Relational Architecture',
    summary:
      'Production-style SQL schema demonstrating CTEs, window functions, views, stored procedures, and integrity triggers.',
    details:
      'Comprehensive relational database engineering project simulating an e-commerce transactional platform. Covers normalized table design, multi-table joins, nested subqueries, analytical window queries, automated triggers, and reusable operational procedures.',
    stack: ['MySQL', 'Window Functions', 'CTEs', 'Stored Procedures', 'Triggers'],
    githubUrl: 'https://github.com/alt-hell/Ecommerce-order-management-MySQL',
    highlights: [
      'Normalized multi-table schema with realistic transactional seed data.',
      'Automated order lifecycle integrity via triggers and stored procedures.',
    ],
  },
  {
    id: 'employee-perf',
    title: 'Employee Performance Analytics',
    repoName: 'Employee_Performance_Analysis_Project',
    category: 'Data & ML',
    year: '2026',
    language: 'Python · Statistics',
    impactLabel: '4,000 Employee Records',
    summary:
      'Statistical modeling of 4,000 workforce records using probability distributions, linear algebra, and promotion likelihood analysis.',
    details:
      'Applies inferential statistics, probability modeling, and matrix operations to workforce records, uncovering performance drivers and quantifying promotion likelihood across cohorts and departments.',
    stack: ['Python', 'NumPy', 'Pandas', 'Statistics', 'Linear Algebra', 'Seaborn'],
    githubUrl: 'https://github.com/alt-hell/Employee_Performance_Analysis_Project',
    highlights: [
      'Models 4,000 employee records with parametric distribution fitting.',
      'Quantifies promotion probability curves across tenure and KPI tiers.',
    ],
  },
  {
    id: 'iris-excel',
    title: 'Iris Executive Dashboard',
    repoName: 'Iris_Excel_Dashboard',
    category: 'SQL & BI',
    year: '2026',
    language: 'Excel BI',
    summary:
      'Multi-sheet analytics workbook with PivotTable summaries, INDEX-MATCH, VLOOKUP, dropdown filters, and dynamic charts.',
    details:
      'Transforms raw tabular observations into an executive-grade multi-sheet workbook complete with data cleaning sheets, dynamic dropdown-driven charts, KPI summaries, and automated formula-based lookup tables.',
    stack: ['Microsoft Excel', 'INDEX-MATCH', 'VLOOKUP', 'Pivot Analysis', 'Dynamic Charts'],
    githubUrl: 'https://github.com/alt-hell/Iris_Excel_Dashboard',
    highlights: [
      'Zero-macro dynamic filtering powered by advanced lookup formulas.',
      'Clear visual hierarchy across raw, staging, calculation, and report sheets.',
    ],
  },
  {
    id: 'data-workflow',
    title: 'Customer Purchase ETL Pipeline',
    repoName: 'Data_Processing_Complete_Workflow',
    category: 'Data & ML',
    year: '2026',
    language: 'Python · SQL',
    summary:
      'End-to-end preprocessing and feature engineering pipeline unifying CSV, JSON, and SQL sources into analysis-ready datasets.',
    details:
      'Demonstrates real-world messy data remediation: multi-format ingestion, missing-value imputation, outlier detection, feature scaling, and encoding tailored for downstream churn and segmentation modeling.',
    stack: ['Python', 'Pandas', 'SQL', 'JSON', 'Feature Engineering'],
    githubUrl: 'https://github.com/alt-hell/Data_Processing_Complete_Workflow',
    highlights: [
      'Merges heterogeneous CSV, JSON, and SQL tables cleanly.',
      'Documented outlier handling, normalization, and validation checks.',
    ],
  },
  {
    id: 'fraud-detection',
    title: 'Credit Fraud Detection',
    repoName: 'credit-fraud-detection-supervised-learning',
    category: 'Data & ML',
    year: '2026',
    language: 'Scikit-learn',
    summary:
      'Supervised classification pipeline targeting anomalous financial transactions under severe class imbalance.',
    details:
      'Explores feature distributions, class-imbalance mitigation strategies, and supervised classification models tuned for high recall and precision in transactional fraud detection.',
    stack: ['Python', 'Scikit-learn', 'Classification', 'Model Evaluation'],
    githubUrl: 'https://github.com/alt-hell/credit-fraud-detection-supervised-learning',
    highlights: [
      'Precision-recall focused benchmarking for rare-event detection.',
      'Reproducible modeling workflow ready for production iteration.',
    ],
  },
  {
    id: 'mall-segmentation',
    title: 'Shopper Segmentation Model',
    repoName: 'Mall_Shopper_Segmentation_Model-Unsupervised',
    category: 'Data & ML',
    year: '2026',
    language: 'Unsupervised ML',
    summary:
      'Clustering study translating consumer spending geometry into actionable behavioral personas.',
    details:
      'Applies exploratory feature scaling and clustering techniques to reveal distinct purchasing segments, translating cluster geometry into practical marketing and retention strategies.',
    stack: ['Python', 'Clustering', 'Scikit-learn', 'EDA'],
    githubUrl: 'https://github.com/alt-hell/Mall_Shopper_Segmentation_Model-Unsupervised',
    highlights: [
      'Clear cluster diagnostics and visual silhouette interpretation.',
      'Actionable persona profiling for retention campaigns.',
    ],
  },
  {
    id: 'climate-forecasting',
    title: 'Climate Time-Series Forecasting',
    repoName: 'Climate-Forecasting-with-Time-Series-Analysis',
    category: 'Data & ML',
    year: '2025',
    language: 'Time Series',
    summary:
      'Seasonal decomposition and temperature forecasting across long-horizon daily coastal observations.',
    details:
      'Investigates multi-year global temperature records narrowed to Mumbai’s distinct monsoon and coastal seasonality, applying time-series preprocessing and forecasting models.',
    stack: ['Python', 'Time Series', 'Pandas', 'Matplotlib'],
    githubUrl: 'https://github.com/alt-hell/Climate-Forecasting-with-Time-Series-Analysis',
    highlights: [
      'Seasonal decomposition exposing annual coastal climate cycles.',
      'Forecasting benchmark over multi-year daily observations.',
    ],
  },
  {
    id: 'lstm-word',
    title: 'LSTM Sequence Predictor',
    repoName: 'LSTM-Word-Prediction',
    category: 'AI & Vision',
    year: '2025',
    language: 'TensorFlow · Keras',
    summary:
      'Recurrent neural network pipeline performing tokenization, sequence windowing, and next-word prediction.',
    details:
      'Walks through text preprocessing, embedding layers, LSTM architecture training, and qualitative generation evaluation for natural language sequence modeling.',
    stack: ['Python', 'TensorFlow', 'Keras', 'LSTM', 'NLP'],
    githubUrl: 'https://github.com/alt-hell/LSTM-Word-Prediction',
    highlights: [
      'Structured sequence preparation and tokenization workflow.',
      'Training and validation curve analysis for recurrent models.',
    ],
  },
];

export const TECH_GROUPS: TechGroup[] = [
  {
    index: '01',
    title: 'Languages & Data Science',
    caption: 'Statistical inference and automated feature engineering',
    items: ['Python', 'SQL', 'NumPy', 'Pandas', 'Statistical Modeling', 'EDA', 'Time Series', 'ETL Pipelines'],
  },
  {
    index: '02',
    title: 'Machine Learning',
    caption: 'Gradient boosting, ensembles, and calibration',
    items: ['Scikit-learn', 'XGBoost', 'LightGBM', 'CatBoost', 'Classification', 'Regression', 'Clustering', 'Model Imputation'],
  },
  {
    index: '03',
    title: 'Deep Learning & Vision',
    caption: 'Real-time neural perception and sequence modeling',
    items: ['PyTorch', 'TensorFlow', 'Keras', 'OpenCV', 'ONNX Runtime', 'YOLOv8n', 'Transformers', 'spaCy'],
  },
  {
    index: '04',
    title: 'Generative AI & LLMs',
    caption: 'Schema-validated agents and retrieval pipelines',
    items: ['LangChain', 'LangGraph', 'RAG', 'Agentic AI', 'Prompt Engineering', 'Hugging Face', 'FAISS', 'ChromaDB'],
  },
  {
    index: '05',
    title: 'Analytics & BI',
    caption: 'Executive reporting and statistical storytelling',
    items: ['Power BI', 'Microsoft Excel', 'Plotly', 'Seaborn', 'Matplotlib', 'KPI Modeling'],
  },
  {
    index: '06',
    title: 'Backend & Deployment',
    caption: 'Shipping models reliably past the notebook stage',
    items: ['FastAPI', 'Flask', 'REST APIs', 'Docker', 'Streamlit', 'PostgreSQL', 'MySQL', 'MongoDB', 'CI/CD'],
  },
];

export const ROADMAP_PILLARS: RoadmapPillar[] = [
  {
    index: '01',
    title: 'MLOps',
    description: 'Deployment, monitoring, and reproducible production model workflows.',
  },
  {
    index: '02',
    title: 'Fine-Tuning',
    description: 'LoRA, PEFT, and adapting open-weight models to domain-specific tasks.',
  },
  {
    index: '03',
    title: 'Multimodal AI',
    description: 'Vision and language architectures reasoning jointly over real-world inputs.',
  },
  {
    index: '04',
    title: 'Teaching',
    description: 'Turning working experiments into hands-on workshops and student curricula.',
  },
];

export const MARQUEE_TERMS = [
  'Σ Statistical Modeling',
  '∇ Deep Learning',
  '∫ Time Series',
  'P(x) Predictive ML',
  'σ² Feature Engineering',
  'R² Model Evaluation',
  'Edge Computer Vision',
  'Generative AI & RAG',
];
