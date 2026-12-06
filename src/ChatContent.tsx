import React, { useState, useEffect, useRef } from 'react';
import { Send, User as UserIcon, Sparkles, ArrowLeft, FlaskConical, ChevronRight, Star, RotateCcw, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User as FirebaseUser } from 'firebase/auth';
import { wrapTitle } from './lib/textUtils';
import { translations, Language } from './translations';

import { getAlmaQuestions, Question } from './data/almaQuestions';
import { scoreAssessment, ALMA_RESULT_TEXTS, AXIS_PRODUCT, AlmaAssessment } from './data/almaScoring';

interface Message {
  id: string;
  text: string;
  sender: 'alma' | 'user';
  options?: { label: string; value: string }[];
}

export default function ChatContent({ 
  isPremium, 
  onNavigate, 
  user, 
  onRequireAuth, 
  onSaveAssessment,
  savedAssessment,
  onResetAssessment,
  lang
}: { 
  isPremium: boolean, 
  onNavigate: (v: any, productId?: string, type?: any) => void,
  user?: FirebaseUser | null,
  onRequireAuth: () => void,
  onSaveAssessment: (results: any) => void,
  savedAssessment?: any,
  onResetAssessment: () => void,
  lang: Language
}) {
  const QUESTIONS = React.useMemo(() => getAlmaQuestions(lang), [lang]);
  const t = translations[lang].alma;
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [isWaitingForAuth, setIsWaitingForAuth] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const hasInitialized = useRef(false);
  // Réponses lues de façon synchrone : le state `answers` est périmé dans les timers de fin de parcours.
  const answersRef = useRef<Record<number, string>>({});

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      
      // If Alma is typing or just sent a message, try to position so the previous user message is at the top
      if (messages.length >= 2) {
        const lastUserMsgIndex = [...messages].reverse().findIndex(m => m.sender === 'user');
        if (lastUserMsgIndex !== -1) {
          const actualIndex = messages.length - 1 - lastUserMsgIndex;
          const lastUserMsg = messages[actualIndex];
          if (messageRefs.current[lastUserMsg.id]) {
            messageRefs.current[lastUserMsg.id]?.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
          }
        }
      }
    }
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    if (savedAssessment?.version === 2) {
      setShowResults(true);
    } else if (!hasInitialized.current) {
      hasInitialized.current = true;
      // Start immediately with first question if no saved result
      askQuestion(0);
    }
  }, [savedAssessment]);

  // Handle auth success during the waiting state
  useEffect(() => {
    if (isWaitingForAuth && user) {
      setIsWaitingForAuth(false);
      handleComplete();
    }
  }, [user, isWaitingForAuth]);

  const askQuestion = (index: number) => {
    // Prevent duplicate questions if one is already being asked or present
    if (index === 0 && messages.some(m => m.id === `q-${QUESTIONS[0].id}`)) return;

    if (index >= QUESTIONS.length) {
      if (!user) {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          setMessages(prev => {
            if (prev.some(m => m.id === 'auth-req')) return prev;
            return [...prev, {
              id: `auth-req`,
              sender: 'alma',
              text: t.auth_required
            }];
          });
          setIsWaitingForAuth(true);
          setTimeout(() => onRequireAuth(), 1500);
        }, 1000);
        return;
      }
      handleComplete();
      return;
    }

    const q = QUESTIONS[index];
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => {
        // Final guard against duplicates
        if (prev.some(m => m.id === `q-${q.id}`)) return prev;
        return [...prev, {
          id: `q-${q.id}`,
          sender: 'alma',
          text: q.question,
          options: q.options
        }];
      });
    }, 800);
  };

  const handleComplete = () => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: `bilan-wait`,
        sender: 'alma',
        text: t.preparing_bilan
      }]);
      
      const result: AlmaAssessment = scoreAssessment(answersRef.current);

      setTimeout(() => {
        onSaveAssessment(result);
        setShowResults(true);
      }, 2500);
    }, 1500);
  };

  const handleOptionClick = (value: string, label: string) => {
    answersRef.current = { ...answersRef.current, [QUESTIONS[currentQuestionIndex].id]: value };
    setAnswers(prev => ({ ...prev, [QUESTIONS[currentQuestionIndex].id]: value }));
    
    const userMsg: Message = {
      id: `user-opt-${Date.now()}`,
      sender: 'user',
      text: label
    };
    setMessages(prev => [...prev, userMsg]);

    // Show validation briefly before next question
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, { 
        id: `val-${Date.now()}`, 
        sender: 'alma', 
        text: QUESTIONS[currentQuestionIndex].validation || (lang === 'fr' ? "Merci pour votre réponse." : lang === 'en' ? "Thank you for your answer." : "Vielen Dank für Ihre Antwort.")
      }]);

      setTimeout(() => {
        const nextIndex = currentQuestionIndex + 1;
        setCurrentQuestionIndex(nextIndex);
        askQuestion(nextIndex);
      }, 1500);
    }, 600);
  };

  const getValidationText = (index: number) => {
    return QUESTIONS[index].validation || (lang === 'fr' ? "Merci pour votre réponse." : lang === 'en' ? "Thank you for your answer." : "Vielen Dank für Ihre Antwort.");
  };

  if (showResults) {
    const rt = ALMA_RESULT_TEXTS[lang] || ALMA_RESULT_TEXTS.fr;
    const assessment: AlmaAssessment | undefined = savedAssessment?.version === 2 ? savedAssessment : undefined;
    const axes = assessment?.axes ?? [];
    const restart = () => {
      onResetAssessment();
      answersRef.current = {};
      setMessages([]);
      setCurrentQuestionIndex(0);
      setAnswers({});
      setShowResults(false);
      // L'effet sur savedAssessment relance la première question une fois le bilan effacé.
      hasInitialized.current = false;
    };
    return (
      <div className="min-h-screen bg-botanik-bg pb-20 animate-in fade-in duration-1000">
        <div className="bg-botanik-green text-white px-8 py-16 rounded-b-[48px] mb-8 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.15)_0%,transparent_70%)]" />
          <Sparkles className="w-12 h-12 text-botanik-orange mx-auto mb-6 relative z-10" />
          <h1 className="text-3xl font-bold mb-3 relative z-10">{rt.title}</h1>
          <p className="text-white/70 max-w-xl mx-auto text-sm leading-relaxed relative z-10">{rt.intro}</p>
        </div>

        <div className="px-6 space-y-6 max-w-[800px] mx-auto">
          {assessment?.healthNote && (
            <div role="note" className="bg-[#FFF8F0] border border-botanik-orange/30 text-botanik-green rounded-2xl p-5 text-sm leading-relaxed">
              {rt.healthNote}
            </div>
          )}

          {assessment?.minor ? (
            <div role="note" className="bg-white p-8 rounded-[32px] border border-botanik-green/5 shadow-sm">
              <p className="text-botanik-green/80 leading-relaxed">{rt.minorNote}</p>
            </div>
          ) : axes.length === 0 ? (
            <div className="bg-white p-8 rounded-[32px] border border-botanik-green/5 shadow-sm">
              <h2 className="text-2xl font-extrabold text-botanik-green mb-3">{rt.balancedTitle}</h2>
              <p className="text-botanik-green/70 leading-relaxed">{rt.balancedDesc}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {axes.map((axis, i) => (
                <div key={axis.id} className="bg-white p-8 rounded-[32px] border border-botanik-green/5 shadow-sm">
                  <p className="text-[10px] font-bold text-botanik-orange uppercase tracking-widest mb-2">{rt.axisLabel} {i + 1}</p>
                  <h2 className="text-2xl font-extrabold text-botanik-green mb-2">{rt.axes[axis.id].label}</h2>
                  <p className="text-botanik-green/70 leading-relaxed mb-6">{rt.axes[axis.id].desc}</p>
                  <button
                    onClick={() => onNavigate('product-detail', AXIS_PRODUCT[axis.id])}
                    className="bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] px-6 py-3 rounded-xl font-bold text-sm transition-all"
                  >
                    {rt.seeProduct}
                  </button>
                </div>
              ))}
            </div>
          )}

          {!assessment?.minor && (
          <div className="bg-botanik-green text-white p-8 rounded-[32px] flex flex-col md:flex-row items-center gap-6">
            <FlaskConical className="w-10 h-10 text-botanik-orange shrink-0" />
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-xl font-bold mb-1">{rt.labName}</h3>
              <p className="text-white/70 text-sm leading-relaxed mb-4">{rt.labDesc}</p>
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <button onClick={() => onNavigate('machine')} className="bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] px-6 py-3 rounded-xl font-bold text-sm transition-all">
                  {rt.labCta}
                </button>
                <button onClick={() => onNavigate('protocoles')} className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all">
                  {rt.protocolsCta}
                </button>
              </div>
            </div>
          </div>

          )}

          <p className="text-xs text-botanik-green/50 leading-relaxed px-2">{rt.precaution}</p>

          <button
            onClick={restart}
            className="w-full py-8 text-botanik-green/40 font-bold text-xs uppercase tracking-widest hover:text-botanik-green/70 transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-3 h-3" />
            {rt.redo}
          </button>
        </div>
      </div>
    );
  }


  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)] bg-botanik-bg">
      {/* Header */}
      <div className="bg-white border-b border-botanik-green/5 px-6 py-4 flex items-center gap-4 sticky top-0 z-30">
        <div className="w-10 h-10 bg-botanik-green rounded-xl flex items-center justify-center text-botanik-orange">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-bold text-botanik-green">ALMA</h2>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] text-botanik-green/40 font-bold uppercase tracking-widest">{t.online}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col max-w-[800px] mx-auto w-full">
        {/* Messages Area */}
        <div className="flex-1 px-6 py-8 md:py-16 space-y-6">
          <AnimatePresence mode="wait">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div className="w-20 h-20 bg-botanik-green/5 rounded-full flex items-center justify-center mb-6">
                  <Sparkles className="w-10 h-10 text-botanik-orange animate-pulse" />
                </div>
                <h3 className="text-2xl font-bold text-botanik-green mb-2">{t.diagnostic_title}</h3>
                <p className="text-botanik-green/60 max-w-xs text-sm leading-relaxed">
                  {t.guided_session}
                </p>
              </div>
            )}
            {messages.map((msg) => (
              <motion.div 
                key={msg.id}
                ref={el => { if (el) messageRefs.current[msg.id] = el; }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} scroll-mt-24`}
              >
                <div className={`w-full max-w-[90%] space-y-6 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div 
                    className={`p-6 md:p-10 rounded-[32px] md:rounded-[48px] text-xl md:text-2xl font-medium leading-relaxed shadow-sm ${
                      msg.sender === 'user' 
                        ? 'bg-botanik-green text-white rounded-tr-none' 
                        : 'bg-white text-botanik-green border border-botanik-green/5 rounded-tl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                  
                  {/* Options */}
                  {msg.options && msg.sender === 'alma' && (
                    <div className="grid grid-cols-1 gap-3 mt-8">
                      {msg.options.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => handleOptionClick(opt.value, opt.label)}
                          className="w-full p-6 md:p-8 bg-white border border-botanik-green/10 rounded-2xl md:rounded-3xl text-left text-base md:text-lg font-bold text-botanik-green hover:border-botanik-orange hover:text-botanik-orange transition-all flex justify-between items-center group shadow-sm active:scale-95"
                        >
                          {opt.label}
                          <ChevronRight className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {isTyping && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white border border-botanik-green/5 p-4 rounded-2xl rounded-tl-none flex gap-1 items-center">
                <div className="w-1.5 h-1.5 bg-botanik-green/20 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-botanik-green/20 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-botanik-green/20 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input & Info Area */}
        <div className="p-6 md:p-8 bg-white border-t border-botanik-green/5 sticky bottom-0 z-30 lg:bottom-0">
          <div className="w-full h-1 bg-botanik-green/5 rounded-full mb-6 overflow-hidden">
            <motion.div 
              className="h-full bg-botanik-orange"
              initial={{ width: 0 }}
              animate={{ width: `${((currentQuestionIndex + 1) / QUESTIONS.length) * 100}%` }}
              transition={{ duration: 1 }}
            />
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
            <button onClick={() => onNavigate('faq')} className="font-bold text-botanik-green/60 underline underline-offset-4 hover:text-botanik-green">
              {ALMA_RESULT_TEXTS[lang]?.faq ?? ALMA_RESULT_TEXTS.fr.faq}
            </button>
            <button onClick={() => onNavigate('contact')} className="font-bold text-botanik-green/60 underline underline-offset-4 hover:text-botanik-green">
              {ALMA_RESULT_TEXTS[lang]?.contact ?? ALMA_RESULT_TEXTS.fr.contact}
            </button>
          </div>

          <p className="mt-4 text-[10px] text-center text-botanik-green/20 uppercase font-bold tracking-[0.2em]">
            {t.question} {currentQuestionIndex + 1} / {QUESTIONS.length} • {t.guided_session}
          </p>
        </div>
      </div>
    </div>
  );
}