/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Leaf, Twitter, Github, Linkedin, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#f5f5f0] border-t border-[#5A5A40]/10 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <div className="p-1.5 bg-[#5A5A40] rounded-lg">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif text-xl font-bold text-[#141414] tracking-tight">EcoResume</span>
            </Link>
            <p className="text-[#141414]/60 text-sm leading-relaxed mb-6">
              Helping professionals build sustainable careers with professional, eco-friendly resume solutions.
            </p>
            <div className="flex gap-4">
              <a href="#" className="p-2 bg-white rounded-full text-[#5A5A40] hover:scale-110 transition-transform shadow-sm border border-[#5A5A40]/5">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-white rounded-full text-[#5A5A40] hover:scale-110 transition-transform shadow-sm border border-[#5A5A40]/5">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-white rounded-full text-[#5A5A40] hover:scale-110 transition-transform shadow-sm border border-[#5A5A40]/5">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-serif font-bold text-[#141414] mb-6">Builder</h4>
            <ul className="space-y-4">
              <li><Link to="/templates" className="text-sm text-[#141414]/60 hover:text-[#5A5A40]">Templates</Link></li>
              <li><Link to="/dashboard" className="text-sm text-[#141414]/60 hover:text-[#5A5A40]">My Resumes</Link></li>
              <li><Link to="/builder" className="text-sm text-[#141414]/60 hover:text-[#5A5A40]">Create New</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif font-bold text-[#141414] mb-6">Resources</h4>
            <ul className="space-y-4">
              <li><Link to="/blog" className="text-sm text-[#141414]/60 hover:text-[#5A5A40]">Career Advice</Link></li>
              <li><Link to="/blog/writing-tips" className="text-sm text-[#141414]/60 hover:text-[#5A5A40]">Resume Tips</Link></li>
              <li><Link to="/templates" className="text-sm text-[#141414]/60 hover:text-[#5A5A40]">Modern Layouts</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif font-bold text-[#141414] mb-6">Stay Updated</h4>
            <p className="text-sm text-[#141414]/60 mb-4">Get career advice delivered to your inbox.</p>
            <div className="relative">
              <input 
                type="email" 
                placeholder="email@example.com"
                className="w-full bg-white border border-[#5A5A40]/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20"
              />
              <button className="absolute right-2 top-2 p-1.5 bg-[#5A5A40] text-white rounded-md hover:bg-[#4A4A30] transition-colors">
                <Mail className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-[#5A5A40]/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-[#141414]/40">
            © {new Date().getFullYear()} EcoResume Builder. All rights reserved. Built with love and sustainability.
          </p>
          <div className="flex gap-8">
            <Link to="/privacy" className="text-xs text-[#141414]/40 hover:text-inherit">Privacy Policy</Link>
            <Link to="/terms" className="text-xs text-[#141414]/40 hover:text-inherit">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
