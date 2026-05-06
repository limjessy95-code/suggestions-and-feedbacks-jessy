import React from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonVariants } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { cn } from '../lib/utils';
import { 
  MessageSquare, 
  ShieldCheck, 
  Zap, 
  Users, 
  ArrowRight, 
  CheckCircle2, 
  BarChart3, 
  Clock, 
  Landmark,
  HeartHandshake
} from 'lucide-react';
import { motion } from 'motion/react';

const FeatureCard = ({ icon: Icon, title, description }: { icon: any, title: string, description: string }) => (
  <Card className="border-none shadow-sm bg-white hover:shadow-md transition-shadow">
    <CardContent className="pt-6">
      <div className="bg-blue-50 w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-blue-600">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-bold text-lg mb-2 text-slate-900">{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
    </CardContent>
  </Card>
);

const Home = () => {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-48 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider mb-6">
                <Zap className="h-4 w-4" />
                AI-Powered Feedback System
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold text-blue-950 tracking-tight leading-[1.1] mb-6">
                Your Voice Matters in <span className="text-blue-600">Barangay Tambo</span>
              </h1>
              <p className="text-xl text-slate-600 mb-8 max-w-lg leading-relaxed">
                Submit suggestions, feedback, and concerns anytime. Tambo Connect AI helps the barangay understand community needs faster through intelligent sentiment analysis.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link 
                  to="/feedback" 
                  className={cn(buttonVariants({ size: "lg" }), "bg-blue-600 hover:bg-blue-700 h-14 px-8 text-lg rounded-xl shadow-lg shadow-blue-200 flex items-center gap-2")}
                >
                  Submit Feedback
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link 
                  to="/updates" 
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-14 px-8 text-lg rounded-xl bg-white")}
                >
                  View Public Updates
                </Link>
              </div>
              <div className="mt-12 flex items-center gap-8 text-slate-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" />
                  <span className="text-sm font-medium">Secure</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  <span className="text-sm font-medium">Fast Response</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  <span className="text-sm font-medium">Resident-Friendly</span>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
              
              <div className="relative bg-white rounded-3xl shadow-2xl p-6 border border-slate-100">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
                      <Landmark className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Staff Dashboard</h4>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Real-time Analytics</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {[1,2,3].map(i => <div key={i} className="w-2 h-2 rounded-full bg-slate-100" />)}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <Card className="bg-blue-50/50 border-none">
                    <CardContent className="p-4">
                      <p className="text-[10px] font-bold text-blue-600 uppercase mb-1">Total Received</p>
                      <h3 className="text-2xl font-black text-blue-900">1,248</h3>
                    </CardContent>
                  </Card>
                  <Card className="bg-emerald-50/50 border-none">
                    <CardContent className="p-4">
                      <p className="text-[10px] font-bold text-emerald-600 uppercase mb-1">Sentiment: Pos</p>
                      <h3 className="text-2xl font-black text-emerald-900">82%</h3>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-3">
                  {[
                    { label: "Infrastructure", val: 85, color: "bg-blue-500" },
                    { label: "Health & Sanitation", val: 62, color: "bg-emerald-500" },
                    { label: "Security", val: 34, color: "bg-amber-500" }
                  ].map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                        <span>{item.label}</span>
                        <span>{item.val}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${item.val}%` }}
                          transition={{ duration: 1, delay: 1 }}
                          className={`h-full ${item.color}`} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black text-blue-950 mb-4">How It Works</h2>
            <p className="text-slate-500 max-w-2xl mx-auto italic font-medium">Simple steps to make your community better.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-1/4 w-1/2 h-0.5 border-t-2 border-dashed border-blue-100 -z-10" />
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-200">
                <MessageSquare className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-xl mb-3">1. Submit Feedback</h3>
              <p className="text-slate-500 text-sm">Residents submit their suggestions, complaints, or concerns through our easy form.</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-200">
                <Zap className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-xl mb-3">2. AI Analysis</h3>
              <p className="text-slate-500 text-sm">Our AI instantly analyzes sentiment and urgency to help staff prioritize effectively.</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-200">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-xl mb-3">3. Review & Resolve</h3>
              <p className="text-slate-500 text-sm">Barangay staff review, respond, and update the status for everyone to see.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Signalling Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={ShieldCheck} 
              title="Secure & Private" 
              description="Your personal information is encrypted and only visible to authorized barangay officials." 
            />
            <FeatureCard 
              icon={BarChart3} 
              title="Data-Driven" 
              description="Analytics help officials identify recurring issues across different zones in the community." 
            />
            <FeatureCard 
              icon={HeartHandshake} 
              title="Transparent" 
              description="Check the public status of concerns without exposing sensitive private details." 
            />
            <FeatureCard 
              icon={Zap} 
              title="Real-time Updates" 
              description="Get responses faster with our automated sorting and notification system." 
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-blue-600 text-white text-center overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
          </svg>
        </div>
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <h2 className="text-4xl font-black mb-6">Ready to make a difference?</h2>
          <p className="text-xl text-blue-100 mb-10">Join thousands of residents in helping transform Barangay Tambo into a more responsive community.</p>
          <Link 
            to="/feedback" 
            className={cn(buttonVariants({ size: "lg" }), "bg-white text-blue-600 hover:bg-blue-50 h-14 px-10 text-lg rounded-xl font-bold shadow-xl shadow-blue-900/20")}
          >
            Get Started Today
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
