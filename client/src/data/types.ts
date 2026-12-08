export type PillarKey = "hrd" | "ax-consulting" | "kgab-senior" | "publishing-sw";

export interface CompanyInfo {
  entityType: "sole_proprietor" | "corporation";
  businessTypeLabel: string;
  businessTypeLabelEn: string;
  brandName: string;
  brandNameEn: string;
  fullEnglishName: string;
  legalName: string;
  legalNameEn: string;
  representativeTitle: string;
  representativeTitleEn: string;
  representativeName: string;
  representativeNameEn: string;
  businessRegistrationNumber: string;
  heritageYear: number;
  heritageLabel: string;
  openedDate: string;
  openedDateLabel: string;
  openedYear: number;
  tagline: string;
  taglineEn: string;
  description: string;
  address: string;
  addressEn: string;
  contact: {
    phone: string;
    fax: string;
    email: string;
    hours: string;
    hoursEn: string;
  };
  businessScopes: Array<{ type: string; item: string }>;
  inquiry: {
    provider: "formsubmit" | "custom";
    endpoint: string;
  };
  policyEffectiveDate: string;
  copyrightStartYear: number;
}

export interface BusinessPillar {
  id: PillarKey;
  order: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  highlights: string[];
  targetAudience: string;
  accentColor: "primary" | "emerald" | "amber" | "purple";
  inquiryType: PillarKey;
}

export interface ClientTrackRecord {
  id: string;
  sector: "대기업" | "금융권" | "공공·유통·대학";
  clientName: string;
  projectTitle: string;
  summary: string;
}

export interface HistoryMilestone {
  period: string;
  title: string;
  titleEn: string;
  details: string[];
  detailsEn: string[];
}

export interface Instructor {
  id: string;
  roleType: "leader" | "network";
  name: string;
  title: string;
  category: PillarKey;
  categoryLabel: string;
  monogram: string;
  experience: string[];
  skills: string[];
  education: string[];
  teachingHistory: string[];
  publications: string[];
  papers: string[];
  biography: string;
  specializations: string[];
}

export interface Program {
  id: string;
  title: string;
  category: PillarKey;
  categoryLabel: string;
  description: string;
  duration: string;
  target: string;
  delivery: string;
  features: string[];
  curriculum: string[];
  imageUrl: string;
  instructorId: string | null;
  isPopular: "true" | "false";
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  category: "general" | "hrd" | "consulting" | "kgab";
  isImportant: "true" | "false";
  isPublished: "true" | "false";
  createdAt: string;
  updatedAt: string;
}
