import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminAPI } from '@/lib/api-client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Users, Home, CalendarDays, DollarSign,
  CheckCircle2, XCircle, Search, Shield, Eye, Trash2, BarChart3, MessageCircle, Star, Activity
} from 'lucide-react';
import { format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AdminPanel() {
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  const { data: properties = [] } = useQuery({ queryKey: ['admin-properties'], queryFn: () => adminAPI.getProperties().then(res => res.data) });
  const { data: users = [] } = useQuery({ queryKey: ['admin-users'], queryFn: () => adminAPI.getUsers().then(res => res.data) });
  const { data: bookings = [] } = useQuery({ queryKey: ['admin-bookings'], queryFn: () => adminAPI.getBookings().then(res => res.data) });
  const { data: messages = [] } = useQuery({ queryKey: ['admin-messages'], queryFn: () => adminAPI.getMessages().then(res => res.data) });
  const { data: reviews = [] } = useQuery({ queryKey: ['admin-reviews'], queryFn: () => adminAPI.getReviews().then(res => res.data) });

  const updateProperty = useMutation({
    mutationFn: ({ id, data }) => adminAPI.updateProperty(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-properties'] }),
  });

  const deleteProperty = useMutation({
    mutationFn: (id) => adminAPI.deleteProperty(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-properties'] }),
  });

  const totalRevenue = bookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + (b.total_price || 0), 0);
  const activeListings = properties.filter(p => p.status === 'active').length;
  const pendingListings = properties.filter(p => p.status === 'pending');

  const bookingsByMonth = bookings.reduce((acc, b) => {
    const month = format(new Date(b.check_in || b.created_at), 'MMM');
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});
  const chartData = Object.entries(bookingsByMonth).map(([name, value]) => ({ name, bookings: value }));

  const typeCounts = properties.reduce((acc, p) => {
    acc[p.property_type || 'other'] = (acc[p.property_type || 'other'] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.entries(typeCounts).map(([name, value]) => ({ name, value }));
  const COLORS = ['hsl(356,100%,62%)', 'hsl(173,58%,39%)', 'hsl(197,37%,24%)', 'hsl(43,74%,66%)', 'hsl(27,87%,67%)', '#8884d8', '#82ca9d', '#ffc658'];

  return (
    <div className="pt-24 pb-12 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-3 mb-8">
          <Shield className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Bodi ya Usimamizi</h1>
            <p className="text-muted-foreground">Muhtasari wa mfumo na usimamizi — Tanzania</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Watumiaji Wote', value: users.length, icon: Users, color: 'text-blue-500' },
            { label: 'Nyumba Zinazofanya Kazi', value: activeListings, icon: Home, color: 'text-primary' },
            { label: 'Mikataba Yote', value: bookings.length, icon: CalendarDays, color: 'text-green-600' },
            { label: 'Mapato Yote', value: `$${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-amber-500' },
            { label: 'Ujumbe Wote', value: messages.length, icon: MessageCircle, color: 'text-blue-400' },
            { label: 'Maoni (Reviews)', value: reviews.length, icon: Star, color: 'text-yellow-500' },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                  <div>
                    <p className="text-xl font-bold">{value}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Bookings Over Time</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="bookings" fill="hsl(356,100%,62%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Property Types</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Activity className="w-8 h-8 text-primary" />
              <div>
                <p className="text-xl font-bold">{bookings.filter(b => b.status === 'confirmed').length}</p>
                <p className="text-xs text-muted-foreground">Mikataba iliyoidhinishwa</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <MessageCircle className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-xl font-bold">{messages.filter(m => !m.is_read).length}</p>
                <p className="text-xs text-muted-foreground">Ujumbe ambao haujasomwa</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Star className="w-8 h-8 text-yellow-500" />
              <div>
                <p className="text-xl font-bold">
                  {reviews.length > 0 ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1) : '—'}
                </p>
                <p className="text-xs text-muted-foreground">Wastani wa maoni ya nyumba</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="properties">
          <TabsList className="mb-6">
            <TabsTrigger value="properties">Nyumba ({properties.length})</TabsTrigger>
            <TabsTrigger value="users">Watumiaji ({users.length})</TabsTrigger>
            <TabsTrigger value="bookings">Mikataba ({bookings.length})</TabsTrigger>
          </TabsList>

          <div className="mb-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
            </div>
          </div>

          <TabsContent value="properties">
            {pendingListings.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold mb-3 text-amber-600">Pending Approval ({pendingListings.length})</h3>
                <div className="space-y-3">
                  {pendingListings.map(p => (
                    <Card key={p.id} className="border-amber-200 dark:border-amber-800">
                      <CardContent className="p-4 flex justify-between items-center">
                        <div>
                          <p className="font-medium">{p.title}</p>
                          <p className="text-sm text-muted-foreground">{p.city}, {p.country} · ${p.price_per_night}/night</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" className="gap-1" onClick={() => updateProperty.mutate({ id: p.id, data: { status: 'active' } })}>
                            <CheckCircle2 className="w-3 h-3" /> Approve
                          </Button>
                          <Button size="sm" variant="outline" className="gap-1 text-destructive" onClick={() => updateProperty.mutate({ id: p.id, data: { status: 'rejected' } })}>
                            <XCircle className="w-3 h-3" /> Reject
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Property</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {properties.filter(p => !search || p.title?.toLowerCase().includes(search.toLowerCase()) || p.city?.toLowerCase().includes(search.toLowerCase())).map(p => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.title}</TableCell>
                      <TableCell>{p.city}, {p.country}</TableCell>
                      <TableCell>${p.price_per_night}</TableCell>
                      <TableCell><Badge variant={p.status === 'active' ? 'default' : 'secondary'}>{p.status}</Badge></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost" onClick={() => window.open(`/property/${p.id}`, '_blank')}><Eye className="w-4 h-4" /></Button>
                          <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteProperty.mutate(p.id)}><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <div className="rounded-xl border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.filter(u => !search || u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())).map(u => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.full_name || 'N/A'}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell><Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>{u.role || 'user'}</Badge></TableCell>
                      <TableCell>{format(new Date(u.created_at), 'MMM d, yyyy')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="bookings">
            <div className="rounded-xl border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guest</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.filter(b => !search || b.guest_name?.toLowerCase().includes(search.toLowerCase()) || b.property_title?.toLowerCase().includes(search.toLowerCase())).map(b => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{b.guest_name || 'Guest'}</TableCell>
                      <TableCell>{b.property_title}</TableCell>
                      <TableCell className="text-xs">{format(new Date(b.check_in), 'MMM d')} - {format(new Date(b.check_out), 'MMM d')}</TableCell>
                      <TableCell>${b.total_price}</TableCell>
                      <TableCell>
                        <Badge variant={b.status === 'confirmed' ? 'default' : b.status === 'cancelled' ? 'destructive' : 'secondary'}>
                          {b.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}