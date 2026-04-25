import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  GraduationCap, 
  FileUp, 
  FileDown, 
  Settings, 
  ChevronRight, 
  Clock, 
  AlertCircle,
  CheckCircle2,
  BarChart3,
  ArrowLeft,
  Download,
  Upload
} from 'lucide-react';
import { TestConfig, StudentResult, Question } from './types';
import AdminDashboard from './components/AdminDashboard';
import StudentTest from './components/StudentTest';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for merging tailwind classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [role, setRole] = useState<'admin' | 'student' | null>(null);
  const [testConfig, setTestConfig] = useState<TestConfig | null>(null);
  const [studentResult, setStudentResult] = useState<StudentResult | null>(null);

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        
        // Detect if it's a TestConfig or a StudentResult
        if (json.questions && json.timeLimit !== undefined) {
          setTestConfig(json);
          setRole('student');
        } else if (json.studentName && json.responses) {
          setStudentResult(json);
          setRole('admin');
        } else {
          alert('Invalid JSON format. Please upload a valid test config or student result.');
        }
      } catch (err) {
        alert('Error parsing JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-indigo-500/30">
      {/* Background Gradient */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.1),transparent_50%)] pointer-events-none" />
      
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setRole(null); setTestConfig(null); setStudentResult(null); }}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">MCQ Mastery</span>
          </div>
          
          <div className="flex items-center gap-4">
            {role && (
              <button 
                onClick={() => setRole(null)}
                className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-4 h-4" />
                Switch Role
              </button>
            )}
            <label className="cursor-pointer bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-sm transition-all flex items-center gap-2 group">
              <Upload className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
              Import JSON
              <input type="file" className="hidden" accept=".json" onChange={handleImportJSON} />
            </label>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12 relative">
        <AnimatePresence mode="wait">
          {!role ? (
            <motion.div 
              key="role-selection"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-20"
            >
              <RoleCard 
                title="Admin Portal"
                description="Create tests, set timers, and analyze student performance with detailed metrics."
                icon={<ShieldCheck className="w-8 h-8 text-indigo-400" />}
                onClick={() => setRole('admin')}
                color="indigo"
              />
              <RoleCard 
                title="Student Portal"
                description="Take randomized MCQs, track your progress, and export your results for analysis."
                icon={<GraduationCap className="w-8 h-8 text-emerald-400" />}
                onClick={() => setRole('student')}
                color="emerald"
              />
            </motion.div>
          ) : role === 'admin' ? (
            <motion.div 
              key="admin-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <AdminDashboard initialResult={studentResult} />
            </motion.div>
          ) : (
            <motion.div 
              key="student-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <StudentTest initialConfig={testConfig} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function RoleCard({ title, description, icon, onClick, color }: { title: string, description: string, icon: React.ReactNode, onClick: () => void, color: 'indigo' | 'emerald' }) {
  const colorClasses = {
    indigo: "hover:border-indigo-500/50 hover:shadow-indigo-500/10",
    emerald: "hover:border-emerald-500/50 hover:shadow-emerald-500/10"
  };

  return (
    <button 
      onClick={onClick}
      className={cn(
        "group p-8 rounded-3xl bg-white/5 border border-white/10 text-left transition-all duration-500",
        colorClasses[color]
      )}
    >
      <div className="mb-6 p-4 bg-white/5 rounded-2xl w-fit group-hover:scale-110 transition-transform duration-500">
        {icon}
      </div>
      <h3 className="text-2xl font-bold mb-3 group-hover:text-white transition-colors">{title}</h3>
      <p className="text-gray-400 leading-relaxed mb-8">{description}</p>
      <div className="flex items-center gap-2 text-sm font-medium text-indigo-400 group-hover:gap-4 transition-all">
        Get Started <ChevronRight className="w-4 h-4" />
      </div>
    </button>
  );
}
