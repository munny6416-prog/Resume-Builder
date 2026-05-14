/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Zap, Globe, Users, Briefcase } from 'lucide-react';
import { trackEvent } from '../firebase';

export default function Home() {
  const navigate = useNavigate();

  const handleStart = (level: 'fresher' | 'experienced') => {
    trackEvent('get_started_click', { level });
    navigate(`/builder?type=${level}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#5A5A40]/10 text-[#5A5A40] text-sm font-medium mb-8"
            >
              <Zap className="w-4 h-4" />
              <span>Free Forever & Eco-Friendly</span>
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-serif text-5xl md:text-7xl font-bold text-[#141414] tracking-tight mb-8 leading-[1.1]"
            >
              Build your professional <br /> 
              <span className="text-[#5A5A40]">resume for free.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="max-w-2xl mx-auto text-[#141414]/60 text-lg mb-12 leading-relaxed"
            >
              Customizable templates, AI-powered writing tips, and a secure platform 
              to manage your career documents. All while staying green.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <button
                onClick={() => handleStart('fresher')}
                className="group flex items-center gap-4 bg-[#5A5A40] text-white px-8 py-4 rounded-2xl font-bold hover:bg-[#4A4A30] transition-all hover:shadow-xl hover:-translate-y-1 active:scale-95"
              >
                <div className="flex flex-col items-start">
                  <span className="text-xs font-normal opacity-80">I am a</span>
                  <span>Fresher / Student</span>
                </div>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => handleStart('experienced')}
                className="group flex items-center gap-4 bg-white text-[#141414] border-2 border-[#141414]/10 px-8 py-4 rounded-2xl font-bold hover:border-[#5A5A40] transition-all hover:shadow-xl hover:-translate-y-1 active:scale-95"
              >
                <div className="flex flex-col items-start text-left">
                  <span className="text-xs font-normal opacity-60">I am an</span>
                  <span>Experienced Pro</span>
                </div>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          </div>
        </div>

        {/* Floating Decorative Elements */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-[#5A5A40]/5 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#5A5A40]/10 rounded-full blur-3xl -z-10" />
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-[#fcfcfc]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                icon: <Zap className="w-6 h-6" />,
                title: 'Fast & Easy',
                desc: 'Fill in your details and watch your resume appear in real-time with our live editor.'
              },
              {
                icon: <Shield className="w-6 h-6" />,
                title: 'Private & Secure',
                desc: 'Your data is encrypted and saved securely. Only you have access to your documents.'
              },
              {
                icon: <Briefcase className="w-6 h-6" />,
                title: 'Proven Templates',
                desc: 'Templates designed by HR experts to pass ATS filters and get you more interviews.'
              },
              {
                icon: <Users className="w-6 h-6" />,
                title: 'Multiple Accounts',
                desc: 'Easily manage different resumes for different target roles with a single account.'
              },
              {
                icon: <Globe className="w-6 h-6" />,
                title: 'Eco-Friendly',
                desc: 'Optimized digital output designed to look great on screen and save ink if printed.'
              },
              {
                icon: <ArrowRight className="w-6 h-6" />,
                title: 'Instant Download',
                desc: 'Export to professional PDF format instantly. No watermarks, no hidden fees.'
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-8 bg-white rounded-3xl border border-[#5A5A40]/5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 bg-[#5A5A40]/10 rounded-xl flex items-center justify-center text-[#5A5A40] mb-6">
                  {feature.icon}
                </div>
                <h3 className="font-serif text-xl font-bold mb-4">{feature.title}</h3>
                <p className="text-[#141414]/60 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Preview Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-serif text-4xl font-bold mb-4">Career Advice & Tips</h2>
              <p className="text-[#141414]/60">Stay ahead with the latest resume writing guidance.</p>
            </div>
            <button
              onClick={() => navigate('/blog')}
              className="hidden sm:flex items-center gap-2 text-[#5A5A40] font-bold hover:gap-3 transition-all"
            >
              <span>View all articles</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "10 Tips for Your First Tech Job",
                tag: "Career Advice",
                image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085"
              },
              {
                title: "How to Beat the ATS in 2024",
                tag: "Resume Tips",
                image: "https://images.unsplash.com/photo-1586281380349-632531db7ed4"
              },
              {
                title: "Mastering the Remote Interview",
                tag: "Career Advice",
                image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e"
              }
            ].map((blog, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -8 }}
                className="group cursor-pointer"
                onClick={() => navigate('/blog')}
              >
                <div className="aspect-[16/10] bg-gray-100 rounded-3xl mb-6 overflow-hidden relative">
                  <img src={blog.image} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-[#5A5A40]">
                    {blog.tag}
                  </div>
                </div>
                <h3 className="font-serif text-xl font-bold group-hover:text-[#5A5A40] transition-colors line-clamp-2">
                  {blog.title}
                </h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto bg-[#5A5A40] rounded-[3rem] p-12 md:p-20 text-center text-white relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="font-serif text-4xl md:text-6xl font-bold mb-8">Ready to get hired?</h2>
            <p className="text-white/80 text-lg mb-12 max-w-xl mx-auto">
              Join thousands of professionals who built their career starting point with EcoResume.
            </p>
            <button
               onClick={() => handleStart('fresher')}
              className="bg-white text-[#5A5A40] px-12 py-5 rounded-2xl font-bold text-lg hover:bg-[#f0f0f0] transition-colors shadow-2xl"
            >
              Start Building Now
            </button>
          </div>
          
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/5 rounded-full blur-3xl" />
        </div>
      </section>
    </div>
  );
}
