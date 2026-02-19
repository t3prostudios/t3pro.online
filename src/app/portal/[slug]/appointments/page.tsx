"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { getClientBySlug, Client, Appointment } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { CalendarDays, Clock, CheckCircle2, Calendar as CalendarIcon, MessageSquare } from "lucide-react";
import { format, parse, addHours, isBefore } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const timeSlots = [
  "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
  "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM",
  "04:00 PM", "05:00 PM"
];

export default function AppointmentsPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [client, setClient] = useState<Client | null>(null);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState<string>("");
  const [service, setService] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchClient() {
      const c = await getClientBySlug(slug);
      if (c) {
        setClient(c);
        // Initial filter for expired appointments
        const now = new Date();
        const validApps = (c.appointments || []).filter(app => {
          try {
            const appDateTime = parse(`${app.date} ${app.time}`, 'yyyy-MM-dd h:mm a', new Date());
            const expirationTime = addHours(appDateTime, 1);
            return !isBefore(expirationTime, now);
          } catch (e) {
            return true;
          }
        });
        setAppointments(validApps);
      }
    }
    fetchClient();
  }, [slug]);

  // Real-time pruning logic
  useEffect(() => {
    if (appointments.length === 0) return;

    const interval = setInterval(() => {
      const now = new Date();
      setAppointments(prev => {
        const filtered = prev.filter(app => {
          try {
            const appDateTime = parse(`${app.date} ${app.time}`, 'yyyy-MM-dd h:mm a', new Date());
            const expirationTime = addHours(appDateTime, 1);
            return !isBefore(expirationTime, now);
          } catch (e) {
            return true;
          }
        });
        if (filtered.length !== prev.length) return filtered;
        return prev;
      });
    }, 30000); // Check every 30 seconds for smoother cleanup

    return () => clearInterval(interval);
  }, [appointments]);

  const handleSchedule = () => {
    if (!date || !service || !time) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please select a service, a date, and a time for your appointment.",
      });
      return;
    }

    const newAppointment: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      serviceType: service as any,
      date: format(date, "yyyy-MM-dd"),
      time: time,
      status: 'Scheduled',
      notes: notes.trim() || undefined
    };

    setAppointments([newAppointment, ...appointments]);
    setService("");
    setTime("");
    setNotes("");
    
    toast({
      title: "Appointment Scheduled",
      description: `Your ${service} appointment is set for ${format(date, "PPP")} at ${time}.`,
    });
  };

  if (!client) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline mb-2">Service Appointments</h1>
        <p className="text-muted-foreground font-body">Schedule and manage your physical site visits and specialized repairs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Scheduler Section */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-card border-border shadow-xl">
            <CardHeader>
              <CardTitle className="font-headline text-xl">Schedule New Session</CardTitle>
              <CardDescription>Select a service, date, and time for our team to visit.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Service</label>
                <Select value={service} onValueChange={setService}>
                  <SelectTrigger className="w-full h-12 rounded-xl">
                    <SelectValue placeholder="Choose a service..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yard Grooming">Full Service Yard Grooming</SelectItem>
                    <SelectItem value="Pressure Washing">Pressure Washing</SelectItem>
                    <SelectItem value="Drywall Painting">Drywall & Painting</SelectItem>
                    <SelectItem value="Auto Detail Washing">Car Detailing & Washing</SelectItem>
                    <SelectItem value="iPad Screen Repair">iPad Screen Repair</SelectItem>
                    <SelectItem value="3D Drafting">3D Drafting Consultation</SelectItem>
                    <SelectItem value="Photo-Realistic Renders">Renders Consultation</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Pick a Date</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal h-12 rounded-xl border-input bg-background hover:bg-accent hover:text-accent-foreground",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Pick a Time</label>
                <Select value={time} onValueChange={setTime}>
                  <SelectTrigger className="w-full h-12 rounded-xl">
                    <SelectValue placeholder="Choose a time slot..." />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((slot) => (
                      <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Extra Notes</label>
                <Textarea 
                  placeholder="Any specific instructions for the team?" 
                  value={notes} 
                  onChange={(e) => setNotes(e.target.value)}
                  className="rounded-xl min-h-[100px]"
                />
              </div>

              <Button onClick={handleSchedule} className="w-full bg-accent text-accent-foreground font-bold h-12 rounded-xl">
                Confirm Appointment
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* List Section */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="bg-card border-border h-full">
            <CardHeader>
              <CardTitle className="font-headline text-xl">Upcoming & Past Appointments</CardTitle>
              <CardDescription>History of your scheduled service interactions.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {appointments.length > 0 ? appointments.map((app) => (
                  <div key={app.id} className="p-4 bg-secondary/30 rounded-xl border border-border/50 group hover:border-accent/30 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-full ${app.status === 'Completed' ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary'}`}>
                          {app.status === 'Completed' ? <CheckCircle2 size={20} /> : <CalendarDays size={20} />}
                        </div>
                        <div>
                          <h4 className="font-bold">{app.serviceType}</h4>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            <Clock size={12} /> {app.date} at {app.time}
                          </div>
                        </div>
                      </div>
                      <Badge className={
                        app.status === 'Completed' 
                          ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                          : app.status === 'Scheduled' 
                          ? 'bg-primary/10 text-primary border-primary/20'
                          : 'bg-destructive/10 text-destructive border-destructive/20'
                      }>
                        {app.status}
                      </Badge>
                    </div>
                    {app.notes && (
                      <div className="mt-2 p-3 bg-background/50 rounded-lg text-sm flex gap-2">
                        <MessageSquare size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                        <p className="text-muted-foreground italic">{app.notes}</p>
                      </div>
                    )}
                  </div>
                )) : (
                  <div className="py-20 text-center text-muted-foreground italic">
                    <CalendarDays size={48} className="mx-auto mb-4 opacity-20" />
                    No appointments scheduled yet.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
