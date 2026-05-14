/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  jobTitle: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  highlights: string[];
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
}

export interface Skill {
  id: string;
  name: string;
  level: number; // 0-100
}

export interface ResumeProject {
  id: string;
  name: string;
  description: string;
  link: string;
  highlights: string[];
}

export interface ResumeContent {
  personalInfo: PersonalInfo;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  projects: ResumeProject[];
  summary: string;
}

export interface Resume {
  id: string;
  userId: string;
  title: string;
  templateId: string;
  content: ResumeContent;
  createdAt: any;
  updatedAt: any;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  experienceLevel: 'fresher' | 'experienced';
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  author: string;
  publishedAt: any;
  tags: string[];
  imageUrl: string;
}

export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  category: 'ATS' | 'Creative' | 'Professional' | 'Minimalist';
  thumbnailUrl: string;
  isPremium: boolean;
  popularity: number;
}
