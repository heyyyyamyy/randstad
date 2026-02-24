/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Mail, Phone, User, Briefcase, GraduationCap, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: "How long does the application process take?",
    answer: "The initial form takes about 10-15 minutes to complete. Once submitted, our recruitment team typically reviews applications within 3-5 business days."
  },
  {
    question: "Can I apply for multiple roles?",
    answer: "Yes, you can apply for multiple roles that match your skillset. However, we recommend focusing on the positions that best align with your experience."
  },
  {
    question: "What happens after I submit my application?",
    answer: "You will receive a confirmation email. If your profile matches the requirements, a recruiter will reach out for an initial screening call."
  },
  {
    question: "Are these scenario questions mandatory?",
    answer: "Yes, scenario-based questions help us understand your problem-solving approach and cultural fit beyond just your technical skills."
  }
];

export default function App() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Send className="w-10 h-10 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4 font-sans tracking-tight">Application Received!</h1>
          <p className="text-slate-600 mb-8">
            Thank you for applying. Our team will review your profile and get back to you shortly.
          </p>
          <button 
            onClick={() => setSubmitted(false)}
            className="px-8 py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
          >
            Back to Form
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      {/* Header Section */}
      <header className="bg-[#0a1a3c] text-white py-16 px-6 md:px-12 lg:px-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between">
          <div className="md:w-1/2 z-10">
            <nav className="flex items-center space-x-2 text-sm opacity-70 mb-8">
              <span>home</span>
              <span>&gt;</span>
              <span>candidates</span>
              <span>&gt;</span>
              <span className="font-semibold">apply now</span>
            </nav>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight">
              looking for a job?
            </h1>
            <p className="text-xl opacity-90 mb-10 max-w-lg leading-relaxed">
              If you're a candidate and would like to find your next career move, fill in the form below and we will get in touch.
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="px-8 py-3 border-2 border-white rounded-sm font-semibold hover:bg-white hover:text-[#0a1a3c] transition-all">
                fill the form
              </button>
              <button className="px-8 py-3 border-2 border-white rounded-sm font-semibold hover:bg-white hover:text-[#0a1a3c] transition-all">
                FAQs for candidates
              </button>
            </div>
          </div>

          <div className="hidden md:block md:w-1/3 relative">
            <div className="w-64 h-64 border-4 border-blue-400/30 rounded-full absolute -top-10 -left-10 animate-pulse"></div>
            <div className="w-80 h-80 border-4 border-blue-400/20 rounded-full absolute -top-20 -left-20"></div>
            <div className="relative z-10 bg-blue-500/20 p-8 rounded-full backdrop-blur-sm border border-white/10">
              <User className="w-32 h-32 text-blue-400" />
            </div>
          </div>
        </div>
      </header>

      {/* Form Section */}
      <main className="max-w-7xl mx-auto py-20 px-6 md:px-12 lg:px-24 grid grid-cols-1 lg:grid-cols-3 gap-16">
        <div className="lg:col-span-1">
          <h2 className="text-3xl font-bold text-slate-900 mb-4 leading-tight">
            I'm a candidate looking for my next role.
          </h2>
          <p className="text-slate-500">
            Please provide your details and answer the scenario questions to help us understand your professional profile better.
          </p>
        </div>

        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Personal Information */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold border-b border-slate-100 pb-2">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">First name</label>
                  <input required type="text" className="w-full p-3 border border-slate-200 rounded-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Last name</label>
                  <input required type="text" className="w-full p-3 border border-slate-200 rounded-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Email address</label>
                  <input required type="email" className="w-full p-3 border border-slate-200 rounded-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Phone number</label>
                  <input required type="tel" className="w-full p-3 border border-slate-200 rounded-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
                </div>
              </div>
            </div>

            {/* Job Preferences */}
            <div className="space-y-6 pt-8">
              <h3 className="text-xl font-semibold border-b border-slate-100 pb-2">Job Preferences</h3>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">What type of job are you looking for?</label>
                <input required placeholder="e.g. Senior Software Engineer" type="text" className="w-full p-3 border border-slate-200 rounded-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Industry</label>
                  <select className="w-full p-3 border border-slate-200 rounded-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                    <option>Please Select</option>
                    <option>Information Technology</option>
                    <option>Finance & Banking</option>
                    <option>Healthcare</option>
                    <option>Manufacturing</option>
                    <option>Retail</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Experience level</label>
                  <select className="w-full p-3 border border-slate-200 rounded-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                    <option>Please Select</option>
                    <option>Entry Level (0-2 years)</option>
                    <option>Mid-Senior (3-7 years)</option>
                    <option>Senior Executive (8+ years)</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Upload Resume/CV</label>
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer">
                  <p className="text-slate-500">Drag and drop your file here, or click to browse</p>
                  <p className="text-xs text-slate-400 mt-2">PDF, DOCX up to 10MB</p>
                </div>
              </div>
            </div>

            {/* Scenario Based Questions */}
            <div className="space-y-8 pt-8">
              <h3 className="text-xl font-semibold border-b border-slate-100 pb-2">Scenario-Based Questions</h3>
              
              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-700 leading-relaxed block">
                  1. Describe a time when you had to manage a conflicting priority with a tight deadline. How did you handle it?
                </label>
                <textarea required rows={4} className="w-full p-3 border border-slate-200 rounded-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none" placeholder="Your answer..."></textarea>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-700 leading-relaxed block">
                  2. If you were leading a team and a key member was consistently underperforming, what steps would you take to address the situation?
                </label>
                <textarea required rows={4} className="w-full p-3 border border-slate-200 rounded-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none" placeholder="Your answer..."></textarea>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-700 leading-relaxed block">
                  3. How do you handle receiving critical feedback from a supervisor or peer that you initially disagree with?
                </label>
                <textarea required rows={4} className="w-full p-3 border border-slate-200 rounded-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none" placeholder="Your answer..."></textarea>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-700 leading-relaxed block">
                  4. Imagine a scenario where a client is unhappy with a project outcome that was technically correct but didn't meet their expectations. How do you resolve this?
                </label>
                <textarea required rows={4} className="w-full p-3 border border-slate-200 rounded-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none" placeholder="Your answer..."></textarea>
              </div>
            </div>

            <div className="pt-10">
              <label className="flex items-start space-x-3 cursor-pointer group">
                <input required type="checkbox" className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm text-slate-600 leading-relaxed">
                  Note: By applying here you provide consent to share your personal data with our recruitment team. The personal data would be processed for employment purposes and would be within our data protection notice. Read our <span className="text-blue-600 underline">Privacy Statement</span> and <span className="text-blue-600 underline">Website Terms and Conditions</span> for more information.
                </span>
              </label>
            </div>

            <button type="submit" className="w-full md:w-auto px-12 py-4 bg-blue-600 text-white font-bold rounded-sm hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
              Submit Application
            </button>
          </form>
        </div>
      </main>

      {/* FAQ Section */}
      <section className="bg-blue-600 text-white py-20 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-1">
            <h2 className="text-4xl font-bold mb-4">frequently asked questions by candidates.</h2>
          </div>
          <div className="lg:col-span-2 space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="border-b border-white/20 pb-4">
                <button 
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full flex items-center justify-between text-left py-4 hover:opacity-80 transition-opacity"
                >
                  <span className="text-xl font-medium">{faq.question}</span>
                  {openFaq === index ? <ChevronUp /> : <ChevronDown />}
                </button>
                <AnimatePresence>
                  {openFaq === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="pb-4 text-white/80 leading-relaxed">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0a1a3c] text-white/60 py-12 px-6 md:px-12 lg:px-24 text-xs">
        <div className="max-w-7xl mx-auto space-y-8">
          <p>registered office: Talent Solutions India Private Limited, CIN U74210TN1992PTC023097, Old No. 5 & 5A, New No. 9, Pycrofts Garden Road, Nungambakkam, Chennai, TN - 600 006</p>
          <div className="flex items-center space-x-4">
            <span className="font-bold text-white uppercase tracking-widest">TALENT PORTAL</span>
            <span className="h-4 w-px bg-white/20"></span>
            <span>HUMAN FORWARD and SHAPING THE WORLD OF WORK are registered trademarks</span>
          </div>
          <div className="space-y-4 max-w-4xl">
            <p>EEO Statement: We are an Equal Employment Opportunity Employer. All qualified applicants receive consideration for employment without regard to race, color, religion, sex, sexual orientation, gender identity or expression, appearance, national origin, age, marital status, veteran status, or disability status, or any other characteristics. <span className="text-white underline cursor-pointer">click here</span></p>
          </div>
        </div>
      </footer>
    </div>
  );
}
