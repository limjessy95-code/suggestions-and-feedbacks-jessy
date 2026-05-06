import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { 
  BarChart3, 
  PieChart as PieIcon, 
  TrendingUp, 
  ArrowLeft,
  Calendar,
  AlertCircle,
  MoreVertical,
  Activity,
  Target,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button, buttonVariants } from '../components/ui/button';
import { cn } from '../lib/utils';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { format, subDays, startOfDay, isSameDay } from 'date-fns';

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

const Analytics = () => {
  const { user, role, loading: authLoading } = useAuth();
  const [feedback, setFeedback] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'feedback'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setFeedback(docs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (authLoading) return null;
  if (!user || (role !== 'admin' && role !== 'staff')) return <Navigate to="/login" />;

  // Data Preparation
  const sentimentStats = [
    { name: 'Positive', value: feedback.filter(f => f.sentiment === 'Positive').length },
    { name: 'Neutral', value: feedback.filter(f => f.sentiment === 'Neutral').length },
    { name: 'Negative', value: feedback.filter(f => f.sentiment === 'Negative').length }
  ];

  const categoryStats = CATEGORIES.map(cat => ({
    name: cat,
    count: feedback.filter(f => f.category === cat).length
  })).sort((a, b) => b.count - a.count);

  const urgencyStats = [
    { name: 'High', value: feedback.filter(f => f.urgency === 'High').length, color: '#ef4444' },
    { name: 'Medium', value: feedback.filter(f => f.urgency === 'Medium').length, color: '#f59e0b' },
    { name: 'Low', value: feedback.filter(f => f.urgency === 'Low').length, color: '#3b82f6' }
  ];

  const statusStats = [
    { name: 'Resolved', value: feedback.filter(f => f.status === 'Resolved').length },
    { name: 'In Review', value: feedback.filter(f => f.status === 'In Review').length },
    { name: 'Pending', value: feedback.filter(f => f.status === 'Pending').length },
    { name: 'Rejected', value: feedback.filter(f => f.status === 'Rejected').length }
  ];

  // Daily Trend for last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => subDays(startOfDay(new Date()), i)).reverse();
  const trendData = last7Days.map(date => {
    const dayFeedbacks = feedback.filter(f => f.createdAt?.toDate && isSameDay(f.createdAt.toDate(), date));
    return {
      name: format(date, 'MMM dd'),
      count: dayFeedbacks.length,
      negative: dayFeedbacks.filter(f => f.sentiment === 'Negative').length
    };
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-10">
        <Link 
          to="/admin" 
          className={cn(buttonVariants({ variant: "ghost" }), "mb-4 hover:bg-slate-100 rounded-xl flex items-center gap-2 text-slate-500 font-bold w-fit")}
        >
          <ArrowLeft className="h-4 w-4" /> Dashboard
        </Link>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-black text-blue-950 tracking-tight flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-blue-600" />
              Impact Analytics
            </h1>
            <p className="text-slate-500 font-medium italic mt-1">Deeper insights into our community needs and response efficiency.</p>
          </div>
          <div className="bg-white p-2 rounded-2xl shadow-sm flex items-center gap-4 px-6 border border-slate-100">
             <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-emerald-500" />
                <div className="text-[10px] font-black uppercase text-slate-400">Resolution Rate</div>
             </div>
             <div className="text-xl font-black text-slate-900">
                {((statusStats[0].value / (feedback.length || 1)) * 100).toFixed(1)}%
             </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {/* Trend Chart */}
        <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden">
          <CardHeader>
            <CardTitle>Feedback Trends (Last 7 Days)</CardTitle>
            <CardDescription>Daily volume of incoming resident reports.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} 
                />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                <Area type="monotone" dataKey="negative" stroke="#ef4444" strokeWidth={3} fill="none" strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sentiment Pie */}
        <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden">
          <CardHeader>
            <CardTitle>Sentiment Distribution</CardTitle>
            <CardDescription>Overall resident mood across all submissions.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sentimentStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {sentimentStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} 
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 700, paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Category Bar Chart */}
        <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden">
          <CardHeader>
            <CardTitle>Concerns by Category</CardTitle>
            <CardDescription>Top types of issues residents are reporting.</CardDescription>
          </CardHeader>
          <CardContent className="h-[450px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={categoryStats} margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} width={120} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Heatmap/List */}
        <div className="space-y-6">
           <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden">
             <CardHeader>
               <CardTitle>Resolution Efficiency</CardTitle>
             </CardHeader>
             <CardContent className="space-y-6">
               {statusStats.map((status, i) => (
                 <div key={i}>
                   <div className="flex justify-between text-xs font-bold mb-1.5 text-slate-600">
                     <span>{status.name}</span>
                     <span>{status.value} / {feedback.length}</span>
                   </div>
                   <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                     <div className="h-full bg-slate-800 rounded-full transition-all duration-1000" style={{ width: `${(status.value / (feedback.length || 1)) * 100}%` }} />
                   </div>
                 </div>
               ))}
             </CardContent>
           </Card>

           <Card className="bg-blue-600 text-white border-none shadow-xl shadow-blue-500/20 rounded-3xl overflow-hidden relative">
             <div className="absolute top-0 right-0 p-8 opacity-10">
                <Zap className="w-32 h-32" />
             </div>
             <CardContent className="p-8 relative z-10">
                <h3 className="text-xl font-black mb-4">AI Insight</h3>
                <p className="text-blue-100 text-sm leading-relaxed mb-6 italic">
                  "Infrastructure Concerns have spiked by 15% in Zone 3 this week. 
                  Negative sentiment is high regarding 'flooding' keywords. 
                  Recommended Action: Deploy evaluation team to Zone 3 drainage systems."
                </p>
                <div className="flex items-center gap-3">
                   <div className="w-1.5 h-1.5 rounded-full bg-white opacity-50" />
                   <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Generated at {format(new Date(), 'HH:mm')} Today</span>
                </div>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
};

const CATEGORIES = [
  "Complaint",
  "Suggestion",
  "Service Request",
  "Infrastructure Concern",
  "Health and Sanitation",
  "Safety and Security",
  "Others"
];

export default Analytics;
