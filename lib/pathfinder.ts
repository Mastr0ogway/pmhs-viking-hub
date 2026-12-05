import {
  cleanStudentDescription,
  parseStructuredProgramList,
} from "@/lib/format";
import { normalizeSearchText } from "@/lib/search";
import type {
  AcademicPathwayRecord,
  ClubRecord,
  HubDataPayload,
  StudentActionGuideRecord,
} from "@/types/hub";

export type PathfinderTopicSlug =
  | "computer-science"
  | "engineering"
  | "medicine"
  | "business"
  | "law-policy"
  | "arts-media"
  | "skilled-trades"
  | "community-education";

export type PathfinderIconName =
  | "cpu"
  | "wrench"
  | "heart-pulse"
  | "briefcase"
  | "scale"
  | "palette"
  | "hammer"
  | "hand-heart";

export type StrengthId =
  | "hands-on"
  | "analytical"
  | "leadership"
  | "creative"
  | "helping";

export type GradeStage = "all" | "grade-8-9" | "grade-10" | "grade-11-12";

export interface CareerPathInfo {
  title: string;
  description: string;
  keySkills: readonly string[];
  strengthTags: readonly StrengthId[];
}

export interface InterestField {
  slug: PathfinderTopicSlug;
  label: string;
  shortLabel: string;
  iconName: PathfinderIconName;
  summary: string;
  matchKeywords: readonly string[];
  guideKeywords: readonly string[];
  preferredClubCategories: readonly string[];
  preferredDepartments: readonly string[];
  strengthTags: readonly StrengthId[];
  careerPaths: readonly CareerPathInfo[];
}

export interface StrengthOption {
  id: StrengthId;
  label: string;
  keywords: readonly string[];
}

export interface GradeStageOption {
  id: GradeStage;
  label: string;
  shortLabel: string;
}

export interface GradeTip {
  heading: string;
  summary: string;
}

export interface MatchedClub {
  record: ClubRecord;
  matchReason: string;
  score: number;
}

export interface MatchedPathway {
  record: AcademicPathwayRecord;
  matchReason: string;
  highlightedPrograms: string[];
  score: number;
}

export interface MatchedGuide {
  record: StudentActionGuideRecord;
  matchReason: string;
  score: number;
}

export interface ActivePathfinderTopic {
  slug: PathfinderTopicSlug | null;
  label: string;
  summary: string;
  iconName: PathfinderIconName;
  isCustom: boolean;
}

export interface PathfinderMatchResult {
  activeField: ActivePathfinderTopic;
  careerPaths: CareerPathInfo[];
  matchedClubs: MatchedClub[];
  matchedPathways: MatchedPathway[];
  matchedGuides: MatchedGuide[];
  gradeTip: GradeTip | null;
}

export const DEFAULT_PATHFINDER_TOPIC: PathfinderTopicSlug = "computer-science";

export const INTEREST_FIELDS: readonly InterestField[] = [
  {
    slug: "computer-science",
    label: "Computer Science, AI & Tech",
    shortLabel: "Computer Science",
    iconName: "cpu",
    summary:
      "Build software, explore artificial intelligence, design games, configure networks, and sharpen computational problem-solving at PMHS.",
    matchKeywords: [
      "computer science",
      "coding",
      "programming",
      "software",
      "ai",
      "robotics",
      "game design",
      "engineering",
      "networking",
      "cisco",
      "pc repair",
      "technology",
      "math",
      "mathematics",
      "stem",
    ],
    guideKeywords: [
      "course acceleration",
      "program of studies",
      "college",
      "work permit",
    ],
    preferredClubCategories: ["STEM & Tech", "Academic & Competition"],
    preferredDepartments: [
      "Career & Technical Education (BOCES)",
      "District Curriculum & Instruction",
      "Counseling / All Departments",
    ],
    strengthTags: ["analytical", "hands-on", "creative"],
    careerPaths: [
      {
        title: "Software & AI Engineer",
        description:
          "Design, code, and test web apps, mobile tools, and intelligent software systems that solve everyday problems.",
        keySkills: ["Algorithms & Logic", "Full-Stack Coding", "Team Collaboration"],
        strengthTags: ["analytical", "creative"],
      },
      {
        title: "Cybersecurity & Network Specialist",
        description:
          "Protect computer networks, troubleshoot hardware infrastructure, and keep organizational data secure.",
        keySkills: ["Network Architecture", "Systems Troubleshooting", "Security Mindset"],
        strengthTags: ["hands-on", "analytical"],
      },
      {
        title: "Game & Interactive Media Developer",
        description:
          "Combine programming, storytelling, and visual design to build interactive games and simulations.",
        keySkills: ["Interactive Design", "Programming Logic", "Creative Prototyping"],
        strengthTags: ["creative", "hands-on"],
      },
      {
        title: "Data Scientist & Quantitative Analyst",
        description:
          "Use mathematics, statistics, and code to discover patterns in large datasets and guide decisions.",
        keySkills: ["Advanced Math", "Data Analysis", "Statistical Modeling"],
        strengthTags: ["analytical"],
      },
    ],
  },
  {
    slug: "engineering",
    label: "Engineering, Robotics & Design",
    shortLabel: "Engineering",
    iconName: "wrench",
    summary:
      "Prototype physical devices, compete in robotics and STEM challenges, and pair accelerated math and physics with hands-on technical skills.",
    matchKeywords: [
      "engineering",
      "robotics",
      "robot",
      "technology",
      "physics",
      "math",
      "mathematics",
      "science olympiad",
      "odyssey",
      "stem",
      "fabrication",
      "fabricate",
      "welding",
      "construction",
      "auto",
      "architecture",
      "prototyping",
      "accelerated math",
    ],
    guideKeywords: [
      "course acceleration",
      "program of studies",
      "department flowcharts",
      "college",
    ],
    preferredClubCategories: ["STEM & Tech", "Academic & Competition"],
    preferredDepartments: [
      "Career & Technical Education (BOCES)",
      "District Curriculum & Instruction",
      "Counseling / All Departments",
    ],
    strengthTags: ["hands-on", "analytical"],
    careerPaths: [
      {
        title: "Mechanical or Aerospace Engineer",
        description:
          "Design, test, and manufacture machines, vehicles, and precision mechanical systems from CAD to prototype.",
        keySkills: ["Physics & Calculus", "Prototyping & CAD", "Iterative Testing"],
        strengthTags: ["hands-on", "analytical"],
      },
      {
        title: "Robotics & Automation Engineer",
        description:
          "Integrate motors, sensors, electronics, and embedded software to build autonomous industrial or field robots.",
        keySkills: ["Fabrication", "Control Systems", "Team Engineering"],
        strengthTags: ["hands-on", "analytical"],
      },
      {
        title: "Civil & Environmental Engineer",
        description:
          "Plan sustainable bridges, buildings, water systems, and community infrastructure projects.",
        keySkills: ["Applied Math", "Structural Design", "Project Planning"],
        strengthTags: ["analytical", "helping"],
      },
      {
        title: "Industrial & Product Designer",
        description:
          "Shape everyday tools, consumer devices, and spaces so they are functional, ergonomic, and manufacturable.",
        keySkills: ["Creative Problem-Solving", "3D Prototyping", "Visual Thinking"],
        strengthTags: ["creative", "hands-on"],
      },
    ],
  },
  {
    slug: "medicine",
    label: "Medicine, Health & Life Sciences",
    shortLabel: "Medicine",
    iconName: "heart-pulse",
    summary:
      "Explore biology, chemistry, psychology, healthcare career training, and wellness advocacy across Mendon's STEM and service communities.",
    matchKeywords: [
      "health",
      "medicine",
      "medical",
      "biology",
      "chemistry",
      "psychology",
      "sociology",
      "science olympiad",
      "stem",
      "animal",
      "cancer",
      "patient",
      "mental health",
      "sources of strength",
      "best buddies",
      "environmental",
    ],
    guideKeywords: [
      "mental health",
      "wellness",
      "community service",
      "course acceleration",
      "college",
    ],
    preferredClubCategories: [
      "Academic & Competition",
      "STEM & Tech",
      "Service & Activism",
    ],
    preferredDepartments: [
      "Career & Technical Education (BOCES)",
      "Social Studies",
      "Counseling / All Departments",
    ],
    strengthTags: ["analytical", "helping"],
    careerPaths: [
      {
        title: "Physician, Surgeon or Physician Assistant",
        description:
          "Diagnose illnesses, develop treatment plans, and care directly for patients in hospitals or clinics.",
        keySkills: ["AP Biology & Chemistry", "Clinical Empathy", "Scientific Reasoning"],
        strengthTags: ["analytical", "helping"],
      },
      {
        title: "Registered Nurse or Allied Health Specialist",
        description:
          "Deliver hands-on patient care, coordinate medical teams, and support recovery across clinical settings.",
        keySkills: ["Patient Care Basics", "Biology & Anatomy", "Clear Communication"],
        strengthTags: ["helping", "hands-on"],
      },
      {
        title: "Clinical Psychologist or Behavioral Health Counselor",
        description:
          "Study human behavior and support youth and adult mental well-being through therapy and research.",
        keySkills: ["AP Psychology", "Active Listening", "Research Literacy"],
        strengthTags: ["helping", "analytical"],
      },
      {
        title: "Biomedical Researcher or Veterinarian",
        description:
          "Investigate diseases, develop new therapies in laboratories, or care for animal health and ecology.",
        keySkills: ["Lab Experimentation", "Chemistry & Biology", "Data Integrity"],
        strengthTags: ["analytical", "hands-on"],
      },
    ],
  },
  {
    slug: "business",
    label: "Business, Finance & Entrepreneurship",
    shortLabel: "Business",
    iconName: "briefcase",
    summary:
      "Practice real-world case competitions, investment analysis, retail operations, economics, and student leadership across PMHS.",
    matchKeywords: [
      "deca",
      "finance",
      "investment",
      "economics",
      "bookstore",
      "business",
      "leadership",
      "student council",
      "marketing",
      "management",
      "yearbook",
      "math",
      "mathematics",
      "retail",
      "entrepreneur",
    ],
    guideKeywords: [
      "employment",
      "work permit",
      "college",
      "career",
      "bookstore",
      "community service",
    ],
    preferredClubCategories: ["Academic & Competition", "Student Leadership"],
    preferredDepartments: ["Social Studies", "Counseling / All Departments"],
    strengthTags: ["leadership", "analytical"],
    careerPaths: [
      {
        title: "Financial Analyst or Investment Strategist",
        description:
          "Evaluate markets, analyze company performance, and guide smart capital and budgeting decisions.",
        keySkills: ["AP Economics & Math", "Portfolio Analysis", "Quantitative Reasoning"],
        strengthTags: ["analytical"],
      },
      {
        title: "Entrepreneur & Product Manager",
        description:
          "Spot customer needs, launch new ventures or digital products, and lead cross-functional teams.",
        keySkills: ["Case-Study Pitching", "Operations & Retail", "Strategic Leadership"],
        strengthTags: ["leadership", "creative"],
      },
      {
        title: "Marketing & Brand Strategist",
        description:
          "Shape how organizations tell their story, research audiences, and run data-driven campaigns.",
        keySkills: ["Persuasive Communication", "Market Research", "Visual Campaigns"],
        strengthTags: ["creative", "leadership"],
      },
      {
        title: "Management Consultant or Accountant",
        description:
          "Help organizations solve operational bottlenecks, manage budgets, and scale efficiently.",
        keySkills: ["Structured Problem-Solving", "Public Speaking", "Financial Literacy"],
        strengthTags: ["analytical", "leadership"],
      },
    ],
  },
  {
    slug: "law-policy",
    label: "Law, Government & Global Affairs",
    shortLabel: "Law & Policy",
    iconName: "scale",
    summary:
      "Sharpen courtroom advocacy, Model UN diplomacy, civic debate, journalism, and AP History & Government coursework.",
    matchKeywords: [
      "model un",
      "mock trial",
      "courtroom",
      "bar association",
      "amnesty",
      "asi",
      "government",
      "law",
      "justice",
      "history",
      "politics",
      "contemporary issues",
      "minority issues",
      "diversity",
      "newspaper",
      "debate",
      "criminal justice",
      "diplomacy",
      "civic",
      "human rights",
    ],
    guideKeywords: [
      "legal",
      "college",
      "course acceleration",
      "community service",
    ],
    preferredClubCategories: [
      "Academic & Competition",
      "Service & Activism",
      "Culture & Affinity",
    ],
    preferredDepartments: [
      "Social Studies",
      "Career & Technical Education (BOCES)",
    ],
    strengthTags: ["leadership", "analytical"],
    careerPaths: [
      {
        title: "Attorney & Trial Advocate",
        description:
          "Research statutes, build persuasive legal arguments, and represent clients in courtrooms or negotiations.",
        keySkills: ["Mock Trial & Argumentation", "Critical Reading", "Public Speaking"],
        strengthTags: ["leadership", "analytical"],
      },
      {
        title: "Diplomat & International Policy Analyst",
        description:
          "Work on global negotiations, human rights, foreign affairs, and international economic policy.",
        keySkills: ["Model UN & Diplomacy", "AP European & US History", "Policy Writing"],
        strengthTags: ["leadership", "helping"],
      },
      {
        title: "Public Policy & Urban Affairs Leader",
        description:
          "Draft legislation, analyze civic budgets, and lead government or nonprofit advocacy initiatives.",
        keySkills: ["AP Government & Economics", "Civic Engagement", "Coalition Building"],
        strengthTags: ["leadership", "helping"],
      },
      {
        title: "Criminal Justice & Investigative Specialist",
        description:
          "Serve communities through law enforcement, forensic investigation, or legal reform.",
        keySkills: ["Law & Justice Ethics", "Analytical Observation", "Community Trust"],
        strengthTags: ["hands-on", "helping"],
      },
    ],
  },
  {
    slug: "arts-media",
    label: "Arts, Music, Writing & Media",
    shortLabel: "Arts & Media",
    iconName: "palette",
    summary:
      "Create visual art, animation, live theater, vocal and jazz music, student journalism, broadcasts, and digital media production.",
    matchKeywords: [
      "art",
      "arts",
      "anime",
      "animation",
      "drama",
      "musical",
      "choir",
      "jazz",
      "guitar",
      "tri-m",
      "literary",
      "book",
      "newspaper",
      "morning madness",
      "yearbook",
      "visual communication",
      "media production",
      "film",
      "writing",
      "design",
      "music",
      "creative",
      "broadcast",
      "poetry",
    ],
    guideKeywords: [
      "program of studies",
      "course acceleration",
      "college",
      "community service",
    ],
    preferredClubCategories: ["Arts & Music"],
    preferredDepartments: [
      "Career & Technical Education (BOCES)",
      "Counseling / All Departments",
      "District Enrichment",
    ],
    strengthTags: ["creative"],
    careerPaths: [
      {
        title: "Graphic Designer, Animator or Illustrator",
        description:
          "Bring ideas to life through digital illustration, storyboarding, brand identity, and visual communication.",
        keySkills: ["Studio & Digital Art", "Storyboarding", "Portfolio Building"],
        strengthTags: ["creative", "hands-on"],
      },
      {
        title: "Film, Audio & Broadcast Producer",
        description:
          "Direct video storytelling, live studio broadcasts, sound design, and multimedia editing.",
        keySkills: ["Media Production", "Camera & Editing", "Creative Direction"],
        strengthTags: ["creative", "hands-on"],
      },
      {
        title: "Musician, Composer or Performing Artist",
        description:
          "Perform on stage, arrange vocal or instrumental music, or produce theatrical productions.",
        keySkills: ["Ensemble Collaboration", "Stage Presence", "Music Theory"],
        strengthTags: ["creative", "leadership"],
      },
      {
        title: "Journalist, Author or Communications Editor",
        description:
          "Report local and global stories, edit publications, and craft compelling nonfiction or creative writing.",
        keySkills: ["Reporting & Editing", "Creative Writing", "Interviewing"],
        strengthTags: ["creative", "analytical"],
      },
    ],
  },
  {
    slug: "skilled-trades",
    label: "Skilled Trades, Culinary & Hands-On Careers",
    shortLabel: "Skilled Trades",
    iconName: "hammer",
    summary:
      "Gain real-world technical certifications through EMCC / BOCES half-day career programs alongside hands-on Mendon workshops and builds.",
    matchKeywords: [
      "emcc",
      "boces",
      "culinary",
      "cosmetology",
      "auto",
      "collision",
      "construction",
      "electricity",
      "welding",
      "fabrication",
      "networking",
      "pc repair",
      "technology",
      "plant",
      "woodworking",
      "trade",
      "career and technical",
      "habitat",
    ],
    guideKeywords: ["work permit", "employment", "course selection", "career"],
    preferredClubCategories: [
      "STEM & Tech",
      "Recreation",
      "Service & Activism",
    ],
    preferredDepartments: ["Career & Technical Education (BOCES)"],
    strengthTags: ["hands-on"],
    careerPaths: [
      {
        title: "Master Electrician, Welder or Construction Manager",
        description:
          "Build and wire residential, commercial, and industrial infrastructure with high-demand technical certifications.",
        keySkills: ["Trade Electricity & Welding", "Blueprint Reading", "Job-Site Safety"],
        strengthTags: ["hands-on", "analytical"],
      },
      {
        title: "Chef, Baker or Hospitality Director",
        description:
          "Master culinary technique, menu creation, nutrition, and commercial kitchen management.",
        keySkills: ["Culinary Arts", "Time Management", "Team Kitchen Operations"],
        strengthTags: ["hands-on", "creative"],
      },
      {
        title: "Automotive & Collision Technician",
        description:
          "Diagnose modern vehicle electronics, engines, EV drivetrains, and precision body repair.",
        keySkills: ["Mechanical Diagnostics", "Electronic Systems", "Precision Repair"],
        strengthTags: ["hands-on", "analytical"],
      },
      {
        title: "Licensed Cosmetologist or Salon Business Owner",
        description:
          "Combine creative styling, skincare expertise, and small-business client management.",
        keySkills: ["Cosmetology Licensing", "Client Communication", "Business Basics"],
        strengthTags: ["creative", "hands-on"],
      },
    ],
  },
  {
    slug: "community-education",
    label: "Community Service, Education & Helping Professions",
    shortLabel: "Service & Education",
    iconName: "hand-heart",
    summary:
      "Lead peer mentorship, inclusive affinity spaces, community volunteer initiatives, and pathways into teaching, counseling, and social work.",
    matchKeywords: [
      "community service",
      "volunteer",
      "best buddies",
      "habitat",
      "interact",
      "link crew",
      "sources of strength",
      "nhs",
      "national honor society",
      "early childhood",
      "education",
      "asl",
      "gsa",
      "bsu",
      "msa",
      "girl up",
      "counseling",
      "psychology",
      "mentorship",
      "inclusive",
      "wellness",
    ],
    guideKeywords: [
      "community service",
      "volunteer",
      "mental health",
      "wellness",
      "counseling",
      "nhs",
    ],
    preferredClubCategories: [
      "Service & Activism",
      "Student Leadership",
      "Culture & Affinity",
    ],
    preferredDepartments: [
      "Career & Technical Education (BOCES)",
      "Social Studies",
    ],
    strengthTags: ["helping", "leadership"],
    careerPaths: [
      {
        title: "Educator & Early Childhood Specialist",
        description:
          "Teach, mentor, and design engaging classrooms for young learners, K–12 students, or special education.",
        keySkills: ["Early Childhood Training", "Peer Mentoring", "Inclusive Teaching"],
        strengthTags: ["helping", "leadership"],
      },
      {
        title: "School Counselor or Social Worker",
        description:
          "Advocate for student wellness, guide academic planning, and connect families with vital support.",
        keySkills: ["Psychology & Empathy", "Peer Wellness Leadership", "Active Listening"],
        strengthTags: ["helping"],
      },
      {
        title: "Nonprofit & Community Impact Director",
        description:
          "Organize fundraisers, coordinate volunteers, and build sustainable local and global service programs.",
        keySkills: ["Event Leadership", "Volunteer Coordination", "Community Outreach"],
        strengthTags: ["leadership", "helping"],
      },
      {
        title: "Speech-Language Pathologist or ASL Interpreter",
        description:
          "Bridge communication barriers and support language development in schools, clinics, and communities.",
        keySkills: ["ASL & Communication", "Inclusive Advocacy", "Human Development"],
        strengthTags: ["helping", "analytical"],
      },
    ],
  },
] as const;

export const STRENGTH_OPTIONS: readonly StrengthOption[] = [
  {
    id: "hands-on",
    label: "Hands-On & Building",
    keywords: [
      "hands-on",
      "build",
      "robotics",
      "prototyping",
      "fabrication",
      "welding",
      "construction",
      "culinary",
      "auto",
      "lab",
      "studio",
      "workshop",
      "garden",
      "tech",
    ],
  },
  {
    id: "analytical",
    label: "Analytical & Problem-Solving",
    keywords: [
      "math",
      "science",
      "olympiad",
      "coding",
      "programming",
      "finance",
      "investment",
      "economics",
      "chess",
      "strategy",
      "ap",
      "honors",
      "accelerated",
      "physics",
      "chemistry",
    ],
  },
  {
    id: "leadership",
    label: "Speaking & Leadership",
    keywords: [
      "leadership",
      "debate",
      "mock trial",
      "model un",
      "deca",
      "student council",
      "link crew",
      "nhs",
      "broadcast",
      "advocacy",
      "president",
      "officers",
    ],
  },
  {
    id: "creative",
    label: "Creative & Visual",
    keywords: [
      "art",
      "arts",
      "music",
      "drama",
      "musical",
      "choir",
      "jazz",
      "guitar",
      "anime",
      "animation",
      "design",
      "literary",
      "writing",
      "yearbook",
      "media",
      "creative",
    ],
  },
  {
    id: "helping",
    label: "Helping & Mentoring",
    keywords: [
      "service",
      "volunteer",
      "mentorship",
      "inclusive",
      "wellness",
      "mental health",
      "best buddies",
      "habitat",
      "interact",
      "sources of strength",
      "health",
      "education",
      "counseling",
    ],
  },
] as const;

export const GRADE_STAGE_OPTIONS: readonly GradeStageOption[] = [
  { id: "all", label: "All Grades", shortLabel: "All Grades" },
  {
    id: "grade-8-9",
    label: "8th / 9th Grade (Starting Out)",
    shortLabel: "8th–9th Grade",
  },
  {
    id: "grade-10",
    label: "10th Grade (Exploring & AP/EMCC)",
    shortLabel: "10th Grade",
  },
  {
    id: "grade-11-12",
    label: "11th / 12th Grade (College & Career)",
    shortLabel: "11th–12th Grade",
  },
] as const;

const GRADE_STAGE_TIPS: Record<Exclude<GradeStage, "all">, GradeTip> = {
  "grade-8-9": {
    heading: "What to Focus on in 8th & 9th Grade",
    summary:
      "Try 1–2 drop-in clubs this semester to meet upperclassmen and advisors, review Honors/AP prerequisites in the Program of Studies early, and ask your counselor about accelerated math or department flowcharts before spring scheduling.",
  },
  "grade-10": {
    heading: "What to Focus on in 10th Grade",
    summary:
      "Sophomore year is the key launchpad: explore your first AP courses (such as AP European History or AP electives), step into a project or competition team role, and talk with your counselor during Winter Course Selection if you want to join a half-day EMCC / BOCES career program in 11th grade.",
  },
  "grade-11-12": {
    heading: "What to Focus on in 11th & 12th Grade",
    summary:
      "Deepen leadership or officer roles in your top clubs, log your 30+ community service hours in Room 252A before the mid-September NHS senior deadline, get working papers if starting a part-time job, and schedule your Senior Conference early for Common App & Naviance transcripts.",
  },
};

interface CustomQueryAlias {
  terms: readonly string[];
  fieldSlug: PathfinderTopicSlug;
  extraKeywords: readonly string[];
}

const CUSTOM_QUERY_ALIASES: readonly CustomQueryAlias[] = [
  {
    terms: [
      "software",
      "developer",
      "programmer",
      "programming",
      "coder",
      "coding",
      "cybersecurity",
      "data science",
      "machine learning",
      "artificial intelligence",
      "ai",
      "cs",
      "app",
      "web",
      "video game",
      "gaming",
    ],
    fieldSlug: "computer-science",
    extraKeywords: ["computer science", "coding", "game design", "cisco", "networking", "robotics"],
  },
  {
    terms: [
      "engineer",
      "engineering",
      "robotics",
      "robot",
      "aerospace",
      "mechanical",
      "civil",
      "electrical",
      "architect",
      "architecture",
      "cad",
      "3d printing",
      "physics",
    ],
    fieldSlug: "engineering",
    extraKeywords: ["engineering", "robotics", "technology", "physics", "science olympiad", "welding", "construction"],
  },
  {
    terms: [
      "doctor",
      "surgery",
      "surgeon",
      "medicine",
      "medical",
      "pre-med",
      "premed",
      "nurse",
      "nursing",
      "healthcare",
      "health",
      "dentist",
      "pharmacy",
      "vet",
      "veterinarian",
      "biology",
      "chemistry",
      "psychology",
      "psychiatrist",
      "therapist",
    ],
    fieldSlug: "medicine",
    extraKeywords: ["health", "biology", "chemistry", "psychology", "science olympiad", "stem", "cancer", "animal", "mental health"],
  },
  {
    terms: [
      "business",
      "finance",
      "investing",
      "investment",
      "wall street",
      "stocks",
      "accounting",
      "entrepreneur",
      "startup",
      "marketing",
      "economics",
      "management",
      "mba",
      "deca",
    ],
    fieldSlug: "business",
    extraKeywords: ["deca", "finance", "investment", "economics", "bookstore", "business", "student council"],
  },
  {
    terms: [
      "lawyer",
      "attorney",
      "law",
      "legal",
      "pre-law",
      "judge",
      "court",
      "courtroom",
    ],
    fieldSlug: "law-policy",
    extraKeywords: ["mock trial", "courtroom", "bar association", "law", "criminal justice", "asi", "model un"],
  },
  {
    terms: [
      "politics",
      "political",
      "government",
      "diplomat",
      "diplomacy",
      "debate",
      "policy",
      "history",
      "criminal justice",
      "police",
      "fbi",
    ],
    fieldSlug: "law-policy",
    extraKeywords: ["model un", "asi", "amnesty", "mock trial", "government", "history", "criminal justice"],
  },
  {
    terms: [
      "music",
      "musician",
      "sing",
      "singing",
      "singer",
      "band",
      "choir",
      "jazz",
      "guitar",
      "orchestra",
      "vocal",
    ],
    fieldSlug: "arts-media",
    extraKeywords: ["music", "choir", "jazz", "guitar", "tri-m", "musical", "drama"],
  },
  {
    terms: [
      "art",
      "artist",
      "drawing",
      "painting",
      "anime",
      "animation",
      "drama",
      "theater",
      "theatre",
      "acting",
      "actor",
      "film",
      "movie",
      "video",
      "journalism",
      "journalist",
      "writer",
      "writing",
      "author",
      "graphic design",
      "photography",
    ],
    fieldSlug: "arts-media",
    extraKeywords: ["art", "drama", "anime", "newspaper", "literary", "media production", "visual communication", "yearbook", "morning madness"],
  },
  {
    terms: [
      "culinary",
      "chef",
      "cooking",
      "baking",
      "baker",
      "restaurant",
      "food",
      "hospitality",
    ],
    fieldSlug: "skilled-trades",
    extraKeywords: ["culinary", "cuisine", "hospitality", "snacks", "bookstore", "emcc", "boces"],
  },
  {
    terms: [
      "cosmetology",
      "hair",
      "beauty",
      "mechanic",
      "automotive",
      "auto",
      "cars",
      "electrician",
      "welder",
      "welding",
      "carpenter",
      "construction",
      "plumbing",
      "hvac",
      "trade",
      "trades",
      "vocational",
      "boces",
      "emcc",
    ],
    fieldSlug: "skilled-trades",
    extraKeywords: ["emcc", "boces", "cosmetology", "auto", "collision", "construction", "electricity", "welding", "fabrication", "technology", "habitat"],
  },
  {
    terms: [
      "teacher",
      "teaching",
      "education",
      "professor",
      "childcare",
      "social work",
      "social worker",
      "counselor",
      "nonprofit",
      "charity",
      "volunteering",
      "volunteer",
      "community",
      "helping",
      "mentor",
      "asl",
      "sign language",
    ],
    fieldSlug: "community-education",
    extraKeywords: ["community service", "volunteer", "early childhood", "education", "best buddies", "link crew", "interact", "habitat", "nhs", "sources of strength", "asl", "counseling"],
  },
];

export function isPathfinderTopicSlug(
  value: string | null | undefined,
): value is PathfinderTopicSlug {
  if (!value) return false;
  return INTEREST_FIELDS.some((field) => field.slug === value);
}

export function getInterestFieldBySlug(
  slug: PathfinderTopicSlug | null | undefined,
): InterestField | null {
  if (!slug) return null;
  return INTEREST_FIELDS.find((field) => field.slug === slug) ?? null;
}

function matchesKeyword(
  normText: string,
  words: readonly string[],
  keyword: string,
): boolean {
  const normKw = normalizeSearchText(keyword);
  if (!normKw || !normText) return false;

  if (normKw.includes(" ")) {
    return ` ${normText} `.includes(` ${normKw} `);
  }

  // Strict whole-word matching for short keywords (<= 4 chars) to prevent false positives like "art" in "starting" or "ai" in "Fairport"
  if (normKw.length <= 4) {
    return words.includes(normKw);
  }

  if (words.includes(normKw)) {
    return true;
  }

  return words.some((w) => w.startsWith(normKw)) || normText.includes(normKw);
}

function formatKeywordLabel(keyword: string): string {
  const upperAcronyms = new Set([
    "ai",
    "ap",
    "asl",
    "boces",
    "bsu",
    "cisco",
    "cs",
    "deca",
    "emcc",
    "gsa",
    "msa",
    "nhs",
    "pc",
    "stem",
    "un",
  ]);

  return keyword
    .split(/\s+/)
    .map((word) => {
      const lower = word.toLowerCase();
      if (upperAcronyms.has(lower)) {
        return lower.toUpperCase();
      }
      if (lower === "and" || lower === "of") {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function resolveCustomQueryContext(rawQuery: string): {
  directTokens: string[];
  expandedKeywords: string[];
  inferredField: InterestField | null;
} {
  const normQuery = normalizeSearchText(rawQuery);
  if (!normQuery) {
    return { directTokens: [], expandedKeywords: [], inferredField: null };
  }

  const rawTokens = normQuery
    .split(" ")
    .filter((t) => t.length >= 2 && t !== "and" && t !== "or" && t !== "the");

  const directTokens = rawTokens.length > 0 ? rawTokens : [normQuery];
  const expandedSet = new Set<string>();
  const fieldVotes = new Map<PathfinderTopicSlug, number>();

  for (const alias of CUSTOM_QUERY_ALIASES) {
    for (const term of alias.terms) {
      const normTerm = normalizeSearchText(term);
      const matched =
        normQuery === normTerm ||
        ` ${normQuery} `.includes(` ${normTerm} `) ||
        directTokens.some(
          (tok) =>
            tok === normTerm ||
            (tok.length >= 4 && normTerm.startsWith(tok)) ||
            (normTerm.length >= 4 && tok.startsWith(normTerm)),
        );

      if (matched) {
        fieldVotes.set(
          alias.fieldSlug,
          (fieldVotes.get(alias.fieldSlug) ?? 0) + 1,
        );
        for (const kw of alias.extraKeywords) {
          expandedSet.add(kw);
        }
      }
    }
  }

  // Also check direct matches against INTEREST_FIELDS labels & keywords
  for (const field of INTEREST_FIELDS) {
    const fieldBlob = normalizeSearchText(
      `${field.label} ${field.matchKeywords.join(" ")}`,
    );
    const fieldWords = fieldBlob.split(" ");
    for (const tok of directTokens) {
      if (matchesKeyword(fieldBlob, fieldWords, tok)) {
        fieldVotes.set(field.slug, (fieldVotes.get(field.slug) ?? 0) + 1);
      }
    }
  }

  let bestSlug: PathfinderTopicSlug | null = null;
  let bestVotes = 0;
  for (const [slug, votes] of fieldVotes.entries()) {
    if (votes > bestVotes) {
      bestVotes = votes;
      bestSlug = slug;
    }
  }

  const inferredField = bestSlug ? getInterestFieldBySlug(bestSlug) : null;
  if (inferredField && expandedSet.size === 0) {
    for (const kw of inferredField.matchKeywords) {
      expandedSet.add(kw);
    }
  }

  return {
    directTokens,
    expandedKeywords: Array.from(expandedSet),
    inferredField,
  };
}

export function generatePathfinderMatches(
  input: {
    topicSlug: PathfinderTopicSlug | null;
    customQuery: string;
    strength: StrengthId | null;
    grade: GradeStage;
  },
  data: Pick<HubDataPayload, "clubs" | "pathways" | "guides">,
): PathfinderMatchResult {
  const trimmedCustom = input.customQuery.trim();
  const isCustomMode = trimmedCustom.length > 0;

  const strengthOption = input.strength
    ? (STRENGTH_OPTIONS.find((s) => s.id === input.strength) ?? null)
    : null;

  const gradeTip =
    input.grade !== "all" ? GRADE_STAGE_TIPS[input.grade] : null;

  // 1. Determine active field, keywords, and career paths
  let presetField: InterestField | null = null;
  let directTokens: string[] = [];
  let secondaryKeywords: string[] = [];
  let guideKeywords: string[] = [];
  let preferredClubCategories: readonly string[] = [];
  let preferredDepartments: readonly string[] = [];
  let activeField: ActivePathfinderTopic;
  let baseCareerPaths: CareerPathInfo[] = [];

  if (isCustomMode) {
    const customCtx = resolveCustomQueryContext(trimmedCustom);
    directTokens = customCtx.directTokens;
    secondaryKeywords = customCtx.expandedKeywords;
    presetField = customCtx.inferredField;

    if (presetField) {
      guideKeywords = [...presetField.guideKeywords];
      preferredClubCategories = presetField.preferredClubCategories;
      preferredDepartments = presetField.preferredDepartments;
      baseCareerPaths = [...presetField.careerPaths];
      activeField = {
        slug: null,
        label: `Custom Focus: “${trimmedCustom}”`,
        summary: `Showing live PMHS clubs, pathways, and guides matching “${trimmedCustom}” along with related opportunities in ${presetField.label}.`,
        iconName: presetField.iconName,
        isCustom: true,
      };
    } else {
      guideKeywords = [...directTokens];
      activeField = {
        slug: null,
        label: `Custom Focus: “${trimmedCustom}”`,
        summary: `Showing live PMHS clubs, academic pathways, and guides matching “${trimmedCustom}”.`,
        iconName: "cpu",
        isCustom: true,
      };
    }
  } else {
    presetField =
      getInterestFieldBySlug(input.topicSlug) ??
      getInterestFieldBySlug(DEFAULT_PATHFINDER_TOPIC)!;
    directTokens = [...presetField.matchKeywords];
    guideKeywords = [...presetField.guideKeywords];
    preferredClubCategories = presetField.preferredClubCategories;
    preferredDepartments = presetField.preferredDepartments;
    baseCareerPaths = [...presetField.careerPaths];
    activeField = {
      slug: presetField.slug,
      label: presetField.label,
      summary: presetField.summary,
      iconName: presetField.iconName,
      isCustom: false,
    };
  }

  // Rank career paths by selected strength (and custom query relevance)
  const careerPaths = [...baseCareerPaths].sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;

    if (strengthOption) {
      if (a.strengthTags.includes(strengthOption.id)) scoreA += 10;
      if (b.strengthTags.includes(strengthOption.id)) scoreB += 10;
    }

    if (isCustomMode) {
      const normA = normalizeSearchText(
        `${a.title} ${a.description} ${a.keySkills.join(" ")}`,
      );
      const normB = normalizeSearchText(
        `${b.title} ${b.description} ${b.keySkills.join(" ")}`,
      );
      const wordsA = normA.split(" ");
      const wordsB = normB.split(" ");
      for (const tok of directTokens) {
        if (matchesKeyword(normA, wordsA, tok)) scoreA += 15;
        if (matchesKeyword(normB, wordsB, tok)) scoreB += 15;
      }
    }

    return scoreB - scoreA;
  });

  // 2. Score Live Clubs dynamically from Clubs_Directory
  const matchedClubs: MatchedClub[] = [];
  for (const club of data.clubs) {
    const cleanDesc = cleanStudentDescription(club.Description);
    const titleNorm = normalizeSearchText(club.Club_Name);
    const titleWords = titleNorm.split(" ");
    const catNorm = normalizeSearchText(club.Category);
    const catWords = catNorm.split(" ");
    const bodyNorm = normalizeSearchText(
      `${cleanDesc} ${club.Location_Room} ${club.Advisor_Name}`,
    );
    const bodyWords = bodyNorm.split(" ");

    let score = 0;
    const hitLabels: string[] = [];

    for (const kw of directTokens) {
      let hit = false;
      if (matchesKeyword(titleNorm, titleWords, kw)) {
        score += isCustomMode ? 18 : 12;
        hit = true;
      } else if (matchesKeyword(catNorm, catWords, kw)) {
        score += isCustomMode ? 10 : 7;
        hit = true;
      } else if (matchesKeyword(bodyNorm, bodyWords, kw)) {
        score += isCustomMode ? 8 : 5;
        hit = true;
      }
      if (hit && hitLabels.length < 2) {
        const formatted = formatKeywordLabel(kw);
        if (!hitLabels.includes(formatted)) {
          hitLabels.push(formatted);
        }
      }
    }

    if (isCustomMode) {
      for (const kw of secondaryKeywords) {
        if (directTokens.includes(normalizeSearchText(kw))) continue;
        if (matchesKeyword(titleNorm, titleWords, kw)) {
          score += 5;
          if (hitLabels.length < 2) {
            const formatted = formatKeywordLabel(kw);
            if (!hitLabels.includes(formatted)) hitLabels.push(formatted);
          }
        } else if (matchesKeyword(bodyNorm, bodyWords, kw)) {
          score += 2;
        }
      }
    }

    // Category alignment boost only when the club already has a topical match (or in preset mode for preferred category)
    const inPreferredCategory = preferredClubCategories.includes(
      club.Category.trim(),
    );
    if (score > 0 && inPreferredCategory) {
      score += 3;
    }

    // Optional strength modifier boost (only applied to already-relevant clubs)
    if (score > 0 && strengthOption) {
      const fullNorm = `${titleNorm} ${catNorm} ${bodyNorm}`;
      const fullWords = fullNorm.split(" ");
      if (
        strengthOption.keywords.some((sk) =>
          matchesKeyword(fullNorm, fullWords, sk),
        )
      ) {
        score += 4;
      }
    }

    if (score > 0) {
      const matchReason =
        hitLabels.length > 0
          ? `Matches ${hitLabels.join(" & ")}`
          : `Aligned with ${club.Category}`;
      matchedClubs.push({ record: club, matchReason, score });
    }
  }

  matchedClubs.sort(
    (a, b) =>
      b.score - a.score || a.record.Club_Name.localeCompare(b.record.Club_Name),
  );

  // 3. Score Live Academic Pathways & extract highlighted EMCC/Elective badges dynamically
  const matchedPathways: MatchedPathway[] = [];
  for (const pathway of data.pathways) {
    const titleNorm = normalizeSearchText(pathway.Program_Or_Course_Title);
    const titleWords = titleNorm.split(" ");
    const deptNorm = normalizeSearchText(
      `${pathway.Department} ${pathway.Track_Type}`,
    );
    const deptWords = deptNorm.split(" ");
    const bodyNorm = normalizeSearchText(
      `${pathway.Prerequisites_And_Eligibility} ${pathway.Description_And_Details}`,
    );
    const bodyWords = bodyNorm.split(" ");

    const parsedPrograms = parseStructuredProgramList(
      pathway.Description_And_Details,
    );

    const directProgramHits: string[] = [];
    const secondaryProgramHits: string[] = [];

    for (const item of parsedPrograms.items) {
      const itemNorm = normalizeSearchText(item);
      const itemWords = itemNorm.split(" ");

      if (
        directTokens.some((kw) => matchesKeyword(itemNorm, itemWords, kw))
      ) {
        directProgramHits.push(item);
      } else if (
        isCustomMode &&
        secondaryKeywords.some((kw) => matchesKeyword(itemNorm, itemWords, kw))
      ) {
        secondaryProgramHits.push(item);
      }
    }

    const highlightedPrograms =
      directProgramHits.length > 0 ? directProgramHits : secondaryProgramHits;

    let score = 0;
    const hitLabels: string[] = [];

    if (directProgramHits.length > 0) {
      score += (isCustomMode ? 22 : 14) + Math.min(directProgramHits.length * 3, 12);
    } else if (secondaryProgramHits.length > 0) {
      score += 6 + Math.min(secondaryProgramHits.length * 2, 6);
    }

    for (const kw of directTokens) {
      let hit = false;
      if (matchesKeyword(titleNorm, titleWords, kw)) {
        score += isCustomMode ? 16 : 10;
        hit = true;
      } else if (matchesKeyword(deptNorm, deptWords, kw)) {
        score += isCustomMode ? 10 : 7;
        hit = true;
      } else if (matchesKeyword(bodyNorm, bodyWords, kw)) {
        score += isCustomMode ? 7 : 4;
        hit = true;
      }
      if (hit && hitLabels.length < 2) {
        const formatted = formatKeywordLabel(kw);
        if (!hitLabels.includes(formatted)) hitLabels.push(formatted);
      }
    }

    if (isCustomMode) {
      for (const kw of secondaryKeywords) {
        if (directTokens.includes(normalizeSearchText(kw))) continue;
        if (
          matchesKeyword(titleNorm, titleWords, kw) ||
          matchesKeyword(bodyNorm, bodyWords, kw)
        ) {
          score += 2;
        }
      }
    }

    if (score > 0 && preferredDepartments.includes(pathway.Department.trim())) {
      score += 3;
    }

    // Grade-stage boost for matching pathways
    if (score > 0 && input.grade === "grade-10") {
      if (
        deptNorm.includes("boces") ||
        bodyNorm.includes("sophomore") ||
        bodyNorm.includes("10th")
      ) {
        score += 4;
      }
    } else if (score > 0 && input.grade === "grade-8-9") {
      if (
        deptNorm.includes("acceleration") ||
        titleNorm.includes("program of studies")
      ) {
        score += 4;
      }
    }

    if (score > 0) {
      let matchReason: string;
      if (highlightedPrograms.length > 0) {
        const preview = highlightedPrograms.slice(0, 2).join(", ");
        const extra =
          highlightedPrograms.length > 2
            ? ` +${highlightedPrograms.length - 2} more`
            : "";
        matchReason = `Includes ${preview}${extra}`;
      } else if (hitLabels.length > 0) {
        matchReason = `Matches ${hitLabels.join(" & ")}`;
      } else {
        matchReason = `Relevant ${pathway.Track_Type}`;
      }

      matchedPathways.push({
        record: pathway,
        matchReason,
        highlightedPrograms,
        score,
      });
    }
  }

  matchedPathways.sort(
    (a, b) =>
      b.score - a.score ||
      a.record.Program_Or_Course_Title.localeCompare(
        b.record.Program_Or_Course_Title,
      ),
  );

  // 4. Score Live Student Action Guides dynamically
  const matchedGuides: MatchedGuide[] = [];
  const combinedGuideKeywords = Array.from(
    new Set([...directTokens, ...guideKeywords]),
  );

  for (const guide of data.guides) {
    const titleNorm = normalizeSearchText(guide.Task_Title);
    const titleWords = titleNorm.split(" ");
    const catNorm = normalizeSearchText(guide.Category);
    const catWords = catNorm.split(" ");
    const bodyNorm = normalizeSearchText(
      `${guide.Target_Audience} ${guide.Office_Or_Room} ${guide.Step_By_Step_Process} ${guide.Key_Deadlines_Or_Rules}`,
    );
    const bodyWords = bodyNorm.split(" ");

    let score = 0;
    let bestHit = "";

    // High priority for direct custom query hits on guide content
    for (const kw of directTokens) {
      if (matchesKeyword(titleNorm, titleWords, kw)) {
        score += isCustomMode ? 16 : 8;
        bestHit = bestHit || formatKeywordLabel(kw);
      } else if (matchesKeyword(catNorm, catWords, kw)) {
        score += isCustomMode ? 10 : 6;
        bestHit = bestHit || formatKeywordLabel(kw);
      } else if (matchesKeyword(bodyNorm, bodyWords, kw)) {
        score += isCustomMode ? 6 : 4;
        bestHit = bestHit || formatKeywordLabel(kw);
      }
    }

    // Topic-aligned procedural guide signals (only when not an unmatched gibberish custom query)
    const allowGuideSignals =
      !isCustomMode ||
      presetField !== null ||
      matchedClubs.length > 0 ||
      matchedPathways.length > 0;

    if (allowGuideSignals) {
      for (const gk of combinedGuideKeywords) {
        if (directTokens.includes(gk)) continue;
        if (
          matchesKeyword(titleNorm, titleWords, gk) ||
          matchesKeyword(catNorm, catWords, gk)
        ) {
          score += 5;
          bestHit = bestHit || formatKeywordLabel(gk);
        } else if (matchesKeyword(bodyNorm, bodyWords, gk)) {
          score += 3;
          bestHit = bestHit || formatKeywordLabel(gk);
        }
      }
    }

    // Grade-stage alignment boost
    if (score > 0 && input.grade === "grade-11-12") {
      if (
        titleNorm.includes("college") ||
        titleNorm.includes("community service") ||
        titleNorm.includes("work permit")
      ) {
        score += 4;
      }
    } else if (score > 0 && input.grade === "grade-8-9") {
      if (
        titleNorm.includes("course acceleration") ||
        titleNorm.includes("mental health")
      ) {
        score += 3;
      }
    }

    if (score > 0) {
      const matchReason = bestHit
        ? `Helpful for ${bestHit} planning`
        : `Key ${guide.Category} next step`;
      matchedGuides.push({ record: guide, matchReason, score });
    }
  }

  matchedGuides.sort(
    (a, b) =>
      b.score - a.score ||
      a.record.Task_Title.localeCompare(b.record.Task_Title),
  );

  return {
    activeField,
    careerPaths,
    matchedClubs,
    matchedPathways,
    matchedGuides: matchedGuides.slice(0, 3),
    gradeTip,
  };
}
