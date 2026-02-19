
"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save, Plus, Trash2, ShieldCheck, UserCog } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { clients as initialClients, Client } from '@/lib/db';
import { useToast } from '@/hooks/use-toast';

export default function AdminPage() {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Client>>({});
  const { toast } = useToast();

  const startEditing = (client: Client) => {
    setEditingId(client.id);
    setEditForm(client);
  };

  const handleSave = () => {
    if (!editingId) return;
    
    setClients(prev => prev.map(c => c.id === editingId ? { ...c, ...editForm } as Client : c));
    setEditingId(null);
    
    toast({
      title: "Client Updated",
      description: "Changes have been saved to the local session.",
    });
  };

  const deleteClient = (id: string) => {
    setClients(prev => prev.filter(c => c.id !== id));
    toast({
      variant: "destructive",
      title: "Client Deleted",
      description: "The client profile has been removed.",
    });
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
        <Button className="rounded-full bg-accent text-accent-foreground font-bold px-6">
          <Plus size={18} className="mr-2" /> New Client
        </Button>
      </header>

      <main className="max-w-6xl mx-auto space-y-8">
        <Card className="bg-card border-border shadow-xl">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
              <UserCog size={24} className="text-accent" />
              Client Profile Manager
            </CardTitle>
            <CardDescription>
              Modify client directory listings, access slugs, and security passcodes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organization Name</TableHead>
                  <TableHead>Portal Slug</TableHead>
                  <TableHead>Security Passcode</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.map((client) => (
                  <TableRow key={client.id} className="group">
                    <TableCell>
                      {editingId === client.id ? (
                        <Input 
                          value={editForm.name} 
                          onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                          className="max-w-[200px]"
                        />
                      ) : (
                        <span className="font-semibold">{client.name}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {editingId === client.id ? (
                        <Input 
                          value={editForm.slug} 
                          onChange={e => setEditForm({ ...editForm, slug: e.target.value })}
                          className="max-w-[150px]"
                        />
                      ) : (
                        <code className="bg-secondary px-2 py-1 rounded text-xs">/{client.slug}</code>
                      )}
                    </TableCell>
                    <TableCell>
                      {editingId === client.id ? (
                        <Input 
                          value={editForm.passcode} 
                          onChange={e => setEditForm({ ...editForm, passcode: e.target.value })}
                          className="max-w-[100px]"
                        />
                      ) : (
                        <span className="font-mono text-accent">••••</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {editingId === client.id ? (
                          <Button size="sm" onClick={handleSave} className="bg-green-600 hover:bg-green-700 text-white">
                            <Save size={16} />
                          </Button>
                        ) : (
                          <Button size="sm" variant="ghost" onClick={() => startEditing(client)} className="hover:bg-primary/10 hover:text-primary">
                            Edit
                          </Button>
                        )}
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
      </main>
    </div>
  );
}
