"use client";

import { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  UserCog, 
  Files, 
  CreditCard, 
  MessageSquare,
  Settings,
  Send,
  Download,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock,
  Mail,
  Phone,
  UserPlus,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { clients as initialClients, Client, Asset, Invoice, Appointment } from '@/lib/db';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Extended type for local admin state to handle messages
interface AdminClient extends Client {
  messages?: { id: string; text: string; date: string; sender: 'Admin' | 'Client' }[];
}

export default function AdminPage() {
  const [clients, setClients] = useState<AdminClient[]>(initialClients.map(c => ({ ...c, messages: [], appointments: c.appointments || [] })));
  const [selectedClient, setSelectedClient] = useState<AdminClient | null>(null);
  const [hasSeenNewLeads, setHasSeenNewLeads] = useState(false);
  const { toast } = useToast();

  // New Client State
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newClientData, setNewClientData] = useState({ 
    name: '', 
    fullName: '', 
    email: '', 
    phoneNumber: '', 
    slug: '', 
    passcode: '' 
  });

  // New Item States for Management
  const [newAsset, setNewAsset] = useState<Partial<Asset>>({ category: 'Digital' });
  const [newInvoice, setNewInvoice] = useState<Partial<Invoice>>({ status: 'Pending' });
  const [newMessage, setNewMessage] = useState("");

  const newClientsCount = clients.filter(c => c.isNew).length;

  const updateClient = (updatedClient: AdminClient) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
    setSelectedClient(updatedClient);
  };

  const handleAddClient = () => {
    if ((!newClientData.name && !newClientData.fullName) || !newClientData.slug || !newClientData.passcode || !newClientData.email || !newClientData.phoneNumber) {
      toast({ 
        variant: "destructive", 
        title: "Missing Information", 
        description: "Full Name, Email, Phone, Slug, and Passcode are required." 
      });
      return;
    }

    const newClient: AdminClient = {
      id: Math.random().toString(36).substr(2, 9),
      name: newClientData.name || undefined,
      fullName: newClientData.fullName || undefined,
      email: newClientData.email,
      phoneNumber: newClientData.phoneNumber,
      slug: newClientData.slug,
      passcode: newClientData.passcode,
      projects: [],
      assets: [],
      invoices: [],
      appointments: [],
      messages: [],
      isNew: true // Newly added clients are leads by default
    };

    setClients(prev => [...prev, newClient]);
    setIsAddDialogOpen(false);
    setNewClientData({ name: '', fullName: '', email: '', phoneNumber: '', slug: '', passcode: '' });
    toast({ title: "Client Registered", description: `${newClient.name || newClient.fullName} is now in the New Leads queue.` });
  };

  const handleApproveLead = (id: string) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, isNew: false } : c));
    toast({ title: "Lead Approved", description: "The partner has been moved to the active directory." });
  };

  const handleAddAsset = () => {
    if (!selectedClient || !newAsset.fileName || !newAsset.downloadUrl) return;
    const asset: Asset = {
      fileName: newAsset.fileName,
      downloadUrl: newAsset.downloadUrl,
      category: newAsset.category as any
    };
    updateClient({
      ...selectedClient,
      assets: [...selectedClient.assets, asset]
    });
    setNewAsset({ category: 'Digital' });
    toast({ title: "Asset Added", description: `${asset.fileName} is now in the client's vault.` });
  };

  const handleAddInvoice = () => {
    if (!selectedClient || !newInvoice.amount || !newInvoice.dueDate) return;
    const invoice: Invoice = {
      amount: Number(newInvoice.amount),
      dueDate: newInvoice.dueDate,
      status: newInvoice.status as any,
      stripeLink: '#'
    };
    updateClient({
      ...selectedClient,
      invoices: [...selectedClient.invoices, invoice]
    });
    setNewInvoice({ status: 'Pending' });
    toast({ title: "Invoice Created", description: `Billing record for $${invoice.amount} issued.` });
  };

  const handleSendMessage = () => {
    if (!selectedClient || !newMessage.trim()) return;
    const msg = {
      id: Math.random().toString(36).substr(2, 9),
      text: newMessage,
      date: new Date().toLocaleDateString(),
      sender: 'Admin' as const
    };
    updateClient({
      ...selectedClient,
      messages: [...(selectedClient.messages || []), msg]
    });
    setNewMessage("");
    toast({ title: "Message Sent", description: "The client will see this in their portal." });
  };

  const updateAppointmentStatus = (id: string, status: Appointment['status']) => {
    if (!selectedClient) return;
    const updatedApps = selectedClient.appointments.map(a => a.id === id ? { ...a, status } : a);
    updateClient({ ...selectedClient, appointments: updatedApps });
    toast({ title: "Appointment Updated", description: `Status changed to ${status}.` });
  };

  const deleteClient = (id: string) => {
    setClients(prev => prev.filter(c => c.id !== id));
    toast({ variant: "destructive", title: "Client Deleted", description: "Profile removed from directory." });
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-12">
      <header className="max-w-6xl mx-auto mb-12 flex items-center justify-between">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft size={18} /> Exit Admin Mode
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <ShieldCheck size={32} />
            </div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">Admin Terminal</h1>
          </div>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full bg-accent text-accent-foreground font-bold px-6">
              <Plus size={18} className="mr-2" /> New Partner
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-headline">Register Organization</DialogTitle>
              <DialogDescription>Add a new individual or business partner to Praxis Connect.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Organization Name (Optional)</label>
                <Input 
                  placeholder="e.g. Acme Corporation" 
                  value={newClientData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
                    setNewClientData({ ...newClientData, name, slug: slug || newClientData.slug });
                  }}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Individual Full Name</label>
                <Input 
                  placeholder="e.g. Jane Doe" 
                  value={newClientData.fullName}
                  onChange={(e) => {
                    const fullName = e.target.value;
                    const slug = !newClientData.name ? fullName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') : newClientData.slug;
                    setNewClientData({ ...newClientData, fullName, slug });
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Address</label>
                  <Input 
                    type="email"
                    placeholder="jane@doe.com" 
                    value={newClientData.email}
                    onChange={(e) => setNewClientData({ ...newClientData, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Phone Number</label>
                  <Input 
                    placeholder="555-0199" 
                    value={newClientData.phoneNumber}
                    onChange={(e) => setNewClientData({ ...newClientData, phoneNumber: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Portal Slug (URL path)</label>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-xs">/portal/</span>
                  <Input 
                    placeholder="acme-corp" 
                    value={newClientData.slug}
                    onChange={(e) => setNewClientData({ ...newClientData, slug: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Access Passcode</label>
                <Input 
                  placeholder="e.g. 8888" 
                  value={newClientData.passcode}
                  onChange={(e) => setNewClientData({ ...newClientData, passcode: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddClient} className="bg-accent text-accent-foreground font-bold">Deploy Portal</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <main className="max-w-6xl mx-auto">
        <Tabs defaultValue="directory" onValueChange={(v) => v === 'leads' && setHasSeenNewLeads(true)}>
          <TabsList className="mb-8 bg-secondary/50 h-12 p-1 rounded-xl">
            <TabsTrigger value="directory" className="rounded-lg gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Users size={16} /> Partner Directory
            </TabsTrigger>
            <TabsTrigger value="leads" className="rounded-lg gap-2 relative data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <UserPlus size={16} /> New Leads
              {!hasSeenNewLeads && newClientsCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-accent text-[10px] items-center justify-center font-bold text-accent-foreground">
                    {newClientsCount}
                  </span>
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="directory">
            <Card className="bg-card border-border shadow-xl">
              <CardHeader>
                <CardTitle className="font-headline text-2xl flex items-center gap-2">
                  <UserCog size={24} className="text-accent" />
                  Partner Directory
                </CardTitle>
                <CardDescription>
                  Manage active organizational identities, vault assets, billing, and appointments.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Partner Name</TableHead>
                      <TableHead>Contact Details</TableHead>
                      <TableHead>Portal Slug</TableHead>
                      <TableHead>Account Type</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {clients.filter(c => !c.isNew).map((client) => (
                      <TableRow key={client.id} className="group">
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-semibold">{client.name || client.fullName}</span>
                            {client.name && client.fullName && (
                              <span className="text-xs text-muted-foreground">Contact: {client.fullName}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Mail size={12} /> {client.email || 'N/A'}</span>
                            <span className="flex items-center gap-1"><Phone size={12} /> {client.phoneNumber || 'N/A'}</span>
                          </div>
                        </TableCell>
                        <TableCell><code className="bg-secondary px-2 py-1 rounded text-xs">/{client.slug}</code></TableCell>
                        <TableCell>
                          <Badge variant="outline" className={client.name ? "border-primary/20 text-primary" : "border-accent/20 text-accent"}>
                            {client.name ? "Organization" : "Individual"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Sheet>
                              <SheetTrigger asChild>
                                <Button size="sm" variant="outline" onClick={() => setSelectedClient(client)} className="hover:bg-accent/10 hover:text-accent">
                                  Manage
                                </Button>
                              </SheetTrigger>
                              <SheetContent side="right" className="sm:max-w-[700px] overflow-y-auto">
                                {selectedClient && (
                                  <>
                                    <SheetHeader className="mb-8">
                                      <SheetTitle className="text-3xl font-headline">{selectedClient.name || selectedClient.fullName}</SheetTitle>
                                      <SheetDescription>Command Center for {selectedClient.name || selectedClient.fullName}</SheetDescription>
                                    </SheetHeader>

                                    <Tabs defaultValue="identity" className="w-full">
                                      <TabsList className="grid grid-cols-5 mb-8">
                                        <TabsTrigger value="identity"><Settings size={16} /></TabsTrigger>
                                        <TabsTrigger value="assets"><Files size={16} /></TabsTrigger>
                                        <TabsTrigger value="appointments"><CalendarDays size={16} /></TabsTrigger>
                                        <TabsTrigger value="billing"><CreditCard size={16} /></TabsTrigger>
                                        <TabsTrigger value="messages"><MessageSquare size={16} /></TabsTrigger>
                                      </TabsList>

                                      <TabsContent value="identity" className="space-y-4">
                                        <div className="grid gap-4">
                                          <div className="space-y-2">
                                            <label className="text-sm font-medium">Organization Name</label>
                                            <Input value={selectedClient.name || ""} placeholder="No organization set" onChange={e => updateClient({...selectedClient, name: e.target.value})} />
                                          </div>
                                          <div className="space-y-2">
                                            <label className="text-sm font-medium">Client Full Name</label>
                                            <Input value={selectedClient.fullName || ""} placeholder="No individual name set" onChange={e => updateClient({...selectedClient, fullName: e.target.value})} />
                                          </div>
                                          <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                              <label className="text-sm font-medium">Email Address</label>
                                              <Input value={selectedClient.email || ""} placeholder="Email" onChange={e => updateClient({...selectedClient, email: e.target.value})} />
                                            </div>
                                            <div className="space-y-2">
                                              <label className="text-sm font-medium">Phone Number</label>
                                              <Input value={selectedClient.phoneNumber || ""} placeholder="Phone" onChange={e => updateClient({...selectedClient, phoneNumber: e.target.value})} />
                                            </div>
                                          </div>
                                          <div className="space-y-2">
                                            <label className="text-sm font-medium">Access Passcode</label>
                                            <Input value={selectedClient.passcode} onChange={e => updateClient({...selectedClient, passcode: e.target.value})} />
                                          </div>
                                        </div>
                                      </TabsContent>

                                      <TabsContent value="assets" className="space-y-6">
                                        <div className="p-4 bg-secondary/20 rounded-xl border border-border space-y-4">
                                          <h4 className="font-bold flex items-center gap-2"><Plus size={16} /> Add New Asset</h4>
                                          <div className="grid grid-cols-2 gap-4">
                                            <Input placeholder="File Name" value={newAsset.fileName || ""} onChange={e => setNewAsset({...newAsset, fileName: e.target.value})} />
                                            <Select onValueChange={v => setNewAsset({...newAsset, category: v as any})}>
                                              <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="Digital">Digital</SelectItem>
                                                <SelectItem value="3D">3D Render</SelectItem>
                                                <SelectItem value="Property">Property</SelectItem>
                                                <SelectItem value="AutoTech">Tech</SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>
                                          <Input placeholder="Download URL (e.g. #)" value={newAsset.downloadUrl || ""} onChange={e => setNewAsset({...newAsset, downloadUrl: e.target.value})} />
                                          <Button onClick={handleAddAsset} className="w-full bg-accent text-accent-foreground font-bold">Deploy to Vault</Button>
                                        </div>
                                        <div className="space-y-2">
                                          <h4 className="font-bold">Current Assets</h4>
                                          {selectedClient.assets.map((a, i) => (
                                            <div key={i} className="flex items-center justify-between p-3 bg-card border rounded-lg">
                                              <div className="flex items-center gap-3">
                                                <Download size={16} className="text-muted-foreground" />
                                                <div>
                                                  <p className="text-sm font-medium">{a.fileName}</p>
                                                  <p className="text-[10px] text-muted-foreground uppercase">{a.category}</p>
                                                </div>
                                              </div>
                                              <Button variant="ghost" size="sm" className="text-destructive"><Trash2 size={14} /></Button>
                                            </div>
                                          ))}
                                        </div>
                                      </TabsContent>

                                      <TabsContent value="appointments" className="space-y-6">
                                        <div className="space-y-4">
                                          <h4 className="font-bold">Scheduled Site Visits</h4>
                                          {selectedClient.appointments.length > 0 ? selectedClient.appointments.map((app) => (
                                            <div key={app.id} className="p-4 bg-card border rounded-xl shadow-sm space-y-4">
                                              <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                  <div className="p-2 bg-primary/10 rounded-lg">
                                                    <CalendarDays size={20} className="text-primary" />
                                                  </div>
                                                  <div>
                                                    <p className="font-bold">{app.serviceType}</p>
                                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                      <Clock size={12} /> {app.date} at {app.time}
                                                    </div>
                                                  </div>
                                                </div>
                                                <Badge variant="outline">{app.status}</Badge>
                                              </div>

                                              {app.notes && (
                                                <div className="p-3 bg-secondary/50 rounded-lg text-sm border-l-2 border-accent">
                                                  <p className="text-xs font-bold text-accent uppercase tracking-tighter mb-1">Client Notes</p>
                                                  <p className="text-muted-foreground italic">{app.notes}</p>
                                                </div>
                                              )}

                                              <div className="flex gap-2 justify-end pt-2 border-t">
                                                <Button size="sm" variant="outline" className="text-green-500 hover:bg-green-500/10" onClick={() => updateAppointmentStatus(app.id, 'Completed')}>
                                                  <CheckCircle2 size={16} className="mr-2" /> Mark Completed
                                                </Button>
                                                <Button size="sm" variant="outline" className="text-destructive hover:bg-destructive/10" onClick={() => updateAppointmentStatus(app.id, 'Cancelled')}>
                                                  <XCircle size={16} className="mr-2" /> Cancel
                                                </Button>
                                              </div>
                                            </div>
                                          )) : (
                                            <div className="text-center py-10 text-muted-foreground italic border border-dashed rounded-xl">
                                              No appointments on record.
                                            </div>
                                          )}
                                        </div>
                                      </TabsContent>

                                      <TabsContent value="billing" className="space-y-6">
                                        <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 space-y-4">
                                          <h4 className="font-bold flex items-center gap-2 text-primary"><Plus size={16} /> Generate Invoice</h4>
                                          <div className="grid grid-cols-2 gap-4">
                                            <Input type="number" placeholder="Amount ($)" value={newInvoice.amount || ""} onChange={e => setNewInvoice({...newInvoice, amount: Number(e.target.value)})} />
                                            <Input type="date" value={newInvoice.dueDate || ""} onChange={e => setNewInvoice({...newInvoice, dueDate: e.target.value})} />
                                          </div>
                                          <Button onClick={handleAddInvoice} className="w-full bg-primary text-primary-foreground font-bold">Issue Invoice</Button>
                                        </div>
                                        <div className="space-y-2">
                                          <h4 className="font-bold">Billing History</h4>
                                          {selectedClient.invoices.map((inv, i) => (
                                            <div key={i} className="flex items-center justify-between p-3 bg-card border rounded-lg">
                                              <div>
                                                <p className="font-bold">${inv.amount.toLocaleString()}</p>
                                                <p className="text-xs text-muted-foreground">Due: {inv.dueDate}</p>
                                              </div>
                                              <Badge className={inv.status === 'Paid' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}>
                                                {inv.status}
                                              </Badge>
                                            </div>
                                          ))}
                                        </div>
                                      </TabsContent>

                                      <TabsContent value="messages" className="space-y-6">
                                        <div className="space-y-4 h-[400px] overflow-y-auto p-4 border rounded-xl bg-secondary/10">
                                          {selectedClient.messages?.length ? selectedClient.messages.map((m, i) => (
                                            <div key={i} className={`flex flex-col ${m.sender === 'Admin' ? 'items-end' : 'items-start'}`}>
                                              <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${m.sender === 'Admin' ? 'bg-primary text-primary-foreground rounded-tr-none' : 'bg-muted rounded-tl-none'}`}>
                                                {m.text}
                                              </div>
                                              <span className="text-[10px] text-muted-foreground mt-1">{m.date}</span>
                                            </div>
                                          )) : (
                                            <div className="h-full flex flex-col items-center justify-center text-muted-foreground italic">
                                              <MessageSquare size={32} className="mb-2 opacity-20" />
                                              No communication history.
                                            </div>
                                          )}
                                        </div>
                                        <div className="flex gap-2">
                                          <Textarea placeholder="Type a message..." value={newMessage} onChange={e => setNewMessage(e.target.value)} className="min-h-[80px]" />
                                          <Button onClick={handleSendMessage} size="icon" className="h-full px-4 bg-accent text-accent-foreground">
                                            <Send size={20} />
                                          </Button>
                                        </div>
                                      </TabsContent>
                                    </Tabs>
                                  </>
                                )}
                              </SheetContent>
                            </Sheet>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => deleteClient(client.id)}
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leads">
            <Card className="bg-card border-border shadow-xl">
              <CardHeader>
                <CardTitle className="font-headline text-2xl flex items-center gap-2">
                  <UserPlus size={24} className="text-accent" />
                  New Client Inquiries
                </CardTitle>
                <CardDescription>
                  Review and approve incoming partner registrations from the service shop.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Proposed Identity</TableHead>
                      <TableHead>Contact Details</TableHead>
                      <TableHead>Portal Path</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {clients.filter(c => c.isNew).length > 0 ? (
                      clients.filter(c => c.isNew).map((client) => (
                        <TableRow key={client.id}>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-semibold">{client.name || client.fullName}</span>
                              {client.name && client.fullName && (
                                <span className="text-xs text-muted-foreground">Individual: {client.fullName}</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                              <span>{client.email}</span>
                              <span>{client.phoneNumber}</span>
                            </div>
                          </TableCell>
                          <TableCell><code>/{client.slug}</code></TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button 
                                size="sm" 
                                className="bg-accent text-accent-foreground font-bold"
                                onClick={() => handleApproveLead(client.id)}
                              >
                                <CheckCircle2 size={16} className="mr-2" /> Approve
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="text-destructive hover:bg-destructive/10"
                                onClick={() => deleteClient(client.id)}
                              >
                                <Trash2 size={16} />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-20 text-muted-foreground italic">
                          <UserPlus size={48} className="mx-auto mb-4 opacity-10" />
                          No new client inquiries at this time.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
