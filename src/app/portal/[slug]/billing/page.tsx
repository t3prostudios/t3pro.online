
import { getClientBySlug } from "@/lib/db";
import { notFound } from "next/navigation";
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
import { ExternalLink, CreditCard } from "lucide-react";

export default async function BillingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const client = await getClientBySlug(slug);

  if (!client) notFound();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline mb-2">Billing & Invoices</h1>
        <p className="text-muted-foreground">Manage your payments and track financial history.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="font-headline">Financial Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-secondary/30 rounded-xl">
              <span className="text-muted-foreground">Total Invested</span>
              <span className="text-2xl font-bold">$12,450.00</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-primary/5 border border-primary/20 rounded-xl">
              <span className="text-primary font-medium">Outstanding Balance</span>
              <span className="text-2xl font-bold text-primary">$1,500.00</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border flex flex-col justify-center items-center p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-4">
            <CreditCard className="text-accent w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold font-headline mb-2">Automated Billing</h3>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs">
            Connect your payment method for seamless automated milestone billing.
          </p>
          <Button className="bg-accent text-accent-foreground font-bold px-8 rounded-full">
            Manage Payment Method
          </Button>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-headline">Invoice History</CardTitle>
          <CardDescription>A complete log of all project-related transactions.</CardDescription>
        </CardHeader>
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
              {client.invoices.length > 0 ? (
                client.invoices.map((invoice, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-bold text-lg">${invoice.amount.toLocaleString()}</TableCell>
                    <TableCell className="text-muted-foreground">{invoice.dueDate}</TableCell>
                    <TableCell>
                      <Badge 
                        className={
                          invoice.status === 'Paid' 
                            ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                            : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                        }
                      >
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {invoice.status !== 'Paid' && (
                        <Button size="sm" className="bg-primary text-primary-foreground font-semibold rounded-full gap-2">
                          Pay Now <ExternalLink size={14} />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10 text-muted-foreground italic">
                    No invoice history found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
