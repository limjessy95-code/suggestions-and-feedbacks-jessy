import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { 
  BarChart3, 
  Users, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp,
  Search,
  ArrowUpRight,
  User as UserIcon,
  Tag,
  MapPin,
  Meh,
  Smile,
  Frown,
  MoreVertical,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button, buttonVariants } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { cn } from '../lib/utils';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../components/ui/table';
import { format } from 'date-fns';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { motion } from 'motion/react';

const StatCard = ({ icon: Icon, title, value, subtext, color }: { icon: any, title: string, value: string | number, subtext: string, color: string }) => (
  <Card className="border-none shadow-sm bg-white overflow-hidden rounded-2xl">
    <CardContent className="p-6">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{title}</p>
          <h3 className="text-3xl font-black text-slate-900">{value}</h3>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1 font-medium italic">
            {subtext}
          </p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </CardContent>
  </Card>
);

const AdminDashboard = () => {
  const { user, role, loading: authLoading } = useAuth();
  const [feedback, setFeedback] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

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

  const stats = {
    total: feedback.length,
    positive: feedback.filter(f => f.sentiment === 'Positive').length,
    neutral: feedback.filter(f => f.sentiment === 'Neutral').length,
    negative: feedback.filter(f => f.sentiment === 'Negative').length,
    urgent: feedback.filter(f => f.urgency === 'High').length,
    resolved: feedback.filter(f => f.status === 'Resolved').length,
    pending: feedback.filter(f => f.status === 'Pending').length,
  };

  const chartData = [
    { name: 'Pos', value: stats.positive, color: '#10b981' },
    { name: 'Neu', value: stats.neutral, color: '#f59e0b' },
    { name: 'Neg', value: stats.negative, color: '#ef4444' }
  ];

  const categoryData = CATEGORIES.map(cat => ({
    name: cat,
    count: feedback.filter(f => f.category === cat).length
  })).sort((a, b) => b.count - a.count);

  const recentFeedback = feedback
    .filter(f => 
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      f.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.category.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .slice(0, 10);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-black text-blue-950 tracking-tight flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-blue-600" />
            Command Center
          </h1>
          <p className="text-slate-500 font-medium italic mt-1">Real-time resident feedback overview for Barangay Tambo.</p>
        </div>
        <div className="flex gap-3">
          <Link 
            to="/analytics" 
            className={cn(buttonVariants({ size: "sm" }), "bg-blue-600 hover:bg-blue-700 h-10 px-6 rounded-xl font-bold")}
          >
            View Full Analytics
          </Link>
          <Button variant="outline" size="sm" className="h-10 px-6 rounded-xl font-bold bg-white">
            Export Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Submissions" 
          value={stats.total} 
          subtext="+12% from last month" 
          color="bg-blue-600" 
          icon={MessageSquare} 
        />
        <StatCard 
          title="Negative / Urgent" 
          value={stats.negative} 
          subtext={`${stats.urgent} high urgency needs attention`} 
          color="bg-red-500" 
          icon={AlertTriangle} 
        />
        <StatCard 
          title="Resolved Concerns" 
          value={stats.resolved} 
          subtext={`${((stats.resolved / (stats.total || 1)) * 100).toFixed(0)}% resolution rate`} 
          color="bg-emerald-500" 
          icon={CheckCircle2} 
        />
        <StatCard 
          title="Staff Activity" 
          value="Active" 
          subtext="Monitoring systems online" 
          color="bg-slate-800" 
          icon={Users} 
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8 mb-8">
        <Card className="lg:col-span-2 border-none shadow-sm rounded-3xl bg-white overflow-hidden">
          <CardHeader className="border-b border-slate-50 p-6 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold">Sentiment Pulse</CardTitle>
              <CardDescription>AI-detected mood of resident submissions.</CardDescription>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                <div className="w-2 h-2 rounded-full bg-emerald-500" /> Positive
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                <div className="w-2 h-2 rounded-full bg-amber-500" /> Neutral
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                <div className="w-2 h-2 rounded-full bg-red-500" /> Negative
              </div>
            </div>
          </CardHeader>
          <CardContent className="h-[300px] p-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fontWeight: 700, fill: '#94a3b8' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fontWeight: 700, fill: '#94a3b8' }} 
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={60}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden">
          <CardHeader className="border-b border-slate-50 p-6">
            <CardTitle className="text-lg font-bold">By Category</CardTitle>
            <CardDescription>Top active concerns recently.</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-5">
              {categoryData.slice(0, 5).map((cat, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs font-bold mb-1.5 uppercase tracking-wide text-slate-600">
                    <span className="flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                       {cat.name}
                    </span>
                    <span className="text-slate-400">{cat.count} items</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(cat.count / (stats.total || 1)) * 100}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="bg-blue-600 h-full rounded-full" 
                    />
                  </div>
                </div>
              ))}
            </div>
            <Link 
              to="/analytics" 
              className={cn(buttonVariants({ variant: "ghost" }), "w-full mt-6 text-blue-600 hover:text-blue-700 font-bold text-xs uppercase tracking-widest")}
            >
               View All Categories <ChevronRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden">
        <CardHeader className="p-8 pb-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <CardTitle className="text-xl font-bold">Recent Feedback</CardTitle>
            <CardDescription>Latest submissions filtered by your search.</CardDescription>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search feedback..." 
              className="pl-10 rounded-xl h-10 border-slate-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto mt-6">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="border-none">
                  <TableHead className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-8">Resident</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Category</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Issue Preview</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Sentiment</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Urgency</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Status</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-slate-400 tracking-widest pr-8 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentFeedback.map((u) => (
                  <TableRow key={u.id} className="hover:bg-slate-50/50 border-slate-50 cursor-pointer">
                    <TableCell className="pl-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs uppercase">
                          {u.name.substring(0, 1)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{u.name}</p>
                          <p className="text-[10px] text-slate-400 flex items-center gap-1 font-bold">
                            <MapPin className="h-2 w-2" /> {u.zone || 'No Zone'}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="rounded-full px-3 py-0.5 border-slate-200 text-slate-600 font-bold text-[10px]">
                        {u.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      <p className="text-sm text-slate-500 truncate italic">"{u.message}"</p>
                    </TableCell>
                    <TableCell className="text-center">
                       <SentimentBadge sentiment={u.sentiment} />
                    </TableCell>
                    <TableCell className="text-center">
                       <UrgencyBadge urgency={u.urgency} />
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge className={`rounded-full px-3 py-0.5 border-none font-bold text-[10px] ${
                        u.status === 'Resolved' ? 'bg-emerald-100 text-emerald-600' :
                        u.status === 'In Review' ? 'bg-amber-100 text-amber-600' :
                        u.status === 'Rejected' ? 'bg-slate-200 text-slate-500' :
                        'bg-blue-100 text-blue-600'
                      }`}>
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="pr-8 text-right">
                       <Link 
                         to={`/admin/feedback/${u.id}`} 
                         className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-8 w-8 p-0 rounded-full")}
                       >
                         <ChevronRight className="h-5 w-5 text-slate-300" />
                       </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {recentFeedback.length === 0 && (
              <div className="py-12 text-center text-slate-400 italic text-sm">
                No feedback records found.
              </div>
            )}
          </div>
          <div className="p-6 bg-slate-50/50 border-t border-slate-50 text-center">
            <Link 
              to="/admin/all-feedback" 
              className={cn(buttonVariants({ variant: "link" }), "text-blue-600 font-bold uppercase tracking-widest text-xs")}
            >
              Browse All Submissions
            </Link>
          </div>
        </CardContent>
      </Card>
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

const SentimentBadge = ({ sentiment }: { sentiment: string }) => {
  const configs: Record<string, { icon: any, color: string, bg: string }> = {
    Positive: { icon: Smile, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    Neutral: { icon: Meh, color: 'text-amber-600', bg: 'bg-amber-50' },
    Negative: { icon: Frown, color: 'text-red-600', bg: 'bg-red-50' }
  };
  const config = configs[sentiment] || configs.Neutral;
  const Icon = config.icon || Meh;
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${config.bg} ${config.color} text-[10px] font-black uppercase tracking-wide`}>
       <Icon className="h-3.3 w-3.3" />
       {sentiment}
    </div>
  );
};

const UrgencyBadge = ({ urgency }: { urgency: string }) => {
  const colors: Record<string, string> = {
    High: 'bg-red-100 text-red-700',
    Medium: 'bg-amber-100 text-amber-700',
    Low: 'bg-blue-100 text-blue-700'
  };
  return (
    <Badge className={`rounded-full px-3 py-0.5 border-none font-bold text-[10px] ${colors[urgency] || 'bg-slate-100'}`}>
      {urgency}
    </Badge>
  );
};

export default AdminDashboard;
