/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, deleteDoc, doc, serverTimestamp, addDoc } from 'firebase/firestore';
import { Plus, Edit2, Trash2, FileText, Download, Share2, MoreVertical, Search, Filter } from 'lucide-react';
import { Resume } from '../types';

export default function Dashboard() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResumes = async () => {
      if (!auth.currentUser) return;
      try {
        const q = query(collection(db, 'resumes'), where('userId', '==', auth.currentUser.uid));
        const querySnapshot = await getDocs(q);
        const fetched = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Resume));
        setResumes(fetched);
      } catch (error) {
        console.error('Error fetching resumes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchResumes();
  }, []);

  const handleCreateNew = async () => {
    if (!auth.currentUser) return;
    try {
      const newResume = {
        userId: auth.currentUser.uid,
        title: 'Untitled Resume',
        templateId: 'modern',
        content: {
          personalInfo: { fullName: auth.currentUser.displayName || '', email: auth.currentUser.email || '', phone: '', location: '', website: '', jobTitle: '' },
          experience: [],
          education: [],
          skills: [],
          projects: [],
          summary: ''
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, 'resumes'), newResume);
      navigate(`/builder/${docRef.id}`);
    } catch (error) {
      console.error('Error creating resume:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    try {
      await deleteDoc(doc(db, 'resumes', id));
      setResumes(resumes.filter(r => r.id !== id));
    } catch (error) {
      console.error('Error deleting resume:', error);
    }
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-[#fcfcfc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#141414] mb-2">Welcome back, {auth.currentUser?.displayName?.split(' ')[0]}</h1>
            <p className="text-[#141414]/60">Manage your resumes and career documents.</p>
          </div>
          <button
            onClick={handleCreateNew}
            className="flex items-center gap-2 bg-[#5A5A40] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#4A4A30] transition-all shadow-lg active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span>New Resume</span>
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 bg-white p-4 rounded-2xl border border-[#5A5A40]/5 shadow-sm">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/40" />
            <input 
              type="text" 
              placeholder="Search resumes..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-[#f5f5f0]/50 border-none rounded-lg focus:ring-2 focus:ring-[#5A5A40]/10"
            />
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-[#5A5A40]/10 rounded-lg hover:bg-gray-50">
              <Filter className="w-4 h-4" />
              <span>Filter</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#5A5A40]"></div>
          </div>
        ) : resumes.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[3rem] border border-dashed border-[#5A5A40]/20">
            <div className="w-16 h-16 bg-[#5A5A40]/10 rounded-2xl flex items-center justify-center text-[#5A5A40] mx-auto mb-6">
              <FileText className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-2xl font-bold mb-4">No resumes yet</h3>
            <p className="text-[#141414]/60 mb-8 max-w-sm mx-auto">
              Start your career journey by creating your first professional resume today.
            </p>
            <button
               onClick={handleCreateNew}
              className="bg-[#5A5A40] text-white px-8 py-3 rounded-xl font-bold"
            >
              Get Started
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {resumes.map((resume) => (
              <motion.div
                key={resume.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="group bg-white rounded-3xl border border-[#5A5A40]/5 shadow-sm hover:shadow-xl transition-all relative overflow-hidden"
              >
                <div 
                  className="aspect-[8.5/11] bg-[#f5f5f0] mb-4 cursor-pointer relative group-hover:bg-[#f0f0f0] transition-colors"
                  onClick={() => navigate(`/builder/${resume.id}`)}
                >
                   {/* Preview placeholder */}
                  <div className="absolute inset-0 flex flex-col p-6 opacity-40">
                    <div className="h-4 w-1/2 bg-gray-400 rounded mb-2" />
                    <div className="h-2 w-1/3 bg-gray-300 rounded mb-6" />
                    <div className="h-2 w-full bg-gray-200 rounded mb-1" />
                    <div className="h-2 w-full bg-gray-200 rounded mb-1" />
                    <div className="h-2 w-2/3 bg-gray-200 rounded" />
                  </div>
                  
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 flex items-center justify-center transition-colors">
                    <button className="opacity-0 group-hover:opacity-100 bg-[#5A5A40] text-white px-6 py-2 rounded-full font-bold transition-all transform translate-y-4 group-hover:translate-y-0 shadow-lg">
                      Edit Resume
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-serif font-bold text-lg mb-1">{resume.title}</h3>
                      <p className="text-xs text-[#141414]/40">Last edited: {resume.updatedAt?.toDate?.()?.toLocaleDateString() || 'Recently'}</p>
                    </div>
                    <div className="relative group/menu">
                       <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <MoreVertical className="w-5 h-5 text-[#141414]/40" />
                      </button>
                      <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-xl opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible z-10 transition-all py-2">
                        <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center gap-2">
                          <Share2 className="w-4 h-4" /> Share
                        </button>
                        <button 
                          onClick={() => handleDelete(resume.id)}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#f5f5f0] text-[#141414] text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors">
                      <Download className="w-4 h-4" /> Export
                    </button>
                    <button 
                      onClick={() => navigate(`/builder/${resume.id}`)}
                      className="p-2 bg-[#5A5A40]/10 text-[#5A5A40] rounded-lg hover:bg-[#5A5A40] hover:text-white transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
