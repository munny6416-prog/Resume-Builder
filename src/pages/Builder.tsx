/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Save, Download, Eye, Layout as LayoutIcon, ChevronLeft, ChevronRight, 
  User, Briefcase, GraduationCap, Code, Layers, FileText, 
  Plus, Trash2, Send, Share2, Check, Zap, Twitter, Linkedin, Copy, ExternalLink,
  Sparkles
} from 'lucide-react';
import { auth, db, trackEvent } from '../firebase';
import { doc, getDoc, updateDoc, serverTimestamp, collection, getDocs, addDoc } from 'firebase/firestore';
import { Resume, ResumeContent, Experience, Education, Skill, ResumeProject } from '../types';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { GoogleGenAI } from "@google/genai";

// --- Builder Components ---

export default function Builder() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') || 'experienced';
  const navigate = useNavigate();
  
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('personal');
  const [activeTemplate, setActiveTemplate] = useState('eco');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [showTemplateMenu, setShowTemplateMenu] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [suggestingTitle, setSuggestingTitle] = useState(false);
  
  const resumeRef = useRef<HTMLDivElement>(null);

  const [showQuestions, setShowQuestions] = useState(false);
  const [expAnswers, setExpAnswers] = useState({
    industry: '',
    years: '',
    topSkill: '',
    major: '', // for fresher
    dreamCompany: '' // for fresher
  });

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'templates'));
        const fetched = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setTemplates(fetched);
      } catch (error) {
        console.error('Error fetching templates:', error);
      }
    };
    fetchTemplates();
  }, []);

  useEffect(() => {
    const handleNewResume = async () => {
      if (id || !auth.currentUser) return;
      
      const selectedTemplateId = searchParams.get('template') || 'eco';
      setLoading(true);
      
      try {
        const newResume = {
          userId: auth.currentUser.uid,
          title: 'Untitled Resume',
          templateId: selectedTemplateId,
          content: {
            personalInfo: { 
              fullName: auth.currentUser.displayName || '', 
              email: auth.currentUser.email || '', 
              phone: '', 
              location: '', 
              website: '', 
              jobTitle: '' 
            },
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
        navigate(`/builder/${docRef.id}`, { replace: true });
      } catch (error) {
        console.error('Error creating resume from builder:', error);
        navigate('/dashboard');
      }
    };

    if (!id && !loading) {
      handleNewResume();
    }
  }, [id, auth.currentUser, searchParams, navigate]);

  useEffect(() => {
    const fetchResume = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const docRef = doc(db, 'resumes', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = { id: docSnap.id, ...docSnap.data() } as Resume;
          setResume(data);
          setActiveTemplate(data.templateId || 'eco');
          
          // Show questions for new resumes (no summary yet)
          if (!data.content.summary) {
            setShowQuestions(true);
          }
        } else {
          navigate('/dashboard');
        }
      } catch (error) {
        console.error('Error fetching resume:', error);
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchResume();
  }, [id, navigate]);

  const handleQuestionSubmit = () => {
    if (!resume) return;
    let updatedSummary = "";
    if (type === 'fresher') {
      updatedSummary = `Ambitious and motivated ${expAnswers.major} graduate with a strong foundation in ${expAnswers.topSkill}. Eager to leverage academic excellence to contribute to the growth of a leading ${expAnswers.dreamCompany || 'organization'}.`;
    } else {
      updatedSummary = `Seasoned professional in ${expAnswers.industry} with over ${expAnswers.years} years of experience. Proven track record in ${expAnswers.topSkill} and delivering high-quality results in challenging environments.`;
    }
    handleUpdateContent('summary', updatedSummary);
    setShowQuestions(false);
    trackEvent('onboarding_completed', { type, ...expAnswers });
  };

  const handleUpdateContent = (field: keyof ResumeContent, value: any) => {
    if (!resume) return;
    setResume({
      ...resume,
      content: {
        ...resume.content,
        [field]: value
      }
    });
    setSaveStatus('idle');
  };

  const handleUpdateTemplate = (templateId: string) => {
    if (!resume) return;
    setResume({
      ...resume,
      templateId
    });
    setActiveTemplate(templateId);
    setSaveStatus('idle');
  };

  const handleSave = async () => {
    if (!resume || !id) return;
    setSaveStatus('saving');
    try {
      await updateDoc(doc(db, 'resumes', id), {
        ...resume,
        updatedAt: serverTimestamp()
      });
      setSaveStatus('saved');
      trackEvent('resume_saved', { resumeId: id });
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      console.error('Error saving resume:', error);
      setSaveStatus('idle');
    }
  };

  const handleDownload = async () => {
    if (!resumeRef.current) return;
    trackEvent('resume_download_started', { resumeId: id });
    const canvas = await html2canvas(resumeRef.current, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${resume?.title || 'resume'}.pdf`);
    trackEvent('resume_download_success', { resumeId: id });
  };

  const handleSuggestTitle = async () => {
    if (!resume || !id) return;
    setSuggestingTitle(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const name = resume.content.personalInfo.fullName || 'User';
      const jobTitle = resume.content.personalInfo.jobTitle || 'Professional';
      
      const prompt = `Suggest a professional and concise resume filename/title (e.g., "Software Engineer - John Doe Resume") for a user with the following info:
      Name: ${name}
      Job Title: ${jobTitle}
      
      Return only the title string, nothing else. No quotes.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      const suggestedTitle = response.text?.trim().replace(/"/g, '') || `${jobTitle} - ${name}`;
      setResume(r => r ? {...r, title: suggestedTitle} : null);
      setSaveStatus('idle');
      trackEvent('resume_title_suggested', { resumeId: id });
    } catch (error) {
      console.error('Error suggesting title:', error);
    } finally {
      setSuggestingTitle(false);
    }
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#5A5A40]"></div>
    </div>
  );

  const tabs = [
    { id: 'personal', icon: <User className="w-4 h-4" />, label: 'Personal' },
    { id: 'summary', icon: <FileText className="w-4 h-4" />, label: 'Summary' },
    { id: 'experience', icon: <Briefcase className="w-4 h-4" />, label: 'Work' },
    { id: 'education', icon: <GraduationCap className="w-4 h-4" />, label: 'Education' },
    { id: 'skills', icon: <Code className="w-4 h-4" />, label: 'Skills' },
    { id: 'projects', icon: <Layers className="w-4 h-4" />, label: 'Projects' },
  ];

  return (
    <div className="h-screen flex flex-col bg-white pt-16">
      {/* Experience Questions Modal */}
      <AnimatePresence>
        {showQuestions && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[2.5rem] p-8 md:p-12 w-full max-w-lg shadow-2xl"
            >
              <h2 className="font-serif text-3xl font-bold mb-4">
                {type === 'fresher' ? 'Welcome, Graduate!' : 'Tell us about your career'}
              </h2>
              <p className="text-gray-500 mb-8 lowercase font-medium tracking-tight">We'll use this to draft a professional summary for you.</p>
              
              <div className="space-y-6">
                {type === 'fresher' ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-gray-400">What was your Major?</label>
                      <input 
                        placeholder="e.g. Computer Science"
                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-[#5A5A40]/20 outline-none"
                        value={expAnswers.major}
                        onChange={(e) => setExpAnswers({...expAnswers, major: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Top Technical/Soft Skill</label>
                      <input 
                        placeholder="e.g. Python or Public Speaking"
                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-[#5A5A40]/20 outline-none"
                        value={expAnswers.topSkill}
                        onChange={(e) => setExpAnswers({...expAnswers, topSkill: e.target.value})}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Main Industry</label>
                      <input 
                        placeholder="e.g. Software Development"
                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-[#5A5A40]/20 outline-none"
                        value={expAnswers.industry}
                        onChange={(e) => setExpAnswers({...expAnswers, industry: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Years of Experience</label>
                      <input 
                        type="number"
                        placeholder="e.g. 5"
                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-[#5A5A40]/20 outline-none"
                        value={expAnswers.years}
                        onChange={(e) => setExpAnswers({...expAnswers, years: e.target.value})}
                      />
                    </div>
                  </>
                )}
                
                <button 
                  onClick={handleQuestionSubmit}
                  className="w-full py-4 bg-[#5A5A40] text-white rounded-2xl font-bold hover:bg-[#4A4A30] transition-all shadow-xl active:scale-95"
                >
                  Generate Summary & Start
                </button>
                <button 
                  onClick={() => setShowQuestions(false)}
                  className="w-full py-2 text-gray-400 text-xs font-bold hover:text-gray-600"
                >
                  Skip for now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Builder Toolbar */}
      <div className="h-16 border-b border-gray-100 flex items-center justify-between px-6 bg-white shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg">
            <ChevronLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div className="flex items-center gap-2">
            <input 
              value={resume?.title || ''}
              onChange={(e) => setResume(r => r ? {...r, title: e.target.value} : null)}
              className="font-serif font-bold text-lg focus:outline-none focus:border-b focus:border-[#5A5A40]/30 py-1"
            />
            <button
              onClick={handleSuggestTitle}
              disabled={suggestingTitle}
              className="p-1.5 hover:bg-[#5A5A40]/10 rounded-lg text-[#5A5A40] transition-all disabled:opacity-50"
              title="Suggest Title with AI"
            >
              <Sparkles className={`w-4 h-4 ${suggestingTitle ? 'animate-pulse' : ''}`} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button 
              onClick={() => {
                setShowShareMenu(!showShareMenu);
                setShowTemplateMenu(false);
              }}
              className={`p-2 rounded-lg transition-all ${showShareMenu ? 'bg-[#5A5A40]/10 text-[#5A5A40]' : 'hover:bg-gray-100 text-gray-500'}`}
              title="Share Resume"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <AnimatePresence>
              {showShareMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-64 bg-white border border-gray-100 rounded-2xl shadow-2xl z-20 overflow-hidden p-2"
                >
                  <div className="px-3 py-2 mb-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Share your resume</p>
                  </div>
                  
                  <button
                    onClick={() => {
                      const url = window.location.href;
                      const text = `Check out my professional resume built with EcoResume! 📄✨`;
                      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
                      trackEvent('resume_shared', { platform: 'linkedin', resumeId: id });
                      setShowShareMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                      <Linkedin className="w-4 h-4" />
                    </div>
                    <span>Share on LinkedIn</span>
                    <ExternalLink className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-40" />
                  </button>

                  <button
                    onClick={() => {
                      const url = window.location.href;
                      const text = `Excited to share my new resume built with EcoResume! Check it out: ${url} 🌿🚀`;
                      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
                      trackEvent('resume_shared', { platform: 'twitter', resumeId: id });
                      setShowShareMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-sky-50 hover:text-sky-600 rounded-xl transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center group-hover:bg-sky-100 transition-colors">
                      <Twitter className="w-4 h-4" />
                    </div>
                    <span>Share on Twitter</span>
                    <ExternalLink className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-40" />
                  </button>

                  <div className="h-px bg-gray-100 my-2" />

                  <button
                    onClick={() => {
                      const url = window.location.href;
                      navigator.clipboard.writeText(url);
                      trackEvent('resume_link_copied', { resumeId: id });
                      setShowShareMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-[#5A5A40]/5 hover:text-[#5A5A40] rounded-xl transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center group-hover:bg-[#5A5A40]/10 transition-colors">
                      <Copy className="w-4 h-4" />
                    </div>
                    <span>Copy Link</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative">
            <button 
              onClick={() => setShowTemplateMenu(!showTemplateMenu)}
              className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-xl text-sm font-medium text-gray-600"
            >
              <LayoutIcon className="w-4 h-4" />
              <span>Template</span>
            </button>
            <AnimatePresence>
              {showTemplateMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-100 rounded-2xl shadow-2xl z-20 overflow-hidden"
                >
                  {templates.map(t => (
                    <button
                      key={t.id}
                      onClick={() => {
                        handleUpdateTemplate(t.id);
                        setShowTemplateMenu(false);
                        trackEvent('template_changed', { template: t.id });
                      }}
                      className={`w-full text-left px-5 py-3 text-sm font-medium capitalize hover:bg-gray-50 ${activeTemplate === t.id ? 'text-[#5A5A40] bg-[#5A5A40]/5' : 'text-gray-600'}`}
                    >
                      {t.name}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button 
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${isPreviewMode ? 'bg-[#5A5A40] text-white' : 'hover:bg-gray-100 text-gray-600'}`}
          >
            <Eye className="w-4 h-4" />
            <span>{isPreviewMode ? 'Exit Preview' : 'Preview'}</span>
          </button>
          
          <button 
            onClick={handleSave}
            disabled={saveStatus === 'saving'}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 hover:border-[#5A5A40] rounded-xl text-sm font-medium transition-all text-gray-700"
          >
            {saveStatus === 'saving' ? (
              <div className="w-4 h-4 border-2 border-[#5A5A40] border-t-transparent rounded-full animate-spin" />
            ) : saveStatus === 'saved' ? (
              <Check className="w-4 h-4 text-green-600" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{saveStatus === 'saved' ? 'Saved' : 'Save'}</span>
          </button>

          <button 
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-[#5A5A40] text-white rounded-xl text-sm font-medium hover:bg-[#4A4A30] shadow-lg active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Editor sidebar */}
        <div className={`w-full md:w-[450px] flex flex-col border-r border-gray-100 bg-white shrink-0 transition-all ${isPreviewMode ? 'translate-x-[-100%]' : 'translate-x-0'}`}>
          <div className="flex border-b border-gray-100 overflow-x-auto no-scrollbar">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider whitespace-nowrap border-b-2 transition-all ${activeTab === tab.id ? 'border-[#5A5A40] text-[#5A5A40]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32">
            {activeTab === 'personal' && (
              <div className="space-y-4">
                <h3 className="font-serif text-xl font-bold mb-6">Personal Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Full Name</label>
                    <input 
                      value={resume?.content.personalInfo.fullName || ''} 
                      onChange={(e) => handleUpdateContent('personalInfo', {...resume?.content.personalInfo, fullName: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-100 rounded-lg text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#5A5A40]/10 outline-none" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Target Job Title</label>
                    <input 
                      value={resume?.content.personalInfo.jobTitle || ''} 
                      onChange={(e) => handleUpdateContent('personalInfo', {...resume?.content.personalInfo, jobTitle: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-100 rounded-lg text-sm bg-gray-50 outline-none" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Email Address</label>
                    <input 
                      value={resume?.content.personalInfo.email || ''} 
                      onChange={(e) => handleUpdateContent('personalInfo', {...resume?.content.personalInfo, email: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-100 rounded-lg text-sm bg-gray-50 outline-none" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Phone Number</label>
                    <input 
                      value={resume?.content.personalInfo.phone || ''} 
                      onChange={(e) => handleUpdateContent('personalInfo', {...resume?.content.personalInfo, phone: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-100 rounded-lg text-sm bg-gray-50 outline-none" 
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Location (City, Country)</label>
                    <input 
                      value={resume?.content.personalInfo.location || ''} 
                      onChange={(e) => handleUpdateContent('personalInfo', {...resume?.content.personalInfo, location: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-100 rounded-lg text-sm bg-gray-50 outline-none" 
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'summary' && (
              <div className="space-y-4">
                <h3 className="font-serif text-xl font-bold mb-6">Professional Summary</h3>
                <textarea 
                  value={resume?.content.summary || ''} 
                  onChange={(e) => handleUpdateContent('summary', e.target.value)}
                  placeholder="Tell your professional story..."
                  className="w-full h-48 px-4 py-3 border border-gray-100 rounded-xl text-sm bg-gray-50 outline-none focus:bg-white resize-none" 
                />
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-[#5A5A40]/5 p-4 rounded-xl">
                   <div>
                    <h3 className="font-serif font-bold text-lg">Work Experience</h3>
                    <p className="text-xs text-gray-500">Your professional history</p>
                   </div>
                   <button 
                    onClick={() => {
                        const newExp: Experience = { id: Date.now().toString(), company: 'Company Name', position: 'Position', location: '', startDate: '', endDate: '', current: false, highlights: ['- Key achievement or responsibility'] };
                        handleUpdateContent('experience', [...(resume?.content.experience || []), newExp]);
                    }}
                    className="p-2 bg-[#5A5A40] text-white rounded-lg hover:bg-[#4A4A30] transition-colors"
                   >
                     <Plus className="w-5 h-5" />
                   </button>
                </div>

                {resume?.content.experience.map((exp, idx) => (
                   <div key={exp.id} className="p-6 border border-gray-100 rounded-2xl space-y-4 relative group">
                      <button 
                        onClick={() => handleUpdateContent('experience', resume.content.experience.filter((_, i) => i !== idx))}
                        className="absolute top-2 right-2 p-2 text-red-400 opacity-0 group-hover:opacity-100 hover:text-red-600 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          placeholder="Company"
                          value={exp.company}
                          onChange={(e) => {
                             const newList = [...resume.content.experience];
                             newList[idx] = { ...exp, company: e.target.value };
                             handleUpdateContent('experience', newList);
                          }}
                          className="px-3 py-2 text-sm bg-gray-50 rounded-lg outline-none"
                        />
                        <input 
                          placeholder="Position"
                          value={exp.position}
                          onChange={(e) => {
                             const newList = [...resume.content.experience];
                             newList[idx] = { ...exp, position: e.target.value };
                             handleUpdateContent('experience', newList);
                          }}
                          className="px-3 py-2 text-sm bg-gray-50 rounded-lg outline-none"
                        />
                         <div className="flex items-center gap-2">
                           <input type="checkbox" checked={exp.current} onChange={(e) => {
                              const newList = [...resume.content.experience];
                              newList[idx] = { ...exp, current: e.target.checked };
                              handleUpdateContent('experience', newList);
                           }} />
                           <span className="text-xs text-gray-500">Current Role</span>
                         </div>
                      </div>
                      <textarea 
                        className="w-full h-24 p-2 text-xs border border-gray-50 rounded bg-white outline-none"
                        defaultValue={exp.highlights.join('\n')}
                        onBlur={(e) => {
                           const newList = [...resume.content.experience];
                           newList[idx] = { ...exp, highlights: e.target.value.split('\n') };
                           handleUpdateContent('experience', newList);
                        }}
                      />
                   </div>
                ))}
              </div>
            )}

            {activeTab === 'education' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-[#5A5A40]/5 p-4 rounded-xl">
                   <div>
                    <h3 className="font-serif font-bold text-lg">Education</h3>
                    <p className="text-xs text-gray-500">Your academic background</p>
                   </div>
                   <button 
                    onClick={() => {
                        const newEd: Education = { id: Date.now().toString(), school: 'University Name', degree: 'Degree', location: '', startDate: '', endDate: '', current: false };
                        handleUpdateContent('education', [...(resume?.content.education || []), newEd]);
                    }}
                    className="p-2 bg-[#5A5A40] text-white rounded-lg hover:bg-[#4A4A30] transition-colors"
                   >
                     <Plus className="w-5 h-5" />
                   </button>
                </div>
                {resume?.content.education.map((ed, idx) => (
                   <div key={ed.id} className="p-6 border border-gray-100 rounded-2xl space-y-4 relative group bg-white shadow-sm">
                      <button 
                        onClick={() => handleUpdateContent('education', resume.content.education.filter((_, i) => i !== idx))}
                        className="absolute top-2 right-2 p-2 text-red-400 opacity-0 group-hover:opacity-100 hover:text-red-600 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <input 
                        placeholder="University / School"
                        className="w-full px-3 py-2 text-sm bg-gray-50 rounded-lg outline-none"
                        value={ed.school}
                        onChange={(e) => {
                          const newList = [...resume.content.education];
                          newList[idx] = { ...ed, school: e.target.value };
                          handleUpdateContent('education', newList);
                        }}
                      />
                      <input 
                        placeholder="Degree / Certificate"
                        className="w-full px-3 py-2 text-sm bg-gray-50 rounded-lg outline-none"
                        value={ed.degree}
                        onChange={(e) => {
                          const newList = [...resume.content.education];
                          newList[idx] = { ...ed, degree: e.target.value };
                          handleUpdateContent('education', newList);
                        }}
                      />
                   </div>
                ))}
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-[#5A5A40]/5 p-4 rounded-xl">
                   <h3 className="font-serif font-bold text-lg">Skills & Expertise</h3>
                   <button 
                    onClick={() => {
                        const newSkill: Skill = { id: Date.now().toString(), name: '', level: 80 };
                        handleUpdateContent('skills', [...(resume?.content.skills || []), newSkill]);
                    }}
                    className="p-2 bg-[#5A5A40] text-white rounded-lg hover:bg-[#4A4A30] transition-colors"
                   >
                     <Plus className="w-5 h-5" />
                   </button>
                </div>
                <div className="space-y-4">
                  {resume?.content.skills.map((skill, idx) => (
                    <div key={skill.id} className="p-4 border border-gray-100 rounded-2xl space-y-3 relative group bg-white shadow-sm transition-all hover:border-[#5A5A40]/30">
                      <div className="flex gap-2 items-center">
                        <input 
                          placeholder="e.g. React.js"
                          className="flex-1 px-3 py-2 text-sm bg-gray-50 rounded-lg outline-none focus:bg-white transition-all"
                          value={skill.name}
                          onChange={(e) => {
                            const newList = [...resume.content.skills];
                            newList[idx] = { ...skill, name: e.target.value };
                            handleUpdateContent('skills', newList);
                          }}
                        />
                        <button 
                          onClick={() => handleUpdateContent('skills', resume.content.skills.filter((_, i) => i !== idx))}
                          className="p-2 text-red-300 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] uppercase font-black tracking-widest text-gray-400">Proficiency</label>
                          <span className="text-[10px] font-bold text-[#5A5A40]">{skill.level}%</span>
                        </div>
                        <input 
                          type="range"
                          min="0"
                          max="100"
                          step="10"
                          value={skill.level || 0}
                          onChange={(e) => {
                            const newList = [...resume.content.skills];
                            newList[idx] = { ...skill, level: parseInt(e.target.value) };
                            handleUpdateContent('skills', newList);
                          }}
                          className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#5A5A40]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-[#5A5A40]/5 p-4 rounded-xl">
                   <h3 className="font-serif font-bold text-lg">Key Projects</h3>
                   <button 
                    onClick={() => {
                        const newProj: ResumeProject = { id: Date.now().toString(), name: 'Project Name', description: '', link: '', highlights: [] };
                        handleUpdateContent('projects', [...(resume?.content.projects || []), newProj]);
                    }}
                    className="p-2 bg-[#5A5A40] text-white rounded-lg hover:bg-[#4A4A30] transition-colors"
                   >
                     <Plus className="w-5 h-5" />
                   </button>
                </div>
                {resume?.content.projects.map((proj, idx) => (
                  <div key={proj.id} className="p-4 border border-gray-100 rounded-xl space-y-3 bg-white">
                      <input 
                        placeholder="Project Name"
                        className="w-full px-3 py-2 text-sm bg-gray-50 rounded-lg outline-none font-bold"
                        value={proj.name}
                        onChange={(e) => {
                          const newList = [...resume.content.projects];
                          newList[idx] = { ...proj, name: e.target.value };
                          handleUpdateContent('projects', newList);
                        }}
                      />
                      <textarea 
                        placeholder="Brief description..."
                        className="w-full h-20 px-3 py-2 text-xs bg-gray-50 rounded-lg outline-none resize-none"
                        value={proj.description}
                        onChange={(e) => {
                          const newList = [...resume.content.projects];
                          newList[idx] = { ...proj, description: e.target.value };
                          handleUpdateContent('projects', newList);
                        }}
                      />
                  </div>
                ))}
              </div>
            )}
             <div className="p-8 bg-[#f5f5f0] rounded-3xl text-center">
                <Zap className="w-8 h-8 text-[#5A5A40] mx-auto mb-4" />
                <h4 className="font-serif font-bold mb-2">Need Help?</h4>
                <p className="text-xs text-gray-600">Our AI can help you write better bullet points. Coming soon!</p>
             </div>
          </div>
        </div>

        {/* Preview pane */}
        <div className={`flex-1 bg-gray-100 overflow-y-auto p-4 md:p-12 transition-all flex justify-center ${isPreviewMode ? 'w-full' : 'hidden md:flex'}`}>
           <div 
             ref={resumeRef}
             className={`w-full max-w-[210mm] min-h-[297mm] bg-white shadow-2xl origin-top rounded-sm ${
               activeTemplate === 'modern' ? 'p-16' : 
               activeTemplate === 'technical' ? 'p-10 font-mono text-[11px]' : 
               'p-12'
             }`}
           >
              {/* Template Manager */}
              {activeTemplate === 'creative' ? (
                <div className="flex h-full min-h-[297mm]">
                   <div className="w-1/3 bg-[#5A5A40] text-white p-10 space-y-10">
                      <div className="space-y-4">
                        <h2 className="text-3xl font-serif font-bold text-white border-b border-white/20 pb-4 uppercase tracking-tighter">{resume?.content.personalInfo.fullName}</h2>
                        <p className="text-white/80 font-bold uppercase tracking-widest text-[10px]">{resume?.content.personalInfo.jobTitle}</p>
                      </div>
                      
                      <div className="space-y-6 text-[10px] uppercase font-bold tracking-widest">
                        <div className="space-y-2">
                           <p className="text-white/40">Contact</p>
                           <p>{resume?.content.personalInfo.phone}</p>
                           <p className="lowercase">{resume?.content.personalInfo.email}</p>
                           <p>{resume?.content.personalInfo.location}</p>
                        </div>
                        <div className="space-y-4">
                           <p className="text-white/40">Expertise</p>
                           {resume?.content.skills.map(s => (
                             <div key={s.id} className="space-y-1">
                               <div className="flex justify-between">
                                 <span>{s.name}</span>
                                 <span className="text-[8px] opacity-60">{s.level}%</span>
                               </div>
                               <div className="w-full h-[2px] bg-white/10 rounded-full overflow-hidden">
                                 <div className="h-full bg-white transition-all duration-1000" style={{ width: `${s.level}%` }} />
                               </div>
                             </div>
                           ))}
                        </div>
                      </div>
                   </div>
                   <div className="flex-1 p-12 space-y-10">
                      <section>
                        <h3 className="text-xs font-black uppercase text-[#5A5A40] mb-4 bg-[#5A5A40]/5 px-4 py-1 inline-block rounded-full">Profile</h3>
                        <p className="text-sm leading-relaxed text-gray-700">{resume?.content.summary}</p>
                      </section>
                      <section>
                        <h3 className="text-xs font-black uppercase text-[#5A5A40] mb-6 bg-[#5A5A40]/5 px-4 py-1 inline-block rounded-full">Experience</h3>
                        {resume?.content.experience.map(exp => (
                          <div key={exp.id} className="mb-6 relative pl-6 border-l border-[#5A5A40]/20">
                            <div className="absolute top-0 left-[-4px] w-2 h-2 rounded-full bg-[#5A5A40]" />
                            <h4 className="font-bold text-gray-900">{exp.position}</h4>
                            <p className="text-[10px] text-gray-500 mb-2 uppercase font-bold tracking-wider">{exp.company} | {exp.startDate} – {exp.current ? 'Present' : exp.endDate}</p>
                            <ul className="space-y-1">
                              {exp.highlights.map((h, i) => <li key={i} className="text-xs text-gray-600">• {h}</li>)}
                            </ul>
                          </div>
                        ))}
                      </section>
                   </div>
                </div>
              ) : activeTemplate === 'executive' ? (
                <div className="space-y-8 font-serif">
                  <div className="text-center border-b-4 border-double border-gray-900 pb-8">
                    <h2 className="text-4xl font-bold mb-2 uppercase tracking-tight">{resume?.content.personalInfo.fullName}</h2>
                    <p className="text-gray-600 font-bold italic tracking-wide">{resume?.content.personalInfo.jobTitle}</p>
                    <div className="mt-4 flex justify-center gap-6 text-[10px] font-bold uppercase tracking-widest text-[#5A5A40]">
                      <span>{resume?.content.personalInfo.location}</span>
                      <span>{resume?.content.personalInfo.phone}</span>
                      <span>{resume?.content.personalInfo.email}</span>
                    </div>
                  </div>

                  <section>
                    <h3 className="text-sm font-black border-b border-gray-300 mb-4 pb-1">EXECUTIVE SUMMARY</h3>
                    <p className="text-xs leading-relaxed text-gray-800 font-sans">{resume?.content.summary}</p>
                  </section>

                  <section>
                    <h3 className="text-sm font-black border-b border-gray-300 mb-6 pb-1">PROFESSIONAL EXPERIENCE</h3>
                    {resume?.content.experience.map(exp => (
                      <div key={exp.id} className="mb-6">
                        <div className="flex justify-between items-baseline font-bold text-gray-900 mb-1">
                          <h4 className="text-sm uppercase tracking-wide">{exp.company}</h4>
                          <span className="text-[10px] italic">{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</span>
                        </div>
                        <div className="text-xs font-bold text-[#5A5A40] italic mb-3">{exp.position}</div>
                        <ul className="space-y-2 list-none">
                          {exp.highlights.map((h, i) => <li key={i} className="text-xs text-gray-700 font-sans leading-snug flex gap-3">
                            <span className="text-gray-400">■</span> {h}
                          </li>)}
                        </ul>
                      </div>
                    ))}
                  </section>
                  <section>
                    <h3 className="text-sm font-black border-b border-gray-300 mb-6 pb-1 uppercase">Expertise & Skills</h3>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                      {resume?.content.skills.map(s => (
                        <div key={s.id} className="space-y-1">
                          <div className="flex justify-between items-baseline">
                            <span className="text-xs font-bold text-gray-800">{s.name}</span>
                            <span className="text-[10px] text-[#5A5A40] italic">{s.level}%</span>
                          </div>
                          <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-[#5A5A40] transition-all duration-1000" style={{ width: `${s.level}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              ) : activeTemplate === 'modern' ? (
                <div className="flex flex-col h-full">
                  <header className="mb-12">
                    <h2 className="text-4xl font-black text-gray-900 mb-2 uppercase tracking-tight">{resume?.content.personalInfo.fullName}</h2>
                    <p className="text-sm font-bold text-[#5A5A40] mb-4">{resume?.content.personalInfo.jobTitle}</p>
                    <div className="text-[10px] flex gap-4 text-gray-500 font-medium">
                      <span>{resume?.content.personalInfo.email}</span>
                      <span>{resume?.content.personalInfo.phone}</span>
                      <span>{resume?.content.personalInfo.location}</span>
                    </div>
                  </header>

                  <div className="grid grid-cols-3 gap-12 flex-1">
                    <div className="col-span-2 space-y-10">
                      <section>
                        <h3 className="text-xs font-black uppercase text-gray-900 border-b-2 border-gray-900 mb-6 pb-2">Experience</h3>
                        {resume?.content.experience.map(exp => (
                          <div key={exp.id} className="mb-8">
                            <h4 className="font-bold text-gray-900 mb-1">{exp.position}</h4>
                            <p className="text-[10px] text-gray-500 mb-3">{exp.company} | {exp.startDate} – {exp.current ? 'Present' : exp.endDate}</p>
                            <ul className="space-y-2">
                              {exp.highlights.map((h, i) => <li key={i} className="text-xs text-gray-700 leading-snug">{h}</li>)}
                            </ul>
                          </div>
                        ))}
                      </section>
                    </div>
                    
                    <div className="space-y-10">
                      <section>
                        <h3 className="text-xs font-black uppercase text-gray-900 border-b-2 border-gray-900 mb-6 pb-2">Top Skills</h3>
                        <div className="space-y-4">
                          {resume?.content.skills.map(skill => (
                            <div key={skill.id} className="space-y-1.5">
                              <div className="flex justify-between items-center text-[10px]">
                                <span className="font-bold text-gray-900 uppercase tracking-wider">{skill.name}</span>
                                <span className="text-gray-400">{skill.level}%</span>
                              </div>
                              <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-gray-900 transition-all duration-1000 shadow-sm" style={{ width: `${skill.level}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                      <section>
                        <h3 className="text-xs font-black uppercase text-gray-900 border-b-2 border-gray-900 mb-6 pb-2">Education</h3>
                        {resume?.content.education.map(ed => (
                          <div key={ed.id} className="mb-4">
                            <p className="font-bold text-gray-900">{ed.degree}</p>
                            <p className="text-[10px] text-gray-500">{ed.school}</p>
                          </div>
                        ))}
                      </section>
                    </div>
                  </div>
                </div>
              ) : activeTemplate === 'technical' ? (
                // Template: Technical
                <div className="space-y-6">
                  <div className="flex justify-between items-baseline border-b border-gray-900 pb-4">
                    <h2 className="text-2xl font-bold">{resume?.content.personalInfo.fullName}</h2>
                    <div className="text-right space-y-1">
                      <p>{resume?.content.personalInfo.email}</p>
                      <p>{resume?.content.personalInfo.location} | {resume?.content.personalInfo.phone}</p>
                    </div>
                  </div>

                  <section>
                    <h3 className="font-bold bg-gray-100 px-2 py-1 mb-3">EXPERIENCE</h3>
                    {resume?.content.experience.map(exp => (
                      <div key={exp.id} className="mb-4">
                        <div className="flex justify-between font-bold">
                          <span>{exp.company}</span>
                          <span>{exp.startDate} - {exp.current ? 'Present' : exp.endDate}</span>
                        </div>
                        <div className="italic mb-2">{exp.position}</div>
                        <ul className="list-disc pl-4 space-y-1">
                          {exp.highlights.map((h, i) => <li key={i}>{h}</li>)}
                        </ul>
                      </div>
                    ))}
                  </section>

                  <section>
                    <h3 className="font-bold bg-gray-100 px-2 py-1 mb-3">SKILLS</h3>
                    <div className="grid grid-cols-2 gap-4 px-2">
                      {resume?.content.skills.map(s => (
                        <div key={s.id} className="flex justify-between items-center text-[10px]">
                          <span className="font-bold">{s.name}</span>
                          <span className="text-gray-500">[{s.level}%]</span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              ) : (
                // Template: Eco (Default)
                <>
                  <div className="text-center mb-10 border-b pb-10">
                    <h2 className="font-serif text-3xl font-bold tracking-tight mb-2 uppercase">{resume?.content.personalInfo.fullName || 'YOUR NAME'}</h2>
                    <div className="text-xs text-gray-500 flex flex-wrap justify-center gap-x-4 gap-y-2 uppercase tracking-widest font-bold">
                      {resume?.content.personalInfo.jobTitle && <span>{resume.content.personalInfo.jobTitle}</span>}
                      {resume?.content.personalInfo.location && <span>• {resume.content.personalInfo.location}</span>}
                      {resume?.content.personalInfo.email && <span>• {resume.content.personalInfo.email}</span>}
                      {resume?.content.personalInfo.phone && <span>• {resume.content.personalInfo.phone}</span>}
                    </div>
                  </div>

                  {resume?.content.summary && (
                    <div className="mb-8">
                      <h3 className="font-serif font-bold text-sm uppercase tracking-widest border-b border-gray-200 pb-2 mb-4 text-[#5A5A40]">Profile</h3>
                      <p className="text-sm text-gray-700 leading-relaxed italic">{resume.content.summary}</p>
                    </div>
                  )}

                  {resume?.content.experience.length ? (
                    <div className="mb-8">
                      <h3 className="font-serif font-bold text-sm uppercase tracking-widest border-b border-gray-200 pb-2 mb-4 text-[#5A5A40]">Experience</h3>
                      <div className="space-y-6">
                        {resume.content.experience.map(exp => (
                          <div key={exp.id}>
                            <div className="flex justify-between items-start mb-1">
                              <h4 className="font-bold text-sm">{exp.position} at {exp.company}</h4>
                              <span className="text-[10px] text-gray-500 uppercase">{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</span>
                            </div>
                            <p className="text-[10px] text-gray-400 italic mb-2">{exp.location}</p>
                            <ul className="list-disc pl-4 space-y-1">
                              {exp.highlights.map((h, i) => <li key={i} className="text-xs text-gray-700">{h}</li>)}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {resume?.content.education.length ? (
                    <div className="mb-8">
                       <h3 className="font-serif font-bold text-sm uppercase tracking-widest border-b border-gray-200 pb-2 mb-4 text-[#5A5A40]">Education</h3>
                       {resume.content.education.map(ed => (
                         <div key={ed.id} className="mb-4">
                           <h4 className="font-bold text-sm">{ed.school}</h4>
                           <p className="text-xs text-gray-600">{ed.degree}</p>
                         </div>
                       ))}
                    </div>
                  ) : null}

                  {resume?.content.skills.length ? (
                    <div className="mb-8">
                       <h3 className="font-serif font-bold text-sm uppercase tracking-widest border-b border-gray-200 pb-2 mb-4 text-[#5A5A40]">Expertise</h3>
                       <div className="grid grid-cols-2 gap-x-12 gap-y-4 px-2">
                          {resume.content.skills.map(skill => (
                            <div key={skill.id} className="space-y-1.5">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] text-gray-700 font-bold uppercase tracking-tight">{skill.name}</span>
                                <span className="text-[8px] text-gray-400">{skill.level}%</span>
                              </div>
                              <div className="w-full h-[3px] bg-gray-50 rounded-full border border-gray-100 overflow-hidden">
                                <div className="h-full bg-[#5A5A40] transition-all duration-1000" style={{ width: `${skill.level}%` }} />
                              </div>
                            </div>
                          ))}
                       </div>
                    </div>
                  ) : null}
                </>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
