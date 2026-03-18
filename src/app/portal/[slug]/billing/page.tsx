
"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Client, Invoice } from "@/lib/db";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CreditCard, CheckCircle2, Loader2, AlertCircle, FileText, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createCheckoutSession } from "@/lib/stripe-actions";
import { handlePaymentSuccess } from "@/lib/integrations";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function BillingPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const db = useFirestore();
  const { toast } = useToast();

  const success = searchParams.get('success');
  const cancelled = searchParams.get('cancelled');

  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  // Fetch client from Firestore by slug
  const clientQuery = useMemoFirebase(() => 
    query(collection(db, 'clients'), where('slug', '==', slug)), 
  [db, slug]);
  
  const { data: firestoreClients, isLoading } = useCollection<Client>(clientQuery);

  const client = useMemo(() => {
    return firestoreClients?.[0] || null;
  }, [firestoreClients]);

  const invoices = useMemo(() => {
    return client?.invoices || [];
  }, [client]);

  // Handle successful payment return from Stripe
  useEffect(() => {
    if (success === 'true' && client) {
      const pendingInvoice = client.invoices.find(i => i.status !== 'Paid');
      if (pendingInvoice) {
        const updatedInvoices = client.invoices.map(i => 
          i.id === pendingInvoice.id ? { ...i, status: 'Paid' as const } : i
        );
        
        const clientRef = doc(db, 'clients', client.id);
        updateDocumentNonBlocking(clientRef, { invoices: updatedInvoices });
        handlePaymentSuccess(client, pendingInvoice);
        
        toast({
          title: "Payment Successful",
          description: "Your fiscal resolution has been recorded. Official assets have been dispatched.",
        });
      }
    }
    
    if (cancelled === 'true') {
      toast({
        variant: "destructive",
        title: "Payment Cancelled",
        description: "The transaction was not completed.",
      });
    }
  }, [success, cancelled, client, db, toast]);

  const handlePay = async (invoice: Invoice) => {
    if (!client) return;
    setIsProcessing(invoice.id);
    
    try {
      const successUrl = `${window.location.origin}/portal/${slug}/billing?success=true`;
      const cancelUrl = `${window.location.origin}/portal/${slug}/billing?cancelled=true`;
      const { url } = await createCheckoutSession(client, invoice, successUrl, cancelUrl);
      if (url) {
        window.location.href = url;
      } else {
        throw new Error("No URL returned from Stripe");
      }
    } catch (error: any) {
      console.error('Checkout Error:', error);
      setIsProcessing(null);
      toast({
        variant: "destructive",
        title: "Checkout Error",
        description: error.message || "Could not initialize Stripe session.",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-accent" size={32} />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Initializing billing environment...</p>
      </div>
    );
  }

  const outstandingBalance = invoices
    .filter(i => i.status !== 'Paid')
    .reduce((acc, i) => acc + i.amount, 0);

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline mb-2">Billing & Fiscal Oversight</h1>
          <p className="text-muted-foreground font-body">Audit your project obligations. High-fidelity deliverables are dispatched upon fiscal resolution.</p>
        </div>
        <div className="p-3 bg-accent/10 rounded-2xl text-accent">
          <CreditCard size={32} />
        </div>
      </header>

      {/* Stripe Test Mode Helper */}
      <Alert className="bg-primary/5 border-primary/20 text-primary py-4">
        <Info size={20} className="mt-0.5" />
        <div className="ml-2">
          <AlertTitle className="text-sm font-bold uppercase tracking-widest">Stripe Testing Environment</AlertTitle>
          <AlertDescription className="text-xs opacity-90">
            Use card <code className="bg-primary/10 px-1 rounded font-bold">4242 4242 4242 4242</code> with any future date and 3-digit CVC to complete your test.
          </AlertDescription>
        </div>
      </Alert>

      {success === 'true' && (
        <Alert className="bg-green-500/10 border-green-500/20 text-green-500 py-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <CheckCircle2 size={24} className="mt-1" />
          <div className="ml-2">
            <AlertTitle className="text-lg font-bold">Transaction Confirmed</AlertTitle>
            <AlertDescription className="text-sm opacity-90">
              Your payment has been successfully processed. Official assets have been dispatched to <strong>{client.email}</strong>.
            </AlertDescription>
          </div>
        </Alert>
      )}

      {cancelled === 'true' && (
        <Alert variant="destructive" className="py-6">
          <AlertCircle size={24} className="mt-1" />
          <div className="ml-2">
            <AlertTitle className="text-lg font-bold">Checkout Aborted</AlertTitle>
            <AlertDescription className="text-sm opacity-90">
              The payment process was cancelled. No charges were made to your account.
            </AlertDescription>
          </div>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="bg-card border-border shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <CreditCard size={120} />
          </div>
          <CardHeader><CardTitle className="font-headline text-lg text-muted-foreground uppercase tracking-widest text-[10px]">Portfolio Balance</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-6 bg-primary/5 border border-primary/20 rounded-2xl">
              <span className="text-primary font-bold uppercase tracking-widest text-[10px]">Total Outstanding</span>
              <span className="text-4xl font-bold text-foreground">
                ${outstandingBalance.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-lg flex flex-col justify-center items-center p-8 text-center group hover:border-accent/30 transition-all">
          <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <FileText className="text-accent w-8 h-8" />
          </div>
          <h3 className="font-bold font-headline mb-2">Automated Clearing House</h3>
          <p className="text-xs text-muted-foreground mb-6 font-body">Secured by Stripe Tier-1 Encryption</p>
          <Button variant="outline" className="rounded-xl font-bold px-8 hover:bg-accent hover:text-accent-foreground transition-all">Download All Invoices</Button>
        </Card>
      </div>

      <Card className="bg-card border-border shadow-xl rounded-3xl overflow-hidden">
        <CardHeader className="bg-secondary/10 border-b"><CardTitle className="font-headline">Fiscal Record</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/5">
              <TableRow>
                <TableHead className="font-bold uppercase tracking-widest text-[10px] pl-8">Invoice ID</TableHead>
                <TableHead className="font-bold uppercase tracking-widest text-[10px]">Due Date</TableHead>
                <TableHead className="font-bold uppercase tracking-widest text-[10px]">Amount</TableHead>
                <TableHead className="font-bold uppercase tracking-widest text-[10px]">Status</TableHead>
                <TableHead className="text-right pr-8 font-bold uppercase tracking-widest text-[10px]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.length > 0 ? (
                invoices.map((invoice) => (
                  <TableRow key={invoice.id} className="hover:bg-secondary/10 transition-colors">
                    <TableCell className="font-medium text-xs pl-8">#{invoice.id.toUpperCase()}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">{invoice.dueDate}</TableCell>
                    <TableCell className="font-bold text-lg">${invoice.amount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={invoice.status === 'Paid' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}>
                        {invoice.status.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      {invoice.status !== 'Paid' ? (
                        <Button 
                          size="sm" 
                          onClick={() => handlePay(invoice)} 
                          disabled={isProcessing === invoice.id}
                          className="bg-accent text-accent-foreground font-bold rounded-xl gap-2 h-10 px-6 shadow-lg shadow-accent/20 hover:scale-105 transition-transform"
                        >
                          {isProcessing === invoice.id ? <Loader2 className="animate-spin" size={16} /> : <><CreditCard size={16} /> Resolve Payment</>}
                        </Button>
                      ) : (
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-green-500 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest">
                            <CheckCircle2 size={12} /> Fiscal Resolution
                          </span>
                          <span className="text-[9px] text-muted-foreground italic">Official Deliverables Dispatched</span>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={5} className="text-center py-20 text-muted-foreground italic">No transaction history found.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
