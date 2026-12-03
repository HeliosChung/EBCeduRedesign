export type CategoryKey = "IT" | "Business" | "Design";

export interface Instructor {
  id: string;
  name: string;
  title: string;
  category: CategoryKey;
  imageUrl: string;
  experience: string[];
  skills: string[];
  education: string[];
  teachingHistory: string[];
  publications: string[];
  papers: string[];
  biography: string | null;
  specializations: string[];
}

export interface Program {
  id: string;
  title: string;
  category: CategoryKey;
  description: string;
  duration: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  price: string;
  features: string[];
  curriculum: string[];
  imageUrl: string;
  instructorId: string | null;
  isPopular: "true" | "false";
}

export interface Testimonial {
  id: string;
  name: string;
  position: string;
  company: string | null;
  content: string;
  rating: "1" | "2" | "3" | "4" | "5";
  imageUrl: string | null;
  programId: string | null;
  instructorId: string | null;
  isFeatured: "true" | "false";
  createdAt: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  category: "general" | "course" | "event" | "system";
  isImportant: "true" | "false";
  isPublished: "true" | "false";
  createdAt: string;
  updatedAt: string;
}
