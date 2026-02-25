/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useRef } from 'react';
import { ChevronDown, ChevronUp, Mail, Phone, User, Briefcase, GraduationCap, Send, Upload, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FAQItem {
  question: string;
  answer: string;
}

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  jobType: string;
  industry: string;
  experienceLevel: string;
  scenario1: string;
  scenario2: string;
  scenario3: string;
  scenario4: string;
  consent: boolean;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  jobType?: string;
  industry?: string;
  experienceLevel?: string;
  scenario1?: string;
  scenario2?: string;
  scenario3?: string;
  scenario4?: string;
  consent?: string;
  resume?: string;
}

interface FileData {
  name: string;
  type: string;
  base64: string;
}

const INITIAL_FORM_STATE: FormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  jobType: '',
  industry: '',
  experienceLevel: '',
  scenario1: '',
  scenario2: '',
  scenario3: '',
  scenario4: '',
  consent: false,
};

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

// Google Apps Script Web App URL - Replace with your actual URL
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxa1B5GyK6THqGipRTSL78aQH63NdVqmDkip2rS_NBRQ2YDniTdqe0JKIOvG9-bBn-Q/exec";

// Validation patterns and rules
const VALIDATION = {
  name: {
    pattern: /^[A-Za-z\s'-]{2,50}$/,
    message: 'Must be 2-50 characters, letters only'
  },
  email: {
    pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    message: 'Please enter a valid email address'
  },
  phone: {
    pattern: /^[\d\s\-+()]{10,20}$/,
    message: 'Please enter a valid phone number (10-20 digits)'
  },
  jobType: {
    minLength: 3,
    maxLength: 100,
    message: 'Job type must be 3-100 characters'
  },
  scenario: {
    minLength: 20,
    maxLength: 2000,
    message: 'Answer must be between 20 and 2000 characters'
  }
};

export default function App() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [resumeFile, setResumeFile] = useState<FileData | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Validate a single field
  const validateField = (name: keyof FormData | 'resume', value: string | boolean | FileData | null): string | undefined => {
    switch (name) {
      case 'firstName':
      case 'lastName':
        if (!value || (typeof value === 'string' && !value.trim())) return 'This field is required';
        if (typeof value === 'string' && !VALIDATION.name.pattern.test(value.trim())) {
          return VALIDATION.name.message;
        }
        return undefined;

      case 'email':
        if (!value || (typeof value === 'string' && !value.trim())) return 'Email is required';
        if (typeof value === 'string' && !VALIDATION.email.pattern.test(value.trim())) {
          return VALIDATION.email.message;
        }
        return undefined;

      case 'phone':
        if (!value || (typeof value === 'string' && !value.trim())) return 'Phone number is required';
        if (typeof value === 'string') {
          const digitsOnly = value.replace(/\D/g, '');
          if (digitsOnly.length < 10) return 'Phone number must have at least 10 digits';
          if (!VALIDATION.phone.pattern.test(value.trim())) {
            return VALIDATION.phone.message;
          }
        }
        return undefined;

      case 'jobType':
        if (!value || (typeof value === 'string' && !value.trim())) return 'Job type is required';
        if (typeof value === 'string') {
          if (value.trim().length < VALIDATION.jobType.minLength) return VALIDATION.jobType.message;
          if (value.trim().length > VALIDATION.jobType.maxLength) return VALIDATION.jobType.message;
        }
        return undefined;

      case 'industry':
        if (!value || (typeof value === 'string' && !value.trim())) return 'Please select an industry';
        return undefined;

      case 'experienceLevel':
        if (!value || (typeof value === 'string' && !value.trim())) return 'Please select an experience level';
        return undefined;

      case 'scenario1':
      case 'scenario2':
      case 'scenario3':
      case 'scenario4':
        if (!value || (typeof value === 'string' && !value.trim())) return 'This field is required';
        if (typeof value === 'string') {
          if (value.trim().length < VALIDATION.scenario.minLength) {
            return `Answer must be at least ${VALIDATION.scenario.minLength} characters`;
          }
          if (value.trim().length > VALIDATION.scenario.maxLength) {
            return `Answer must not exceed ${VALIDATION.scenario.maxLength} characters`;
          }
        }
        return undefined;

      case 'consent':
        if (value !== true) return 'You must agree to the privacy statement to continue';
        return undefined;

      case 'resume':
        if (!value) return 'Please upload your resume/CV';
        return undefined;

      default:
        return undefined;
    }
  };

  // Validate all fields
  const validateAllFields = (): boolean => {
    const newErrors: FormErrors = {};
    
    (Object.keys(formData) as Array<keyof FormData>).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });

    const resumeError = validateField('resume', resumeFile);
    if (resumeError) newErrors.resume = resumeError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const fieldName = name as keyof FormData;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [fieldName]: checked }));
      // Validate immediately for checkbox
      const error = validateField(fieldName, checked);
      setErrors(prev => ({ ...prev, [fieldName]: error }));
    } else {
      setFormData(prev => ({ ...prev, [fieldName]: value }));
      // Validate if field has been touched
      if (touched[fieldName]) {
        const error = validateField(fieldName, value);
        setErrors(prev => ({ ...prev, [fieldName]: error }));
      }
    }
  }, [touched]);

  const handleBlur = useCallback((e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const fieldName = name as keyof FormData;
    
    setTouched(prev => ({ ...prev, [fieldName]: true }));
    
    const fieldValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    const error = validateField(fieldName, fieldValue);
    setErrors(prev => ({ ...prev, [fieldName]: error }));
  }, []);

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result as string;
        // Remove the data URL prefix (e.g., "data:application/pdf;base64,")
        const base64 = base64String.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
    });
  };

  const handleFileSelect = async (file: File) => {
    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      setErrors(prev => ({ ...prev, resume: 'Please upload a PDF or Word document (PDF, DOC, DOCX)' }));
      return;
    }
    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, resume: 'File size must be less than 10MB' }));
      return;
    }

    try {
      const base64 = await convertFileToBase64(file);
      setResumeFile({
        name: file.name,
        type: file.type,
        base64: base64
      });
      // Clear resume error on successful upload
      setErrors(prev => ({ ...prev, resume: undefined }));
    } catch (error) {
      console.error('Error converting file:', error);
      setErrors(prev => ({ ...prev, resume: 'Error processing file. Please try again.' }));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const removeFile = () => {
    setResumeFile(null);
    setErrors(prev => ({ ...prev, resume: 'Please upload your resume/CV' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Mark all fields as touched
    const allTouched: Record<string, boolean> = {};
    (Object.keys(formData) as Array<keyof FormData>).forEach(key => {
      allTouched[key] = true;
    });
    allTouched['resume'] = true;
    setTouched(allTouched);

    // Validate all fields
    if (!validateAllFields()) {
      // Scroll to first error
      const firstError = document.querySelector('[data-error="true"]');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        resume: resumeFile,
        submittedAt: new Date().toISOString(),
      };

      const res = await fetch(
        GOOGLE_SCRIPT_URL,
        {
          method: "POST",
          headers: {
            // IMPORTANT: Apps Script works best with text/plain
            "Content-Type": "text/plain;charset=utf-8",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await res.json();
      console.log("Apps Script response:", result);

      if (result.status === "success") {
        setSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        throw new Error(result.message || "Submission failed");
      }
    } catch (err) {
      console.error(err);
      alert("Submission failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM_STATE);
    setResumeFile(null);
    setErrors({});
    setTouched({});
    setSubmitted(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Helper to get input className based on error state
  const getInputClassName = (fieldName: keyof FormErrors) => {
    const baseClass = "w-full p-3 border rounded-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all";
    const errorClass = errors[fieldName] && touched[fieldName] 
      ? "border-red-500 bg-red-50" 
      : "border-slate-200";
    return `${baseClass} ${errorClass}`;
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
            onClick={resetForm}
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
                <div className="space-y-2" data-error={errors.firstName && touched.firstName ? "true" : undefined}>
                  <label className="text-sm font-medium text-slate-700">First name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClassName('firstName')}
                    placeholder="Enter your first name"
                  />
                  {errors.firstName && touched.firstName && (
                    <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>
                  )}
                </div>
                <div className="space-y-2" data-error={errors.lastName && touched.lastName ? "true" : undefined}>
                  <label className="text-sm font-medium text-slate-700">Last name *</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClassName('lastName')}
                    placeholder="Enter your last name"
                  />
                  {errors.lastName && touched.lastName && (
                    <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2" data-error={errors.email && touched.email ? "true" : undefined}>
                  <label className="text-sm font-medium text-slate-700">Email address *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClassName('email')}
                    placeholder="example@email.com"
                  />
                  {errors.email && touched.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                  )}
                </div>
                <div className="space-y-2" data-error={errors.phone && touched.phone ? "true" : undefined}>
                  <label className="text-sm font-medium text-slate-700">Phone number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClassName('phone')}
                    placeholder="+1 (555) 123-4567"
                  />
                  {errors.phone && touched.phone && (
                    <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Job Preferences */}
            <div className="space-y-6 pt-8">
              <h3 className="text-xl font-semibold border-b border-slate-100 pb-2">Job Preferences</h3>
              <div className="space-y-2" data-error={errors.jobType && touched.jobType ? "true" : undefined}>
                <label className="text-sm font-medium text-slate-700">What type of job are you looking for? *</label>
                <input
                  placeholder="e.g. Senior Software Engineer"
                  type="text"
                  name="jobType"
                  value={formData.jobType}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClassName('jobType')}
                />
                {errors.jobType && touched.jobType && (
                  <p className="text-red-500 text-xs mt-1">{errors.jobType}</p>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2" data-error={errors.industry && touched.industry ? "true" : undefined}>
                  <label className="text-sm font-medium text-slate-700">Industry *</label>
                  <select
                    name="industry"
                    value={formData.industry}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClassName('industry')}
                  >
                    <option value="">Select Industry(s)</option>
                    <option value="Agriculture, Dairy, Agro Based Industries, Fishing, Forestry">Agriculture, Dairy, Agro Based Industries, Fishing, Forestry</option>
                    <option value="BPOs, KPOs, LPOs, ITES, Transcription">BPOs, KPOs, LPOs, ITES, Transcription</option>
                    <option value="Banking, Financial Services & Insurance">Banking, Financial Services & Insurance</option>
                    <option value="Cement, Building Materials & Construction Equipment">Cement, Building Materials & Construction Equipment</option>
                    <option value="Chemicals, Paints & Fertilizers">Chemicals, Paints & Fertilizers</option>
                    <option value="Construction, Interiors & Real Estate Services">Construction, Interiors & Real Estate Services</option>
                    <option value="Consultancy Services">Consultancy Services</option>
                    <option value="Consumer Goods - Durables">Consumer Goods - Durables</option>
                    <option value="Consumer Goods - FMCG">Consumer Goods - FMCG</option>
                    <option value="Defence, Law Enforcement">Defence, Law Enforcement</option>
                    <option value="Distributors, Wholesale">Distributors, Wholesale</option>
                    <option value="Education, Training Institutes & Academic Research">Education, Training Institutes & Academic Research</option>
                    <option value="Exporters, Importers">Exporters, Importers</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Healthcare Services">Healthcare Services</option>
                    <option value="Heavy Machinery/Capital Goods & Industrial Supplies">Heavy Machinery/Capital Goods & Industrial Supplies</option>
                    <option value="Hospitality & Tourism">Hospitality & Tourism</option>
                    <option value="Infrastructure Development (Airports, Ports, SEZs, Roads, Rail etc)">Infrastructure Development (Airports, Ports, SEZs, Roads, Rail etc)</option>
                    <option value="Legal/Law">Legal/Law</option>
                    <option value="Media, Entertainment, Advertising & Related Services">Media, Entertainment, Advertising & Related Services</option>
                    <option value="Mining, Minerals, Metals">Mining, Minerals, Metals</option>
                    <option value="NGOs, Development Agencies">NGOs, Development Agencies</option>
                    <option value="Oil, Gas & Power">Oil, Gas & Power</option>
                    <option value="Other Manufacturing/Production">Other Manufacturing/Production</option>
                    <option value="Other Services">Other Services</option>
                    <option value="Packaging">Packaging</option>
                    <option value="Retail, Shops, Malls">Retail, Shops, Malls</option>
                    <option value="Technology - IT, Telecom, Semiconductors">Technology - IT, Telecom, Semiconductors</option>
                    <option value="Textiles, Fashion, Accessories Manufacturing">Textiles, Fashion, Accessories Manufacturing</option>
                    <option value="Transportation Equipment">Transportation Equipment</option>
                    <option value="Transportation Services">Transportation Services</option>
                    <option value="Travel Services">Travel Services</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.industry && touched.industry && (
                    <p className="text-red-500 text-xs mt-1">{errors.industry}</p>
                  )}
                </div>
                <div className="space-y-2" data-error={errors.experienceLevel && touched.experienceLevel ? "true" : undefined}>
                  <label className="text-sm font-medium text-slate-700">Experience level *</label>
                  <select
                    name="experienceLevel"
                    value={formData.experienceLevel}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClassName('experienceLevel')}
                  >
                    <option value="">Please Select</option>
                    <option value="Entry Level (0-2 years)">Entry Level (0-2 years)</option>
                    <option value="Mid-Senior (3-7 years)">Mid-Senior (3-7 years)</option>
                    <option value="Senior Executive (8+ years)">Senior Executive (8+ years)</option>
                  </select>
                  {errors.experienceLevel && touched.experienceLevel && (
                    <p className="text-red-500 text-xs mt-1">{errors.experienceLevel}</p>
                  )}
                </div>
              </div>

              {/* Resume Upload */}
              <div className="space-y-2" data-error={errors.resume ? "true" : undefined}>
                <label className="text-sm font-medium text-slate-700">Upload Resume/CV *</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                {!resumeFile ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${isDragging
                      ? 'border-blue-500 bg-blue-50'
                      : errors.resume 
                        ? 'border-red-500 bg-red-50 hover:border-red-400'
                        : 'border-slate-200 hover:border-blue-400'
                      }`}
                  >
                    <Upload className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                    <p className="text-slate-500">Drag and drop your file here, or click to browse</p>
                    <p className="text-xs text-slate-400 mt-2">PDF, DOCX up to 10MB</p>
                    {errors.resume && (
                      <p className="text-red-500 text-xs mt-2">{errors.resume}</p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Briefcase className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{resumeFile.name}</p>
                        <p className="text-xs text-slate-500">
                          {resumeFile.type.includes('pdf') ? 'PDF' : 'Word'} Document
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeFile}
                      className="p-2 hover:bg-blue-100 rounded-full transition-colors"
                    >
                      <X className="w-5 h-5 text-slate-500" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Scenario Based Questions */}
            <div className="space-y-8 pt-8">
              <h3 className="text-xl font-semibold border-b border-slate-100 pb-2">Scenario-Based Questions</h3>

              <div className="space-y-3" data-error={errors.scenario1 && touched.scenario1 ? "true" : undefined}>
                <label className="text-sm font-medium text-slate-700 leading-relaxed block">
                  1. Describe a time when you had to manage a conflicting priority with a tight deadline. How did you handle it? *
                </label>
                <textarea
                  rows={4}
                  name="scenario1"
                  value={formData.scenario1}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClassName('scenario1')}
                  placeholder="Your answer (minimum 20 characters)..."
                ></textarea>
                <div className="flex justify-between">
                  {errors.scenario1 && touched.scenario1 && (
                    <p className="text-red-500 text-xs">{errors.scenario1}</p>
                  )}
                  <p className={`text-xs ml-auto ${formData.scenario1.length < 20 ? 'text-slate-400' : 'text-green-600'}`}>
                    {formData.scenario1.length} / 2000 characters
                  </p>
                </div>
              </div>

              <div className="space-y-3" data-error={errors.scenario2 && touched.scenario2 ? "true" : undefined}>
                <label className="text-sm font-medium text-slate-700 leading-relaxed block">
                  2. If you were leading a team and a key member was consistently underperforming, what steps would you take to address the situation? *
                </label>
                <textarea
                  rows={4}
                  name="scenario2"
                  value={formData.scenario2}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClassName('scenario2')}
                  placeholder="Your answer (minimum 20 characters)..."
                ></textarea>
                <div className="flex justify-between">
                  {errors.scenario2 && touched.scenario2 && (
                    <p className="text-red-500 text-xs">{errors.scenario2}</p>
                  )}
                  <p className={`text-xs ml-auto ${formData.scenario2.length < 20 ? 'text-slate-400' : 'text-green-600'}`}>
                    {formData.scenario2.length} / 2000 characters
                  </p>
                </div>
              </div>

              <div className="space-y-3" data-error={errors.scenario3 && touched.scenario3 ? "true" : undefined}>
                <label className="text-sm font-medium text-slate-700 leading-relaxed block">
                  3. How do you handle receiving critical feedback from a supervisor or peer that you initially disagree with? *
                </label>
                <textarea
                  rows={4}
                  name="scenario3"
                  value={formData.scenario3}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClassName('scenario3')}
                  placeholder="Your answer (minimum 20 characters)..."
                ></textarea>
                <div className="flex justify-between">
                  {errors.scenario3 && touched.scenario3 && (
                    <p className="text-red-500 text-xs">{errors.scenario3}</p>
                  )}
                  <p className={`text-xs ml-auto ${formData.scenario3.length < 20 ? 'text-slate-400' : 'text-green-600'}`}>
                    {formData.scenario3.length} / 2000 characters
                  </p>
                </div>
              </div>

              <div className="space-y-3" data-error={errors.scenario4 && touched.scenario4 ? "true" : undefined}>
                <label className="text-sm font-medium text-slate-700 leading-relaxed block">
                  4. Imagine a scenario where a client is unhappy with a project outcome that was technically correct but didn't meet their expectations. How do you resolve this? *
                </label>
                <textarea
                  rows={4}
                  name="scenario4"
                  value={formData.scenario4}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={getInputClassName('scenario4')}
                  placeholder="Your answer (minimum 20 characters)..."
                ></textarea>
                <div className="flex justify-between">
                  {errors.scenario4 && touched.scenario4 && (
                    <p className="text-red-500 text-xs">{errors.scenario4}</p>
                  )}
                  <p className={`text-xs ml-auto ${formData.scenario4.length < 20 ? 'text-slate-400' : 'text-green-600'}`}>
                    {formData.scenario4.length} / 2000 characters
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-10" data-error={errors.consent && touched.consent ? "true" : undefined}>
              <label className="flex items-start space-x-3 cursor-pointer group">
                <input
                  type="checkbox"
                  name="consent"
                  checked={formData.consent}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={`mt-1 w-5 h-5 rounded border text-blue-600 focus:ring-blue-500 ${errors.consent && touched.consent ? 'border-red-500' : 'border-slate-300'}`}
                />
                <span className={`text-sm leading-relaxed ${errors.consent && touched.consent ? 'text-red-600' : 'text-slate-600'}`}>
                  Note: By applying here you provide consent to share your personal data with our recruitment team. The personal data would be processed for employment purposes and would be within our data protection notice. Read our <span className="text-blue-600 underline">Privacy Statement</span> and <span className="text-blue-600 underline">Website Terms and Conditions</span> for more information. *
                </span>
              </label>
              {errors.consent && touched.consent && (
                <p className="text-red-500 text-xs mt-2 ml-8">{errors.consent}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full md:w-auto px-12 py-4 bg-blue-600 text-white font-bold rounded-sm transition-colors shadow-lg shadow-blue-200 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700'
                }`}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Application'}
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
            <span className="font-bold text-white uppercase tracking-widest">RANDSTAD</span>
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
