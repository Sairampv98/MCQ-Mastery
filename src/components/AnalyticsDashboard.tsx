import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { StudentResult, Question, StudentResponse } from '../types';
import { 
  Trophy, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  HelpCircle,
  TrendingUp,
  BrainCircuit,
  Users,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Search,
  Timer,
  Hand
} from 'lucide-react';
import { cn } from '../App';

interface AnalyticsDashboardProps {
  results: StudentResult[];
  questions: Question[];
}

export default function AnalyticsDashboard({ results, questions }: AnalyticsDashboardProps) {
  const [expandedStudent, setExpandedStudent] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const analytics = useMemo(() => {
    if (results.length === 0) return null;

    const totalStudents = results.length;
    const hasQuestions = questions.length > 0;

    const scores = results.map(r => {
      if (!hasQuestions) return 0;
      const correctCount = r.responses.filter(resp => {
        const q = questions.find(q => q.id === resp.questionId);
        return q && resp.selectedOption === q.correctAnswer;
      }).length;
      return (correctCount / (questions.length || 1)) * 100;
    });

    const avgScore = scores.reduce((a, b) => a + b, 0) / totalStudents;
    const sortedScores = [...scores].sort((a, b) => a - b);
    const medianScore = sortedScores[Math.floor(totalStudents / 2)];

    const questionStats = questions.map(q => {
      const responses = results.flatMap(r => r.responses.filter(resp => resp.questionId === q.id));
      const correctCount = responses.filter(resp => resp.selectedOption === q.correctAnswer).length;
      const avgTime = responses.reduce((a, b) => a + b.timeTaken, 0) / (responses.length || 1);
      const needsAttentionCount = responses.filter(resp => resp.needsAttention).length;

      return {
        id: q.id,
        tag: q.tag || 'Untagged',
        correctRate: (correctCount / (responses.length || 1)) * 100,
        avgTime,
        needsAttentionCount,
        totalResponses: responses.length
      };
    });

    const avgTimePerQuestion = questionStats.length > 0 
      ? questionStats.reduce((a, b) => a + b.avgTime, 0) / questionStats.length 
      : 0;

    return {
      totalStudents,
      avgScore,
      medianScore,
      avgTimePerQuestion,
      questionStats,
      hasQuestions,
      studentPerformance: results.map((r, idx) => ({
        name: r.studentName,
        score: scores[idx],
        time: r.totalTime / 60, // in minutes
        rawResult: r
      }))
    };
  }, [results, questions]);

  if (!analytics) return null;

  const filteredStudents = analytics.studentPerformance.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const problemQuestions = analytics.questionStats
    .filter(q => q.avgTime > analytics.avgTimePerQuestion || q.correctRate < 60)
    .sort((a, b) => b.avgTime - a.avgTime);

  return (
    <div className="space-y-12">
      {!analytics.hasQuestions && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-6 flex items-center gap-4">
          <AlertCircle className="w-8 h-8 text-amber-400 shrink-0" />
          <div>
            <h4 className="font-bold text-amber-400">Test Configuration Missing</h4>
            <p className="text-sm text-amber-200/70">Please upload the original test configuration (.txt or .json) in the "Create Test" tab to enable detailed score and question analytics.</p>
          </div>
        </div>
      )}

      {/* High-level Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Avg. Score" 
          value={analytics.hasQuestions ? `${analytics.avgScore.toFixed(1)}%` : "N/A"} 
          icon={<Trophy className="w-5 h-5 text-amber-400" />}
          trend={analytics.hasQuestions ? (analytics.avgScore > 75 ? "Excellent" : "Needs Improvement") : undefined}
        />
        <StatCard 
          title="Median Score" 
          value={analytics.hasQuestions ? `${analytics.medianScore.toFixed(1)}%` : "N/A"} 
          icon={<TrendingUp className="w-5 h-5 text-indigo-400" />}
        />
        <StatCard 
          title="Avg. Time/Question" 
          value={`${analytics.avgTimePerQuestion.toFixed(1)}s`} 
          icon={<Clock className="w-5 h-5 text-emerald-400" />}
        />
        <StatCard 
          title="Total Students" 
          value={analytics.totalStudents.toString()} 
          icon={<Users className="w-5 h-5 text-blue-400" />}
        />
      </div>

      {analytics.hasQuestions && (
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Student Performance Chart */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
              Student Performance Distribution
            </h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.studentPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="name" stroke="#666" fontSize={12} />
                  <YAxis stroke="#666" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="score" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Question Performance Chart */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-emerald-400" />
              Question Success Rate (%)
            </h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.questionStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="id" stroke="#666" fontSize={12} />
                  <YAxis stroke="#666" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="correctRate" stroke="#10b981" fill="#10b98120" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Individual Student Results */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            Individual Student Results
          </h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search student..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#0f0f0f] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 w-full md:w-64"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filteredStudents.map((student, idx) => (
            <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              <button 
                onClick={() => setExpandedStudent(expandedStudent === student.name ? null : student.name)}
                className="w-full p-6 flex items-center justify-between hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-6">
                  <div className="w-10 h-10 bg-indigo-500/10 rounded-full flex items-center justify-center font-bold text-indigo-400">
                    {student.name.charAt(0)}
                  </div>
                  <div className="text-left">
                    <p className="font-bold">{student.name}</p>
                    <p className="text-xs text-gray-500">{new Date(student.rawResult.timestamp).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Time Taken</p>
                    <p className="font-mono font-bold text-emerald-400">{student.time.toFixed(1)}m</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Score</p>
                    <p className="font-mono font-bold text-indigo-400">{analytics.hasQuestions ? `${student.score.toFixed(1)}%` : "N/A"}</p>
                  </div>
                  {expandedStudent === student.name ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
                </div>
              </button>

              <AnimatePresence>
                {expandedStudent === student.name && (
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden border-t border-white/5"
                  >
                    <div className="p-6 bg-[#0f0f0f]/50">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {student.rawResult.responses.map((resp, rIdx) => {
                          const q = questions.find(q => q.id === resp.questionId);
                          const isCorrect = q && resp.selectedOption === q.correctAnswer;
                          
                          return (
                            <div key={rIdx} className={cn(
                              "p-4 rounded-xl border flex flex-col gap-2",
                              isCorrect ? "bg-emerald-500/5 border-emerald-500/20" : 
                              q ? "bg-rose-500/5 border-rose-500/20" : "bg-white/5 border-white/10"
                            )}>
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Q{resp.questionId}</span>
                                <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                                  <Timer className="w-3 h-3" /> {resp.timeTaken}s
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <p className="text-sm">
                                  Choice: <span className="font-bold text-white">{resp.selectedOption}</span>
                                </p>
                                {resp.needsAttention && <Hand className="w-4 h-4 text-amber-400" />}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {analytics.hasQuestions && problemQuestions.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-400" />
            Problem Questions (High Time or Low Success)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10 text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <th className="pb-4 pl-4">ID</th>
                  <th className="pb-4">Tag</th>
                  <th className="pb-4">Success Rate</th>
                  <th className="pb-4">Avg. Time</th>
                  <th className="pb-4">Attention Needed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {problemQuestions.map((q, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors group">
                    <td className="py-4 pl-4 font-bold text-indigo-400">Q{q.id}</td>
                    <td className="py-4 text-sm text-gray-300">{q.tag}</td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className={cn("h-full rounded-full", q.correctRate < 50 ? "bg-rose-500" : "bg-amber-500")} 
                            style={{ width: `${q.correctRate}%` }} 
                          />
                        </div>
                        <span className="text-xs font-medium">{q.correctRate.toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="py-4 text-sm">
                      <span className={cn(q.avgTime > analytics.avgTimePerQuestion ? "text-amber-400 font-bold" : "text-gray-400")}>
                        {q.avgTime.toFixed(1)}s
                      </span>
                    </td>
                    <td className="py-4">
                      <span className="text-xs font-medium bg-amber-500/10 text-amber-400 px-2 py-1 rounded border border-amber-500/20">
                        {q.needsAttentionCount} Students
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend?: string }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 hover:border-white/20 transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-white/5 rounded-xl">{icon}</div>
        {trend && <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">{trend}</span>}
      </div>
      <p className="text-sm font-medium text-gray-400 mb-1">{title}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}
