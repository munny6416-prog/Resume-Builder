/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { ArrowRight, Calendar, User, Tag, Search, BookOpen } from 'lucide-react';
import { BlogPost } from '../types';
import ReactMarkdown from 'react-markdown';

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const q = query(collection(db, 'blogs'), orderBy('publishedAt', 'desc'), limit(10));
        const querySnapshot = await getDocs(q);
        const fetched = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BlogPost));
        
        // If empty, add some mock data if it's the first time
        if (fetched.length === 0) {
          setPosts([
            {
              id: '1',
              title: "The Ultimate Guide to Resume Writing in 2024",
              slug: "ultimate-guide-2024",
              content: "Writing a resume in 2024 requires a shift in strategy. With more companies using AI to screen candidates, your resume needs to be both human-readable and machine-optimized.\n\n### 1. Focus on Achievements\nDon't just list your duties. Show the impact you made with numbers.\n\n### 2. Keywords Matter\nRead the job description carefully and mirror the language they use.",
              author: "Career Coach",
              publishedAt: { toDate: () => new Date() },
              tags: ["Tips", "2024", "Career"],
              imageUrl: "https://images.unsplash.com/photo-1586281380349-632531db7ed4"
            },
            {
                id: '2',
                title: "How to Answer 'Tell Me About Yourself' in Interviews",
                slug: "interview-tips",
                content: "This is often the first question in an interview, and how you answer it sets the tone for the rest of the conversation.\n\nAim for a 60-90 second response that covers your past, present, and future.",
                author: "Interview Expert",
                publishedAt: { toDate: () => new Date() },
                tags: ["Interview", "Tips"],
                imageUrl: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e"
              }
          ]);
        } else {
          setPosts(fetched);
        }
      } catch (error) {
        console.error('Error fetching blog posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  return (
    <div className="pt-32 pb-20 bg-[#fcfcfc] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-16 text-center">
            <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-serif text-5xl font-bold text-[#141414] mb-6"
            >
                Career Advice & <span className="text-[#5A5A40]">Insights</span>
            </motion.h1>
            <p className="text-[#141414]/60 max-w-2xl mx-auto text-lg leading-relaxed">
                Expert tips on resume writing, job searching, and navigating your career path.
            </p>
        </header>

        <div className="flex flex-col md:flex-row gap-12">
            {/* Main Content */}
            <div className="flex-1 space-y-12">
                {posts.map((post, i) => (
                    <motion.article 
                        key={post.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white rounded-[2.5rem] border border-[#5A5A40]/5 overflow-hidden shadow-sm hover:shadow-xl transition-all group"
                    >
                        <div className="grid grid-cols-1 lg:grid-cols-2">
                            <div className="aspect-[16/10] lg:aspect-auto overflow-hidden bg-gray-100">
                                <img src={post.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={post.title} />
                            </div>
                            <div className="p-8 lg:p-12 flex flex-col justify-center">
                                <div className="flex items-center gap-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest mb-6">
                                    <span className="bg-[#5A5A40]/10 px-3 py-1 rounded-full">{post.tags[0]}</span>
                                    <span className="flex items-center gap-1 opacity-50"><Calendar className="w-3 h-3" /> {post.publishedAt?.toDate?.().toLocaleDateString() || 'Today'}</span>
                                </div>
                                <h2 className="font-serif text-3xl font-bold mb-6 group-hover:text-[#5A5A40] transition-colors leading-tight">
                                    {post.title}
                                </h2>
                                <div className="text-[#141414]/60 line-clamp-3 mb-8 prose prose-sm">
                                    <ReactMarkdown>{post.content}</ReactMarkdown>
                                </div>
                                <div className="flex items-center justify-between mt-auto">
                                   <div className="flex items-center gap-3">
                                       <div className="w-8 h-8 rounded-full bg-[#5A5A40]/10 flex items-center justify-center">
                                           <User className="w-4 h-4 text-[#5A5A40]" />
                                       </div>
                                       <span className="text-xs font-bold text-[#141414]/80">{post.author}</span>
                                   </div>
                                   <button className="flex items-center gap-2 text-[#5A5A40] font-bold text-sm">
                                       Read Article <ArrowRight className="w-4 h-4" />
                                   </button>
                                </div>
                            </div>
                        </div>
                    </motion.article>
                ))}
            </div>

            {/* Sidebar */}
            <aside className="w-full md:w-80 space-y-8">
                <div className="bg-white p-8 rounded-[2rem] border border-[#5A5A40]/5 shadow-sm">
                    <h3 className="font-serif font-bold text-xl mb-6">Search Articles</h3>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search..."
                            className="w-full pl-10 pr-4 py-3 bg-[#f5f5f0]/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#5A5A40]/20 outline-none"
                        />
                    </div>
                </div>

                <div className="bg-[#5A5A40] p-8 rounded-[2rem] text-white overflow-hidden relative">
                    <div className="relative z-10">
                        <BookOpen className="w-8 h-8 mb-6" />
                        <h3 className="font-serif font-bold text-xl mb-4">Resume Writing E-Book</h3>
                        <p className="text-white/70 text-sm mb-6">Get our comprehensive guide on crafting the perfect resume for free.</p>
                        <button className="w-full bg-white text-[#5A5A40] py-3 rounded-xl font-bold hover:bg-gray-100 transition-colors">
                            Download Now
                        </button>
                    </div>
                    <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                </div>
            </aside>
        </div>
      </div>
    </div>
  );
}
