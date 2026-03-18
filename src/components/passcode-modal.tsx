
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Lock, ShieldAlert, Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { handleForgotPasscode } from "@/lib/integrations";
import { Client } from "@/lib/db";

interface PasscodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: Client;
}

export function PasscodeModal({ isOpen, onClose, client }: PasscodeModalProps) {
  const [passcode, setPasscode] = useState("");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [error, setError] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);
  const [isSubmittingRecovery, setIsSubmittingRecovery] = useState(false);
  const [isRecoverySuccess, setIsRecoverySuccess] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === client.passcode) {
      toast({
        title: "Access Granted",
        description: `Welcome back, ${client.name || client.fullName}.`,
      });
      router.push(`/portal/${client.slug}`);
    } else {
      setError(true);
      setPasscode("");
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "The passcode provided is incorrect.",
      });
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Explicit verification to ensure the user is requesting for the RIGHT client
    if (recoveryEmail.trim().toLowerCase() !== client.email?.trim().toLowerCase()) {
      toast({
        variant: "destructive",
        title: "Identity Mismatch",
        description: "The email entered does not match our records for this specific partner.",
      });
      return;
    }

    setIsSubmittingRecovery(true);
    
    // Call the server action with the explicitly selected client object
    const success = await handleForgotPasscode(client);
    
    setIsSubmittingRecovery(false);

    if (success) {
      setIsRecoverySuccess(true);
      toast({
        title: "Credential Dispatched",
        description: `Access key sent to ${client.email}.`,
      });
    } else {
      toast({
        variant: "destructive",
        title: "Dispatch Failed",
        description: "There was an issue with the recovery system. Please try again later.",
      });
    }
  };

  const handleClose = () => {
    setIsRecovering(false);
    setIsRecoverySuccess(false);
    setPasscode("");
    setRecoveryEmail("");
    setError(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[400px] bg-card border-border backdrop-blur-xl rounded-3xl">
        {!isRecovering ? (
          <>
            <DialogHeader className="items-center text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Lock className="text-primary w-6 h-6" />
              </div>
              <DialogTitle className="font-headline text-2xl">Authorization Required</DialogTitle>
              <DialogDescription className="font-body">
                Enter access key for <span className="font-bold text-foreground">{client.name || client.fullName}</span>.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="relative">
                <Input
                  type="password"
                  placeholder="••••"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setError(false);
                  }}
                  className={`text-center text-2xl tracking-[1em] h-14 rounded-xl font-bold ${error ? 'border-destructive ring-destructive' : ''}`}
                  autoFocus
                />
                {error && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-destructive animate-pulse">
                    <ShieldAlert size={20} />
                  </div>
                )}
              </div>
              <Button type="submit" className="w-full h-12 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20">
                Verify Identity
              </Button>
              <button 
                type="button"
                onClick={() => setIsRecovering(true)}
                className="w-full text-xs font-bold text-muted-foreground uppercase tracking-widest hover:text-accent transition-colors py-4"
              >
                Request Key Retrieval
              </button>
            </form>
          </>
        ) : isRecoverySuccess ? (
          <div className="py-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto">
              <CheckCircle2 className="text-green-500 w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-headline font-bold">Key Dispatched</h2>
              <p className="text-sm text-muted-foreground">
                Your private access key has been sent to <strong>{client.email}</strong>. Please audit your inbox.
              </p>
            </div>
            <Button onClick={handleClose} className="w-full h-12 bg-accent text-accent-foreground font-bold rounded-xl">
              Return to Directory
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader className="items-center text-center">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                <Mail className="text-accent w-6 h-6" />
              </div>
              <DialogTitle className="font-headline text-2xl">Key Retrieval</DialogTitle>
              <DialogDescription className="font-body">
                Verify the registered email for <span className="font-bold text-foreground">{client.name || client.fullName}</span>.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleRecoverySubmit} className="space-y-4 pt-4">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  type="email"
                  placeholder="Verify registered email..."
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  className="pl-10 h-12 rounded-xl bg-secondary/20"
                  required
                />
              </div>
              <Button 
                type="submit" 
                disabled={isSubmittingRecovery}
                className="w-full h-12 bg-accent text-accent-foreground font-bold rounded-xl gap-2 shadow-lg shadow-accent/20"
              >
                {isSubmittingRecovery ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
                Dispatch Key
              </Button>
              <button 
                type="button"
                onClick={() => setIsRecovering(false)}
                className="w-full flex items-center justify-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors py-4"
              >
                <ArrowLeft size={14} /> Back to Entry
              </button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
