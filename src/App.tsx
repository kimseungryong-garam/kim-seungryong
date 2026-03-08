import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  ClipboardCheck, 
  AlertTriangle, 
  MessageSquare, 
  Plus, 
  ChevronRight, 
  Shield, 
  TrendingUp,
  Search,
  Settings,
  Bell,
  Send,
  Loader2,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import type { Audit, Risk, ChatMessage } from './types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'audit' | 'risk' | 'consult'>('dashboard');
  const [audits, setAudits] = useState<Audit[]>([]);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [auditsRes, risksRes] = await Promise.all([
        fetch('/api/audits'),
        fetch('/api/risks')
      ]);
      const auditsData = await auditsRes.json();
      const risksData = await risksRes.json();
      setAudits(auditsData);
      setRisks(risksData);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#F5F5F2]">
      {/* Sidebar */}
      <aside className="w-64 border-r border-black/5 flex flex-col bg-white">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
            <Shield className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">SafeGuard</h1>
            <p className="text-[10px] uppercase tracking-widest text-black/40 font-semibold">Pro Consulting</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          <NavItem 
            icon={<LayoutDashboard size={20} />} 
            label="대시보드" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <NavItem 
            icon={<ClipboardCheck size={20} />} 
            label="안전 점검" 
            active={activeTab === 'audit'} 
            onClick={() => setActiveTab('audit')} 
          />
          <NavItem 
            icon={<AlertTriangle size={20} />} 
            label="위험성 평가" 
            active={activeTab === 'risk'} 
            onClick={() => setActiveTab('risk')} 
          />
          <NavItem 
            icon={<MessageSquare size={20} />} 
            label="AI 컨설팅" 
            active={activeTab === 'consult'} 
            onClick={() => setActiveTab('consult')} 
          />
        </nav>

        <div className="p-4 border-t border-black/5">
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-black/5 cursor-pointer transition-colors">
            <div className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center">
              <Settings size={16} />
            </div>
            <span className="text-sm font-medium">설정</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-black/5 bg-white/80 backdrop-blur-md flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4 bg-black/5 px-4 py-2 rounded-full w-96">
            <Search size={16} className="text-black/40" />
            <input 
              type="text" 
              placeholder="안전 규정, 점검 기록 검색..." 
              className="bg-transparent border-none outline-none text-sm w-full"
            />
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-black/5 rounded-full relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-px bg-black/10"></div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold">관리자</p>
                <p className="text-[10px] text-black/40">안전관리팀</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-200 to-zinc-400 border border-black/5"></div>
            </div>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <DashboardView key="dashboard" audits={audits} risks={risks} />
            )}
            {activeTab === 'audit' && (
              <AuditView key="audit" audits={audits} onRefresh={fetchData} />
            )}
            {activeTab === 'risk' && (
              <RiskView key="risk" risks={risks} onRefresh={fetchData} />
            )}
            {activeTab === 'consult' && (
              <ConsultView key="consult" />
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        active 
          ? 'bg-black text-white shadow-lg shadow-black/10' 
          : 'text-black/60 hover:bg-black/5 hover:text-black'
      }`}
    >
      {icon}
      <span className="text-sm font-semibold">{label}</span>
      {active && <motion.div layoutId="active-pill" className="ml-auto w-1.5 h-1.5 bg-white rounded-full" />}
    </button>
  );
}

function DashboardView({ audits, risks }: { audits: Audit[], risks: Risk[], key?: string }) {
  const stats = [
    { label: '전체 점검', value: audits.length, icon: <ClipboardCheck className="text-blue-500" />, trend: '+12%' },
    { label: '위험 요소', value: risks.length, icon: <AlertTriangle className="text-amber-500" />, trend: '-5%' },
    { label: '안전 점수', value: '92', icon: <Shield className="text-emerald-500" />, trend: '+2%' },
    { label: '개선 조치', value: '14', icon: <TrendingUp className="text-indigo-500" />, trend: '85%' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-serif italic font-semibold">Dashboard Overview</h2>
          <p className="text-black/40 mt-1">실시간 안전관리 현황 및 주요 지표</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-mono text-black/40 uppercase tracking-widest">Last Updated</p>
          <p className="text-sm font-medium">{new Date().toLocaleString('ko-KR')}</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="glass-card p-6 flex flex-col justify-between h-40">
            <div className="flex justify-between items-start">
              <div className="p-2 bg-black/5 rounded-lg">{stat.icon}</div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                stat.trend.startsWith('+') ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
              }`}>
                {stat.trend}
              </span>
            </div>
            <div>
              <p className="text-sm text-black/40 font-medium">{stat.label}</p>
              <p className="text-3xl font-bold mt-1">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg">최근 안전 점검 현황</h3>
            <button className="text-xs font-bold text-black/40 hover:text-black transition-colors uppercase tracking-widest">View All</button>
          </div>
          <div className="space-y-1">
            <div className="grid grid-cols-4 px-4 py-2 text-[10px] uppercase tracking-widest font-bold text-black/30">
              <span>점검 명칭</span>
              <span>카테고리</span>
              <span>상태</span>
              <span className="text-right">점수</span>
            </div>
            {audits.slice(0, 5).map((audit) => (
              <div key={audit.id} className="data-grid-row">
                <span className="font-medium text-sm">{audit.title}</span>
                <span className="text-sm text-black/60">{audit.category}</span>
                <div className="flex items-center gap-2">
                  <StatusBadge status={audit.status} />
                </div>
                <span className="text-right font-mono font-bold text-sm">{audit.score}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold text-lg mb-6">위험 요소 분포</h3>
          <div className="space-y-4">
            <RiskLevelBar label="Critical" count={risks.filter(r => r.severity === 'Critical').length} color="bg-red-500" />
            <RiskLevelBar label="High" count={risks.filter(r => r.severity === 'High').length} color="bg-orange-500" />
            <RiskLevelBar label="Medium" count={risks.filter(r => r.severity === 'Medium').length} color="bg-amber-500" />
            <RiskLevelBar label="Low" count={risks.filter(r => r.severity === 'Low').length} color="bg-blue-500" />
          </div>
          <div className="mt-8 pt-6 border-t border-black/5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-black/40">미조치 위험</span>
              <span className="font-bold text-red-500">8건</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    'Completed': 'bg-emerald-100 text-emerald-700',
    'Pending': 'bg-amber-100 text-amber-700',
    'In Progress': 'bg-blue-100 text-blue-700'
  };
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${styles[status as keyof typeof styles]}`}>
      {status}
    </span>
  );
}

function RiskLevelBar({ label, count, color }: { label: string, count: number, color: string }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-medium">
        <span>{label}</span>
        <span>{count}</span>
      </div>
      <div className="h-2 w-full bg-black/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(count * 20, 100)}%` }}
          className={`h-full ${color}`}
        />
      </div>
    </div>
  );
}

function AuditView({ audits, onRefresh }: { audits: Audit[], onRefresh: () => Promise<void>, key?: string }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', category: '시설물', status: 'Pending', score: 0 });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/audits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    setShowForm(false);
    onRefresh();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">안전 점검 기록</h2>
          <p className="text-black/40 text-sm">정기 및 수시 안전 점검 내역 관리</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-black text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold hover:bg-zinc-800 transition-colors"
        >
          <Plus size={18} />
          새 점검 추가
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="grid grid-cols-5 px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-black/30 border-b border-black/5">
          <span className="col-span-2">점검 명칭</span>
          <span>카테고리</span>
          <span>상태</span>
          <span className="text-right">점수</span>
        </div>
        <div className="divide-y divide-black/5">
          {audits.map((audit) => (
            <div key={audit.id} className="grid grid-cols-5 px-6 py-4 hover:bg-black/[0.02] transition-colors items-center">
              <div className="col-span-2 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-black/5 flex items-center justify-center">
                  <ClipboardCheck size={16} className="text-black/40" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{audit.title}</p>
                  <p className="text-[10px] text-black/40">{new Date(audit.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <span className="text-sm text-black/60">{audit.category}</span>
              <div>
                <StatusBadge status={audit.status} />
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-sm">{audit.score}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-8 rounded-3xl w-[480px] shadow-2xl"
          >
            <h3 className="text-xl font-bold mb-6">새 안전 점검 기록</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-black/40">점검 명칭</label>
                <input 
                  required
                  type="text" 
                  className="w-full bg-black/5 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 ring-black/10"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-black/40">카테고리</label>
                  <select 
                    className="w-full bg-black/5 border-none rounded-xl px-4 py-3 outline-none"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    <option>시설물</option>
                    <option>장비</option>
                    <option>전기</option>
                    <option>화재</option>
                    <option>보건</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-black/40">점수 (0-100)</label>
                  <input 
                    type="number" 
                    min="0" max="100"
                    className="w-full bg-black/5 border-none rounded-xl px-4 py-3 outline-none"
                    value={formData.score}
                    onChange={e => setFormData({...formData, score: parseInt(e.target.value)})}
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button 
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-3 rounded-xl font-bold text-sm hover:bg-black/5 transition-colors"
                >
                  취소
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-black text-white py-3 rounded-xl font-bold text-sm hover:bg-zinc-800 transition-colors"
                >
                  저장하기
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

function RiskView({ risks, onRefresh }: { risks: Risk[], onRefresh: () => Promise<void>, key?: string }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ 
    hazard: '', 
    location: '', 
    severity: 'Medium' as Risk['severity'], 
    likelihood: 'Possible' as Risk['likelihood'],
    mitigation: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/risks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    setShowForm(false);
    onRefresh();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">위험성 평가</h2>
          <p className="text-black/40 text-sm">유해·위험요인 파악 및 개선 대책 수립</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-black text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold hover:bg-zinc-800 transition-colors"
        >
          <Plus size={18} />
          위험 요소 등록
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {risks.map((risk) => (
          <div key={risk.id} className="glass-card p-6 space-y-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  risk.severity === 'Critical' ? 'bg-red-100 text-red-600' :
                  risk.severity === 'High' ? 'bg-orange-100 text-orange-600' :
                  'bg-amber-100 text-amber-600'
                }`}>
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h4 className="font-bold">{risk.hazard}</h4>
                  <p className="text-xs text-black/40">{risk.location}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-widest font-bold text-black/30">Severity</p>
                <p className={`text-xs font-bold ${
                  risk.severity === 'Critical' ? 'text-red-600' :
                  risk.severity === 'High' ? 'text-orange-600' :
                  'text-amber-600'
                }`}>{risk.severity}</p>
              </div>
            </div>
            
            <div className="bg-black/[0.02] p-4 rounded-xl space-y-2">
              <p className="text-[10px] uppercase tracking-widest font-bold text-black/40">개선 대책</p>
              <p className="text-sm text-black/70 leading-relaxed">{risk.mitigation}</p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2 text-[10px] font-bold text-black/40">
                <Clock size={12} />
                {new Date(risk.created_at).toLocaleDateString()}
              </div>
              <button className="text-[10px] font-bold uppercase tracking-widest text-black/40 hover:text-black transition-colors">
                Edit Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-8 rounded-3xl w-[560px] shadow-2xl"
          >
            <h3 className="text-xl font-bold mb-6">위험 요소 등록</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-black/40">위험 요인</label>
                  <input 
                    required
                    type="text" 
                    className="w-full bg-black/5 border-none rounded-xl px-4 py-3 outline-none"
                    value={formData.hazard}
                    onChange={e => setFormData({...formData, hazard: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-black/40">발생 장소</label>
                  <input 
                    required
                    type="text" 
                    className="w-full bg-black/5 border-none rounded-xl px-4 py-3 outline-none"
                    value={formData.location}
                    onChange={e => setFormData({...formData, location: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-black/40">중대성 (Severity)</label>
                  <select 
                    className="w-full bg-black/5 border-none rounded-xl px-4 py-3 outline-none"
                    value={formData.severity}
                    onChange={e => setFormData({...formData, severity: e.target.value as Risk['severity']})}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-black/40">빈도 (Likelihood)</label>
                  <select 
                    className="w-full bg-black/5 border-none rounded-xl px-4 py-3 outline-none"
                    value={formData.likelihood}
                    onChange={e => setFormData({...formData, likelihood: e.target.value as Risk['likelihood']})}
                  >
                    <option>Rare</option>
                    <option>Possible</option>
                    <option>Likely</option>
                    <option>Frequent</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-black/40">개선 대책</label>
                <textarea 
                  required
                  rows={3}
                  className="w-full bg-black/5 border-none rounded-xl px-4 py-3 outline-none resize-none"
                  value={formData.mitigation}
                  onChange={e => setFormData({...formData, mitigation: e.target.value})}
                />
              </div>
              <div className="flex gap-3 mt-8">
                <button 
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-3 rounded-xl font-bold text-sm hover:bg-black/5 transition-colors"
                >
                  취소
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-black text-white py-3 rounded-xl font-bold text-sm hover:bg-zinc-800 transition-colors"
                >
                  등록하기
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

function ConsultView({ key }: { key?: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: '안녕하세요! SafeGuard AI 안전 컨설턴트입니다. 기업의 안전관리 규정, 위험성 평가, 혹은 사고 예방 대책에 대해 무엇이든 물어보세요.' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const streamResponse = await ai.models.generateContentStream({
        model: "gemini-3-flash-preview",
        contents: userMsg,
        config: {
          systemInstruction: "당신은 전문적인 산업안전보건 컨설턴트입니다. 한국의 산업안전보건법(산안법)과 중대재해처벌법을 바탕으로 기업의 안전관리 체계 구축, 위험성 평가 방법, 사고 예방 대책 등에 대해 전문적이고 구체적인 조언을 제공합니다. 답변은 신뢰감 있고 정중한 어조로 작성하며, 필요한 경우 법적 근거를 명시하세요."
        }
      });

      let fullText = '';
      setMessages(prev => [...prev, { role: 'model', text: '' }]);

      for await (const chunk of streamResponse) {
        fullText += chunk.text;
        setMessages(prev => {
          const last = prev[prev.length - 1];
          return [...prev.slice(0, -1), { ...last, text: fullText }];
        });
      }
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: '죄송합니다. 답변을 생성하는 중에 오류가 발생했습니다.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full flex flex-col"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold">AI 안전 컨설팅</h2>
        <p className="text-black/40 text-sm">전문적인 안전관리 조언 및 법규 상담</p>
      </div>

      <div className="flex-1 glass-card overflow-hidden flex flex-col">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${
                  msg.role === 'user' ? 'bg-black text-white' : 'bg-black/5 text-black'
                }`}>
                  {msg.role === 'user' ? <Shield size={16} /> : <MessageSquare size={16} />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' ? 'bg-black text-white' : 'bg-black/5 text-black'
                }`}>
                  {msg.text || (isTyping && i === messages.length - 1 ? <Loader2 className="animate-spin" size={16} /> : null)}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-6 border-t border-black/5 bg-white">
          <div className="flex gap-3 bg-black/5 p-2 rounded-2xl">
            <input 
              type="text" 
              placeholder="안전관리 대책에 대해 질문하세요..." 
              className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-sm"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              disabled={isTyping}
              className="bg-black text-white p-2 rounded-xl hover:bg-zinc-800 transition-colors disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </div>
          <p className="text-[10px] text-center text-black/30 mt-3 font-medium uppercase tracking-widest">
            AI advice is for reference only. Consult professional safety engineers for critical decisions.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
