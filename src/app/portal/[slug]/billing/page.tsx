
"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { getClientBySlug, Client, Invoice } from "@/lib/db";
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
import { ExternalLink, CreditCard, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { handlePaymentSuccess } from "@/lib/integrations";

export default function BillingPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [client, setClient] = useState<Client | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchClient() {
      const c = await getClientBySlug(slug);
      if (c) {
        setClient(c);
        setInvoices(c.invoices);
      }
    }
    fetchClient();
  }, [slug]);

  const handlePay = async (invoice: Invoice) => {
    // Simulate Stripe Checkout
    toast({
      title: "Redirecting to Stripe...",
      description: "Establishing secure payment session."
    });

    // Simulate Payment Success after 2 seconds
    setTimeout(async () => {
      const updatedInvoices = invoices.map(inv => 
        inv.id === invoice.id ? { ...inv, status: 'Paid' as const } : inv
      );
      setInvoices(updatedInvoices);

      // Automatically delete watermarked photos from the client's profile upon payment success
      if (client) {
        // Update local state to reflect change immediately
        setClient({
          ...client,
          assets: []
        });
        
        // Mutate the mock DB reference to simulate persistence across navigation
        client.assets = [];
      }

      toast({
        title: "Payment Successful",
        description: "Official files are being delivered to your email. Watermarked previews have been removed from your vault.",
      });

      // Trigger Integration Logic (SendGrid)
      if (client) {
        await handlePaymentSuccess(client, invoice);
      }
    }, 2000);
  };

  if (!client) return null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline mb-2">Billing & Invoices</h1>
        <p className="text-muted-foreground">Manage your payments. High-res assets are mailed instantly upon completion.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="bg-card border-border">
          <CardHeader><CardTitle className="font-headline text-lg">Balance Overview</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-primary/5 border border-primary/20 rounded-xl">
              <span className="text-primary font-medium">Outstanding</span>
              <span className="text-2xl font-bold text-primary">
                ${invoices.filter(i => i.status !== 'Paid').reduce((acc, i) => acc + i.amount, 0).toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border flex flex-col justify-center items-center p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-4">
            <CreditCard className="text-accent w-8 h-8" />
          </div>
          <h3 className="font-bold mb-2">Stripe Automated Billing</h3>
          <Button variant="outline" className="rounded-full">Manage Payment Method</Button>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader><CardTitle className="font-headline">Transactions</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.length > 0 ? (
                invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-bold text-lg">${invoice.amount.toLocaleString()}</TableCell>
                    <TableCell className="text-muted-foreground">{invoice.dueDate}</TableCell>
                    <TableCell>
                      <Badge className={invoice.status === 'Paid' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}>
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {invoice.status !== 'Paid' ? (
                        <Button size="sm" onClick={() => handlePay(invoice)} className="bg-primary text-primary-foreground font-semibold rounded-full gap-2">
                          Pay Now <ExternalLink size={14} />
                        </Button>
                      ) : (
                        <span className="text-green-500 flex items-center justify-end gap-1 text-xs font-bold">
                          <CheckCircle2 size={12} /> Delivered to Email
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={4} className="text-center py-10">No history.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
