'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { submission, payment, auth } from '@/lib/api';
import { isStudent } from '@/lib/auth';
import { upload } from '@vercel/blob/client';
import {
  Save, Send, FileText, Video, AlertCircle, CheckCircle, ArrowLeft, ArrowRight,
  Users, Target, HelpCircle, Lightbulb, Globe, Wallet, Brain, Paperclip, Plus, X,
} from 'lucide-react';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

// ── Titan theme field helpers (match the student dashboard) ──
const fieldLabel = 'block text-[12px] font-bold uppercase tracking-wide text-[#0E2A1B] mb-2';
const fieldBase = 'w-full px-4 py-2.5 bg-[#FAFAF6] border text-sm text-[#0E2A1B] placeholder:text-[#9A9E96] focus:outline-none focus:bg-white focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/15 transition';
const inputCls = (err) => `${fieldBase} ${err ? 'border-[#C0493B]' : 'border-[#E7E3D6]'}`;
const errText = 'text-[#C0493B] text-xs mt-1.5 font-medium';
const counterCls = 'text-[#B8952E] font-bold ml-2';

const CUT_SM = { clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)' };
const CUT_MD = { clipPath: 'polygon(11px 0, 100% 0, 100% calc(100% - 11px), calc(100% - 11px) 100%, 0 100%, 0 11px)' };

function SectionHeader({ Icon, title }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="hex w-10 h-10 bg-[#EAF0EA] flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-[#1E5233]" />
      </div>
      <h3 className="text-[#0E2A1B] text-xl font-extrabold leading-tight disp">{title}</h3>
    </div>
  );
}

export default function IdeaSubmissionPage() {
  const router = useRouter();
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [eligible, setEligible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);

  const [formData, setFormData] = useState({
    // Participant Details
    teamMembers: [{ name: '', email: '', role: '' }],

    // Project Overview
    projectTitle: '',
    category: '',
    elevatorPitch: '',

    // Problem Statement
    problemStatement: '',
    existingSolutions: '',

    // Solution Overview
    solutionOverview: '',
    prototypeDescription: '',

    // Market & Impact
    userTypes: '',
    reachStrategy: '',
    impactDescription: '',

    // Business Model
    businessModel: '',
    biggestCosts: ['', ''],

    // Think Like a Titan
    teamSkills: '',
    wantToLearn: '',
    improvementPlan: '',

    // Additional Info
    inspiration: '',
    previousWork: '',
  });

  const [files, setFiles] = useState({
    pdfFile: null,
    videoFile: null,
  });

  const [errors, setErrors] = useState({});

  const sections = [
    { id: 0, title: 'Participant Details', Icon: Users },
    { id: 1, title: 'Project Overview', Icon: Target },
    { id: 2, title: 'Problem Statement', Icon: HelpCircle },
    { id: 3, title: 'Solution Overview', Icon: Lightbulb },
    { id: 4, title: 'Market & Impact', Icon: Globe },
    { id: 5, title: 'Business Model', Icon: Wallet },
    { id: 6, title: 'Think Like a Titan', Icon: Brain },
    { id: 7, title: 'Additional Info', Icon: FileText },
    { id: 8, title: 'File Uploads', Icon: Paperclip },
  ];

  useEffect(() => {
    if (!isStudent()) {
      router.push('/login');
      return;
    }

    checkAccess();
  }, [router]);

  const checkAccess = async () => {
    try {
      const [paymentData, profile] = await Promise.all([
        payment.getPaymentStatus(),
        auth.getProfile(),
      ]);

      setPaymentStatus(paymentData);

      if (!paymentData.isPaid) {
        alert('Please complete payment before submitting your idea.');
        router.push('/student/dashboard');
        return;
      }

      // Check module completion using dedicated endpoint for accurate check
      try {
        const completionStatus = await auth.checkCompletionStatus();
        //console.log('📊 Submission Page - Completion Status:', completionStatus);

        if (!completionStatus.canSubmit) {
          const incompleteDetails = completionStatus.details
            .filter(d => !d.isComplete)
            .map(d => {
              const title = d.moduleTitle || 'Unknown Module';
              const completed = d.completedChapters ?? 0;
              const total = d.totalChapters ?? 0;
              const percent = d.completionPercentage ?? 0;
              return `• ${title}: ${completed}/${total} chapters (${percent}%)`;
            })
            .join('\n');

        //console.log('Incomplete modules details:', completionStatus.details.filter(d => !d.isComplete));

          alert(`Complete at least one learning module before accessing the final submission form.\n\nIncomplete modules:\n${incompleteDetails || 'Unable to load module details'}`);
          router.push('/student/dashboard');
          return;
        }
      } catch (error) {
        console.error('Failed to check completion status:', error);
        // Fallback to old check
        const modulesProgress = profile?.modulesProgress || [];
        const hasModules = modulesProgress.length > 0;
        const canSubmit = hasModules && modulesProgress.some((m) => (m.completionPercentage || 0) >= 100);

        if (!canSubmit) {
          alert('Complete at least one learning module before accessing the final submission form.');
          router.push('/student/dashboard');
          return;
        }
      }

      setEligible(true);

      // Load existing draft/submission if any
      try {
        const existingSubmission = await submission.get();
        if (existingSubmission) {
          if (existingSubmission.submissionStatus === 'submitted') {
            alert('You have already submitted your idea. You cannot edit the submission again.');
            router.push('/student/dashboard');
            return;
          }
          setFormData((prev) => ({ ...prev, ...existingSubmission }));
        }
      } catch (error) {
        // No existing submission, that's fine
      }
    } catch (error) {
      console.error('Failed to check access:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleTeamMemberChange = (index, field, value) => {
    const newTeamMembers = [...formData.teamMembers];
    newTeamMembers[index] = { ...newTeamMembers[index], [field]: value };
    setFormData(prev => ({ ...prev, teamMembers: newTeamMembers }));
  };

  const addTeamMember = () => {
    if (formData.teamMembers.length < 3) {
      setFormData(prev => ({
        ...prev,
        teamMembers: [...prev.teamMembers, { name: '', email: '', role: '' }]
      }));
    }
  };

  const removeTeamMember = (index) => {
    if (formData.teamMembers.length > 1) {
      const newTeamMembers = formData.teamMembers.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, teamMembers: newTeamMembers }));
    }
  };

  const handleFileChange = (field, file) => {
    setFiles(prev => ({ ...prev, [field]: file }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const saveDraft = async () => {
    setSaving(true);
    try {
      await submission.saveDraft(formData);
      alert('✅ Draft saved successfully!');
    } catch (error) {
      console.error('Failed to save draft:', error);
      alert('❌ Failed to save draft');
    } finally {
      setSaving(false);
    }
  };

  const fieldToSection = {
    projectTitle: 1,
    category: 1,
    elevatorPitch: 1,
    problemStatement: 2,
    solutionOverview: 3,
    inspiration: 7,
    pdfFile: 8,
    videoFile: 8,
  };

  const getValidationErrors = () => {
    const e = {};

    if (!formData.projectTitle?.trim()) e.projectTitle = 'Project title is required';
    if (!formData.category) e.category = 'Category is required';
    if (!formData.elevatorPitch?.trim()) e.elevatorPitch = 'Elevator pitch is required';
    else if (formData.elevatorPitch.trim().split(/\s+/).length > 100) e.elevatorPitch = 'Elevator pitch must be 100 words or less';
    if (!formData.problemStatement?.trim()) e.problemStatement = 'Problem statement is required';
    else if (formData.problemStatement.trim().split(/\s+/).length > 150) e.problemStatement = 'Problem statement must be 150 words or less';
    if (!formData.solutionOverview?.trim()) e.solutionOverview = 'Solution overview is required';
    else if (formData.solutionOverview.trim().split(/\s+/).length > 200) e.solutionOverview = 'Solution overview must be 200 words or less';
    if (formData.inspiration && formData.inspiration.trim().split(/\s+/).length > 50) e.inspiration = 'Inspiration must be 50 words or less';

    if (!files.pdfFile && !formData.pdfFile) e.pdfFile = 'PDF file is required';
    else if (files.pdfFile && files.pdfFile.size > 10 * 1024 * 1024) e.pdfFile = 'PDF file must be less than 10MB';
    if (files.videoFile && files.videoFile.size > 100 * 1024 * 1024) e.videoFile = 'Video file must be less than 100MB';

    return e;
  };

  const getSectionErrors = () => {
    const sectionErrors = {};
    for (const [field, section] of Object.entries(fieldToSection)) {
      if (errors[field]) {
        if (!sectionErrors[section]) sectionErrors[section] = [];
        sectionErrors[section].push(errors[field]);
      }
    }
    return sectionErrors;
  };

  const handleSubmit = async () => {
    const validationErrors = getValidationErrors();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorField = Object.keys(validationErrors)[0];
      if (fieldToSection[firstErrorField] !== undefined) {
        setCurrentSection(fieldToSection[firstErrorField]);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      // Create JSON payload instead of FormData
      const submitData = { ...formData };

      // Upload PDF directly from browser to Vercel S3
      if (files.pdfFile) {
        const result = await upload(`submission-${Date.now()}-${files.pdfFile.name}`, files.pdfFile, {
          access: 'public',
          handleUploadUrl: '/api/upload',
        });
        submitData.pdfFile = result.url;
      }

      // Upload Video directly from browser to Vercel S3
      if (files.videoFile) {
        const result = await upload(`submission-video-${Date.now()}-${files.videoFile.name}`, files.videoFile, {
          access: 'public',
          handleUploadUrl: '/api/upload',
        });
        submitData.videoFile = result.url;
      }

      await submission.submit(submitData);
      alert('🎉 Idea submitted successfully!');
      router.push('/student/dashboard');
    } catch (error) {
      console.error('❌ Failed to submit idea:', error);
      console.error('Error details:', {
        message: error.message,
        error: error.error,
        status: error.response?.status,
        data: error.response?.data
      });
      alert('❌ Failed to submit idea: ' + (error.error || error.message || 'Unknown error'));
    } finally {
      setSubmitting(false);
    }
  };

  const renderFields = () => {
    switch (currentSection) {
      case 0: // Participant Details
        return (
          <div className="space-y-5">
            <div>
              <label className={fieldLabel}>Team Members (max 3)</label>
              {formData.teamMembers.map((member, index) => (
                <div key={index} className="bg-[#FAFAF6] border border-[#E7E3D6] cut-card p-4 mb-4">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <span className="hex w-6 h-6 bg-[#EAF0EA] flex items-center justify-center text-[11px] font-extrabold text-[#1E5233] disp">
                        {index + 1}
                      </span>
                      <h4 className="font-bold text-sm text-[#0E2A1B]">Team Member {index + 1}</h4>
                    </div>
                    {index > 0 && (
                      <button
                        onClick={() => removeTeamMember(index)}
                        className="text-[#C0493B] hover:text-[#9B372C] text-xs font-bold flex items-center gap-1 transition"
                      >
                        <X className="w-3.5 h-3.5" /> Remove
                      </button>
                    )}
                  </div>
                  <div className="grid md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={member.name}
                      onChange={(e) => handleTeamMemberChange(index, 'name', e.target.value)}
                      className={inputCls(false)}
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={member.email}
                      onChange={(e) => handleTeamMemberChange(index, 'email', e.target.value)}
                      className={inputCls(false)}
                    />
                    <input
                      type="text"
                      placeholder="Role"
                      value={member.role}
                      onChange={(e) => handleTeamMemberChange(index, 'role', e.target.value)}
                      className={inputCls(false)}
                    />
                  </div>
                </div>
              ))}

              {formData.teamMembers.length < 3 && (
                <button
                  onClick={addTeamMember}
                  className="flex items-center gap-1.5 text-[#1E5233] hover:text-[#0E2A1B] text-sm font-bold transition"
                >
                  <Plus className="w-4 h-4" /> Add Team Member
                </button>
              )}
            </div>
          </div>
        );

      case 1: // Project Overview
        return (
          <div className="space-y-5">
            <div>
              <label className={fieldLabel}>Project Title *</label>
              <input
                type="text"
                value={formData.projectTitle}
                onChange={(e) => handleInputChange('projectTitle', e.target.value)}
                className={inputCls(errors.projectTitle)}
                placeholder="Enter your project title"
              />
              {errors.projectTitle && <p className={errText}>{errors.projectTitle}</p>}
            </div>

            <div>
              <label className={fieldLabel}>Category *</label>
              <select
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className={inputCls(errors.category)}
              >
                <option value="">Select a category</option>
                <option value="Sustainability & Climate Action">Sustainability & Climate Action</option>
                <option value="Technology & AI Innovation">Technology & AI Innovation</option>
                <option value="Social Impact & Equity">Social Impact & Equity</option>
                <option value="Health & Wellbeing">Health & Wellbeing</option>
                <option value="Education & Workforce Development">Education & Workforce Development</option>
                <option value="Others">Others</option>
              </select>
              {errors.category && <p className={errText}>{errors.category}</p>}
            </div>

            <div>
              <label className={fieldLabel}>
                Elevator Pitch * (Max 100 words)
                <span className={counterCls}>
                  {formData.elevatorPitch ? formData.elevatorPitch.split(' ').length : 0}/100 words
                </span>
              </label>
              <textarea
                value={formData.elevatorPitch}
                onChange={(e) => handleInputChange('elevatorPitch', e.target.value)}
                className={`${inputCls(errors.elevatorPitch)} h-24`}
                placeholder="Describe your project in a compelling elevator pitch"
              />
              {errors.elevatorPitch && <p className={errText}>{errors.elevatorPitch}</p>}
            </div>
          </div>
        );

      case 2: // Problem Statement
        return (
          <div className="space-y-5">
            <div>
              <label className={fieldLabel}>
                What problem are you solving? * (Max 150 words)
                <span className={counterCls}>
                  {formData.problemStatement ? formData.problemStatement.split(' ').length : 0}/150 words
                </span>
              </label>
              <textarea
                value={formData.problemStatement}
                onChange={(e) => handleInputChange('problemStatement', e.target.value)}
                className={`${inputCls(errors.problemStatement)} h-32`}
                placeholder="Clearly describe the problem you're addressing"
              />
              {errors.problemStatement && <p className={errText}>{errors.problemStatement}</p>}
            </div>

            <div>
              <label className={fieldLabel}>Existing Solutions &amp; Gaps</label>
              <textarea
                value={formData.existingSolutions}
                onChange={(e) => handleInputChange('existingSolutions', e.target.value)}
                className={`${inputCls(false)} h-24`}
                placeholder="What solutions already exist and what gaps do they have?"
              />
            </div>
          </div>
        );

      case 3: // Solution Overview
        return (
          <div className="space-y-5">
            <div>
              <label className={fieldLabel}>
                Your Innovation * (Max 200 words)
                <span className={counterCls}>
                  {formData.solutionOverview ? formData.solutionOverview.split(' ').length : 0}/200 words
                </span>
              </label>
              <textarea
                value={formData.solutionOverview}
                onChange={(e) => handleInputChange('solutionOverview', e.target.value)}
                className={`${inputCls(errors.solutionOverview)} h-32`}
                placeholder="Describe your innovative solution"
              />
              {errors.solutionOverview && <p className={errText}>{errors.solutionOverview}</p>}
            </div>

            <div>
              <label className={fieldLabel}>Prototype / Proof of Concept (If Applicable)</label>
              <textarea
                value={formData.prototypeDescription}
                onChange={(e) => handleInputChange('prototypeDescription', e.target.value)}
                className={`${inputCls(false)} h-24`}
                placeholder="Describe any prototypes or proof of concept you've developed"
              />
            </div>
          </div>
        );

      // Market & Impact
      case 4:
        return (
          <div className="space-y-5">
            <div>
              <label className={fieldLabel}>Who are your target users or beneficiaries?</label>
              <textarea
                value={formData.userTypes}
                onChange={(e) => handleInputChange('userTypes', e.target.value)}
                className={`${inputCls(false)} h-24`}
                placeholder="Describe the groups of people or organizations that will benefit from your solution"
              />
            </div>

            <div>
              <label className={fieldLabel}>How will you reach them?</label>
              <textarea
                value={formData.reachStrategy}
                onChange={(e) => handleInputChange('reachStrategy', e.target.value)}
                className={`${inputCls(false)} h-24`}
                placeholder="Channels, strategies, or partnerships you will use to reach your users"
              />
            </div>

            <div>
              <label className={fieldLabel}>What impact do you want to create?</label>
              <textarea
                value={formData.impactDescription}
                onChange={(e) => handleInputChange('impactDescription', e.target.value)}
                className={`${inputCls(false)} h-24`}
                placeholder="Explain the positive change your project will create in people’s lives or society"
              />
            </div>
          </div>
        );

      // Business Model
      case 5:
        return (
          <div className="space-y-5">
            <div>
              <label className={fieldLabel}>How will this project sustain itself financially?</label>
              <textarea
                value={formData.businessModel}
                onChange={(e) => handleInputChange('businessModel', e.target.value)}
                className={`${inputCls(false)} h-24`}
                placeholder="Explain how you will cover costs or generate revenue (if applicable)"
              />
            </div>

            <div>
              <label className={fieldLabel}>What are your two biggest costs?</label>
              <div className="grid md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={formData.biggestCosts[0]}
                  onChange={(e) =>
                    handleInputChange('biggestCosts', [e.target.value, formData.biggestCosts[1]])
                  }
                  className={inputCls(false)}
                  placeholder="Biggest cost #1"
                />
                <input
                  type="text"
                  value={formData.biggestCosts[1]}
                  onChange={(e) =>
                    handleInputChange('biggestCosts', [formData.biggestCosts[0], e.target.value])
                  }
                  className={inputCls(false)}
                  placeholder="Biggest cost #2"
                />
              </div>
            </div>
          </div>
        );

      // Think Like a Titan
      case 6:
        return (
          <div className="space-y-5">
            <div>
              <label className={fieldLabel}>What skills or strengths does your team have?</label>
              <textarea
                value={formData.teamSkills}
                onChange={(e) => handleInputChange('teamSkills', e.target.value)}
                className={`${inputCls(false)} h-24`}
                placeholder="Describe your team’s skills (technical, creative, leadership, etc.)"
              />
            </div>

            <div>
              <label className={fieldLabel}>What do you want to learn or improve through this challenge?</label>
              <textarea
                value={formData.wantToLearn}
                onChange={(e) => handleInputChange('wantToLearn', e.target.value)}
                className={`${inputCls(false)} h-24`}
                placeholder="Be honest about areas you want to grow in as an innovator or entrepreneur"
              />
            </div>

            <div>
              <label className={fieldLabel}>If selected, how will you improve your idea or pitch?</label>
              <textarea
                value={formData.improvementPlan}
                onChange={(e) => handleInputChange('improvementPlan', e.target.value)}
                className={`${inputCls(false)} h-24`}
                placeholder="Describe concrete steps you would take to strengthen your project and presentation"
              />
            </div>
          </div>
        );

      // Additional Info
      case 7:
        return (
          <div className="space-y-5">
            <div>
              <label className={fieldLabel}>
                What inspired this idea? (Max 50 words)
                <span className={counterCls}>
                  {formData.inspiration ? formData.inspiration.split(' ').length : 0}/50 words
                </span>
              </label>
              <textarea
                value={formData.inspiration}
                onChange={(e) => handleInputChange('inspiration', e.target.value)}
                className={`${inputCls(errors.inspiration)} h-24`}
                placeholder="A short story or moment that sparked this project"
              />
              {errors.inspiration && <p className={errText}>{errors.inspiration}</p>}
            </div>

            <div>
              <label className={fieldLabel}>Previous work or supporting information (optional)</label>
              <textarea
                value={formData.previousWork}
                onChange={(e) => handleInputChange('previousWork', e.target.value)}
                className={`${inputCls(false)} h-24`}
                placeholder="Mention any earlier prototypes, experiments, or related work"
              />
            </div>
          </div>
        );

      case 8: // File Uploads
        return (
          <div className="space-y-5">
            <div>
              <label className={fieldLabel}>
                Idea Documentation PDF * (Max 5 pages, 10MB)
              </label>
              <div className="border-2 border-dashed border-[#D8D5CA] bg-[#FAFAF6] cut-card p-6 text-center">
                <div className="hex w-14 h-14 bg-[#EAF0EA] flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-6 h-6 text-[#1E5233]" />
                </div>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => handleFileChange('pdfFile', e.target.files[0])}
                  className="hidden"
                  id="pdf-upload"
                />
                <label
                  htmlFor="pdf-upload"
                  className="inline-flex items-center gap-2 bg-[linear-gradient(120deg,#123420,#08160D)] text-[#E5C872] px-6 py-2.5 font-bold text-sm hover:brightness-110 transition cursor-pointer"
                  style={CUT_MD}
                >
                  Choose PDF File
                </label>
                {files.pdfFile && (
                  <p className="mt-3 text-sm text-[#3B4A40] font-medium">
                    Selected: {files.pdfFile.name} ({(files.pdfFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
                {!files.pdfFile && formData.pdfFile && (
                  <p className="mt-3 text-sm text-[#2C7A57] font-semibold flex items-center justify-center gap-1.5">
                    <CheckCircle className="w-4 h-4" /> PDF already uploaded from draft
                  </p>
                )}
                {errors.pdfFile && <p className={errText}>{errors.pdfFile}</p>}
              </div>
            </div>

            <div>
              <label className={fieldLabel}>
                Video Pitch (Optional, Max 100MB)
              </label>
              <div className="border-2 border-dashed border-[#D8D5CA] bg-[#FAFAF6] cut-card p-6 text-center">
                <div className="hex w-14 h-14 bg-[#FBF3DA] flex items-center justify-center mx-auto mb-4">
                  <Video className="w-6 h-6 text-[#B8952E]" />
                </div>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => handleFileChange('videoFile', e.target.files[0])}
                  className="hidden"
                  id="video-upload"
                />
                <label
                  htmlFor="video-upload"
                  className="inline-flex items-center gap-2 bg-[linear-gradient(135deg,#E5C872,#C9A84C)] text-[#0E2A1B] px-6 py-2.5 font-bold text-sm hover:brightness-105 transition cursor-pointer"
                  style={CUT_MD}
                >
                  Choose Video File
                </label>
                {files.videoFile && (
                  <p className="mt-3 text-sm text-[#3B4A40] font-medium">
                    Selected: {files.videoFile.name} ({(files.videoFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
                {errors.videoFile && <p className={errText}>{errors.videoFile}</p>}
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <p className="text-[#9A9E96]">Section under development</p>
          </div>
        );
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading submission form..." />;
  }

  const current = sections[currentSection];
  const progressPct = ((currentSection + 1) / sections.length) * 100;

  return (
    <div className="gamified-dash gamified-dash-bg min-h-screen pb-24">
      {/* ── Header ── */}
      <div className="bg-[linear-gradient(120deg,#123420,#08160D)] sticky top-16 z-30 border-b border-[#C9A84C]/20">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex justify-between items-center gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="hex w-9 h-9 bg-[#C9A84C] flex items-center justify-center flex-shrink-0">
                <Lightbulb className="w-4 h-4 text-[#0E2A1B]" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-2xl font-extrabold text-white truncate disp">Build Your Idea</h1>
                <p className="text-[#9FB5A6] text-xs hidden xs:block">Submit your innovation for the Future Titans Challenge</p>
              </div>
            </div>
            <button
              onClick={() => router.push('/student/dashboard')}
              className="flex items-center gap-1.5 px-4 py-2 border border-[#C9A84C]/60 text-[#E5C872] text-[13px] font-bold hover:bg-[#C9A84C]/10 transition-all flex-shrink-0"
              style={CUT_SM}
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
        {/* Mobile Section Steps */}
        <div className="lg:hidden mb-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 hide-scrollbar">
            {sections.map((section) => {
              const sectionErrors = getSectionErrors();
              const hasError = !!sectionErrors[section.id];
              const active = currentSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setCurrentSection(section.id)}
                  className={`relative flex items-center gap-1.5 pl-1.5 pr-3 py-1.5 text-xs font-bold whitespace-nowrap flex-shrink-0 transition-all ${
                    active
                      ? 'bg-[linear-gradient(120deg,#123420,#08160D)] text-white'
                      : hasError
                        ? 'bg-[#FBECE9] text-[#C0493B] border border-[#E8C5BF]'
                        : 'bg-white text-[#3B4A40] border border-[#E7E3D6]'
                  }`}
                  style={CUT_SM}
                >
                  <span className={`hex w-5 h-5 flex items-center justify-center text-[10px] font-extrabold disp ${active ? 'bg-[#C9A84C] text-[#0E2A1B]' : hasError ? 'bg-[#F6DAD5] text-[#C0493B]' : 'bg-[#EAF0EA] text-[#1E5233]'}`}>
                    {String(section.id + 1).padStart(2, '0')}
                  </span>
                  <span>{section.title}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex-1 relative h-2.5 bg-[#EDEBE2] overflow-hidden">
              <div className="absolute inset-y-0 left-0 bg-[#C9A84C] transition-all duration-500" style={{ width: `${progressPct}%` }} />
              <div className="absolute inset-0 flex">
                {Array.from({ length: sections.length }).map((_, i) => (
                  <span key={i} className="flex-1 border-r border-white/70 last:border-r-0" />
                ))}
              </div>
            </div>
            <span className="text-xs font-extrabold text-[#0E2A1B] disp">{currentSection + 1}/{sections.length}</span>
          </div>
        </div>

        {Object.keys(errors).length > 0 && (
          <div className="mb-5 p-4 bg-[#FBECE9] border border-[#E8C5BF] cut-card">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#C0493B] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#9B372C] mb-2">Please fix the following errors before submitting:</p>
                <ul className="space-y-1">
                  {Object.entries(errors).map(([field, message]) => (
                    <li key={field}>
                      <button
                        onClick={() => setCurrentSection(fieldToSection[field] ?? 0)}
                        className="text-sm text-[#C0493B] hover:text-[#9B372C] hover:underline text-left"
                      >
                        {sections[fieldToSection[field]]?.title}: {message}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-6 lg:gap-8">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block w-72 flex-shrink-0">
            <div className="bg-white cut-panel border border-[#E7E3D6] p-5 sticky top-36">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="hex w-8 h-8 bg-[#C9A84C] flex items-center justify-center">
                  <Target className="w-4 h-4 text-[#0E2A1B]" />
                </div>
                <h3 className="font-extrabold text-[#0E2A1B] text-base disp">Sections</h3>
              </div>
              <div className="space-y-1.5">
                {sections.map((section) => {
                  const sectionErrors = getSectionErrors();
                  const hasError = !!sectionErrors[section.id];
                  const active = currentSection === section.id;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setCurrentSection(section.id)}
                      className={`w-full text-left p-2.5 transition flex items-center gap-3 ${
                        active
                          ? 'bg-[linear-gradient(120deg,#123420,#08160D)] text-white'
                          : hasError
                            ? 'bg-[#FBECE9] text-[#C0493B] border border-[#E8C5BF]'
                            : 'hover:bg-[#F6F5EF] text-[#3B4A40]'
                      }`}
                      style={active || hasError ? CUT_SM : undefined}
                    >
                      <span className={`hex w-7 h-7 flex items-center justify-center text-[11px] font-extrabold disp flex-shrink-0 ${active ? 'bg-[#C9A84C] text-[#0E2A1B]' : hasError ? 'bg-[#F6DAD5] text-[#C0493B]' : 'bg-[#EAF0EA] text-[#1E5233]'}`}>
                        {String(section.id + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-bold flex-1">{section.title}</span>
                      {hasError && <span className="w-2 h-2 bg-[#C0493B] rounded-full flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 pt-5 border-t border-[#ECEAE0]">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[11px] text-[#8A9A8E] font-bold uppercase tracking-widest">Progress</span>
                  <span className="text-sm font-extrabold text-[#0E2A1B] disp">{Math.round(progressPct)}%</span>
                </div>
                <div className="relative h-2.5 bg-[#EDEBE2] overflow-hidden">
                  <div className="absolute inset-y-0 left-0 bg-[#C9A84C] transition-all duration-500" style={{ width: `${progressPct}%` }} />
                  <div className="absolute inset-0 flex">
                    {Array.from({ length: sections.length }).map((_, i) => (
                      <span key={i} className="flex-1 border-r border-white/70 last:border-r-0" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <div className="bg-white cut-panel border border-[#E7E3D6] p-6 sm:p-8">
              <SectionHeader Icon={current.Icon} title={current.title} />

              {renderFields()}

              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-6 border-t border-[#ECEAE0] mt-8">
                <button
                  onClick={() => setCurrentSection(Math.max(0, currentSection - 1))}
                  disabled={currentSection === 0}
                  className="px-5 py-3 bg-[#F6F5EF] border border-[#E7E3D6] text-[#3B4A40] hover:bg-[#EDEBE2] transition disabled:opacity-50 disabled:cursor-not-allowed text-sm font-bold"
                  style={CUT_SM}
                >
                  Previous
                </button>

                <div className="flex flex-col xs:flex-row gap-2 sm:gap-3">
                  <button
                    onClick={saveDraft}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 px-5 py-3 bg-white border-2 border-[#0E2A1B]/15 text-[#0E2A1B] hover:border-[#C9A84C] transition disabled:opacity-50 text-sm font-bold"
                    style={CUT_SM}
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Draft'}
                  </button>

                  {currentSection < sections.length - 1 ? (
                    <button
                      onClick={() => setCurrentSection(currentSection + 1)}
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-[linear-gradient(120deg,#123420,#08160D)] text-[#E5C872] hover:brightness-110 transition text-sm font-bold"
                      style={CUT_MD}
                    >
                      Next <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="flex items-center justify-center gap-2 px-7 py-3 bg-[linear-gradient(135deg,#E5C872,#C9A84C)] text-[#0E2A1B] hover:brightness-105 transition disabled:opacity-50 text-sm font-extrabold shadow-[0_8px_24px_rgba(201,168,76,0.3)]"
                      style={CUT_MD}
                    >
                      <Send className="w-4 h-4" />
                      {submitting ? 'Submitting...' : 'Submit Idea'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .gamified-dash { font-family: var(--font-rajdhani), ui-sans-serif, system-ui, sans-serif; }
        .gamified-dash h1, .gamified-dash h2, .gamified-dash h3, .gamified-dash .disp { font-family: var(--font-oxanium), ui-sans-serif, system-ui, sans-serif; }
        .hex { clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%); }
        .cut-panel { clip-path: polygon(22px 0, 100% 0, 100% calc(100% - 22px), calc(100% - 22px) 100%, 0 100%, 0 22px); }
        .cut-card { clip-path: polygon(16px 0, 100% 0, 100% 100%, 0 100%, 0 16px); }
        .gamified-dash-bg {
          background-color: #F3F1E9;
          background-image:
            repeating-linear-gradient(60deg, rgba(14,42,27,0.04) 0 1px, transparent 1px 46px),
            repeating-linear-gradient(-60deg, rgba(14,42,27,0.04) 0 1px, transparent 1px 46px);
        }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
