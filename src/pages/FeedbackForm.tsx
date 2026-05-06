import React, { useState } from 'react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { analyzeFeedbackSentiment } from '../lib/gemini';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { Checkbox } from '../components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { 
  CheckCircle2, 
  Send, 
  Loader2, 
  AlertCircle, 
  Info,
  User,
  Mail,
  MapPin,
  Tag,
  MessageSquare,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const CATEGORIES = [
  "Complaint",
  "Suggestion",
  "Service Request",
  "Infrastructure Concern",
  "Health and Sanitation",
  "Safety and Security",
  "Others"
];

const ZONES = [
  "Zone 1", "Zone 2", "Zone 3", "Zone 4", "Zone 5", "Zone 6"
];

const FeedbackForm = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contactNumber: '',
    address: '',
    zone: '',
    category: '',
    message: '',
    consent: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.consent) {
      setError("Please agree to the data privacy policy.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Analyze sentiment using Gemini
      const analysis = await analyzeFeedbackSentiment(formData.message);

      // 2. Submit to Firestore
      await addDoc(collection(db, 'feedback'), {
        ...formData,
        sentiment: analysis.sentiment,
        urgency: analysis.urgency,
        status: 'Pending',
        isPublic: false,
        createdAt: serverTimestamp(),
      });

      setSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error("Submission error:", err);
      setError("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (id: string, value: string) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl shadow-xl p-12 border border-slate-100"
        >
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4">Submission Successful!</h2>
          <p className="text-slate-500 mb-8 leading-relaxed">
            Thank you, <span className="font-bold text-slate-700">{formData.name}</span>. Your feedback has been submitted 
            and will be reviewed by Barangay Tambo staff through our AI sorting system.
          </p>
          <Button onClick={() => window.location.href = '/'} variant="outline" className="h-12 px-8 rounded-xl font-bold">
            Return Home
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <Badge variant="outline" className="mb-4 py-1 px-3 border-blue-200 text-blue-600 bg-blue-50 font-bold">Resident Submission</Badge>
        <h1 className="text-4xl font-black text-blue-950 mb-3">Community Feedback Form</h1>
        <p className="text-slate-500 max-w-lg mx-auto italic">Your input helps our local officials improve services in Barangay Tambo.</p>
      </div>

      <Card className="border-none shadow-2xl shadow-blue-900/5 overflow-hidden rounded-3xl">
        <CardHeader className="bg-blue-600 text-white p-8">
          <div className="flex items-center gap-2 mb-2 opacity-80 uppercase tracking-widest text-[10px] font-black">
            <Info className="h-3 w-3" />
            Important Notice
          </div>
          <CardTitle className="text-2xl font-bold">Feedback Details</CardTitle>
          <CardDescription className="text-blue-100">Please provide accurate information for follow-up purposes.</CardDescription>
        </CardHeader>
        <CardContent className="p-8 lg:p-12 bg-white">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
                  <User className="h-3 w-3" /> Full Name
                </Label>
                <Input 
                  id="name" 
                  placeholder="Juan Dela Cruz" 
                  required 
                  value={formData.name} 
                  onChange={handleChange} 
                  className="rounded-xl h-12 border-slate-200 focus:ring-blue-500" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
                  <Mail className="h-3 w-3" /> Email or Contact Number
                </Label>
                <Input 
                  id="email" 
                  placeholder="juan@example.com or 09XX-XXX-XXXX" 
                  required 
                  value={formData.email} 
                  onChange={handleChange} 
                  className="rounded-xl h-12 border-slate-200 focus:ring-blue-500" 
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="zone" className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
                  <MapPin className="h-3 w-3" /> Zone / Purok
                </Label>
                <Select onValueChange={(v: string) => handleSelectChange('zone', v)} required>
                  <SelectTrigger className="rounded-xl h-12 border-slate-200">
                    <SelectValue placeholder="Select Zone" />
                  </SelectTrigger>
                  <SelectContent>
                    {ZONES.map(z => <SelectItem key={z} value={z}>{z}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="category" className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
                  <Tag className="h-3 w-3" /> Category
                </Label>
                <Select onValueChange={(v: string) => handleSelectChange('category', v)} required>
                  <SelectTrigger className="rounded-xl h-12 border-slate-200">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
                <MapPin className="h-3 w-3" /> Specific Address (Optional)
              </Label>
              <Input 
                id="address" 
                placeholder="House No, Street Name" 
                value={formData.address} 
                onChange={handleChange} 
                className="rounded-xl h-12 border-slate-200 focus:ring-blue-500" 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message" className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
                <MessageSquare className="h-3 w-3" /> Your Message
              </Label>
              <Textarea 
                id="message" 
                placeholder="Describe your suggestion, complaint, or concern detail..." 
                required 
                rows={5} 
                value={formData.message} 
                onChange={handleChange} 
                className="rounded-xl border-slate-200 focus:ring-blue-500 p-4" 
              />
              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                <Zap className="h-3 w-3 text-blue-500" /> AI will analyze your message for sentiment and urgency.
              </p>
            </div>

            <div className="flex bg-slate-50 p-4 rounded-xl border border-slate-100 gap-3">
              <Checkbox 
                id="consent" 
                checked={formData.consent} 
                onCheckedChange={(v) => setFormData(p => ({ ...p, consent: !!v }))} 
              />
              <div className="space-y-1">
                <Label htmlFor="consent" className="text-sm font-bold text-slate-700 cursor-pointer">Data Privacy Consent</Label>
                <p className="text-xs text-slate-500 leading-relaxed">
                  I agree that my personal information will be used by Barangay Tambo for reviewing and responding to this feedback in accordance with the Data Privacy Act of 2012.
                </p>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3 text-sm font-medium border border-red-100"
                >
                  <AlertCircle className="h-5 w-5" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <Button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white h-14 rounded-2xl text-lg font-black shadow-xl shadow-blue-500/10"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" /> Processing AI Analysis...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Send className="h-5 w-5" /> Submit Feedback
                </span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default FeedbackForm;
