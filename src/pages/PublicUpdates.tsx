import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { 
  Megaphone, 
  CheckCircle2, 
  Clock, 
  MessageSquare, 
  Tag, 
  Calendar,
  Landmark,
  Search,
  Filter
} from 'lucide-react';
import { Input } from '../components/ui/input';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';

const PublicUpdates = () => {
  const [updates, setUpdates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Only show updates that are marked as public
    const q = query(
      collection(db, 'feedback'),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUpdates(docs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredUpdates = updates.filter(u => 
    u.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-[10px] font-black uppercase tracking-wider mb-4">
            <Megaphone className="h-4 w-4" />
            Anonymized Public Feed
          </div>
          <h1 className="text-4xl font-black text-blue-950 mb-3 tracking-tight">Public Updates</h1>
          <p className="text-slate-500 italic">Stay informed about community concerns and see how Barangay Tambo is addressing them.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search categories or issues..." 
            className="pl-10 rounded-xl h-11 border-slate-200 bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="bg-transparent h-auto p-0 mb-8 gap-4 overflow-x-auto justify-start">
          {['all', 'Resolved', 'In Review', 'Pending'].map((status) => (
            <TabsTrigger 
              key={status}
              value={status} 
              className="rounded-full px-6 py-2 border border-slate-200 bg-white hover:bg-slate-50 transition-all data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-600 font-bold text-xs capitalize shadow-sm"
            >
              {status}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="mt-0">
          <UpdateGrid updates={filteredUpdates} loading={loading} />
        </TabsContent>
        {['Resolved', 'In Review', 'Pending'].map((status) => (
          <TabsContent key={status} value={status} className="mt-0">
            <UpdateGrid updates={filteredUpdates.filter(u => u.status === status)} loading={loading} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

const UpdateGrid = ({ updates, loading }: { updates: any[], loading: boolean }) => {
  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-64 bg-slate-100 animate-pulse rounded-3xl" />
        ))}
      </div>
    );
  }

  if (updates.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
        <MessageSquare className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-slate-900">No public updates found</h3>
        <p className="text-slate-400 text-sm">Check back later or try searching for something else.</p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence>
        {updates.map((u, idx) => (
          <motion.div
            key={u.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Card className="h-full border-none shadow-sm hover:shadow-md transition-shadow bg-white rounded-3xl overflow-hidden flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start mb-3">
                  <Badge className={`rounded-xl font-bold px-2.5 py-0.5 border-none ${
                    u.status === 'Resolved' ? 'bg-emerald-100 text-emerald-700' :
                    u.status === 'In Review' ? 'bg-amber-100 text-amber-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {u.status}
                  </Badge>
                  <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest gap-1.5">
                    <Calendar className="h-3 w-3" />
                    {u.createdAt?.toDate ? format(u.createdAt.toDate(), 'MMM dd, yyyy') : 'Recently'}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-blue-600 mb-2">
                  <Tag className="h-4 w-4" />
                  <span className="text-xs font-black uppercase tracking-wider">{u.category}</span>
                </div>
                <CardTitle className="text-lg font-bold text-slate-900 line-clamp-2 leading-snug">
                  {u.message}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 flex-grow flex flex-col">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mt-auto">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1.5">
                    <Landmark className="h-3 w-3" /> Barangay Response
                  </h4>
                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {u.response || "Specialists are investigating this concern. We will provide updates soon."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default PublicUpdates;
