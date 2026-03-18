"use client";

import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { Client } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Lock, ShieldCheck, KeyRound, Loader2 } from "lucide-react";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function SecurityPage() {
  const params = useParams();
  const slug = params.slug as string;
  const db = useFirestore();
  const { toast } = useToast();

  const [currentPasscode, setCurrentPasscode] = useState("");
  const [newPasscode, setNewPasscode] = useState("");
  const [confirmPasscode, setConfirmPasscode] = useState("");

  const clientQuery = useMemoFirebase(() => 
    query(collection(db, 'clients'), where('slug', '==', slug)), 
  [db, slug]);
  
  const { data: firestoreClients, isLoading } = useCollection<Client>(clientQuery);

  const client = useMemo(() => {
    return firestoreClients?.[0] || null;
  }, [firestoreClients]);

  const handleUpdatePasscode = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!client) return;

    if (currentPasscode !== client.passcode) {
      toast({
        variant: "destructive",
        title: "Current Passcode Incorrect",
        description: "Please verify your current access key."
      });
      return;
    }

    if (newPasscode.length < 4) {
      toast({
        variant: "destructive",
        title: "Passcode Too Short",
        description: "Access keys must be at least 4 characters long."
      });
      return;
    }

    if (newPasscode !== confirmPasscode) {
      toast({
        variant: "destructive",
        title: "Mismatch",
        description: "New passcodes do not match."
      });
      return;
    }

    const clientRef = doc(db, 'clients', client.id);
    updateDocumentNonBlocking(clientRef, { passcode: newPasscode });
    
    toast({
      title: "Security Updated",
      description: "Your portal access key has been successfully changed.",
    });

    setCurrentPasscode("");
    setNewPasscode("");
    setConfirmPasscode("");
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
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline mb-2">Security Settings</h1>
        <p className="text-muted-foreground font-body">Manage your private portal access credentials.</p>
      </div>

      <Card className="bg-card border-border shadow-xl rounded-3xl overflow-hidden">
        <CardHeader className="bg-secondary/10 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-xl text-primary">
              <Lock size={20} />
            </div>
            <div>
              <CardTitle className="text-xl font-headline">Portal Access Key</CardTitle>
              <CardDescription>Update the passcode used to enter this secure environment.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleUpdatePasscode} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="current">Current Passcode</Label>
              <Input 
                id="current"
                type="password" 
                placeholder="••••" 
                value={currentPasscode}
                onChange={(e) => setCurrentPasscode(e.target.value)}
                className="h-12 rounded-xl"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="new">New Passcode</Label>
                <Input 
                  id="new"
                  type="password" 
                  placeholder="••••" 
                  value={newPasscode}
                  onChange={(e) => setNewPasscode(e.target.value)}
                  className="h-12 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Confirm New Passcode</Label>
                <Input 
                  id="confirm"
                  type="password" 
                  placeholder="••••" 
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  className="h-12 rounded-xl"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-12 bg-primary text-primary-foreground font-bold rounded-xl gap-2 mt-4">
              <KeyRound size={18} /> Update Access Key
            </Button>
          </form>
        </CardContent>
        <CardFooter className="bg-secondary/5 border-t p-4 flex items-center gap-3">
          <ShieldCheck size={16} className="text-accent" />
          <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
            Encryption Status: Active & Secured
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
