/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { ResumeTemplate } from '../types';
import { useNavigate } from 'react-router-dom';
import { Zap, Shield, Eye, ArrowRight, Filter } from 'lucide-react';

export default function Templates() {
  const [templates, setTemplates] = useState<ResumeTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTemplates = async () => {
      const collectionPath = 'templates';
      try {
        const q = query(collection(db, collectionPath), orderBy('popularity', 'desc'));
        const querySnapshot = await getDocs(q);
        const fetched = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ResumeTemplate));
        setTemplates(fetched);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, collectionPath);
      } finally {
        setLoading(false);
      }
    };
    fetchTemplates();
  }, []);


  const categories = ['All', 'ATS', 'Professional', 'Minimalist', 'Creative'];
  const filteredTemplates = filter === 'All' 
    ? templates 
    : templates.filter(t => t.category === filter);

  return (
    <div className="pt-32 pb-20 min-h-screen bg-[#fcfcfc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-serif text-5xl font-bold text-[#141414] mb-6"
          >
            Professional <span className="text-[#5A5A40]">Templates</span>
          </motion.h1>
          <p className="text-[#141414]/60 max-w-2xl mx-auto text-lg leading-relaxed mb-12">
            High-demand layouts designed to pass ATS filters and impress recruiters. Pick one and start building for free.
          </p>

          <div className="flex flex-wrap justify-center gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${filter === cat ? 'bg-[#5A5A40] text-white shadow-lg shadow-[#5A5A40]/20' : 'bg-white text-[#141414]/60 border border-[#5A5A40]/10 hover:border-[#5A5A40]'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </header>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#5A5A40]"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredTemplates.map((template, i) => (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                whileHover={{ 
                  y: -12,
                  transition: { duration: 0.4, ease: "easeOut" }
                }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group bg-white rounded-[2.5rem] border border-[#5A5A40]/5 overflow-hidden shadow-sm hover:shadow-[0_32px_64px_-15px_rgba(90,90,64,0.15)] transition-all duration-500"
              >
                <div className="aspect-[3/4] bg-gray-100 relative overflow-hidden">
                  <motion.img 
                    whileHover={{ scale: 1.1, y: -10 }}
                    transition={{ duration: 0.8, ease: "circOut" }}
                    src={template.thumbnailUrl} 
                    alt={template.name} 
                    className="w-full h-full object-cover transition-transform"
                  />
                  <motion.div 
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className="absolute inset-0 bg-black/30 backdrop-blur-[2px] flex items-center justify-center transition-all"
                  >
                    <motion.button 
                      initial={{ y: 20, opacity: 0 }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      animate={{ y: 0, opacity: 1 }}
                      onClick={() => navigate(`/builder?template=${template.id}`)}
                      className="bg-white text-[#141414] px-8 py-4 rounded-xl font-bold shadow-2xl flex items-center gap-3"
                    >
                      Use Template <ArrowRight className="w-5 h-5 text-[#5A5A40]" />
                    </motion.button>
                  </motion.div>
                  <div className="absolute top-6 left-6 flex flex-wrap gap-2 pointer-events-none">
                    <span className="bg-white/90 backdrop-blur px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider text-[#5A5A40] shadow-sm">
                      {template.category}
                    </span>
                    {template.popularity > 90 && (
                      <motion.span 
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        className="bg-[#5A5A40] text-white px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1.5"
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" /> Trending
                      </motion.span>
                    )}
                  </div>
                </div>
                <div className="p-8">
                  <h3 className="font-serif text-2xl font-bold mb-3">{template.name}</h3>
                  <p className="text-[#141414]/60 text-sm leading-relaxed">{template.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
