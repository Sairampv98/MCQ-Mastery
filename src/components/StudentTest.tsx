import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clock, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  Hand,
  Frown,
  RefreshCcw,
  Play,
  Check,
  X
} from 'lucide-react';
import { TestConfig, StudentResult, StudentResponse, Question } from '../types';
import { randomizeOptions, shuffleArray } from '../utils/parser';
import { cn } from '../App';
import ReactMarkdown from 'react-markdown';

interface StudentTestProps {
  initialConfig: TestConfig | null;
}

export default function StudentTest({ initialConfig }: StudentTestProps) {
  const [config, setConfig] = useState<TestConfig | null>(initialConfig);
  const [studentName, setStudentName] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<StudentResponse[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [randomizedQuestions, setRandomizedQuestions] = useState<Question[]>([]);
  const [currentQuestionStartTime, setCurrentQuestionStartTime] = useState<number>(0);

  useEffect(() => {
    if (initialConfig) {
      setConfig(initialConfig);
    }
  }, [initialConfig]);

  const startTest = () => {
    if (!config || !studentName.trim()) return;
    
    // Randomize options for each question AND shuffle question order
    const randomized = shuffleArray(config.questions.map(q => randomizeOptions(q)));
    setRandomizedQuestions(randomized);
    
    setTimeLeft(config.timeLimit);
    setIsStarted(true);
    setStartTime(Date.now());
    setCurrentQuestionStartTime(Date.now());
    
    // Initialize responses
    setResponses(randomized.map(q => ({
      questionId: q.id,
      selectedOption: '',
      timeTaken: 0,
      needsAttention: false,
      feedback: 'none'
    })));
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isStarted && !isFinished && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            finishTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isStarted, isFinished, timeLeft]);

  const handleOptionSelect = (option: string) => {
    const now = Date.now();
    const timeTaken = Math.floor((now - currentQuestionStartTime) / 1000);
    
    setResponses(prev => {
      const newResponses = [...prev];
      newResponses[currentIndex] = {
        ...newResponses[currentIndex],
        selectedOption: option,
        timeTaken: newResponses[currentIndex].timeTaken + timeTaken
      };
      return newResponses;
    });
    
    setCurrentQuestionStartTime(now);
  };

  const toggleFeedback = () => {
    setResponses(prev => {
      const newResponses = [...prev];
      newResponses[currentIndex] = {
        ...newResponses[currentIndex],
        needsAttention: !newResponses[currentIndex].needsAttention
      };
      return newResponses;
    });
  };

  const finishTest = () => {
    setIsFinished(true);
  };

  const exportResult = () => {
    if (!config) return;

    // Map responses back to original keys and sort by original question order
    const mappedResponses = config.questions.map(originalQ => {
      const randomizedQ = randomizedQuestions.find(q => q.id === originalQ.id);
      const resp = responses.find(r => r.questionId === originalQ.id);
      
      return {
        questionId: originalQ.id,
        selectedOption: (resp?.selectedOption && randomizedQ?.originalMapping) 
          ? randomizedQ.originalMapping[resp.selectedOption] 
          : (resp?.selectedOption || ''),
        timeTaken: resp?.timeTaken || 0,
        needsAttention: resp?.needsAttention || false,
        feedback: resp?.feedback || 'none'
      };
    });

    const result: StudentResult = {
      studentName,
      testId: config.id,
      responses: mappedResponses,
      totalTime: Math.floor((Date.now() - (startTime || 0)) / 1000),
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${studentName.replace(/\s+/g, '_')}_result.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!config) {
    return (
      <div className="max-w-xl mx-auto text-center py-20">
        <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/10">
          <AlertCircle className="w-10 h-10 text-amber-400" />
        </div>
        <h2 className="text-2xl font-bold mb-4">No Test Loaded</h2>
        <p className="text-gray-400 mb-8">Please import a test configuration JSON file to begin.</p>
      </div>
    );
  }

  if (!isStarted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto bg-white/5 border border-white/10 rounded-[2.5rem] p-12 shadow-2xl"
      >
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Play className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold">{config.title}</h2>
            <p className="text-gray-400">{config.questions.length} Questions • {config.timeLimit / 60} Minutes</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Enter Your Full Name</label>
            <input 
              type="text" 
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full bg-[#0f0f0f] border border-white/10 rounded-2xl px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              placeholder="John Doe"
            />
          </div>

          <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
            <h4 className="text-sm font-bold text-gray-300 mb-3 uppercase tracking-wider">Instructions</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Randomized options for every student.
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Timer runs in the background (no stress!).
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Use the index finger icon to mark questions for review.
              </li>
            </ul>
          </div>

          <button 
            onClick={startTest}
            disabled={!studentName.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-5 rounded-2xl text-lg transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Start Assessment
          </button>
        </div>
      </motion.div>
    );
  }

  if (isFinished) {
    // Compute score by index alignment between `randomizedQuestions` and `responses`.
    // This avoids issues when question `id` values are duplicated in imported data.
    const score = randomizedQuestions.reduce((acc, q, idx) => {
      const resp = responses[idx];
      if (!resp) return acc;
      return acc + (resp.selectedOption === q.correctAnswer ? 1 : 0);
    }, 0);
    const percentage = (score / randomizedQuestions.length) * 100;

    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto space-y-8"
      >
        <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-12 text-center shadow-2xl">
          <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-emerald-500/20">
            <CheckCircle2 className="w-12 h-12 text-emerald-400" />
          </div>
          <h2 className="text-4xl font-bold mb-4">Assessment Complete!</h2>
          <p className="text-xl text-gray-400 mb-12">Great job, {studentName}. Your responses have been recorded.</p>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto mb-12">
            <div className="bg-white/5 p-8 rounded-3xl border border-white/5">
              <p className="text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest">Score</p>
              <p className="text-5xl font-black text-indigo-400">{score} / {randomizedQuestions.length}</p>
              <p className="text-sm text-gray-500 mt-2">{percentage.toFixed(1)}% Accuracy</p>
            </div>
            <div className="bg-white/5 p-8 rounded-3xl border border-white/5">
              <p className="text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest">Time Taken</p>
              <p className="text-5xl font-black text-emerald-400">
                {Math.floor((Date.now() - (startTime || 0)) / 60000)}m
              </p>
              <p className="text-sm text-gray-500 mt-2">Total Duration</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button 
              onClick={exportResult}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-indigo-500/20"
            >
              <Download className="w-5 h-5" />
              Download Result JSON
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-2xl font-bold px-4">Review Answers</h3>
          {randomizedQuestions.map((q, idx) => {
            // Use positional mapping to find the student's response for this question.
            const resp = responses[idx];
            const isCorrect = resp?.selectedOption === q.correctAnswer;
            
            return (
              <div key={idx} className={cn(
                "bg-white/5 border rounded-3xl p-8 transition-all",
                isCorrect ? "border-emerald-500/20" : "border-rose-500/20"
              )}>
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black bg-white/10 px-3 py-1 rounded-full uppercase tracking-widest text-gray-400">Q{q.id}</span>
                    {isCorrect ? (
                      <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Correct
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-rose-400 flex items-center gap-1">
                        <X className="w-3 h-3" /> Incorrect
                      </span>
                    )}
                    {resp?.needsAttention && (
                      <span className="text-xs font-bold text-amber-400 flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                        <Hand className="w-3 h-3" /> Attention Needed
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-gray-500">{q.tag}</span>
                </div>
                <div className="prose prose-invert max-w-none mb-8">
                  <ReactMarkdown>{q.text}</ReactMarkdown>
                </div>
                <div className="grid md:grid-cols-2 gap-4 mb-8">
                  {Object.entries(q.options).map(([key, val]) => (
                    <div key={key} className={cn(
                      "p-4 rounded-2xl border text-sm flex items-center gap-3",
                      key === q.correctAnswer ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : 
                      key === resp?.selectedOption ? "bg-rose-500/10 border-rose-500/30 text-rose-400" :
                      "bg-white/5 border-white/5 text-gray-500"
                    )}>
                      <span className="font-black w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center shrink-0">{key}</span>
                      {val}
                    </div>
                  ))}
                </div>
                {q.explanation && (
                  <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-2xl p-6">
                    <p className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">Explanation</p>
                    <p className="text-sm text-gray-300 leading-relaxed">{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>
    );
  }

  const currentQuestion = randomizedQuestions[currentIndex];
  const currentResponse = responses[currentIndex];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Bar */}
      <div className="fixed top-16 left-0 w-full h-1 bg-white/5 z-40">
        <motion.div 
          className="h-full bg-indigo-600 shadow-[0_0_10px_rgba(79,70,229,0.5)]"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex + 1) / randomizedQuestions.length) * 100}%` }}
        />
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="flex-1 w-full space-y-8">
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8">
              <span className="text-xs font-black text-gray-600 uppercase tracking-widest">
                {currentIndex + 1} / {randomizedQuestions.length}
              </span>
            </div>

            <div className="mb-12">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-black text-indigo-400 uppercase tracking-[0.2em] block">Question {currentQuestion.id}</span>
                {currentResponse?.needsAttention && (
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center gap-2 px-3 py-1 bg-amber-500/20 border border-amber-500/30 rounded-full"
                  >
                    <Hand className="w-3 h-3 text-amber-400" />
                    <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider">Needs Attention</span>
                  </motion.div>
                )}
              </div>
              <div className="text-xl md:text-2xl font-medium leading-relaxed text-gray-100 prose prose-invert max-w-none">
                <ReactMarkdown>{currentQuestion.text}</ReactMarkdown>
              </div>
            </div>

            <div className="grid gap-4">
              {Object.entries(currentQuestion.options).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => handleOptionSelect(key)}
                  className={cn(
                    "group p-6 rounded-2xl border-2 text-left transition-all duration-300 flex items-center gap-6",
                    currentResponse?.selectedOption === key 
                      ? "bg-indigo-600/10 border-indigo-600 shadow-lg shadow-indigo-500/10" 
                      : "bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/[0.07]"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg transition-all",
                    currentResponse?.selectedOption === key 
                      ? "bg-indigo-600 text-white" 
                      : "bg-white/5 text-gray-500 group-hover:text-gray-300"
                  )}>
                    {key}
                  </div>
                  <span className={cn(
                    "text-lg transition-colors",
                    currentResponse?.selectedOption === key ? "text-white font-medium" : "text-gray-400 group-hover:text-gray-200"
                  )}>
                    {val}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between px-4">
            <button
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="p-4 rounded-2xl bg-white/5 border border-white/10 text-gray-400 hover:text-white disabled:opacity-20 transition-all"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            
            <div className="flex gap-4">
              {currentIndex === randomizedQuestions.length - 1 ? (
                <button
                  onClick={finishTest}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-10 py-4 rounded-2xl shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
                >
                  Finish Test <CheckCircle2 className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setCurrentIndex(prev => Math.min(randomizedQuestions.length - 1, prev + 1));
                    setCurrentQuestionStartTime(Date.now());
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-10 py-4 rounded-2xl shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
                >
                  Next Question <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="w-full md:w-64 space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-6">Feedback</h4>
            <div className="space-y-4">
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={toggleFeedback}
                className={cn(
                  "w-full p-6 rounded-2xl border-2 flex flex-col items-center justify-center gap-3 transition-all duration-300",
                  currentResponse?.needsAttention 
                    ? "bg-amber-500/20 border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.2)] text-amber-400" 
                    : "bg-white/5 border-white/5 text-gray-500 hover:border-white/20 hover:text-gray-300"
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center transition-all",
                  currentResponse?.needsAttention ? "bg-amber-500 text-black" : "bg-white/5"
                )}>
                  <Hand className="w-6 h-6" />
                </div>
                <span className="text-sm font-black uppercase tracking-wider">Needs Attention</span>
              </motion.button>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center gap-3 text-gray-500 mb-2">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-widest">Time Remaining</span>
            </div>
            <p className={cn(
              "text-3xl font-black tabular-nums",
              timeLeft < 300 ? "text-rose-500 animate-pulse" : "text-white"
            )}>
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
