
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Lock, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PasscodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientName: string;
  correctPasscode: string;
  clientSlug: string;
}

export function PasscodeModal({ isOpen, onClose, clientName, correctPasscode, clientSlug }: PasscodeModalProps) {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === correctPasscode) {
      toast({
        title: "Access Granted",
        description: `Welcome back, ${clientName}. Redirecting to your portal...`,
      });
      router.push(`/portal/${clientSlug}`);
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px] bg-card border-border backdrop-blur-xl">
        <DialogHeader className="items-center text-center">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Lock className="text-primary w-6 h-6" />
          </div>
          <DialogTitle className="font-headline text-2xl">Enter Passcode</DialogTitle>
          <DialogDescription className="font-body">
            Access restricted for <span className="font-semibold text-foreground">{clientName}</span>.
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
              className={`text-center text-2xl tracking-[1em] h-14 ${error ? 'border-destructive ring-destructive' : ''}`}
              autoFocus
            />
            {error && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-destructive">
                <ShieldAlert size={20} />
              </div>
            )}
          </div>
          <Button type="submit" className="w-full h-12 bg-primary text-primary-foreground font-semibold">
            Authorize Access
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
