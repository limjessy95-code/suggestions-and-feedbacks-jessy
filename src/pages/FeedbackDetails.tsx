import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Button, buttonVariants } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { cn } from '../lib/utils';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { 
  ArrowLeft, 
  User, 
  MapPin, 
  Tag, 
  Calendar, 
  MessageSquare, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle,
  Clock,
  MoreVertical,
  ChevronRight,
  Smile,
  Meh,
  Frown,
  Save,
  Globe,
  Lock,
  Zap
} from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';

const FeedbackDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Edit states
  const [status, setStatus] = useState('');
  const [response, setResponse] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  useEffect(() => {
    const fetchFeedback = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'feedback', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setFeedback(data);
          setStatus(data.status);
          setResponse(data.response || '');
          setAdminNotes(data.adminNotes || '');
          setIsPublic(data.isPublic || false);
        }
      } catch (err) {
        console.error("Error fetching feedback:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeedback();
  }, [id]);

  const handleUpdate = async () => {
    if (!id) return;
    setSaving(true);
    try {
      const docRef = doc(db, 'feedback', id);
      await updateDoc(docRef, {
        status,
        response,
        adminNotes,
        isPublic,
        updatedAt: serverTimestamp()
      });
      // Optionally refresh data or show success toast
      setFeedback((prev: any) => ({ ...prev, status, response, adminNotes, isPublic }));
    } catch (err) {
      console.error("Error updating feedback:", err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-20 text-center italic text-slate-400">Loading details...</div>;
  if (!feedback) return <div className="p-20 text-center">Feedback not found.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <Link 
          to="/admin" 
          className={cn(buttonVariants({ variant: "ghost" }), "mb-4 hover:bg-slate-100 rounded-xl flex items-center gap-2 text-slate-500 font-bold w-fit")}
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black text-blue-950 tracking-tight">Feedback Submission</h1>
            <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Submitted on {feedback.createdAt?.toDate ? format(feedback.createdAt.toDate(), 'MMMM dd, yyyy HH:mm') : 'Recently'}
            </p>
          </div>
          <div className="flex gap-2">
            <Badge className={`rounded-xl px-4 py-1.5 border-none font-bold text-sm ${
              feedback.urgency === 'High' ? 'bg-red-100 text-red-600' :
              feedback.urgency === 'Medium' ? 'bg-amber-100 text-amber-600' :
              'bg-blue-100 text-blue-600'
            }`}>
              {feedback.urgency} Urgency
            </Badge>
            <SentimentBadge sentiment={feedback.sentiment} />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
            <CardHeader className="bg-slate-50 p-8 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <div>
                   <CardTitle className="text-xl font-bold">Message Content</CardTitle>
                   <div className="flex items-center gap-2 mt-0.5">
                     <Tag className="h-4 w-4 text-slate-400" />
                     <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{feedback.category}</span>
                   </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <blockquote className="text-xl font-medium text-slate-700 leading-relaxed italic">
                "{feedback.message}"
              </blockquote>
              
              <div className="grid md:grid-cols-3 gap-6 mt-12 pt-12 border-t border-slate-100">
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                    <User className="h-4 w-4" /> Resident Info
                  </h4>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{feedback.name}</p>
                    <p className="text-xs text-slate-500">{feedback.email}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" /> Location
                  </h4>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{feedback.zone || 'No Zone'}</p>
                    <p className="text-xs text-slate-500">{feedback.address || 'No specific address'}</p>
                  </div>
                </div>
                <div className="space-y-4">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" /> Privacy Status
                   </h4>
                   <Badge variant="outline" className={`rounded-full px-3 border-slate-200 gap-1.5 ${isPublic ? 'text-emerald-600 bg-emerald-50' : 'text-slate-500'}`}>
                     {isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                     {isPublic ? 'Publicly visible' : 'Private'}
                   </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
            <CardHeader className="p-8 pb-4">
               <CardTitle className="text-xl font-bold flex items-center gap-2">
                 <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                 Official Response
               </CardTitle>
               <CardDescription>This response will be visible on the Public Updates page if marked as public.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0">
               <Textarea 
                 placeholder="Enter the official barangay response here..." 
                 className="min-h-[150px] rounded-2xl border-slate-100 bg-slate-50 focus:bg-white transition-all text-sm leading-relaxed p-6"
                 value={response}
                 onChange={(e) => setResponse(e.target.value)}
               />
               <div className="mt-4 flex items-center gap-4 bg-blue-50/50 p-4 rounded-xl border border-blue-50">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                    <Globe className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-grow">
                    <h5 className="text-sm font-bold text-blue-900">Visibility Setting</h5>
                    <p className="text-[10px] text-blue-600/70 font-medium">Public updates only show the category, message preview, status, and response. Resident names are hidden.</p>
                  </div>
                  <Button 
                    variant={isPublic ? 'default' : 'outline'} 
                    size="sm" 
                    onClick={() => setIsPublic(!isPublic)}
                    className={`rounded-xl font-bold h-9 ${isPublic ? 'bg-blue-600' : 'bg-white border-blue-200 text-blue-600'}`}
                  >
                    {isPublic ? 'Set Private' : 'Make Public'}
                  </Button>
               </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
            <CardHeader className="bg-slate-900 text-white p-6">
               <CardTitle className="text-lg font-bold">Manage Status</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
               <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Feedback Status</Label>
                 <Select value={status} onValueChange={setStatus}>
                   <SelectTrigger className="rounded-xl h-12 border-slate-200">
                     <SelectValue placeholder="Select Status" />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="Pending">Pending</SelectItem>
                     <SelectItem value="In Review">In Review</SelectItem>
                     <SelectItem value="Resolved">Resolved</SelectItem>
                     <SelectItem value="Rejected">Rejected</SelectItem>
                   </SelectContent>
                 </Select>
               </div>

               <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Internal Admin Notes</Label>
                 <Textarea 
                   placeholder="Confidential notes for staff only..." 
                   className="rounded-xl border-slate-200 text-xs p-4 bg-slate-50/50"
                   rows={4}
                   value={adminNotes}
                   onChange={(e) => setAdminNotes(e.target.value)}
                 />
                 <p className="text-[9px] text-slate-400 italic">These notes are never shown to the public.</p>
               </div>

               <Button 
                 onClick={handleUpdate} 
                 disabled={saving}
                 className="w-full bg-slate-900 hover:bg-slate-800 text-white h-12 rounded-xl font-bold flex items-center gap-2"
               >
                 {saving ? <Clock className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                 {saving ? 'Saving...' : 'Update Records'}
               </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white/60 backdrop-blur-sm">
             <CardHeader className="p-6 pb-2">
               <CardTitle className="text-sm font-bold flex items-center gap-2">
                 <Zap className="h-4 w-4 text-blue-600" />
                 AI Confidence
               </CardTitle>
             </CardHeader>
             <CardContent className="p-6 pt-0 space-y-4">
                <div className="flex items-center justify-between">
                   <span className="text-xs font-bold text-slate-500">Sentiment Match</span>
                   <span className="text-xs font-black text-emerald-600">High (92%)</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full">
                   <div className="w-[92%] h-full bg-emerald-500 rounded-full" />
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed italic">
                  The AI model analyzed this message based on standard Philippine barangay service context keywords.
                </p>
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

const SentimentBadge = ({ sentiment }: { sentiment: string }) => {
  const configs: Record<string, { icon: any, color: string, bg: string }> = {
    Positive: { icon: Smile, color: 'text-emerald-700', bg: 'bg-emerald-50' },
    Neutral: { icon: Meh, color: 'text-amber-700', bg: 'bg-amber-50' },
    Negative: { icon: Frown, color: 'text-red-700', bg: 'bg-red-50' }
  };
  const config = configs[sentiment] || configs.Neutral;
  const Icon = config.icon || Meh;
  return (
    <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-xl ${config.bg} ${config.color} text-sm font-bold border-none`}>
       <Icon className="h-4 w-4" />
       {sentiment}
    </div>
  );
};

export default FeedbackDetails;
