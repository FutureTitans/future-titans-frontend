'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { modules, aiChat, auth } from '@/lib/api';
import { isStudent, getUser } from '@/lib/auth';
import { BookOpen, Play, CheckCircle, ArrowLeft, ArrowRight, Trophy, Target, Lightbulb, Lock, Bell, Settings, LayoutDashboard, UserCircle, PlayCircle, Brain, Search, MessageSquare, Sparkles } from 'lucide-react';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import AIChatComponent from '@/components/student/AIChat';
import ChapterQuiz from '@/components/student/ChapterQuiz';
import TopupPopup from '@/components/student/TopupPopup';
import PortalRail from '@/components/student/PortalRail';

// ─── Titan lesson theme (deep-green canvas, gold, Oxanium/Rajdhani, cut-corner panels) ───
const LESSON_STYLE = `
#yp-lesson{
  --bg0:#08180f;--bg1:#0e2618;--g900:#0b2016;--g800:#0f2a1c;
  --gold6:#b8932f;--gold5:#d1ad45;--gold4:#e7c860;--gold2:#f5e3a1;
  --text:#f2f5f1;--muted:#9fb3a6;--dim:#6f8677;--line:rgba(231,200,96,.16);
  position:relative;background:var(--bg0);color:var(--text);
  font-family:var(--font-rajdhani),system-ui,sans-serif;
}
#yp-lesson::before{
  content:"";position:fixed;inset:0;pointer-events:none;z-index:0;
  background:
    radial-gradient(1100px 620px at 80% -10%, rgba(231,200,96,.09), transparent 60%),
    radial-gradient(900px 620px at -5% 108%, rgba(31,82,51,.28), transparent 60%),
    repeating-linear-gradient(45deg, rgba(255,255,255,.016) 0 2px, transparent 2px 9px),
    linear-gradient(162deg,var(--bg1),var(--bg0) 72%);
}
#yp-lesson>*{position:relative;z-index:1}
#yp-lesson .disp{font-family:var(--font-oxanium),var(--font-rajdhani),sans-serif}
#yp-lesson .panel{
  background:linear-gradient(162deg,rgba(18,42,28,.94),rgba(9,22,15,.94));
  border:1px solid var(--line);
  box-shadow:0 26px 64px -32px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.05);
  clip-path:polygon(18px 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%,0 18px);
}
#yp-lesson .panel-sm{clip-path:polygon(13px 0,100% 0,100% calc(100% - 13px),calc(100% - 13px) 100%,0 100%,0 13px)}
#yp-lesson .subbar{background:rgba(8,24,15,.86);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
#yp-lesson .track{background:rgba(255,255,255,.09);overflow:hidden}
#yp-lesson .track>i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--gold5),var(--gold2))}
#yp-lesson .btn-gold{background:linear-gradient(135deg,var(--gold4),var(--gold6));color:var(--g900);box-shadow:0 16px 32px -14px rgba(209,173,69,.8),inset 0 1px 0 rgba(255,255,255,.45);font-weight:800;transition:filter .2s,transform .2s}
#yp-lesson .btn-gold:hover:not(:disabled){filter:brightness(1.06)}
#yp-lesson .btn-glass{background:rgba(255,255,255,.04);border:1px solid rgba(231,200,96,.28);color:var(--text);transition:.2s}
#yp-lesson .btn-glass:hover:not(:disabled){background:rgba(231,200,96,.1);border-color:var(--gold4)}
#yp-lesson .btn-dark{background:#0b2016;border:1px solid rgba(231,200,96,.32);color:var(--gold4);transition:.2s;font-weight:700}
#yp-lesson .btn-dark:hover{background:#0f2a1c;border-color:var(--gold4)}
#yp-lesson .chap{color:var(--muted);border:1px solid transparent;transition:.2s}
#yp-lesson .chap:hover:not(:disabled){background:rgba(255,255,255,.045);color:var(--text)}
#yp-lesson .chap.active{background:linear-gradient(135deg,var(--gold4),var(--gold6));color:var(--g900);box-shadow:0 14px 30px -14px rgba(209,173,69,.8);font-weight:700}
#yp-lesson .chap.active .chap-ic{background:var(--g900);color:var(--gold4);border-color:transparent}
#yp-lesson .chap-ic{color:var(--muted);border:1px solid rgba(231,200,96,.25)}
#yp-lesson .chap.done .chap-ic{color:var(--gold4);border-color:rgba(231,200,96,.45)}
#yp-lesson .prose-ti{color:#dce6df;line-height:1.75;font-size:1.05rem}
#yp-lesson .prose-ti :where(h1,h2,h3,h4){color:#fff;font-family:var(--font-oxanium),sans-serif;font-weight:800}
#yp-lesson .prose-ti :where(p,li){margin:.6em 0}
#yp-lesson .prose-ti a{color:var(--gold4);text-decoration:underline}
#yp-lesson .prose-ti strong,#yp-lesson .prose-ti b{color:var(--gold2)}
`;

export default function ModulePlayerPage() {
  const router = useRouter();
  const params = useParams();
  const moduleId = params.id;

  const [module, setModule] = useState(null);
  const [currentChapter, setCurrentChapter] = useState(0);
  const [chapterContent, setChapterContent] = useState(null);
  const [showAIChat, setShowAIChat] = useState(true); 
  const [loading, setLoading] = useState(true);
  const [chapterLoading, setChapterLoading] = useState(false);
  const [chapterCompleted, setChapterCompleted] = useState({});
  const [markingComplete, setMarkingComplete] = useState(false);
  const [navigatingNext, setNavigatingNext] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [wordBalance, setWordBalance] = useState(null);
  const [showTopup, setShowTopup] = useState(false);
  const [railStats, setRailStats] = useState({ streak: 0, ssi: 0 });
  const lastFetchedChapterRef = useRef(null);
  const completingChapterRef = useRef(false);

  useEffect(() => {
    if (!module || !moduleId) return;
    const interval = setInterval(() => {
      modules.trackTime(moduleId, 60).catch(err => console.debug('Failed to track time', err));
    }, 60000);
    return () => clearInterval(interval);
  }, [module, moduleId]);

  useEffect(() => {
    if (!isStudent()) {
      router.push('/login');
      return;
    }
    const currentUser = getUser();
    if (currentUser?.email === 'demo@futuretitans.com') {
      setIsDemo(true);
    }
    fetchModule();
  }, [router, moduleId]);

  useEffect(() => {
    if (!module || !module.chapters || module.chapters.length === 0) return;
    const chapterId = module.chapters[currentChapter]._id;
    let cancelled = false;

    // Only re-fetch chapter content when the actual chapter changed, not on module data refreshes
    if (lastFetchedChapterRef.current !== chapterId) {
      lastFetchedChapterRef.current = chapterId;
      fetchChapterContent(chapterId);
      setShowQuiz(false);
      setQuizCompleted(false);
    }

    // Don't re-check completion from chat history if we're in the middle of marking complete
    // (the completeChapter function handles state updates itself)
    if (!completingChapterRef.current) {
      const checkChapterComplete = async () => {
        try {
          const history = await aiChat.getChatHistory(moduleId, chapterId);
          if (cancelled) return;
          if (history.conversation && history.conversation.length > 0) {
            setChapterCompleted(prev => ({ ...prev, [chapterId]: true }));
          }
        } catch (e) {
          // Silently ignore — completion state is also loaded from profile
        }
      };
      checkChapterComplete();
    }

    return () => { cancelled = true; };
  }, [module, currentChapter]);

  useEffect(() => {
    if (!module || !module.chapters || module.chapters.length === 0) return;
    const current = module.chapters[currentChapter];
    if (!current || current.content?.type !== 'video') return;
    if (typeof window === 'undefined') return;

    const onYouTubeIframeAPIReady = () => {
      if (!window.YT || !window.YT.Player) return;
      new window.YT.Player('chapter-video-player', {
        events: {
          onStateChange: (event) => {
            if (event.data === 0) {}
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      onYouTubeIframeAPIReady();
    } else {
      let existingScript = document.getElementById('youtube-iframe-api');
      if (!existingScript) {
        existingScript = document.createElement('script');
        existingScript.id = 'youtube-iframe-api';
        existingScript.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(existingScript);
      }
      window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;
    }
  }, [module, currentChapter, moduleId]);

  // Demo user: Auto-complete video chapters after 120 seconds
  useEffect(() => {
    if (!isDemo || currentChapter > 0) return; // Only auto-complete the FIRST chapter

    if (!module || !module.chapters || module.chapters.length === 0) return;
    const current = module.chapters[currentChapter];
    if (current?.content?.type !== 'video') return;

    if (chapterCompleted[current._id]) return;

    const timer = setTimeout(async () => {
      try {
        // Force pause the video player
        const iframe = document.getElementById('chapter-video-player');
        if (iframe && iframe.contentWindow) {
          iframe.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
        }
        const html5Video = document.querySelector('video');
        if (html5Video) {
          html5Video.pause();
        }

        setMarkingComplete(true);
        completingChapterRef.current = true;
        await aiChat.completeChapter(moduleId, current._id);
        setChapterCompleted(prev => ({ ...prev, [current._id]: true }));
        await fetchModule(current._id);
        setShowQuiz(true);
        setShowAIChat(false);
      } catch (err) {
        console.error('Failed to auto-complete demo chapter:', err);
      } finally {
        setMarkingComplete(false);
        completingChapterRef.current = false;
      }
    }, 90000); // 1 minute 30 seconds

    return () => clearTimeout(timer);
  }, [module, currentChapter, chapterCompleted, moduleId, isDemo]);

  const fetchModule = async (preserveChapterId) => {
    try {
      const data = await modules.getById(moduleId);
      setModule(data);

      aiChat.getWordBalance().then(wb => setWordBalance(wb.wordBalance)).catch(() => {});

      try {
        const profile = await auth.getProfile();
        setRailStats({
          streak: profile?.streak?.count || 0,
          ssi: Math.max(0, Math.min(100, Math.round(Number(profile?.ssiScore) || 0))),
        });
        const moduleProgress = profile?.modulesProgress?.find(
          (mp) => (mp.moduleId?._id || mp.moduleId)?.toString() === moduleId
        );
        if (moduleProgress?.completedChapters?.length > 0) {
          const completed = {};
          moduleProgress.completedChapters.forEach((id) => {
            completed[id.toString()] = true;
          });
          // Preserve the just-completed chapter in case the server hasn't propagated yet
          if (preserveChapterId) {
            completed[preserveChapterId.toString()] = true;
          }
          setChapterCompleted(completed);
        } else if (preserveChapterId) {
          // Server returned no completions yet, but we just completed one locally
          setChapterCompleted(prev => ({ ...prev, [preserveChapterId.toString()]: true }));
        }
      } catch (e) {
        console.error('Failed to load completion state:', e);
        // Even if profile fetch fails, preserve the local completion
        if (preserveChapterId) {
          setChapterCompleted(prev => ({ ...prev, [preserveChapterId.toString()]: true }));
        }
      }
    } catch (error) {
      console.error('Failed to fetch module:', error);
      router.push('/student/modules');
    } finally {
      setLoading(false);
    }
  };

  const fetchChapterContent = async (chapterId) => {
    try {
      setChapterLoading(true);
      const content = await modules.getChapter(moduleId, chapterId);
      setChapterContent(content);
    } catch (error) {
      console.error('Failed to fetch chapter content:', error);
    } finally {
      setChapterLoading(false);
    }
  };

  const handleNextChapter = () => {
    if (currentChapter < module.chapters.length - 1) {
      setNavigatingNext(true);
      setTimeout(() => {
        setCurrentChapter(currentChapter + 1);
        setNavigatingNext(false);
      }, 800);
    }
  };

  const handlePrevChapter = () => {
    if (currentChapter > 0) {
      setCurrentChapter(currentChapter - 1);
    }
  };

  const completeChapter = async () => {
    if (markingComplete) return; // Guard against rapid double-clicks
    setMarkingComplete(true);
    completingChapterRef.current = true;
    try {
      const chapterId = module.chapters[currentChapter]._id;
      await aiChat.completeChapter(moduleId, chapterId);

      setChapterCompleted(prev => ({ ...prev, [chapterId]: true }));
      await fetchModule(chapterId);

      setShowQuiz(true);
      setShowAIChat(false);
    } catch (error) {
      console.error('Failed to complete chapter:', error);
      alert('Failed to mark chapter as complete: ' + (error?.error || error?.message || 'Unknown error'));
    } finally {
      setMarkingComplete(false);
      completingChapterRef.current = false;
    }
  };

  const handleQuizComplete = () => {
    setQuizCompleted(true);
    setShowQuiz(false);
    const current = module.chapters[currentChapter];
    if (current?.aiInteractionEnabled) {
      setShowAIChat(true);
    }
  };

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return '';
    try {
      const parsed = new URL(url);
      let baseUrl = url;

      if (parsed.hostname.includes('youtu.be')) {
        const id = parsed.pathname.replace('/', '');
        baseUrl = `https://www.youtube.com/embed/${id}`;
      } else if (parsed.hostname.includes('youtube.com')) {
        const id = parsed.searchParams.get('v');
        if (id) {
          baseUrl = `https://www.youtube.com/embed/${id}`;
        }
      }

      if (baseUrl.includes('youtube.com/embed/')) {
        const separator = baseUrl.includes('?') ? '&' : '?';
        if (!baseUrl.includes('rel=0')) {
          baseUrl = `${baseUrl}${separator}rel=0`;
        }
        const separator2 = baseUrl.includes('?') ? '&' : '?';
        if (!baseUrl.includes('enablejsapi=1')) {
          baseUrl = `${baseUrl}${separator2}enablejsapi=1`;
        }
      }

      return baseUrl;
    } catch {
      return url;
    }
  };

  const renderChapterContent = () => {
    if (!chapterContent) return null;

    const { content } = chapterContent;

    switch (content.type) {
      case 'text':
        return (
          <div className="prose-ti max-w-none">
            <div dangerouslySetInnerHTML={{ __html: content.text }} />
          </div>
        );

      case 'video':
        const isHTML5Video = content.videoUrl && (content.videoUrl.includes('amazonaws.com') || content.videoUrl.endsWith('.mp4'));
        return (
          <div className="aspect-video bg-[#05100a] rounded-2xl overflow-hidden relative group w-full max-w-[900px] border-[6px] border-[#0b2016] ring-1 ring-[rgba(231,200,96,.25)] shadow-[0_26px_64px_-30px_rgba(0,0,0,.85)]">
            {isHTML5Video ? (
              <video
                controls
                playsInline
                src={content.videoUrl}
                className="w-full h-full absolute inset-0 object-contain"
                controlsList="nodownload"
                onEnded={() => console.log('Video ended')}
              />
            ) : (
              <iframe
                id="chapter-video-player"
                src={getYouTubeEmbedUrl(content.videoUrl)}
                className="w-full h-full absolute inset-0"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                title={chapterContent.title}
              />
            )}
          </div>
        );

      case 'audio':
        return (
          <div className="panel w-full p-12 text-center">
            <div className="text-6xl mb-6">🎧</div>
            <audio controls className="w-full max-w-md mx-auto">
              <source src={content.audioUrl} type="audio/mpeg" />
              Your browser does not support the audio element.
            </audio>
          </div>
        );

      case 'pdf':
        return (
          <div className="panel w-full p-12 text-center">
            <div className="text-6xl mb-6">📄</div>
            <p className="text-lg text-[#cfdcd3] mb-6 font-medium">PDF Document provided for this chapter</p>
            <a
              href={content.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold px-8 py-3 inline-flex items-center gap-2 rounded-full font-semibold"
            >
              <BookOpen className="w-5 h-5" />
              Open PDF
            </a>
          </div>
        );

      default:
        return (
          <div className="panel w-full text-center py-12">
            <p className="text-[#9fb3a6] font-medium">Content type not supported</p>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#08180f]">
        <LoadingSpinner message="Loading module..." />
      </div>
    );
  }

  if (!module) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#08180f] px-4">
        <div className="text-center p-8 rounded-2xl border border-[#e7c860]/20 shadow-2xl" style={{ background: 'linear-gradient(162deg,rgba(18,42,28,.94),rgba(9,22,15,.94))' }}>
          <h2 className="text-2xl font-bold mb-4 text-white" style={{ fontFamily: 'var(--font-oxanium),sans-serif' }}>Module not found</h2>
          <button
            onClick={() => router.push('/student/modules')}
            className="px-6 py-3 rounded-full font-semibold text-[#0b2016]"
            style={{ background: 'linear-gradient(135deg,#e7c860,#b8932f)' }}
          >
            Back to Modules
          </button>
        </div>
      </div>
    );
  }

  const currentChapterData = module.chapters[currentChapter];
  const completedCount = Object.keys(chapterCompleted).length;
  const progressPercentage = module.chapters.length > 0 ? Math.round((completedCount / module.chapters.length) * 100) : 0;
  const ZunnovaAvailable = currentChapterData?.aiInteractionEnabled;
  const isCompleted = chapterCompleted[currentChapterData?._id];

  return (
    <>
      <PortalRail active="learn" streak={railStats.streak} ssi={railStats.ssi} />
      <style dangerouslySetInnerHTML={{ __html: LESSON_STYLE }} />
      <div id="yp-lesson" className="min-h-dvh pb-12 pt-[80px] max-[760px]:pt-0 max-[760px]:pb-28 flex flex-col">
      <div className="subbar sticky top-[80px] max-[760px]:top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-3 sm:py-4 flex justify-between items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              onClick={() => router.push('/student/modules')}
              className="text-[#9fb3a6] hover:text-[#e7c860] transition flex-shrink-0 p-1"
              aria-label="Back to modules"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="disp flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase text-[#6f8677]">
                <span className="text-[#e7c860]">MODULE {(module?.moduleNumber || 1).toString().padStart(2, '0')}</span>
                <span className="text-[#2E7D46] hidden xs:inline">&bull;</span>
                <span className="hidden xs:inline">Ch. {currentChapter + 1}/{module.chapters.length}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6 flex-shrink-0">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="track w-16 sm:w-48 rounded-full h-1.5">
                <div className="h-1.5 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%`, background: 'linear-gradient(90deg,#d1ad45,#f5e3a1)' }} />
              </div>
              <div className="disp text-[10px] font-bold text-[#e7c860] tracking-widest whitespace-nowrap">
                {progressPercentage}%
              </div>
            </div>
            {wordBalance !== null && (
              <button
                onClick={() => setShowTopup(true)}
                className={`hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                  wordBalance <= 0
                    ? 'bg-red-500/15 text-red-300 border-red-400/40 hover:bg-red-500/25'
                    : wordBalance <= 500
                      ? 'bg-orange-500/15 text-orange-300 border-orange-400/40 hover:bg-orange-500/25'
                      : 'btn-glass'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{wordBalance.toLocaleString()}</span>
                <Sparkles className="w-3 h-3 text-[#e7c860]" />
              </button>
            )}
            {ZunnovaAvailable && (
              <button
                onClick={() => setShowAIChat(!showAIChat)}
                className="btn-dark hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
              >
                <div className="w-5 h-5 bg-[#e7c860] rounded-md flex items-center justify-center text-[#0b2016]">
                  <Brain className="w-3 h-3" />
                </div>
                Zunnova AI
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ─── Main Content Grid ─── */}
      <div className="max-w-[1600px] mx-auto w-full px-4 md:px-8 py-8 flex-1 flex flex-col lg:flex-row gap-8">
        
        {/* Left Sidebar: Chapters */}
        <div className="w-full lg:w-[280px] flex-shrink-0 flex flex-col gap-6">
          <div className="panel panel-sm p-5">
            <h3 className="disp text-lg font-bold text-white mb-1">Course Chapters</h3>
            <p className="text-xs text-[#6f8677] mb-6 tracking-wide uppercase">Curriculum Overview</p>

            <div className="space-y-1">
              {module.chapters.map((chapter, index) => {
                const completed = chapterCompleted[chapter._id];
                const isActive = index === currentChapter;
                const isLockedForDemo = isDemo && index > 0;
                const Icon = chapter.content?.type === 'video' ? PlayCircle : BookOpen;

                return (
                  <button
                    key={chapter._id}
                    disabled={isLockedForDemo}
                    onClick={() => {
                      if (!isLockedForDemo) {
                        setCurrentChapter(index);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className={`chap w-full flex items-center gap-3 px-3 py-3.5 rounded-xl text-left ${
                      isActive ? 'active' : completed ? 'done' : ''
                    } ${isLockedForDemo ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="chap-ic flex items-center justify-center w-6 h-6 rounded-full shrink-0">
                      {isLockedForDemo ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : completed && !isActive ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : isActive ? (
                        <Icon className="w-3.5 h-3.5" />
                      ) : (
                        <Search className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <span className={`text-sm font-medium line-clamp-1 ${isActive ? 'font-semibold' : ''}`}>
                      {chapter.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="panel-sm p-5 border border-[rgba(231,200,96,.3)]" style={{ background: 'linear-gradient(162deg,rgba(231,200,96,.14),rgba(15,42,28,.92))', boxShadow: '0 20px 48px -28px rgba(0,0,0,.7)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4 text-[#e7c860]" />
              <h4 className="disp font-bold text-[#f5e3a1] tracking-wide uppercase text-sm">Pro Tip</h4>
            </div>
            <p className="text-sm text-[#cfdcd3] leading-relaxed">
              Focus on pain points you experience personally to find high-value problems.
            </p>
          </div>

          {wordBalance !== null && (
            <div className="panel panel-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="w-4 h-4 text-[#e7c860]" />
                <h4 className="disp font-bold text-sm text-white tracking-wide">AI Word Balance</h4>
              </div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className={`disp text-2xl font-bold ${wordBalance <= 0 ? 'text-red-400' : 'text-[#f5e3a1]'}`}>
                  {wordBalance.toLocaleString()}
                </span>
                <span className="text-xs text-[#6f8677]">words</span>
              </div>
              <div className="track w-full rounded-full h-1.5 mb-3">
                <div
                  className="h-1.5 rounded-full transition-all duration-700"
                  style={{ width: `${Math.min((wordBalance / 2000) * 100, 100)}%`, background: wordBalance <= 0 ? '#f87171' : wordBalance <= 500 ? '#fb923c' : 'linear-gradient(90deg,#d1ad45,#f5e3a1)' }}
                />
              </div>
              <button
                onClick={() => setShowTopup(true)}
                className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  wordBalance <= 0 ? 'btn-gold' : 'btn-glass'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                {wordBalance <= 0 ? 'Top Up Now' : 'View Packages'}
              </button>
            </div>
          )}
        </div>

        {/* Center: Main Content */}
        <div className="w-full lg:flex-1 flex flex-col min-w-0">
          <div className="mb-6 sm:mb-8">
            <h1 className="disp text-2xl sm:text-3xl md:text-5xl font-extrabold text-white leading-[1.1] mb-3 sm:mb-6 max-w-3xl">
              {currentChapterData?.title}
            </h1>
            {currentChapterData?.description && (
              <p className="text-[#9fb3a6] text-base sm:text-lg md:text-xl leading-relaxed max-w-3xl">
                {currentChapterData.description}
              </p>
            )}
          </div>

          {chapterLoading ? (
            <div className="panel flex-1 flex justify-center items-center py-20">
              <LoadingSpinner message="Loading chapter..." />
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-start w-full">
              {renderChapterContent()}
            </div>
          )}

          {/* Chapter Quiz — appears after marking complete, before Zunnova */}
          {showQuiz && isCompleted && !quizCompleted && (
            <ChapterQuiz
              chapterOrder={currentChapter}
              studentClass={getUser()?.class || '8'}
              onQuizComplete={handleQuizComplete}
            />
          )}

          {/* Navigation Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-12 pt-6 border-t border-[rgba(231,200,96,.16)]">
            <button
              onClick={handlePrevChapter}
              disabled={currentChapter === 0}
              className="btn-glass w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>

            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center gap-3">
              {!isCompleted && (
                <button
                  onClick={completeChapter}
                  disabled={markingComplete}
                  className="btn-dark w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold disabled:opacity-70 text-sm"
                >
                  {markingComplete ? (
                    <div className="w-4 h-4 border-2 border-white/80 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  {markingComplete ? 'Completing...' : 'Mark Complete'}
                </button>
              )}

              {currentChapter < module.chapters.length - 1 ? (
                <button
                  onClick={handleNextChapter}
                  disabled={navigatingNext || isDemo}
                  className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl transition-colors font-semibold text-sm ${isDemo ? 'bg-white/10 text-white/40 border border-white/10 cursor-not-allowed' : 'btn-gold'}`}
                >
                  {navigatingNext ? (
                    <div className="w-4 h-4 border-2 border-white/80 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      Next Chapter
                      {isDemo ? <Lock className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={() => setShowCompletionModal(true)}
                  className="btn-gold w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm"
                >
                  <Trophy className="w-4 h-4" />
                  Complete Module
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar: AI Chat — only after quiz or on revisit */}
        {showAIChat && isCompleted && ZunnovaAvailable && !showQuiz && (
          <div className="w-full lg:w-[360px] xl:w-[400px] flex-shrink-0 flex flex-col h-[500px] sm:h-[600px] lg:h-[calc(100vh-180px)] lg:sticky lg:top-[150px]">
            <div className="bg-white rounded-3xl flex-1 flex flex-col overflow-hidden border border-[rgba(231,200,96,.28)] shadow-[0_26px_64px_-30px_rgba(0,0,0,.85)] ring-1 ring-[rgba(231,200,96,.1)]">
              <AIChatComponent
                moduleId={moduleId}
                chapterId={currentChapterData._id}
                module={module}
              />
            </div>
          </div>
        )}

        {/* Mobile Zunnova button */}
        {ZunnovaAvailable && isCompleted && !showAIChat && !showQuiz && (
          <button
            onClick={() => setShowAIChat(true)}
            className="lg:hidden fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#0b2016] text-[#e7c860] shadow-xl shadow-black/40 flex items-center justify-center border-2 border-[#e7c860]/40"
            aria-label="Open AI Assistant"
          >
            <Brain className="w-6 h-6" />
          </button>
        )}
      </div>

      <TopupPopup
        isOpen={showTopup}
        onClose={() => setShowTopup(false)}
        onSuccess={(newBalance) => setWordBalance(newBalance)}
      />

      {/* ─── Completion Modal ─── */}
      {showCompletionModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
          <div className="panel w-full max-w-md p-8 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-[rgba(231,200,96,.4)]" style={{ background: 'linear-gradient(160deg,rgba(231,200,96,.18),rgba(15,42,28,.9))' }}>
              <Trophy className="w-10 h-10 text-[#e7c860]" />
            </div>
            <h2 className="disp text-2xl font-extrabold text-white mb-2">Module Complete!</h2>
            <p className="text-[#9fb3a6] mb-8 leading-relaxed">
              Congratulations on finishing <span className="font-semibold text-[#f5e3a1]">{module.title}</span>!
            </p>
            <div className="space-y-3">
              <button
                onClick={() => router.push('/student/submission')}
                className="btn-gold w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold"
              >
                Submit Your Idea
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => router.push('/student/dashboard')}
                className="btn-glass w-full px-6 py-3 rounded-xl font-semibold"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}
