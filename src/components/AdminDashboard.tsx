import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Clock, 
  Download, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  BarChart3, 
  Users,
  Timer,
  Trash2,
  Plus
} from 'lucide-react';
import { parseMCQText } from '../utils/parser';
import { TestConfig, StudentResult, Question, ClassAnalytics } from '../types';
import AnalyticsDashboard from './AnalyticsDashboard';
import { cn } from '../App';

interface AdminDashboardProps {
  initialResult: StudentResult | null;
}

export default function AdminDashboard({ initialResult }: AdminDashboardProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [timeLimit, setTimeLimit] = useState(3600); // 1 hour default
  const [testTitle, setTestTitle] = useState('New MCQ Test');
  const [results, setResults] = useState<StudentResult[]>([]);
  const [activeTab, setActiveTab] = useState<'create' | 'analyze'>('create');

  useEffect(() => {
    if (initialResult) {
      setResults(prev => [...prev, initialResult]);
      setActiveTab('analyze');
    }
  }, [initialResult]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = parseMCQText(text);
        setQuestions(parsed);
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Error parsing file');
      }
    };
    reader.readAsText(file);
  };

  const exportTestConfig = () => {
    if (questions.length === 0) return;
    
    const config: TestConfig = {
      id: crypto.randomUUID(),
      title: testTitle,
      questions,
      timeLimit,
      createdAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${testTitle.replace(/\s+/g, '_')}_config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResultUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target?.result as string);
          if (json.studentName && json.responses) {
            setResults(prev => {
              // Avoid duplicates
              if (prev.some(r => r.studentName === json.studentName && r.timestamp === json.timestamp)) return prev;
              return [...prev, json];
            });
          }
        } catch (err) {
          console.error('Error parsing result file', err);
        }
      };
      reader.readAsText(file);
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">Create tests or analyze student performance.</p>
        </div>
        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
          <button 
            onClick={() => setActiveTab('create')}
            className={cn(
              "px-6 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
              activeTab === 'create' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" : "text-gray-400 hover:text-white"
            )}
          >
            <Plus className="w-4 h-4" /> Create Test
          </button>
          <button 
            onClick={() => setActiveTab('analyze')}
            className={cn(
              "px-6 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
              activeTab === 'analyze' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" : "text-gray-400 hover:text-white"
            )}
          >
            <BarChart3 className="w-4 h-4" /> Analyze Results
          </button>
        </div>
      </div>

      {activeTab === 'create' ? (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  Test Configuration
                </h2>
                {questions.length > 0 && (
                  <span className="text-xs font-medium bg-indigo-500/20 text-indigo-400 px-3 py-1 rounded-full">
                    {questions.length} Questions Loaded
                  </span>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Test Title</label>
                  <input 
                    type="text" 
                    value={testTitle}
                    onChange={(e) => setTestTitle(e.target.value)}
                    className="w-full bg-[#0f0f0f] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                    placeholder="e.g., AWS Cloud Practitioner Quiz"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Time Limit (Minutes)</label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input 
                        type="number" 
                        value={timeLimit / 60}
                        onChange={(e) => setTimeLimit(parseInt(e.target.value) * 60)}
                        className="w-full bg-[#0f0f0f] border border-white/10 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Upload Questions (.txt)</label>
                    <label className="flex items-center justify-center w-full bg-[#0f0f0f] border border-dashed border-white/20 rounded-xl px-4 py-3 cursor-pointer hover:border-indigo-500/50 transition-all group">
                      <Upload className="w-4 h-4 text-gray-500 mr-2 group-hover:text-indigo-400" />
                      <span className="text-sm text-gray-400 group-hover:text-white">Choose File</span>
                      <input type="file" className="hidden" accept=".txt" onChange={handleFileUpload} />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {questions.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold">Question Preview</h3>
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                  {questions.map((q, idx) => (
                    <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Question {q.id}</span>
                        <span className="text-xs font-medium bg-white/5 px-2 py-1 rounded text-gray-400">{q.difficulty}</span>
                      </div>
                      <p className="text-gray-200 mb-4">{q.text}</p>
                      <div className="grid grid-cols-2 gap-3">
                        {Object.entries(q.options).map(([key, val]) => (
                          <div key={key} className={cn(
                            "text-sm p-3 rounded-xl border",
                            key === q.correctAnswer ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-white/5 border-white/5 text-gray-400"
                          )}>
                            <span className="font-bold mr-2">{key}.</span> {val}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-indigo-600 rounded-3xl p-8 shadow-2xl shadow-indigo-500/20">
              <h3 className="text-xl font-bold mb-4">Ready to Share?</h3>
              <p className="text-indigo-100 mb-8 leading-relaxed">
                Download the test configuration JSON and share it with your students. They can import it to start the test.
              </p>
              <button 
                onClick={exportTestConfig}
                disabled={questions.length === 0}
                className="w-full bg-white text-indigo-600 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-indigo-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-5 h-5" />
                Export Test JSON
              </button>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-400" />
                Instructions
              </h3>
              <ul className="space-y-3 text-sm text-gray-400">
                <li className="flex gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  Format your .txt file with "=ANSWER KEY & EXPLANATIONS=" separator.
                </li>
                <li className="flex gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  Use **Question X.** for question headers.
                </li>
                <li className="flex gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  Options should be A., B., C., D.
                </li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-400" />
                Student Results
              </h2>
              <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Import Results
                <input type="file" className="hidden" accept=".json" multiple onChange={handleResultUpload} />
              </label>
            </div>

            {results.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 text-gray-600" />
                </div>
                <p className="text-gray-400">No results imported yet. Upload student JSON files to see analytics.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {questions.length === 0 && (
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <AlertCircle className="w-8 h-8 text-amber-400 shrink-0" />
                      <div>
                        <h4 className="font-bold text-amber-400">Missing Test Configuration</h4>
                        <p className="text-sm text-amber-200/70">Upload the test config to see scores and detailed question analysis.</p>
                      </div>
                    </div>
                    <label className="cursor-pointer bg-amber-500 hover:bg-amber-600 text-black px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      Load Config
                      <input type="file" className="hidden" accept=".txt,.json" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          try {
                            const text = event.target?.result as string;
                            if (file.name.endsWith('.json')) {
                              const json = JSON.parse(text);
                              if (json.questions) setQuestions(json.questions);
                            } else {
                              setQuestions(parseMCQText(text));
                            }
                          } catch (err) { alert('Error loading config'); }
                        };
                        reader.readAsText(file);
                      }} />
                    </label>
                  </div>
                )}
                <AnalyticsDashboard results={results} questions={questions} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
