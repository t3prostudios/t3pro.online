
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Lock, ShieldAlert, Mail, ArrowLeft, Loader2 } from "lucide-react";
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
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === client.passcode) {
      toast({
        title: "Access Granted",
        description: `Welcome back, ${client.name || client.fullName}. Redirecting to your portal...`,
      });
      router.push(`/portal/${client.slug}`);
    } else {
      setError(true);
      setPasscode("");
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "The passcode provided is incorrect. Please try again.",
      });
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Case-insensitive verification to avoid trivial typos
    if (recoveryEmail.trim().toLowerCase() !== client.email?.trim().toLowerCase()) {
      toast({
        variant: "destructive",
        title: "Verification Failed",
        description: "The email address provided does not match our records for this specific partner account.",
      });
      return;
    }

    setIsSubmittingRecovery(true);
    // Passing the specific client object to ensure the correct passcode is sent to the correct email
    const success = await handleForgotPasscode(client);
    setIsSubmittingRecovery(false);

    if (success) {
      toast({
        title: "Passcode Sent",
        description: `Your access key has been sent to ${client.email}.`,
      });
      setIsRecovering(false);
      setRecoveryEmail("");
    } else {
      toast({
        variant: "destructive",
        title: "System Error",
        description: "Could not send recovery email. Please check the server logs.",
      });
    }
  };

  const resetModal = () => {
    setIsRecovering(false);
    setPasscode("");
    setRecoveryEmail("");
    setError(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={resetModal}>
      <DialogContent className="sm:max-w-[400px] bg-card border-border backdrop-blur-xl rounded-3xl">
        {!isRecovering ? (
          <>
            <DialogHeader className="items-center text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Lock className="text-primary w-6 h-6" />
              </div>
              <DialogTitle className="font-headline text-2xl">Enter Passcode</DialogTitle>
              <DialogDescription className="font-body">
                Access restricted for <span className="font-semibold text-foreground">{client.name || client.fullName}</span>.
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
                  className={`text-center text-2xl tracking-[1em] h-14 rounded-xl ${error ? 'border-destructive ring-destructive' : ''}`}
                  autoFocus
                />
                {error && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-destructive">
                    <ShieldAlert size={20} />
                  </div>
                )}
              </div>
              <Button type="submit" className="w-full h-12 bg-primary text-primary-foreground font-semibold rounded-xl">
                Authorize Access
              </Button>
              <button 
                type="button"
                onClick={() => setIsRecovering(true)}
                className="w-full text-xs font-bold text-muted-foreground uppercase tracking-widest hover:text-accent transition-colors py-2"
              >
                Forgot Passcode?
              </button>
            </form>
          </>
        ) : (
          <>
            <DialogHeader className="items-center text-center">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                <Mail className="text-accent w-6 h-6" />
              </div>
              <DialogTitle className="font-headline text-2xl">Passcode Recovery</DialogTitle>
              <DialogDescription className="font-body">
                Enter the registered email for <span className="font-bold">{client.name || client.fullName}</span> to receive the access key.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleRecoverySubmit} className="space-y-4 pt-4">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  type="email"
                  placeholder="name@example.com"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  className="pl-10 h-12 rounded-xl"
                  required
                />
              </div>
              <Button 
                type="submit" 
                disabled={isSubmittingRecovery}
                className="w-full h-12 bg-accent text-accent-foreground font-semibold rounded-xl gap-2"
              >
                {isSubmittingRecovery ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
                Send Access Key
              </Button>
              <button 
                type="button"
                onClick={() => setIsRecovering(false)}
                className="w-full flex items-center justify-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors py-2"
              >
                <ArrowLeft size={14} /> Back to Authorization
              </button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
