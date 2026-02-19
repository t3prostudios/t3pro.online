"use client";

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  Files, 
  CreditCard, 
  MessageSquare,
  Settings,
  Send,
  CalendarDays,
  Clock,
  UserPlus,
  Users,
  Lock,
  Eye,
  EyeOff,
  Upload,
  Edit3,
  Terminal,
  Save,
  Mail,
  Phone,
  FileCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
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
import { Client, Asset, Invoice, Appointment, ServiceLog, clients as staticClients } from '@/lib/db';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { handleMessageNotification } from '@/lib/integrations';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useFirestore, useCollection, useMemoFirebase, useAuth, useUser } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { updateDocumentNonBlocking, setDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';

export default function AdminPage() {
  const db = useFirestore();
  const auth = useAuth();
  const { user } = useUser();
  const clientsQuery = useMemoFirebase(() => collection(db, 'clients'), [db]);
  const { data: firestoreClients, isLoading: isClientsLoading } = useCollection<Client>(clientsQuery);
  
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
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

  const previewInputRef = useRef<HTMLInputElement>(null);
  const officialInputRef = useRef<HTMLInputElement>(null);

  // Ensure administrator is signed in anonymously to satisfy security rules
  useEffect(() => {
    if (!user) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, auth]);

  // Combine Firestore and Static clients for the admin view
  const allClients = useMemo(() => {
    const combined = [...staticClients];
    if (firestoreClients) {
      firestoreClients.forEach(fc => {
        const index = combined.findIndex(c => c.id === fc.id);
        if (index !== -1) {
          combined[index] = fc; // Prioritize Firestore data for updates
        } else {
          combined.push(fc);
        }
      });
    }
    return combined;
  }, [firestoreClients]);

  const selectedClient = useMemo(() => {
    return allClients.find(c => c.id === selectedClientId) || null;
  }, [allClients, selectedClientId]);

  const newClientsCount = allClients.filter(c => c.isNew).length;

  const handleAddClient = () => {
    if (!newClientData.fullName || !newClientData.slug || !newClientData.passcode || !newClientData.email) {
      toast({ variant: "destructive", title: "Missing Information" });
      return;
    }
    const clientId = Math.random().toString(36).substr(2, 9);
    const clientRef = doc(db, 'clients', clientId);
    const client: Client = {
      id: clientId,
      name: newClientData.name || undefined,
      fullName: newClientData.fullName,
      email: newClientData.email,
      phoneNumber: newClientData.phoneNumber,
      slug: newClientData.slug,
      passcode: newClientData.passcode,
      projects: [],
      assets: [],
      invoices: [],
      appointments: [],
      serviceLogs: [{ id: '1', date: format(new Date(), 'MMM dd, yyyy'), details: 'Account registered.', type: 'Tech Services' }],
      isNew: true
    };
    setDocumentNonBlocking(clientRef, client, { merge: true });
    setIsAddDialogOpen(false);
    setNewClientData({ name: '', fullName: '', email: '', phoneNumber: '', slug: '', passcode: '' });
    toast({ title: "Client Registered" });
  };

  const handleApproveLead = (id: string) => {
    const clientRef = doc(db, 'clients', id);
    updateDocumentNonBlocking(clientRef, { isNew: false });
    toast({ title: "Lead Approved" });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'preview' | 'official') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (type === 'preview') {
        setNewAsset(prev => ({ 
          ...prev, 
          watermarkedUrl: base64String, 
          fileName: prev.fileName || file.name 
        }));
        toast({ title: "Preview file ready" });
      } else {
        setNewAsset(prev => ({ 
          ...prev, 
          officialUrl: base64String, 
          fileName: prev.fileName || file.name 
        }));
        toast({ title: "Official file ready" });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddAsset = () => {
    if (!selectedClient || !newAsset.fileName || !newAsset.watermarkedUrl || !newAsset.officialUrl) {
      toast({ variant: "destructive", title: "Missing Files", description: "Please upload both preview and official files." });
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
    const clientRef = doc(db, 'clients', selectedClient.id);
    updateDocumentNonBlocking(clientRef, {
      assets: [...(selectedClient.assets || []), asset]
    });
    setNewAsset({ category: 'Digital', isDownloadable: false });
    toast({ title: "Asset Deployed" });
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

    const clientRef = doc(db, 'clients', selectedClient.id);
    updateDocumentNonBlocking(clientRef, { serviceLogs: updatedLogs });
    setNewLog({ type: 'Physical Labor', details: '' });
    toast({ title: editingLogId ? "Log Updated" : "Log Added" });
  };

  const toggleAssetDownload = (assetId: string) => {
    if (!selectedClient) return;
    const updatedAssets = selectedClient.assets.map(a => 
      a.id === assetId ? { ...a, isDownloadable: !a.isDownloadable } : a
    );
    const clientRef = doc(db, 'clients', selectedClient.id);
    updateDocumentNonBlocking(clientRef, { assets: updatedAssets });
  };

  const handleDeleteAsset = (assetId: string) => {
    if (!selectedClient) return;
    const updatedAssets = selectedClient.assets.filter(a => a.id !== assetId);
    const clientRef = doc(db, 'clients', selectedClient.id);
    updateDocumentNonBlocking(clientRef, { assets: updatedAssets });
  };

  const handleDeleteAppointment = (appId: string) => {
    if (!selectedClient) return;
    const updatedApps = selectedClient.appointments.filter(a => a.id !== appId);
    const clientRef = doc(db, 'clients', selectedClient.id);
    updateDocumentNonBlocking(clientRef, { appointments: updatedApps });
  };

  const handleSendMessage = () => {
    if (!selectedClient || !newMessage.trim()) return;
    handleMessageNotification(selectedClient, newMessage);
    setNewMessage("");
    toast({ title: "Message Sent" });
  };

  const deleteClient = (id: string) => {
    const clientRef = doc(db, 'clients', id);
    deleteDocumentNonBlocking(clientRef);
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
              app.status === 'Completed' ? "border-green-500/30 text-green-500" : "border-primary/30 text-primary"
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
                <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-destructive"><Trash2 size={14} /></Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Appointment?</AlertDialogTitle>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDeleteAppointment(app.id)}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-6 md:p-12">
      <header className="max-w-6xl mx-auto mb-12 flex items-center justify-between">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft size={18} /> Exit Admin
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary"><ShieldCheck size={32} /></div>
            <h1 className="text-4xl font-bold font-headline">Admin Terminal</h1>
          </div>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full bg-accent text-accent-foreground font-bold px-6"><Plus size={18} className="mr-2" /> New Partner</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader><DialogTitle className="text-2xl font-headline">Register Organization</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <Input placeholder="Org Name" value={newClientData.name} onChange={e => setNewClientData({...newClientData, name: e.target.value})} />
              <Input placeholder="Full Name" value={newClientData.fullName} onChange={e => setNewClientData({...newClientData, fullName: e.target.value})} />
              <Input type="email" placeholder="Email" value={newClientData.email} onChange={e => setNewClientData({...newClientData, email: e.target.value})} />
              <Input placeholder="Portal Slug" value={newClientData.slug} onChange={e => setNewClientData({...newClientData, slug: e.target.value})} />
              <Input placeholder="Passcode" value={newClientData.passcode} onChange={e => setNewClientData({...newClientData, passcode: e.target.value})} />
            </div>
            <DialogFooter><Button onClick={handleAddClient} className="w-full bg-accent text-accent-foreground">Deploy Portal</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <main className="max-w-6xl mx-auto">
        <Tabs defaultValue="directory" onValueChange={(v) => v === 'leads' && setHasSeenNewLeads(true)}>
          <TabsList className="mb-8 bg-secondary/50 h-12 p-1 rounded-xl">
            <TabsTrigger value="directory" className="gap-2"><Users size={16} /> Partner Directory</TabsTrigger>
            <TabsTrigger value="leads" className="gap-2 relative">
              <UserPlus size={16} /> New Leads
              {!hasSeenNewLeads && newClientsCount > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-accent" />}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="directory">
            <Card><CardContent className="pt-6">
              <Table>
                <TableHeader><TableRow><TableHead>Partner</TableHead><TableHead>Contact</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {allClients.filter(c => !c.isNew).map((client) => (
                    <TableRow key={client.id}>
                      <TableCell><span className="font-semibold">{client.name || client.fullName}</span></TableCell>
                      <TableCell className="text-xs text-muted-foreground">{client.email}</TableCell>
                      <TableCell className="text-right">
                        <Sheet>
                          <SheetTrigger asChild><Button size="sm" variant="outline" onClick={() => setSelectedClientId(client.id)}>Manage</Button></SheetTrigger>
                          <SheetContent side="right" className="sm:max-w-[700px] overflow-y-auto">
                            {selectedClient && (
                              <>
                                <SheetHeader className="mb-8"><SheetTitle className="text-3xl font-headline">{selectedClient.name || selectedClient.fullName}</SheetTitle></SheetHeader>
                                <Tabs defaultValue="identity">
                                  <TabsList className="grid grid-cols-6 mb-8">
                                    <TabsTrigger value="identity"><Settings size={16} /></TabsTrigger>
                                    <TabsTrigger value="assets"><Files size={16} /></TabsTrigger>
                                    <TabsTrigger value="logs"><Terminal size={16} /></TabsTrigger>
                                    <TabsTrigger value="appointments"><CalendarDays size={16} /></TabsTrigger>
                                    <TabsTrigger value="billing"><CreditCard size={16} /></TabsTrigger>
                                    <TabsTrigger value="messages"><MessageSquare size={16} /></TabsTrigger>
                                  </TabsList>
                                  <TabsContent value="identity" className="space-y-4">
                                    <div className="space-y-4">
                                      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">General Info</Label>
                                      <Input placeholder="Org Name" value={selectedClient.name || ""} onChange={e => updateDocumentNonBlocking(doc(db, 'clients', selectedClient.id), { name: e.target.value })} />
                                      <Input placeholder="Full Name" value={selectedClient.fullName || ""} onChange={e => updateDocumentNonBlocking(doc(db, 'clients', selectedClient.id), { fullName: e.target.value })} />
                                      
                                      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-4 block">Contact Details</Label>
                                      <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                        <Input className="pl-10" placeholder="Email Address" value={selectedClient.email || ""} onChange={e => updateDocumentNonBlocking(doc(db, 'clients', selectedClient.id), { email: e.target.value })} />
                                      </div>
                                      <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                        <Input className="pl-10" placeholder="Phone Number" value={selectedClient.phoneNumber || ""} onChange={e => updateDocumentNonBlocking(doc(db, 'clients', selectedClient.id), { phoneNumber: e.target.value })} />
                                      </div>

                                      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-4 block">Portal Access</Label>
                                      <Input placeholder="Passcode" value={selectedClient.passcode} onChange={e => updateDocumentNonBlocking(doc(db, 'clients', selectedClient.id), { passcode: e.target.value })} />
                                    </div>
                                  </TabsContent>
                                  <TabsContent value="assets" className="space-y-6">
                                    <div className="p-4 bg-secondary/20 rounded-xl border space-y-4">
                                      <h4 className="font-bold flex items-center gap-2"><Upload size={16} className="text-accent" /> Deploy New Asset</h4>
                                      <Input placeholder="Display Name (e.g. Project_Draft_V1.png)" value={newAsset.fileName || ""} onChange={e => setNewAsset({...newAsset, fileName: e.target.value})} />
                                      
                                      <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                          <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Preview (Watermarked)</Label>
                                          <Button 
                                            variant="outline" 
                                            size="sm"
                                            className={cn("w-full border-dashed h-20 flex-col gap-2", newAsset.watermarkedUrl && "border-accent bg-accent/5")} 
                                            onClick={() => previewInputRef.current?.click()}
                                          >
                                            {newAsset.watermarkedUrl ? <FileCheck size={18} className="text-accent" /> : <Upload size={18} className="text-muted-foreground" />}
                                            <span className="text-[10px]">{newAsset.watermarkedUrl ? "File Uploaded" : "Upload Preview"}</span>
                                          </Button>
                                          <input type="file" ref={previewInputRef} className="hidden" onChange={(e) => handleFileUpload(e, 'preview')} accept="image/*" />
                                        </div>
                                        <div className="space-y-2">
                                          <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Official (High-Res)</Label>
                                          <Button 
                                            variant="outline" 
                                            size="sm"
                                            className={cn("w-full border-dashed h-20 flex-col gap-2", newAsset.officialUrl && "border-accent bg-accent/5")} 
                                            onClick={() => officialInputRef.current?.click()}
                                          >
                                            {newAsset.officialUrl ? <FileCheck size={18} className="text-accent" /> : <Lock size={18} className="text-muted-foreground" />}
                                            <span className="text-[10px]">{newAsset.officialUrl ? "File Uploaded" : "Upload Official"}</span>
                                          </Button>
                                          <input type="file" ref={officialInputRef} className="hidden" onChange={(e) => handleFileUpload(e, 'official')} />
                                        </div>
                                      </div>

                                      <div className="flex items-center justify-between"><Label>Allow Instant Download</Label><Switch checked={newAsset.isDownloadable} onCheckedChange={v => setNewAsset({...newAsset, isDownloadable: v})} /></div>
                                      <Button onClick={handleAddAsset} className="w-full bg-accent text-accent-foreground font-bold h-12 rounded-xl">Deploy Asset</Button>
                                    </div>
                                    <div className="space-y-2">
                                      {selectedClient.assets?.map((a) => (
                                        <div key={a.id} className="flex items-center justify-between p-3 bg-card border rounded-lg">
                                          <span className="text-sm font-medium">{a.fileName}</span>
                                          <div className="flex items-center gap-2">
                                            <Switch checked={a.isDownloadable} onCheckedChange={() => toggleAssetDownload(a.id!)} />
                                            <Button size="icon" variant="ghost" className="hover:text-destructive" onClick={() => handleDeleteAsset(a.id!)}><Trash2 size={14} /></Button>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </TabsContent>
                                  <TabsContent value="logs" className="space-y-6">
                                    <div className="p-4 bg-secondary/20 rounded-xl border space-y-4">
                                      <h4 className="font-bold flex items-center gap-2">
                                        {editingLogId ? <Edit3 size={16} className="text-accent" /> : <LogPlus size={16} className="text-accent" />}
                                        {editingLogId ? 'Edit Update' : 'New Update'}
                                      </h4>
                                      <Select value={newLog.type} onValueChange={v => setNewLog({...newLog, type: v as any})}>
                                        <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="Physical Labor">Physical Labor</SelectItem>
                                          <SelectItem value="Creative Output">Creative Output</SelectItem>
                                          <SelectItem value="Tech Services">Tech Services</SelectItem>
                                        </SelectContent>
                                      </Select>
                                      <Textarea placeholder="Details..." value={newLog.details || ""} onChange={e => setNewLog({...newLog, details: e.target.value})} className="min-h-[100px]" />
                                      <Button onClick={handleAddLog} className="w-full bg-accent text-accent-foreground font-bold">
                                        {editingLogId ? <><Save size={18} className="mr-2" /> Save</> : <><Plus size={18} className="mr-2" /> Add Log</>}
                                      </Button>
                                    </div>
                                    <div className="space-y-4">
                                      {selectedClient.serviceLogs?.map((log) => (
                                        <div key={log.id} className="p-4 bg-card border rounded-xl flex items-start justify-between group">
                                          <div className="space-y-1">
                                            <Badge variant="outline" className="text-[10px] text-accent">{log.type}</Badge>
                                            <p className="text-sm">{log.details}</p>
                                          </div>
                                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button size="icon" variant="ghost" onClick={() => { setNewLog({ details: log.details, type: log.type }); setEditingLogId(log.id); }}><Edit3 size={14} /></Button>
                                            <Button size="icon" variant="ghost" className="hover:text-destructive" onClick={() => {
                                              const updatedLogs = selectedClient.serviceLogs?.filter(l => l.id !== log.id);
                                              updateDocumentNonBlocking(doc(db, 'clients', selectedClient.id), { serviceLogs: updatedLogs });
                                            }}><Trash2 size={14} /></Button>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </TabsContent>
                                  <TabsContent value="appointments" className="space-y-6">
                                    <h4 className="font-bold text-sm text-muted-foreground uppercase">Active Sessions</h4>
                                    <div className="space-y-4">
                                      {selectedClient.appointments?.filter(a => a.status === 'Scheduled').map((app) => (
                                        <AppointmentCard key={app.id} app={app} />
                                      ))}
                                      {selectedClient.appointments?.filter(a => a.status === 'Scheduled').length === 0 && <p className="text-center italic text-xs text-muted-foreground">No active sessions</p>}
                                    </div>
                                    <h4 className="font-bold text-sm text-muted-foreground uppercase pt-4">History</h4>
                                    <div className="space-y-4">
                                      {selectedClient.appointments?.filter(a => a.status !== 'Scheduled').map((app) => (
                                        <AppointmentCard key={app.id} app={app} />
                                      ))}
                                      {selectedClient.appointments?.filter(a => a.status !== 'Scheduled').length === 0 && <p className="text-center italic text-xs text-muted-foreground">Empty history log</p>}
                                    </div>
                                  </TabsContent>
                                  <TabsContent value="messages" className="space-y-6">
                                    <div className="h-[200px] overflow-y-auto p-4 border rounded-xl bg-secondary/10">
                                      <p className="text-xs text-center text-muted-foreground">Direct notification enabled for {selectedClient.email}</p>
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
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent></Card>
          </TabsContent>

          <TabsContent value="leads">
            <Card><CardContent className="pt-6">
              <Table>
                <TableBody>
                  {allClients.filter(c => c.isNew).map((client) => (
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
            </CardContent></Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// Minimal placeholder for LogPlus icon since it's not in Lucide
function LogPlus(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M13 12h8" />
      <path d="M13 8h8" />
      <path d="M13 16h8" />
      <path d="M6 8v8" />
      <path d="M4 10h4" />
      <path d="M3 12h6" />
      <path d="M17 20v-4" />
      <path d="M15 18h4" />
    </svg>
  );
}