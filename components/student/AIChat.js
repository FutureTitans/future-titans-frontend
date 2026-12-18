'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { aiChat, auth } from '@/lib/api';
import { stripMarkdown } from '@/lib/utils';
import { Send, Loader, Volume2, VolumeX, CheckCircle, Trophy, Bot, Sparkles, User } from 'lucide-react';
import ZunnovaAvatar from './ZunnovaAvatar';
import TopupPopup from './TopupPopup';
import { ssiBandName } from '@/lib/ssiBand';

const AUTO_SURGE_SEED = '__AUTO_SURGE_START__';

export default function AIChatComponent({ moduleId, chapterId, module }) {
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [ssiScore, setSSIScore] = useState(null);
  const [currentStage, setCurrentStage] = useState('spot');
  const [ssiDelta, setSsiDelta] = useState(0);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [voice, setVoice] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [allModulesCompleted, setAllModulesCompleted] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const messagesEndRef = useRef(null);
  const audioRef = useRef(null);
  const [timeSpent, setTimeSpent] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [wordBalance, setWordBalance] = useState(null);
  const [showTopup, setShowTopup] = useState(false);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await aiChat.getChatHistory(moduleId, chapterId);
        setMessages(data.conversation || []);
        if (data.ssiScore) {
          setSSIScore(data.ssiScore);
        }
        if (data.currentSurgeStage) {
          setCurrentStage(data.currentSurgeStage);
        }
        setIsCompleted(data.isCompleted || false);
        if (data.timeSpent) {
          setTimeSpent(data.timeSpent);
        }
        if (data.startedAt && !data.isCompleted) {
          setStartTime(new Date(data.startedAt));
        }

        try {
          const completionStatus = await auth.checkCompletionStatus();
          const currentModuleDetail = completionStatus.details.find(d => d.moduleId === moduleId);
          setAllModulesCompleted(currentModuleDetail ? currentModuleDetail.isComplete : false);
        } catch (e) {
          setAllModulesCompleted(false);
        }

        try {
          const wb = await aiChat.getWordBalance();
          setWordBalance(wb.wordBalance);
        } catch (e) { /* ignore */ }

        if (!data.conversation || data.conversation.length === 0 && !data.isCompleted) {
          try {
            setIsLoading(true);
            await aiChat.sendMessage(moduleId, chapterId, AUTO_SURGE_SEED);
            const seeded = await aiChat.getChatHistory(moduleId, chapterId);
            setMessages(seeded.conversation);
            if (seeded.ssiScore) setSSIScore(seeded.ssiScore);
            if (seeded.currentSurgeStage) setCurrentStage(seeded.currentSurgeStage);
            setIsCompleted(seeded.isCompleted || false);
          } catch (e) {
            console.error('Failed to auto-start SURGE chat:', e);
          } finally {
            setIsLoading(false);
          }
        }
      } catch (error) {
        console.error('Failed to load chat history:', error);
      }
    };
    loadHistory();
  }, [moduleId, chapterId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!startTime || isCompleted) return;
    const interval = setInterval(() => {
      const elapsed = Math.floor((new Date() - startTime) / 1000);
      setTimeSpent(elapsed);
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, isCompleted]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    const pickBestVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return;
      const preferredOrder = ['Google US English', 'Google UK English', 'Microsoft Guy', 'Microsoft Aria'];
      let selected = voices.find((v) => preferredOrder.some((name) => v.name.includes(name))) ||
        voices.find((v) => v.lang === 'en-US') ||
        voices.find((v) => v.lang.startsWith('en')) ||
        voices[0];
      setVoice(selected || null);
    };
    pickBestVoice();
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.addEventListener('voiceschanged', pickBestVoice);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', pickBestVoice);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!ttsEnabled) {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      return;
    }

    const last = messages[messages.length - 1];
    if (!last || last.role !== 'assistant' || !last.message) return;

    const playTTS = async () => {
      try {
        const apiKey = process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY;
        if (!apiKey) throw new Error("No API key");

        // Cancel existing audio from both backends
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }

        // Using user provided Indian voice
        const voiceId = "RtKOHqpmbmsUGWBJaXAM";
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
          method: 'POST',
          headers: {
            'Accept': 'audio/mpeg',
            'xi-api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: last.message,
            model_id: "eleven_turbo_v2_5",
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.5
            }
          })
        });

        if (!response.ok) {
          throw new Error(`ElevenLabs API error: ${response.status}`);
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;

        audio.onended = () => URL.revokeObjectURL(url);

        await audio.play();
      } catch (error) {
        console.warn('ElevenLabs TTS failed, falling back to window.speechSynthesis:', error);
        try {
          const synth = window.speechSynthesis;
          if (!synth) return;
          synth.cancel();
          const utterance = new SpeechSynthesisUtterance(last.message);
          if (voice) utterance.voice = voice;
          else utterance.lang = 'en-US';
          utterance.rate = 1.0;
          utterance.pitch = 1.05;
          utterance.volume = 1.0;
          synth.speak(utterance);
        } catch (e) {
          console.warn('Fallback TTS also not available', e);
        }
      }
    };

    playTTS();
  }, [messages, ttsEnabled, voice]);

  const isBalanceExhausted = wordBalance !== null && wordBalance <= 0;

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isCompleted || isBalanceExhausted) return;

    const userMessage = { role: 'user', message: input, timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 35000);
      let response;
      try {
        response = await aiChat.sendMessage(moduleId, chapterId, input);
      } finally {
        clearTimeout(timeoutId);
      }
      const aiMessage = { role: 'assistant', message: response.aiMessage, timestamp: new Date() };
      setMessages((prev) => [...prev, aiMessage]);
      if (response.wordBalance !== undefined) setWordBalance(response.wordBalance);
      if (response.ssiScore) {
        if (ssiScore) {
          setSsiDelta(response.ssiScore.overall - ssiScore.overall);
          setTimeout(() => setSsiDelta(0), 3000);
        }
        setSSIScore(response.ssiScore);
      }
      if (response.currentSurgeStage) {
        setCurrentStage(response.currentSurgeStage);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      if (error?.needsTopup || error?.response?.status === 402) {
        setWordBalance(0);
        setShowTopup(true);
        setMessages((prev) => prev.slice(0, -1));
        return;
      }
      const errorText = error?.name === 'AbortError'
        ? 'Request timed out. Please try again.'
        : error?.error || error?.message || 'Sorry, I encountered an error. Please try again.';
      const errorMessage = {
        role: 'assistant',
        message: errorText,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinishChapter = async () => {
    if (isCompleted || finishing) return;
    setFinishing(true);
    try {
      const response = await aiChat.finishChapterChat(moduleId, chapterId);
      setIsCompleted(true);
      if (response.finalSSI) {
        setSSIScore(response.finalSSI);
      }
      // Use ONLY the dedicated completion-status endpoint as the single source of truth
      let currentDone = false;
      try {
        const completionStatus = await auth.checkCompletionStatus();
        const currentModuleDetail = completionStatus.details.find(d => d.moduleId === moduleId);
        currentDone = currentModuleDetail ? currentModuleDetail.isComplete === true : false;
      } catch (e) {
        // If the endpoint fails, default to false — don't guess
        currentDone = false;
      }
      setAllModulesCompleted(currentDone);
      if (currentDone) {
        alert('🎉 Congratulations! You\'ve completed this module! You can now submit your idea.');
      } else {
        alert('✅ Chapter AI session completed! Your final SSI score for this chapter has been recorded.');
      }
    } catch (error) {
      console.error('Failed to finish chapter:', error);
      alert('❌ Failed to finish chapter: ' + (error?.error || error?.message || 'Unknown error'));
    } finally {
      setFinishing(false);
    }
  };

  const filteredMessages = messages.filter((m) => !(m.role === 'user' && m.message === AUTO_SURGE_SEED));

  return (
    <>
    <div className="flex flex-col rounded-3xl border border-[#e7c860]/25 shadow-xl overflow-hidden h-full bg-[#06120b]" style={{ fontFamily: 'var(--font-rajdhani),system-ui,sans-serif' }}>
      {/* Dark Premium Bot Header */}
      <div className="bg-gradient-to-br from-[#0f2a1c] to-[#08160d] text-white px-5 py-4 flex flex-col justify-center relative overflow-hidden shrink-0 border-b border-[#e7c860]/15">
        <div className="flex items-center gap-3 relative z-10 w-full mb-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#e7c860] to-[#b8932f] rounded-lg flex items-center justify-center text-[#0b2016] flex-shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold tracking-tight whitespace-nowrap text-white" style={{ fontFamily: 'var(--font-oxanium),sans-serif' }}>
              Zunnova AI
            </h3>
            <p className="text-[11px] text-[#9fb3a6]">Mentorship Assistant</p>
          </div>
          <button
            type="button"
            onClick={() => setTtsEnabled((v) => !v)}
            className="text-[#9fb3a6] hover:text-[#e7c860] transition"
          >
            {ttsEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>

        {/* Score Card within header (from image) */}
        <div className="bg-[#08160d]/70 rounded-xl p-4 w-full flex flex-col border border-[#e7c860]/20">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-bold tracking-widest text-[#9fb3a6] uppercase">FOUNDER PATH</span>
            <span className="text-xs font-bold text-[#e7c860]" style={{ fontFamily: 'var(--font-oxanium),sans-serif' }}>{ssiBandName(ssiScore ? ssiScore.overall : 0)}</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div
              className="h-1.5 rounded-full transition-all duration-1000"
              style={{ width: `${ssiScore ? ssiScore.overall : 0}%`, background: 'linear-gradient(90deg,#d1ad45,#f5e3a1)' }}
            />
          </div>
        </div>
      </div>

      {/* Removed old SSI Score Overview since we integrated it into the header block */}
      {ssiScore && (
        <div className="hidden">
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5 bg-[#06120b] scroll-smooth">
        {filteredMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center px-4 animate-fade-in-up">
            <div className="p-8 rounded-3xl max-w-sm border border-[#e7c860]/15 shadow-sm" style={{ background: 'linear-gradient(162deg,rgba(18,42,28,.7),rgba(9,22,15,.7))' }}>
              <div className="w-16 h-16 bg-[#e7c860]/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#e7c860]/20">
                <Bot className="w-8 h-8 text-[#e7c860]" />
              </div>
              <p className="text-white font-bold mb-2 text-lg" style={{ fontFamily: 'var(--font-oxanium),sans-serif' }}>Hello from Zunnova!</p>
              <p className="text-sm text-[#9fb3a6] font-medium leading-relaxed">I'm here to help you reflect on this module and build your SSI framework.</p>
            </div>
          </div>
        ) : (
          filteredMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}
              style={{ animationFillMode: 'both' }}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#F5D76E] flex items-center justify-center mr-3 flex-shrink-0 shadow-md shadow-[#D4AF37]/20 border border-white/50 mt-1">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}

              <div
                className={`max-w-[85%] px-5 py-3.5 shadow-sm text-sm md:text-base leading-relaxed break-words whitespace-pre-wrap ${msg.role === 'user'
                  ? 'bg-gradient-to-br from-[#e7c860] to-[#b8932f] text-[#0b2016] font-medium rounded-2xl rounded-tr-md'
                  : 'bg-[#0f2a1c] text-[#dce6df] rounded-2xl rounded-tl-md border border-[#e7c860]/15'
                  }`}
              >
                {msg.role === 'assistant' ? stripMarkdown(msg.message) : msg.message}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center ml-3 flex-shrink-0 shadow-md mt-1 border border-white/10">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex justify-start animate-fade-in">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#F5D76E] flex items-center justify-center mr-3 flex-shrink-0 shadow-md shadow-[#D4AF37]/20 border border-white/50">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-[#0f2a1c] px-5 py-4 rounded-2xl rounded-tl-md border border-[#e7c860]/15 shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full border-[2.5px] border-dotted border-[#e7c860] animate-spin" style={{ animationDuration: '1.2s' }}></div>
                <span className="text-sm text-[#9fb3a6] font-medium italic">Zunnova is thinking...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Input Area */}
      {!isCompleted ? (
        <div className="bg-[#08160d]/90 backdrop-blur-md p-4 border-t border-[#e7c860]/15 shrink-0 relative">
          {wordBalance !== null && (
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[10px] md:text-xs font-semibold ${isBalanceExhausted ? 'text-red-400' : wordBalance <= 500 ? 'text-orange-400' : 'text-[#9fb3a6]'}`}>
                {isBalanceExhausted ? 'Word balance exhausted' : `${wordBalance.toLocaleString()} words remaining`}
              </span>
              <button type="button" onClick={() => setShowTopup(true)} className="text-[10px] md:text-xs font-bold text-[#e7c860] hover:underline">
                {isBalanceExhausted ? 'Top Up' : 'View Packages'}
              </button>
            </div>
          )}
          {isBalanceExhausted ? (
            <button
              type="button"
              onClick={() => setShowTopup(true)}
              className="w-full py-3.5 bg-gradient-to-r from-[#e7c860] to-[#b8932f] text-[#0b2016] rounded-2xl font-bold text-sm hover:shadow-lg transition-all"
            >
              Top Up to Continue Chatting
            </button>
          ) : (
            <form onSubmit={handleSendMessage} className="relative z-10 flex gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => {
                    const words = e.target.value.trim().split(/\s+/).filter(Boolean);
                    if (words.length <= 50) setInput(e.target.value);
                  }}
                  placeholder="Ask Zunnova anything..."
                  className="w-full px-5 py-3.5 pr-16 bg-[#0f2a1c] border border-[#e7c860]/20 text-white rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#e7c860] focus:border-[#e7c860] transition-all text-sm md:text-base shadow-sm placeholder-[#6f8677] font-medium"
                  disabled={isLoading}
                />
                <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold ${
                  (input.trim().split(/\s+/).filter(Boolean).length || 0) >= 45 ? 'text-orange-400' : 'text-[#6f8677]'
                }`}>
                  {input.trim() ? input.trim().split(/\s+/).filter(Boolean).length : 0}/50
                </span>
              </div>
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-gradient-to-r from-[#e7c860] to-[#b8932f] text-[#0b2016] w-14 h-14 rounded-2xl hover:shadow-lg hover:shadow-[#e7c860]/30 disabled:opacity-50 disabled:hover:shadow-none transition-all flex items-center justify-center flex-shrink-0 border border-[#f5e3a1]/40"
              >
                <Send className="w-5 h-5 ml-1" />
              </button>
            </form>
          )}

          {messages.length > 0 && (
            <div className="mt-4 pt-4 border-t border-[#e7c860]/12">
              <button
                onClick={handleFinishChapter}
                disabled={finishing || isLoading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#0b2016] to-[#0f2a1c] text-[#e7c860] border border-[#e7c860]/30 px-4 py-3 rounded-xl hover:shadow-lg hover:border-[#e7c860]/60 disabled:opacity-50 transition-all font-semibold text-sm tracking-wide"
              >
                <CheckCircle className="w-4 h-4" />
                {finishing ? 'Finishing...' : 'Submit Reflection & Finalize'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#06120b] text-white p-5 border-t border-[#e7c860]/15 shrink-0 text-center">
          {allModulesCompleted ? (
            <div>
              <div className="flex justify-center mb-3">
                <Trophy className="w-8 h-8 text-[#e7c860]" />
              </div>
              <p className="font-bold text-[#f5e3a1] mb-1" style={{ fontFamily: 'var(--font-oxanium),sans-serif' }}>Module Complete!</p>
              <p className="text-xs text-[#9fb3a6] mb-4">You have successfully finished all chapters for this module.</p>
              <button
                onClick={() => router.push('/student/submission')}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#e7c860] to-[#b8932f] text-[#0b2016] px-4 py-3 rounded-xl hover:shadow-lg transition-all font-bold border border-[#f5e3a1]/40"
              >
                Submit Your Idea
              </button>
            </div>
          ) : (
            <div className="py-2">
              <CheckCircle className="w-8 h-8 text-[#e7c860] mx-auto mb-3" />
              <p className="text-sm font-bold text-white mb-1">Session Complete</p>
              <p className="text-xs text-[#9fb3a6] font-medium">Your final SSI score is logged.</p>
            </div>
          )}
        </div>
      )}
    </div>

    <TopupPopup
      isOpen={showTopup}
      onClose={() => setShowTopup(false)}
      onSuccess={(newBalance) => setWordBalance(newBalance)}
    />
    </>
  );
}
