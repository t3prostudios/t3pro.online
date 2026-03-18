"use client";

import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { Client } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, ShieldCheck, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

interface Message {
  id: string;
  text: string;
  date: string;
  sender: 'Admin' | 'Client';
}

export default function MessagesPage() {
  const params = useParams();
  const slug = params.slug as string;
  const db = useFirestore();
  const { toast } = useToast();

  const [messages, setMessages] = useState<Message[]>([
    { 
      id: '1', 
      text: "Welcome to your secure communications channel. You can reach out to your project desk here for updates, requests, or questions.", 
      date: "Oct 24, 2023", 
      sender: 'Admin' 
    }
  ]);
  const [newMessage, setNewMessage] = useState("");

  const clientQuery = useMemoFirebase(() => 
    query(collection(db, 'clients'), where('slug', '==', slug)), 
  [db, slug]);
  
  const { data: firestoreClients, isLoading } = useCollection<Client>(clientQuery);

  const client = useMemo(() => {
    return firestoreClients?.[0] || null;
  }, [firestoreClients]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const msg: Message = {
      id: Math.random().toString(36).substr(2, 9),
      text: newMessage,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      sender: 'Client'
    };

    setMessages([...messages, msg]);
    setNewMessage("");

    toast({
      title: "Message Sent",
      description: "Your project desk has been notified and will respond shortly.",
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-accent" size={32} />
      </div>
    );
  }

  if (!client) return null;

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-200px)] flex flex-col">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline mb-2">Project Desk</h1>
        <p className="text-muted-foreground font-body">Direct communication with your dedicated project management team.</p>
      </div>

      <Card className="flex-1 flex flex-col bg-card border-border overflow-hidden shadow-2xl rounded-3xl">
        <CardHeader className="border-b bg-secondary/10 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary/20 rounded-xl text-primary">
                <ShieldCheck size={22} />
              </div>
              <div>
                <CardTitle className="text-lg font-headline">Praxis Support Channel</CardTitle>
                <CardDescription className="text-[10px] uppercase tracking-widest font-bold text-accent">Encrypted Connection</CardDescription>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold text-green-500">DESK ONLINE</span>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-6 bg-secondary/5">
          {messages.map((m) => (
            <div 
              key={m.id} 
              className={`flex flex-col ${m.sender === 'Client' ? 'items-end' : 'items-start'}`}
            >
              <div className={`flex items-center gap-2 mb-1.5 ${m.sender === 'Client' ? 'flex-row-reverse' : ''}`}>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
                  {m.sender === 'Admin' ? 'Praxis Admin' : 'Organization'}
                </span>
                <span className="text-[10px] text-muted-foreground opacity-50">•</span>
                <span className="text-[10px] text-muted-foreground">{m.date}</span>
              </div>
              <div 
                className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm transition-all hover:shadow-md ${
                  m.sender === 'Client' 
                    ? 'bg-primary text-primary-foreground rounded-tr-none' 
                    : 'bg-card text-foreground rounded-tl-none border border-border'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </CardContent>

        <CardFooter className="p-6 border-t bg-card">
          <form onSubmit={handleSendMessage} className="w-full flex gap-3 items-end">
            <div className="flex-1 relative">
              <Textarea 
                placeholder="Type your message here..." 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="min-h-[80px] max-h-[200px] bg-secondary/20 border-border focus:ring-accent rounded-2xl p-4 pr-12 transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e as any);
                  }
                }}
              />
              <div className="absolute bottom-3 right-3 text-[10px] text-muted-foreground font-medium pointer-events-none">
                Press Enter to send
              </div>
            </div>
            <Button 
              type="submit" 
              className="h-[80px] w-[80px] rounded-2xl bg-accent text-accent-foreground hover:bg-accent/90 shadow-lg shadow-accent/20 transition-all active:scale-95"
              disabled={!newMessage.trim()}
            >
              <Send size={24} />
            </Button>
          </form>
        </CardFooter>
      </Card>
      
      <div className="flex items-center justify-center gap-4 mt-6">
        <div className="h-px flex-1 bg-border" />
        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.3em] whitespace-nowrap">
          Authorized Project Channel
        </p>
        <div className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
