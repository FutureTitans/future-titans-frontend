'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { upload } from '@vercel/blob/client';
import { auth, achievements } from '@/lib/api';
import { isStudent, getUser, setUser as persistUser } from '@/lib/auth';
import { useAuthStore } from '@/store/useAuthStore';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import {
  ArrowLeft, User, School, MapPin, Globe2, Save, Award, Sparkles,
  CheckCircle, Lock, GraduationCap, Target, Star, Trophy,
} from 'lucide-react';

// ── Titan theme field helpers (match the student dashboard) ──
const fieldLabel = 'block text-[12px] font-bold uppercase tracking-wide text-[#0E2A1B] mb-2';
const fieldBase = 'w-full px-4 py-2.5 bg-[#FAFAF6] border border-[#E7E3D6] text-sm text-[#0E2A1B] placeholder:text-[#9A9E96] focus:outline-none focus:bg-white focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/15 transition';

const CUT_SM = { clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)' };
const CUT_MD = { clipPath: 'polygon(11px 0, 100% 0, 100% calc(100% - 11px), calc(100% - 11px) 100%, 0 100%, 0 11px)' };

function SegBar({ pct, segments = 10 }) {
  return (
    <div className="relative h-2.5 bg-[#EDEBE2] overflow-hidden">
      <div className="absolute inset-y-0 left-0 bg-[#C9A84C] transition-all duration-500" style={{ width: `${pct}%` }} />
      <div className="absolute inset-0 flex">
        {Array.from({ length: segments }).map((_, i) => (
          <span key={i} className="flex-1 border-r border-white/70 last:border-r-0" />
        ))}
      </div>
    </div>
  );
}

export default function StudentProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [achievementsData, setAchievementsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editName, setEditName] = useState('');
  const [bio, setBio] = useState('');
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState(null);

  useEffect(() => {
    if (!isStudent()) {
      router.push('/login');
      return;
    }

    loadProfile();
  }, [router]);

  const loadProfile = async () => {
    try {
      const [profileData, achievementsRes] = await Promise.all([
        auth.getProfile(),
        achievements.getAll().catch(() => ({ achievements: [], stats: { total: 0 } })),
      ]);

      setProfile(profileData);
      setAchievementsData(achievementsRes);
      setEditName(profileData?.name || '');
      setBio(profileData?.bio || '');
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const submitData = {
        name: editName || undefined,
        bio: bio || undefined,
      };

      if (profilePicture instanceof File) {
        const uploadResult = await upload(profilePicture.name, profilePicture, {
          access: 'public',
          handleUploadUrl: '/api/upload',
        });
        submitData.profilePicture = uploadResult.url;
      }

      await auth.updateProfile(submitData);
      // Sync name to localStorage and auth store so navbar updates immediately
      const currentUser = getUser();
      if (currentUser && editName) {
        const updatedUser = { ...currentUser, name: editName };
        persistUser(updatedUser);
        useAuthStore.getState().setUser(updatedUser);
      }
      await loadProfile();
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile:', error);
      const message =
        error?.error ||
        error?.response?.data?.error ||
        error?.message ||
        (typeof error === 'string' ? error : 'Unknown error');
      alert(`Failed to update profile: ${message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading your profile..." />;
  }

  if (!profile) {
    return (
      <div className="gamified-dash gamified-dash-bg min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#8A9A8E]">Unable to load profile.</p>
          <button
            onClick={() => router.push('/student/dashboard')}
            className="mt-4 bg-[linear-gradient(120deg,#123420,#08160D)] text-[#E5C872] px-6 py-3 text-sm font-bold hover:brightness-110 transition"
            style={CUT_MD}
          >
            Back to Dashboard
          </button>
        </div>
        <style jsx global>{`
          .gamified-dash-bg { background-color: #F3F1E9; }
        `}</style>
      </div>
    );
  }

  const modulesProgress = profile.modulesProgress || [];
  const completedModules = modulesProgress.filter(mp => mp.completionPercentage >= 100).length;

  const stats = [
    { label: 'Modules Started', value: modulesProgress.length, Icon: GraduationCap, gold: false },
    { label: 'Modules Completed', value: completedModules, Icon: CheckCircle, gold: false },
    { label: 'Achievements', value: achievementsData?.stats?.total || 0, Icon: Trophy, gold: false },
    { label: 'SSI Score', value: profile.ssiScore || 0, Icon: Star, gold: true },
  ];

  const rarityBorder = (r) =>
    r === 'legendary' ? 'border-[#EAD9A0]' :
    r === 'epic' ? 'border-purple-300' :
    r === 'rare' ? 'border-blue-300' :
    'border-[#E7E3D6]';

  const rarityPill = (r) =>
    r === 'legendary' ? 'bg-[#FBF3DA] text-[#B8952E]' :
    r === 'epic' ? 'bg-purple-100 text-purple-700' :
    r === 'rare' ? 'bg-blue-100 text-blue-700' :
    'bg-[#EAF0EA] text-[#1E5233]';

  return (
    <div className="gamified-dash gamified-dash-bg min-h-screen pb-24">
      {/* ── Header ── */}
      <div className="bg-[linear-gradient(120deg,#123420,#08160D)] sticky top-16 z-30 border-b border-[#C9A84C]/20">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex justify-between items-center gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="hex w-9 h-9 bg-[#C9A84C] flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-[#0E2A1B]" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-2xl font-extrabold text-white truncate disp">My Profile</h1>
                <p className="text-[#9FB5A6] text-xs hidden xs:block">Your Titan identity, progress and achievements</p>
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

      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
        {/* Profile Header Card */}
        <div className="bg-white cut-panel border border-[#E7E3D6] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6">
            <div className="hex w-20 h-20 sm:w-24 sm:h-24 bg-[#C9A84C] p-[3px] flex-shrink-0">
              {profilePicturePreview || profile.profilePicture ? (
                <img
                  src={profilePicturePreview || profile.profilePicture}
                  alt={profile.name}
                  className="hex w-full h-full object-cover"
                />
              ) : (
                <div className="hex w-full h-full bg-[linear-gradient(150deg,#123420,#08160D)] flex items-center justify-center">
                  <User className="w-10 h-10 sm:w-12 sm:h-12 text-[#E5C872]" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0E2A1B] mb-1.5 disp">{profile.name}</h2>
              {profile.studentId && (
                <div className="inline-flex items-center gap-1.5 bg-[#FBF3DA] border border-[#EAD9A0] px-3 py-1 mb-2" style={CUT_SM}>
                  <span className="text-[10px] font-bold text-[#8A9A8E] uppercase tracking-widest">Student ID</span>
                  <span className="text-sm font-mono font-bold text-[#B8952E] tracking-widest">{profile.studentId}</span>
                </div>
              )}
              <p className="text-sm text-[#5F6D64] mb-2">{profile.email}</p>
              {bio && <p className="text-sm text-[#3B4A40] italic">{bio}</p>}
              <p className="text-xs text-[#9A9E96] mt-2">
                Joined {new Date(profile.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex-shrink-0">
              <div className="bg-[#F6F5EF] border border-[#ECEAE0] cut-card px-4 py-3 text-right">
                <p className="text-[10px] text-[#8A9A8E] font-bold uppercase tracking-widest mb-1.5">Payment Status</p>
                {profile.isPaid ? (
                  <p className="font-bold text-[#2C7A57] flex items-center justify-end gap-1.5 text-sm">
                    <CheckCircle className="w-4 h-4" /> Paid
                  </p>
                ) : (
                  <p className="font-bold text-[#B8952E] flex items-center justify-end gap-1.5 text-sm">
                    <Lock className="w-4 h-4" /> Not yet paid
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {stats.map((stat, idx) => {
            const Icon = stat.Icon;
            return (
              <div key={idx} className={`relative cut-card p-4 ${stat.gold ? 'bg-[#FBF3DA] border border-[#EAD9A0]' : 'bg-white border border-[#E7E3D6]'}`}>
                <Icon className={`absolute top-3 right-3 w-4 h-4 ${stat.gold ? 'text-[#B8952E]' : 'text-[#BDBBB2]'}`} />
                <p className={`text-3xl font-extrabold disp ${stat.gold ? 'text-[#B8952E]' : 'text-[#0E2A1B]'}`}>{stat.value}</p>
                <p className="text-[11px] text-[#8A9A8E] font-medium uppercase tracking-wide mt-1">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Edit Profile */}
        <div className="bg-white cut-panel border border-[#E7E3D6] p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="hex w-10 h-10 bg-[#EAF0EA] flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-[#1E5233]" />
            </div>
            <h3 className="font-extrabold text-xl text-[#0E2A1B] disp">Edit Profile</h3>
          </div>

          {/* Name */}
          <div className="mb-6">
            <label className={fieldLabel}>Name</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Your full name"
              className={fieldBase}
            />
          </div>

          {/* Profile Picture Upload */}
          <div className="mb-6">
            <label className={fieldLabel}>Profile Picture (Optional)</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg,image/webp"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  if (file.size > 5 * 1024 * 1024) {
                    alert('File size must be less than 5MB');
                    e.target.value = '';
                    return;
                  }
                  setProfilePicture(file);
                  setProfilePicturePreview(URL.createObjectURL(file));
                }
              }}
              className={`${fieldBase} file:mr-3 file:border-0 file:bg-[#0E2A1B] file:text-[#E5C872] file:px-3 file:py-1.5 file:text-xs file:font-bold file:cursor-pointer`}
            />
            <p className="text-xs text-[#9A9E96] mt-1.5">Leave empty to keep your current picture. JPG, JPEG, PNG, or WebP. Max 5MB.</p>
          </div>

          {/* Bio */}
          <div className="mb-6">
            <label className={fieldLabel}>Bio (Optional)</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
              rows={3}
              maxLength={500}
              className={`${fieldBase} resize-none`}
            />
            <p className="text-xs text-[#9A9E96] mt-1.5"><span className="text-[#B8952E] font-bold">{bio.length}</span>/500 characters</p>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="bg-[linear-gradient(135deg,#E5C872,#C9A84C)] text-[#0E2A1B] px-7 py-3 flex items-center gap-2 text-sm font-extrabold hover:brightness-105 transition disabled:opacity-50 shadow-[0_8px_24px_rgba(201,168,76,0.3)]"
            style={CUT_MD}
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {/* Achievements Section */}
        {achievementsData && achievementsData.achievements.length > 0 && (
          <div className="bg-white cut-panel border border-[#E7E3D6] p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="hex w-10 h-10 bg-[#C9A84C] flex items-center justify-center flex-shrink-0">
                <Award className="w-5 h-5 text-[#0E2A1B]" />
              </div>
              <h3 className="font-extrabold text-xl text-[#0E2A1B] disp">Your Achievements</h3>
              <span className="bg-[#EAF0EA] px-3 py-1 text-sm font-bold text-[#1E5233]" style={CUT_SM}>
                {achievementsData.stats.total}
              </span>
            </div>

            {/* Achievement Stats */}
            <div className="grid grid-cols-4 gap-3 sm:gap-4 mb-6">
              {[
                { label: 'Common', value: achievementsData.stats.byRarity.common, color: 'text-[#0E2A1B]' },
                { label: 'Rare', value: achievementsData.stats.byRarity.rare, color: 'text-blue-600' },
                { label: 'Epic', value: achievementsData.stats.byRarity.epic, color: 'text-purple-600' },
                { label: 'Legendary', value: achievementsData.stats.byRarity.legendary, color: 'text-[#B8952E]' },
              ].map((item, idx) => (
                <div key={idx} className="text-center bg-[#F6F5EF] border border-[#ECEAE0] cut-card p-3">
                  <p className="text-[10px] text-[#8A9A8E] font-bold uppercase tracking-wide mb-1">{item.label}</p>
                  <p className={`text-xl font-extrabold disp ${item.color}`}>{item.value}</p>
                </div>
              ))}
            </div>

            {/* Achievements Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {achievementsData.achievements.map((achievement) => (
                <div
                  key={achievement._id}
                  className={`bg-[#FAFAF6] cut-card p-4 border-2 transition-all hover:shadow-md ${rarityBorder(achievement.rarity)}`}
                >
                  <div className={`achievement-badge achievement-${achievement.rarity} mx-auto mb-3`}></div>
                  <h4 className="font-bold text-sm text-[#0E2A1B] mb-1 text-center">{achievement.title}</h4>
                  <p className="text-xs text-[#8A9A8E] text-center mb-2">{achievement.description}</p>
                  <div className="flex items-center justify-center gap-1">
                    <span className={`text-xs px-2 py-1 ${rarityPill(achievement.rarity)}`} style={CUT_SM}>
                      {achievement.rarity}
                    </span>
                  </div>
                  {achievement.unlockedAt && (
                    <p className="text-xs text-[#9A9E96] text-center mt-2">
                      {new Date(achievement.unlockedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Module Progress */}
        {modulesProgress.length > 0 && (
          <div className="bg-white cut-panel border border-[#E7E3D6] p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="hex w-10 h-10 bg-[#EAF0EA] flex items-center justify-center flex-shrink-0">
                <Target className="w-5 h-5 text-[#1E5233]" />
              </div>
              <h3 className="font-extrabold text-xl text-[#0E2A1B] disp">Module Progress</h3>
            </div>
            <div className="space-y-4">
              {modulesProgress.map((mp) => (
                <div key={mp.moduleId?._id || mp.moduleId} className="bg-[#F6F5EF] border border-[#ECEAE0] cut-card p-4">
                  <div className="flex justify-between items-center mb-2.5">
                    <p className="font-bold text-[#0E2A1B] text-sm">
                      {mp.moduleId?.title || 'Module'}
                    </p>
                    <span className="text-sm font-extrabold text-[#B8952E] disp">
                      {mp.completionPercentage || 0}%
                    </span>
                  </div>
                  <SegBar pct={mp.completionPercentage || 0} segments={12} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Location Info */}
        <div className="grid sm:grid-cols-3 gap-3 sm:gap-4">
          {[
            { Icon: School, label: 'School', value: profile.school },
            { Icon: MapPin, label: 'City', value: profile.city },
            { Icon: Globe2, label: 'Country', value: profile.country },
          ].map((item, idx) => {
            const Icon = item.Icon;
            return (
              <div key={idx} className="bg-white border border-[#E7E3D6] cut-card flex items-center gap-3 p-4">
                <div className="hex w-10 h-10 bg-[#EAF0EA] flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-[#1E5233]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-[#8A9A8E] font-bold uppercase tracking-widest">{item.label}</p>
                  <p className="font-bold text-[#0E2A1B] truncate">{item.value}</p>
                </div>
              </div>
            );
          })}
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
      `}</style>
    </div>
  );
}
