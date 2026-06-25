"use client"

import { useState, useEffect } from "react"
import { useSession, signIn, signOut } from "next-auth/react"
import {
    LogOut, Plus, Eye, Trash2, Edit2, BarChart3, AlertCircle, CheckCircle,
    FileText, UserCheck, MessageSquare, Loader2, RefreshCw // Added RefreshCw
} from "lucide-react"
import Navigation from "@/components/navigation"
import ProductManager from '@/components/admin/ProductManager' // Import Product Manager
import { Button } from "@/components/ui/button"
import {
    Table, TableHeader, TableBody, TableRow, TableHead, TableCell
} from '@/components/ui/table';
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns'; // For formatting dates
import { toast } from "@/hooks/use-toast"; // For showing feedback


// --- Data Types (matching Prisma schema) ---
type Enquiry = { id: string; name: string; email: string; productName: string; phone: string; createdAt: string; message?: string | null };
type Partner = { id: string; company: string; businessType: string; location: string; contact: string; email: string; phone: string; createdAt: string; };
type SupportTicket = { id: string; name: string; email: string; productType: string; issue: string; createdAt: string; imageUrl?: string | null };
type Metrics = { totalEnquiries: number; openSupportTickets: number; pendingPartnerApplications: number; activeProducts: number };
// ---

// --- Generic Data Viewer Component ---
// Displays simple tables for Enquiries, Partners, Support Tickets
function DataViewer<T extends { id: string; createdAt: string }>({ title, data, columns, isLoading, error, onRetry }: {
    title: string;
    data: T[];
    columns: { header: string; accessor: (item: T) => React.ReactNode }[];
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
}) {
    // Basic View Details functionality (can be expanded later)
    const handleViewDetails = (item: T) => {
      // Create a readable string representation of the item
      let details = `Details for ${title} (ID: ${item.id}):\n\n`;
      Object.entries(item).forEach(([key, value]) => {
          if (key === 'createdAt' || key === 'updatedAt') {
              details += `${key}: ${format(new Date(value as string), 'PPpp')}\n`;
          } else {
             details += `${key}: ${value ?? 'N/A'}\n`;
          }
      });
      // Use toast for quick view, or implement a modal for more complex interaction
       toast({
         title: `${title} Details`,
         description: <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4 overflow-x-auto"><code className="text-white">{details}</code></pre>,
         duration: 9000, // Longer duration for reading
       });
       // alert(details); // Simple alert as fallback
    };


    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                 <h2 className="text-2xl font-mono font-bold">{title}</h2>
                 <Button variant="ghost" size="sm" onClick={onRetry} disabled={isLoading} title="Refresh Data">
                     <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}/>
                 </Button>
            </div>

            {isLoading && <div className="flex justify-center items-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /><span className="ml-2 text-muted-foreground">Loading {title}...</span></div>}
            {error && !isLoading && <div className="text-destructive text-center py-12"><AlertCircle className="inline w-5 h-5 mr-1" /> Error loading {title}: {error} <Button variant="link" onClick={onRetry}>Retry</Button></div>}

            {!isLoading && !error && (
                <div className="overflow-x-auto border rounded-lg">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                {columns.map(col => <TableHead key={col.header}>{col.header}</TableHead>)}
                                <TableHead className="text-right w-[80px]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.length === 0 ? (
                                <TableRow><TableCell colSpan={columns.length + 1} className="text-center text-muted-foreground py-8">No {title.toLowerCase()} found.</TableCell></TableRow>
                            ) : (
                                data.map(item => (
                                    <TableRow key={item.id}>
                                        {columns.map((col, index) => <TableCell key={`${item.id}-${col.header}-${index}`}>{col.accessor(item)}</TableCell>)}
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon-sm" onClick={() => handleViewDetails(item)} title="View Details">
                                                <Eye className="w-4 h-4" />
                                            </Button>
                                            {/* Add Edit/Delete buttons here if needed later, pointing to specific API routes */}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
             )}
        </div>
    );
}
// ---

// --- Dashboard Component ---
function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("dashboard");
    const [metrics, setMetrics] = useState<Metrics | null>(null);
    const [metricsLoading, setMetricsLoading] = useState(true);
    const [metricsError, setMetricsError] = useState<string | null>(null);

    const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
    const [enquiriesLoading, setEnquiriesLoading] = useState(false);
    const [enquiriesError, setEnquiriesError] = useState<string | null>(null);

    const [partners, setPartners] = useState<Partner[]>([]);
    const [partnersLoading, setPartnersLoading] = useState(false);
    const [partnersError, setPartnersError] = useState<string | null>(null);

    const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
    const [supportTicketsLoading, setSupportTicketsLoading] = useState(false);
    const [supportTicketsError, setSupportTicketsError] = useState<string | null>(null);

    // --- Fetch Metrics ---
    const fetchMetrics = async () => {
        setMetricsLoading(true); setMetricsError(null);
        try {
            const response = await fetch('/api/admin/metrics/counts');
            if (!response.ok) {
                 const errData = await response.json();
                 throw new Error(errData.message || 'Failed to fetch metrics');
            }
            const data: Metrics = await response.json();
            setMetrics(data);
        } catch (err: any) { setMetricsError(err.message); }
        finally { setMetricsLoading(false); }
    };

    // --- Generic Fetch Function ---
    const fetchData = async <T,>(
        url: string,
        setData: React.Dispatch<React.SetStateAction<T[]>>,
        setLoading: React.Dispatch<React.SetStateAction<boolean>>,
        setError: React.Dispatch<React.SetStateAction<string | null>>,
        tabName: string // For specific error messages
    ) => {
        setLoading(true); setError(null);
        try {
            const response = await fetch(url);
            if (!response.ok) {
                 const errData = await response.json();
                 throw new Error(errData.message || `Failed to fetch ${tabName}`);
            }
            const data = await response.json();
            setData(data);
        } catch (err: any) { setError(err.message); }
        finally { setLoading(false); }
    };

    // --- Fetch data on mount and when tab changes ---
     useEffect(() => {
        // Always fetch metrics initially
        if (!metrics && !metricsLoading && activeTab === 'dashboard') {
            fetchMetrics();
        }
        // Fetch other data only when the tab is active AND data hasn't been loaded yet
        if (activeTab === 'enquiries' && enquiries.length === 0 && !enquiriesLoading) {
            fetchData('/api/admin/enquiries', setEnquiries, setEnquiriesLoading, setEnquiriesError, 'enquiries');
        } else if (activeTab === 'partners' && partners.length === 0 && !partnersLoading) {
            fetchData('/api/admin/partners', setPartners, setPartnersLoading, setPartnersError, 'partners');
        } else if (activeTab === 'complaints' && supportTickets.length === 0 && !supportTicketsLoading) {
            fetchData('/api/admin/support-tickets', setSupportTickets, setSupportTicketsLoading, setSupportTicketsError, 'support tickets');
        }
        // Product data is fetched within ProductManager component
    }, [activeTab]); // Rerun when activeTab changes


    const metricItems = metrics ? [
        { label: "Total Enquiries", value: metrics.totalEnquiries, icon: MessageSquare },
        { label: "Support Tickets", value: metrics.openSupportTickets, icon: AlertCircle }, // Renamed for clarity
        { label: "Partner Apps", value: metrics.pendingPartnerApplications, icon: UserCheck }, // Shortened
        { label: "Active Products", value: metrics.activeProducts, icon: CheckCircle },
    ] : [];

    return (
        <main className="bg-background min-h-screen">
            <Navigation />
            <div className="container mx-auto px-4 pt-24 md:pt-32 pb-20"> {/* Adjusted top padding */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
                    <h1 className="text-3xl md:text-4xl font-mono font-bold">Admin Dashboard</h1>
                    <Button
                        onClick={() => signOut({ callbackUrl: "/" })}
                        variant="outline" // Changed variant
                        size="sm" // Smaller button
                        className="flex items-center gap-2 font-mono font-semibold" // Use font-semibold
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </Button>
                </div>

                {/* --- Dashboard Metrics (Displayed only on Dashboard tab) --- */}
                 {activeTab === "dashboard" && (
                    <div className="mb-8">
                        {metricsLoading && <div className="text-center py-4"><Loader2 className="w-6 h-6 animate-spin inline text-muted-foreground" /> <span className="text-muted-foreground">Loading Metrics...</span></div>}
                        {metricsError && !metricsLoading && <div className="text-center py-4 text-destructive"><AlertCircle className="inline w-5 h-5 mr-1" /> Error loading metrics: {metricsError} <Button variant="link" size="sm" onClick={fetchMetrics}>Retry</Button></div>}
                        {metrics && !metricsLoading && !metricsError && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {metricItems.map((metric, i) => (
                                    <div key={i} className="glass p-4 rounded-lg border"> {/* Added border */}
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-xs uppercase text-muted-foreground font-semibold tracking-wider">{metric.label}</p>
                                                <p className="text-2xl font-mono font-bold text-accent mt-1">{metric.value}</p>
                                            </div>
                                            <metric.icon className="w-6 h-6 text-primary opacity-30" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                 )}
                {/* --- */}

                {/* Tabs */}
                <div className="mb-8 border-b border-border">
                     <div className="flex gap-1 sm:gap-4 overflow-x-auto pb-px"> {/* Reduced gap */}
                        {["dashboard", "products", "enquiries", "partners", "complaints"].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-3 py-2 text-sm sm:text-base font-mono font-semibold transition-colors duration-200 whitespace-nowrap border-b-2 ${activeTab === tab ? "text-accent border-accent" : "text-muted-foreground border-transparent hover:text-foreground hover:border-border"}`}
                            >
                                {tab === 'complaints' ? 'Support Tickets' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>


                {/* Content Area */}
                <div className="glass p-4 md:p-6 rounded-lg border min-h-[400px]"> {/* Added border */}
                    {activeTab === "dashboard" && (
                         <div className="text-center py-12">
                             <h2 className="text-xl font-mono font-bold mb-4">Welcome, Admin!</h2>
                             <p className="text-muted-foreground">Select a tab above to manage website data.</p>
                             {/* Placeholder for future charts/activity */}
                         </div>
                    )}

                    {activeTab === "products" && <ProductManager />}

                    {activeTab === "enquiries" && (
                        <DataViewer
                            title="Enquiries"
                            data={enquiries}
                            isLoading={enquiriesLoading}
                            error={enquiriesError}
                            onRetry={() => fetchData('/api/admin/enquiries', setEnquiries, setEnquiriesLoading, setEnquiriesError, 'enquiries')}
                            columns={[
                                { header: 'Name', accessor: item => item.name },
                                { header: 'Product', accessor: item => item.productName },
                                { header: 'Contact', accessor: item => <div><p>{item.email}</p><p className="text-xs text-muted-foreground">{item.phone}</p></div> },
                                { header: 'Received', accessor: item => <span className="text-xs">{format(new Date(item.createdAt), 'dd MMM yyyy, HH:mm')}</span> },
                            ]}
                        />
                    )}

                    {activeTab === "partners" && (
                         <DataViewer
                            title="Partner Applications"
                            data={partners}
                            isLoading={partnersLoading}
                            error={partnersError}
                            onRetry={() => fetchData('/api/admin/partners', setPartners, setPartnersLoading, setPartnersError, 'partners')}
                            columns={[
                                { header: 'Company', accessor: item => item.company },
                                { header: 'Type', accessor: item => item.businessType },
                                { header: 'Contact', accessor: item => <div><p>{item.contact}</p><p className="text-xs text-muted-foreground">{item.email}</p></div> },
                                { header: 'Location', accessor: item => item.location },
                                { header: 'Applied', accessor: item => <span className="text-xs">{format(new Date(item.createdAt), 'dd MMM yyyy')}</span> },
                            ]}
                        />
                    )}

                     {activeTab === "complaints" && (
                         <DataViewer
                            title="Support Tickets"
                            data={supportTickets}
                            isLoading={supportTicketsLoading}
                            error={supportTicketsError}
                            onRetry={() => fetchData('/api/admin/support-tickets', setSupportTickets, setSupportTicketsLoading, setSupportTicketsError, 'support tickets')}
                            columns={[
                                { header: 'Name', accessor: item => item.name },
                                { header: 'Product', accessor: item => item.productType },
                                { header: 'Issue', accessor: item => <p className="text-xs line-clamp-2">{item.issue}</p> }, // Show more issue text
                                { header: 'Contact', accessor: item => item.email },
                                { header: 'Received', accessor: item => <span className="text-xs">{format(new Date(item.createdAt), 'dd MMM yyyy, HH:mm')}</span> },
                            ]}
                        />
                    )}
                </div>
            </div>
             {/* Toaster component - Add this if you haven't already in your layout */}
             {/* <Toaster /> */}
        </main>
    );
}

// --- LoginPage Function (Paste from previous version) ---
function AdminLoginPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault()
      setError("")
      setIsSubmitting(true)

      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      })

      if (result?.error) {
        setError("Invalid email or password. Please try again.")
      }
      // Success is handled by useSession redirecting

      setIsSubmitting(false)
    }

    return (
      <main className="bg-background min-h-screen flex items-center justify-center px-4">
        <div className="glass p-8 rounded-2xl max-w-md w-full border"> {/* Added border */}
          <h1 className="text-3xl font-mono font-bold mb-8 text-center">Admin Login</h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label className="block text-sm font-mono mb-2" htmlFor="email">Email</Label> {/* Use Label */}
              <Input
                id="email" // Add ID for label
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full" // Use Shadcn Input
                placeholder="admin@seon.com"
                required
              />
            </div>
            <div>
              <Label className="block text-sm font-mono mb-2" htmlFor="password">Password</Label> {/* Use Label */}
              <Input
                id="password" // Add ID for label
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full" // Use Shadcn Input
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <Button // Use Shadcn Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-accent to-orange-600 text-white font-mono font-bold hover:shadow-lg hover:shadow-accent/50 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : null}
              {isSubmitting ? "Logging in..." : "Login"}
            </Button>
          </form>
        </div>
      </main>
    )
}

// --- Default Export Function (Paste from previous version) ---
export default function AdminPage() {
    const { data: session, status } = useSession()

    if (status === "loading") {
      return (
        <main className="bg-background min-h-screen flex items-center justify-center">
           <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </main>
      )
    }

    if (session) {
      return <AdminDashboard />
    }

    return <AdminLoginPage />
}

// --- ADD IMPORTS NEEDED FOR LOGIN PAGE ---
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// ---