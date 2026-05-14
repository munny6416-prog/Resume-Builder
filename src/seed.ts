/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db, handleFirestoreError, OperationType } from './firebase';
import { collection, doc, setDoc, getDocs } from 'firebase/firestore';
import { ResumeTemplate } from './types';

const SEED_TEMPLATES: ResumeTemplate[] = [
  {
    id: 'eco',
    name: 'Eco Minimal',
    description: 'A clean, ink-saving design optimized for digital and light printing. Best for minimalist professionals.',
    category: 'Minimalist',
    thumbnailUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=300&q=80',
    isPremium: false,
    popularity: 95
  },
  {
    id: 'modern',
    name: 'Modern Executive',
    description: 'Bold typography and a clean two-column layout. Perfect for mid-to-senior level management roles.',
    category: 'Professional',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544027993-37dbfe43562a?auto=format&fit=crop&w=300&q=80',
    isPremium: false,
    popularity: 88
  },
  {
    id: 'technical',
    name: 'Tech Stack (ATS)',
    description: 'Highly optimized for Applicant Tracking Systems. Clean, single-column, and machine-readable.',
    category: 'ATS',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=300&q=80',
    isPremium: false,
    popularity: 92
  },
  {
    id: 'creative',
    name: 'Creative Portfolio',
    description: 'Vibrant accents and room for projects. Ideal for designers, marketers, and content creators.',
    category: 'Creative',
    thumbnailUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=300&q=80',
    isPremium: false,
    popularity: 85
  },
  {
    id: 'executive',
    name: 'Executive Elite',
    description: 'A prestigious, serif-heavy layout for high-level executives and legal professionals.',
    category: 'Professional',
    thumbnailUrl: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=300&q=80',
    isPremium: false,
    popularity: 89
  }
];


export const seedTemplates = async () => {
  const collectionPath = 'templates';
  try {
    const querySnapshot = await getDocs(collection(db, collectionPath));
    if (querySnapshot.empty) {
      console.log('Templates collection is empty. Seeding...');
      for (const template of SEED_TEMPLATES) {
        try {
          await setDoc(doc(db, collectionPath, template.id), template);
          console.log(`Successfully seeded template: ${template.id}`);
        } catch (e) {
          console.error(`Failed to seed template ${template.id}:`, e);
        }
      }
      console.log('Seeding completed.');
    } else {
      console.log(`Templates collection already has ${querySnapshot.size} documents.`);
    }
  } catch (error) {
    console.warn('Silent seeding failure:', error);
    // We don't throw here to avoid generic "Missing or insufficient permissions" 
    // flooding the user if the initial check fails before rules propagate.
  }
};

