"use client";

import { useState, useEffect, useCallback } from 'react';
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
  Users,
  Lock,
  ExternalLink,
  Eye,
  EyeOff,
  AlertTriangle,
  Upload,
  Edit3,
  Terminal,
  Save
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { clients as initialClients, Client, Asset, Invoice, Appointment, Project } from '@/lib/db';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { handleMessageNotification } from '@/lib/integrations';
import { cn } from '@/lib/utils';
import { parse, addHours, isBefore, format } from 'date-fns';

interface ServiceLog {
  id: string;
  date: string;
  details: string;
  type: 'Physical Labor' | 'Creative Output' | 'Tech Services';
}

interface AdminClient extends Client {
  messages?: { id: string; text: string; date: string; sender: 'Admin' | 'Client' }[];
  serviceLogs?: ServiceLog[];
}

export default function AdminPage() {
  const [clients, setClients] = useState<AdminClient[]>(initialClients.map(c => ({ 
    ...c, 
    messages: [], 
    appointments: c.appointments || [],
    serviceLogs: [
      { id: '1', date: format(new Date(), 'MMM dd, yyyy'), details: 'Initial project environment established.', type: 'Tech Services' }
    ]
  })));
  const [selectedClient, setSelectedClient] = useState<AdminClient | null>(null);
  const [hasSeenNewLeads, setHasSeenNewLeads] = useState(false);
  const { toast } = useToast();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newClientData, setNewClientData] = useState({ 
    name: '', 
    fullName: '', 
    email: '', 
    phoneNumber: '', 
    slug: '', 
    passcode: '' 
  });

  const [newAsset, setNewAsset] = useState<Partial<Asset>>({ category: 'Digital', isDownloadable: false });
  const [newInvoice, setNewInvoice] = useState<Partial<Invoice>>({ status: 'Pending' });
  const [newMessage, setNewMessage] = useState("");
  
  const [newLog, setNewLog] = useState<Partial<ServiceLog>>({ type: 'Physical Labor' });
  const [editingLogId, setEditingLogId] = useState<string | null>(null);

  const newClientsCount = clients.filter(c => c.isNew).length;

  const updateClient = useCallback((updatedClient: AdminClient) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
    setSelectedClient(updatedClient);
  }, []);

  // Auto-deletion logic: Prune appointments 1 hour after they've passed
  useEffect(() => {
    const pruneInterval = setInterval(() => {
      setClients(prevClients => {
        let changed = false;
        const updatedClients = prevClients.map(client => {
          if (!client.appointments || client.appointments.length === 0) return client;
          
          const now = new Date();
          const validAppointments = client.appointments.filter(app => {
            try {
              const appDateTime = parse(`${app.date} ${app.time}`, 'yyyy-MM-dd h:mm a', new Date());
              const expirationTime = addHours(appDateTime, 1);
              return !isBefore(expirationTime, now);
            } catch (e) {
              return true; 
            }
          });

          if (validAppointments.length !== client.appointments.length) {
            changed = true;
            return { ...client, appointments: validAppointments };
          }
          return client;
        });

        if (changed) {
          if (selectedClient) {
            const updatedSelected = updatedClients.find(c => c.id === selectedClient.id);
            if (updatedSelected) setSelectedClient(updatedSelected);
          }
          return updatedClients;
        }
        return prevClients;
      });
    }, 60000);

    return () => clearInterval(pruneInterval);
  }, [selectedClient]);

  const handleAddClient = () => {
    if ((!newClientData.name && !newClientData.fullName) || !newClientData.slug || !newClientData.passcode || !newClientData.email || !newClientData.phoneNumber) {
      toast({ variant: "destructive", title: "Missing Information", description: "Full Name, Email, Phone, Slug, and Passcode are required." });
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
      serviceLogs: [{ id: '1', date: format(new Date(), 'MMM dd, yyyy'), details: 'Account registered.', type: 'Tech Services' }],
      isNew: true
    };
    setClients(prev => [...prev, newClient]);
    setIsAddDialogOpen(false);
    setNewClientData({ name: '', fullName: '', email: '', phoneNumber: '', slug: '', passcode: '' });
    toast({ title: "Client Registered", description: "Lead added to the queue." });
  };

  const handleApproveLead = (id: string) => {
    setClients(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, isNew: false };
      }
      return c;
    }));
    toast({ title: "Lead Approved", description: "Partner moved to directory." });
  };

  const handleAddAsset = () => {
    if (!selectedClient || !newAsset.fileName || !newAsset.watermarkedUrl || !newAsset.officialUrl) {
      toast({ variant: "destructive", title: "Error", description: "Both Watermarked and Official URLs are required." });
      return;
    }
    const asset: Asset = {
      id: Math.random().toString(36).substr(2, 9),
      fileName: newAsset.fileName,
      watermarkedUrl: newAsset.watermarkedUrl,
      officialUrl: newAsset.officialUrl,
      category: newAsset.category as any,
      isDownloadable: newAsset.isDownloadable || false
    };
    updateClient({
      ...selectedClient,
      assets: [...selectedClient.assets, asset]
    });
    setNewAsset({ category: 'Digital', isDownloadable: false });
    toast({ title: "Asset Deployed", description: "Previews and official files linked." });
  };

  const handleAddLog = () => {
    if (!selectedClient || !newLog.details) return;
    
    const log: ServiceLog = {
      id: editingLogId || Math.random().toString(36).substr(2, 9),
      date: format(new Date(), 'MMM dd, yyyy'),
      details: newLog.details,
      type: newLog.type as any
    };

    let updatedLogs = [...(selectedClient.serviceLogs || [])];
    if (editingLogId) {
      updatedLogs = updatedLogs.map(l => l.id === editingLogId ? log : l);
      setEditingLogId(null);
    } else {
      updatedLogs = [log, ...updatedLogs];
    }

    updateClient({
      ...selectedClient,
      serviceLogs: updatedLogs
    });
    setNewLog({ type: 'Physical Labor', details: '' });
    toast({ title: editingLogId ? "Log Updated" : "Log Added" });
  };

  const handleEditLog = (log: ServiceLog) => {
    setNewLog({ details: log.details, type: log.type });
    setEditingLogId(log.id);
  };

  const handleDeleteLog = (logId: string) => {
    if (!selectedClient) return;
    updateClient({
      ...selectedClient,
      serviceLogs: (selectedClient.serviceLogs || []).filter(l => l.id !== logId)
    });
    toast({ variant: "destructive", title: "Log Deleted" });
  };

  const toggleAssetDownload = (assetId: string) => {
    if (!selectedClient) return;
    const updatedAssets = selectedClient.assets.map(a => 
      a.id === assetId ? { ...a, isDownloadable: !a.isDownloadable } : a
    );
    updateClient({
      ...selectedClient,
      assets: updatedAssets
    });
    toast({ title: "Download Access Updated" });
  };

  const handleDeleteAsset = (assetId: string) => {
    if (!selectedClient) return;
    const updatedAssets = selectedClient.assets.filter(a => a.id !== assetId);
    updateClient({
      ...selectedClient,
      assets: updatedAssets
    });
    toast({ variant: "destructive", title: "Asset Deleted" });
  };

  const handleDeleteAppointment = (appId: string) => {
    if (!selectedClient) return;
    const updatedApps = selectedClient.appointments.filter(a => a.id !== appId);
    updateClient({
      ...selectedClient,
      appointments: updatedApps
    });
    toast({ variant: "destructive", title: "Appointment Removed" });
  };

  const handleAddInvoice = () => {
    if (!selectedClient || !newInvoice.amount || !newInvoice.dueDate) return;
    const invoice: Invoice = {
      id: Math.random().toString(36).substr(2, 9),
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
    toast({ title: "Invoice Created" });
  };

  const handleSendMessage = () => {
    if (!selectedClient || !newMessage.trim()) return;
    const msg = {
      id: Math.random().toString(36).substr(2, 9),
      text: newMessage,
      date: new Date().toLocaleDateString(),
      sender: 'Admin' as const
    };
    
    const updatedClient = {
      ...selectedClient,
      messages: [...(selectedClient.messages || []), msg]
    };
    updateClient(updatedClient);
    handleMessageNotification(selectedClient, newMessage);
    setNewMessage("");
    toast({ title: "Message Sent" });
  };

  const deleteClient = (id: string) => {
    setClients(prev => prev.filter(c => c.id !== id));
    toast({ variant: "destructive", title: "Client Deleted" });
  };

  const AppointmentCard = ({ app }: { app: Appointment }) => (
    <div className="flex items-center justify-between p-4 bg-secondary/20 border rounded-xl group hover:border-accent/30 transition-all">
      <div className="flex flex-col gap-1 w-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm">{app.serviceType}</span>
            <Badge variant="outline" className={cn(
              "text-[10px] h-5",
              app.status === 'Completed' ? "border-green-500/30 text-green-500" : 
              app.status === 'Cancelled' ? "border-destructive/30 text-destructive" : 
              "border-primary/30 text-primary"
            )}>
              {app.status}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-medium mr-2">
              <span className="flex items-center gap-1"><CalendarDays size={10} /> {app.date}</span>
              <span className="flex items-center gap-1"><Clock size={10} /> {app.time}</span>
            </div>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <Trash2 size={14} />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Appointment?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to remove this scheduled session? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={() => handleDeleteAppointment(app.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Confirm Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        {app.notes && (
          <div className="mt-2 p-3 bg-background/50 rounded-lg border-l-2 border-accent/30">
            <p className="text-[10px] text-muted-foreground italic leading-relaxed">
              "{app.notes}"
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-6 md:p-12">
      <header className="max-w-6xl mx-auto mb-12 flex items-center justify-between">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft size={18} /> Exit Admin
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <ShieldCheck size={32} />
            </div>
            <h1 className="text-4xl font-bold font-headline">Admin Terminal</h1>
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
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <Input placeholder="Organization Name" value={newClientData.name} onChange={e => setNewClientData({...newClientData, name: e.target.value})} />
              <Input placeholder="Individual Full Name" value={newClientData.fullName} onChange={e => setNewClientData({...newClientData, fullName: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                <Input type="email" placeholder="Email" value={newClientData.email} onChange={e => setNewClientData({...newClientData, email: e.target.value})} />
                <Input placeholder="Phone" value={newClientData.phoneNumber} onChange={e => setNewClientData({...newClientData, phoneNumber: e.target.value})} />
              </div>
              <Input placeholder="Portal Slug" value={newClientData.slug} onChange={e => setNewClientData({...newClientData, slug: e.target.value})} />
              <Input placeholder="Access Passcode" value={newClientData.passcode} onChange={e => setNewClientData({...newClientData, passcode: e.target.value})} />
            </div>
            <DialogFooter>
              <Button onClick={handleAddClient} className="w-full bg-accent text-accent-foreground font-bold">Deploy Portal</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <main className="max-w-6xl mx-auto">
        <Tabs defaultValue="directory" onValueChange={(v) => v === 'leads' && setHasSeenNewLeads(true)}>
          <TabsList className="mb-8 bg-secondary/50 h-12 p-1 rounded-xl">
            <TabsTrigger value="directory" className="rounded-lg gap-2"><Users size={16} /> Partner Directory</TabsTrigger>
            <TabsTrigger value="leads" className="rounded-lg gap-2 relative">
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
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Partner</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Account</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {clients.filter(c => !c.isNew).map((client) => (
                      <TableRow key={client.id}>
                        <TableCell><span className="font-semibold">{client.name || client.fullName}</span></TableCell>
                        <TableCell>
                          <div className="flex flex-col text-xs text-muted-foreground">
                            <span>{client.email}</span>
                            <span>{client.phoneNumber}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{client.name ? "Org" : "Indiv"}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Sheet>
                              <SheetTrigger asChild>
                                <Button size="sm" variant="outline" onClick={() => setSelectedClient(client)}>Manage</Button>
                              </SheetTrigger>
                              <SheetContent side="right" className="sm:max-w-[700px] overflow-y-auto">
                                {selectedClient && (
                                  <>
                                    <SheetHeader className="mb-8">
                                      <SheetTitle className="text-3xl font-headline">{selectedClient.name || selectedClient.fullName}</SheetTitle>
                                    </SheetHeader>
                                    <Tabs defaultValue="identity">
                                      <TabsList className="grid grid-cols-6 mb-8">
                                        <TabsTrigger value="identity" title="Settings"><Settings size={16} /></TabsTrigger>
                                        <TabsTrigger value="assets" title="Vault"><Files size={16} /></TabsTrigger>
                                        <TabsTrigger value="logs" title="Service Logs"><Terminal size={16} /></TabsTrigger>
                                        <TabsTrigger value="appointments" title="Calendar"><CalendarDays size={16} /></TabsTrigger>
                                        <TabsTrigger value="billing" title="Billing"><CreditCard size={16} /></TabsTrigger>
                                        <TabsTrigger value="messages" title="Messages"><MessageSquare size={16} /></TabsTrigger>
                                      </TabsList>

                                      <TabsContent value="identity" className="space-y-4">
                                        <div className="grid gap-4">
                                          <Input placeholder="Org Name" value={selectedClient.name || ""} onChange={e => updateClient({...selectedClient, name: e.target.value})} />
                                          <Input placeholder="Full Name" value={selectedClient.fullName || ""} onChange={e => updateClient({...selectedClient, fullName: e.target.value})} />
                                          <div className="grid grid-cols-2 gap-4">
                                            <Input placeholder="Email" value={selectedClient.email || ""} onChange={e => updateClient({...selectedClient, email: e.target.value})} />
                                            <Input placeholder="Phone" value={selectedClient.phoneNumber || ""} onChange={e => updateClient({...selectedClient, phoneNumber: e.target.value})} />
                                          </div>
                                          <Input placeholder="Passcode" value={selectedClient.passcode} onChange={e => updateClient({...selectedClient, passcode: e.target.value})} />
                                        </div>
                                      </TabsContent>

                                      <TabsContent value="assets" className="space-y-6">
                                        <div className="p-4 bg-secondary/20 rounded-xl border border-border space-y-4">
                                          <h4 className="font-bold flex items-center gap-2"><Upload size={16} className="text-accent" /> Upload & Deploy File</h4>
                                          <Input placeholder="Display File Name" value={newAsset.fileName || ""} onChange={e => setNewAsset({...newAsset, fileName: e.target.value})} />
                                          <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                              <label className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1"><Files size={10} /> 1. Watermarked Preview</label>
                                              <Input placeholder="URL for Portal" value={newAsset.watermarkedUrl || ""} onChange={e => setNewAsset({...newAsset, watermarkedUrl: e.target.value})} />
                                            </div>
                                            <div className="space-y-2">
                                              <label className="text-[10px] font-bold uppercase text-accent flex items-center gap-1"><Lock size={10} /> 2. Official HQ File</label>
                                              <Input placeholder="URL for Email Delivery" value={newAsset.officialUrl || ""} onChange={e => setNewAsset({...newAsset, officialUrl: e.target.value})} />
                                            </div>
                                          </div>
                                          <div className="flex items-center justify-between bg-background p-3 rounded-lg border">
                                            <div className="flex flex-col gap-0.5">
                                              <Label className="text-xs font-bold">Client Download Access</Label>
                                              <span className="text-[10px] text-muted-foreground">Allow client to download this file from portal</span>
                                            </div>
                                            <Switch 
                                              checked={newAsset.isDownloadable} 
                                              onCheckedChange={(checked) => setNewAsset({...newAsset, isDownloadable: checked})}
                                            />
                                          </div>
                                          <Select onValueChange={v => setNewAsset({...newAsset, category: v as any})}>
                                            <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="Digital">Digital</SelectItem>
                                              <SelectItem value="3D">3D Render</SelectItem>
                                              <SelectItem value="Property">Property</SelectItem>
                                              <SelectItem value="AutoTech">Tech</SelectItem>
                                            </SelectContent>
                                          </Select>
                                          <Button onClick={handleAddAsset} className="w-full bg-accent text-accent-foreground font-bold h-12 rounded-xl">
                                            <Upload size={18} className="mr-2" /> Upload File
                                          </Button>
                                        </div>
                                        <div className="space-y-2">
                                          {selectedClient.assets.map((a, i) => (
                                            <div key={i} className="flex items-center justify-between p-3 bg-card border rounded-lg group/asset">
                                              <div className="flex flex-col">
                                                <div className="flex items-center gap-2">
                                                  <span className="text-sm font-medium">{a.fileName}</span>
                                                  {a.isDownloadable ? <Eye size={12} className="text-accent" /> : <EyeOff size={12} className="text-muted-foreground" />}
                                                </div>
                                              </div>
                                              <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-2">
                                                  <span className="text-[10px] font-bold uppercase text-muted-foreground">DL</span>
                                                  <Switch 
                                                    checked={a.isDownloadable} 
                                                    onCheckedChange={() => toggleAssetDownload(a.id!)}
                                                  />
                                                </div>
                                                <Button 
                                                  size="icon" 
                                                  variant="ghost" 
                                                  className="h-8 w-8 text-muted-foreground hover:text-destructive transition-colors"
                                                  onClick={() => handleDeleteAsset(a.id!)}
                                                >
                                                  <Trash2 size={14} />
                                                </Button>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </TabsContent>

                                      <TabsContent value="logs" className="space-y-6">
                                        <div className="p-4 bg-secondary/20 rounded-xl border border-border space-y-4">
                                          <h4 className="font-bold flex items-center gap-2">
                                            {editingLogId ? <Edit3 size={16} className="text-accent" /> : <Plus size={16} className="text-accent" />}
                                            {editingLogId ? 'Edit Service Update' : 'New Service Update'}
                                          </h4>
                                          <Select value={newLog.type} onValueChange={v => setNewLog({...newLog, type: v as any})}>
                                            <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="Physical Labor">Physical Labor</SelectItem>
                                              <SelectItem value="Creative Output">Creative Output</SelectItem>
                                              <SelectItem value="Tech Services">Tech Services</SelectItem>
                                            </SelectContent>
                                          </Select>
                                          <Textarea 
                                            placeholder="Details of progress or task completion..." 
                                            value={newLog.details || ""} 
                                            onChange={e => setNewLog({...newLog, details: e.target.value})}
                                            className="min-h-[100px]"
                                          />
                                          <div className="flex gap-2">
                                            <Button onClick={handleAddLog} className="flex-1 bg-accent text-accent-foreground font-bold h-12 rounded-xl">
                                              {editingLogId ? <><Save size={18} className="mr-2" /> Save Changes</> : <><Plus size={18} className="mr-2" /> Add Log Entry</>}
                                            </Button>
                                            {editingLogId && (
                                              <Button variant="outline" onClick={() => { setEditingLogId(null); setNewLog({ type: 'Physical Labor', details: '' }); }} className="h-12 rounded-xl px-4">
                                                Cancel
                                              </Button>
                                            )}
                                          </div>
                                        </div>

                                        <div className="space-y-4">
                                          {selectedClient.serviceLogs?.map((log) => (
                                            <div key={log.id} className="p-4 bg-card border rounded-xl flex items-start justify-between group">
                                              <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                  <Badge variant="outline" className="text-[10px] uppercase font-bold text-accent border-accent/20">{log.type}</Badge>
                                                  <span className="text-[10px] text-muted-foreground font-medium">{log.date}</span>
                                                </div>
                                                <p className="text-sm leading-relaxed">{log.details}</p>
                                              </div>
                                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-accent" onClick={() => handleEditLog(log)}>
                                                  <Edit3 size={14} />
                                                </Button>
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDeleteLog(log.id)}>
                                                  <Trash2 size={14} />
                                                </Button>
                                              </div>
                                            </div>
                                          ))}
                                          {(!selectedClient.serviceLogs || selectedClient.serviceLogs.length === 0) && (
                                            <div className="text-center py-10 border border-dashed rounded-xl italic text-muted-foreground text-sm">
                                              No service log history.
                                            </div>
                                          )}
                                        </div>
                                      </TabsContent>

                                      <TabsContent value="appointments" className="space-y-6">
                                        <div className="space-y-8">
                                          <div className="space-y-4">
                                            <h4 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Active Sessions</h4>
                                            <div className="space-y-4">
                                              {selectedClient.appointments?.filter(a => a.status === 'Scheduled').length > 0 ? (
                                                selectedClient.appointments.filter(a => a.status === 'Scheduled').map((app, i) => (
                                                  <AppointmentCard key={i} app={app} />
                                                ))
                                              ) : (
                                                <div className="text-center py-8 bg-secondary/10 border border-dashed rounded-xl italic text-xs text-muted-foreground">No active sessions</div>
                                              )}
                                            </div>
                                          </div>
                                          <div className="space-y-4">
                                            <h4 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Appointment History</h4>
                                            <div className="space-y-4">
                                              {selectedClient.appointments?.filter(a => a.status !== 'Scheduled').length > 0 ? (
                                                selectedClient.appointments.filter(a => a.status !== 'Scheduled').map((app, i) => (
                                                  <AppointmentCard key={i} app={app} />
                                                ))
                                              ) : (
                                                <div className="text-center py-12 border-2 border-dashed border-border rounded-3xl bg-secondary/5 italic text-xs text-muted-foreground">Empty Appointment Log</div>
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                      </TabsContent>

                                      <TabsContent value="billing" className="space-y-6">
                                        <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 space-y-4">
                                          <h4 className="font-bold">Generate Invoice</h4>
                                          <div className="grid grid-cols-2 gap-4">
                                            <Input type="number" placeholder="Amount ($)" value={newInvoice.amount || ""} onChange={e => setNewInvoice({...newInvoice, amount: Number(e.target.value)})} />
                                            <Input type="date" value={newInvoice.dueDate || ""} onChange={e => setNewInvoice({...newInvoice, dueDate: e.target.value})} />
                                          </div>
                                          <Button onClick={handleAddInvoice} className="w-full bg-primary text-primary-foreground font-bold h-12 rounded-xl">Issue via Stripe</Button>
                                        </div>
                                        <Table>
                                          <TableHeader><TableRow><TableHead>Amount</TableHead><TableHead>Due</TableHead><TableHead className="text-right">Status</TableHead></TableRow></TableHeader>
                                          <TableBody>
                                            {selectedClient.invoices.map((inv) => (
                                              <TableRow key={inv.id}>
                                                <TableCell className="font-bold">${inv.amount}</TableCell>
                                                <TableCell className="text-xs">{inv.dueDate}</TableCell>
                                                <TableCell className="text-right"><Badge variant={inv.status === 'Paid' ? 'default' : 'outline'}>{inv.status}</Badge></TableCell>
                                              </TableRow>
                                            ))}
                                          </TableBody>
                                        </Table>
                                      </TabsContent>

                                      <TabsContent value="messages" className="space-y-6">
                                        <div className="space-y-4 h-[300px] overflow-y-auto p-4 border rounded-xl bg-secondary/10">
                                          {selectedClient.messages?.map((m, i) => (
                                            <div key={i} className={`flex flex-col ${m.sender === 'Admin' ? 'items-end' : 'items-start'}`}>
                                              <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${m.sender === 'Admin' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                                {m.text}
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                        <div className="flex gap-2">
                                          <Textarea placeholder="Type message..." value={newMessage} onChange={e => setNewMessage(e.target.value)} />
                                          <Button onClick={handleSendMessage} size="icon" className="h-full px-4 bg-accent text-accent-foreground"><Send size={20} /></Button>
                                        </div>
                                      </TabsContent>
                                    </Tabs>
                                  </>
                                )}
                              </SheetContent>
                            </Sheet>
                            <Button size="sm" variant="ghost" onClick={() => deleteClient(client.id)}><Trash2 size={16} /></Button>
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
              <CardContent className="pt-6">
                <Table>
                  <TableBody>
                    {clients.filter(c => c.isNew).map((client) => (
                      <TableRow key={client.id}>
                        <TableCell><span className="font-semibold">{client.name || client.fullName}</span></TableCell>
                        <TableCell className="text-xs text-muted-foreground">{client.email}</TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" className="bg-accent text-accent-foreground font-bold" onClick={() => handleApproveLead(client.id)}>Approve</Button>
                        </TableCell>
                      </TableRow>
                    ))}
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