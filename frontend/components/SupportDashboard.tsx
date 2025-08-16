import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Users,
  Activity,
  Search,
  Filter,
  Phone,
  Mail,
  ExternalLink,
  Database,
  Server,
  Zap
} from "lucide-react";
import { formatNumber } from "../utils/format";

export default function SupportDashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: supportStats, isLoading: statsLoading } = useQuery({
    queryKey: ["support-stats"],
    queryFn: () => ({
      openTickets: 23,
      inProgressTickets: 15,
      resolvedToday: 42,
      avgResponseTime: "1.2 hours",
      customerSatisfaction: 94,
      activeChats: 8,
      systemHealth: "healthy",
      apiStatus: "operational"
    }),
  });

  const { data: tickets, isLoading: ticketsLoading } = useQuery({
    queryKey: ["support-tickets"],
    queryFn: () => [
      {
        id: 1,
        subject: "Campaign not delivering impressions",
        customer: "Digital Marketing Pro",
        email: "support@digitalmarketingpro.com",
        priority: "high",
        status: "open",
        category: "technical",
        created: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        lastUpdate: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        description: "Facebook campaign created yesterday but showing 0 impressions. Budget is active and targeting seems correct."
      },
      {
        id: 2,
        subject: "Billing question about invoice #12345",
        customer: "Growth Agency",
        email: "billing@growthagency.com",
        priority: "medium",
        status: "in_progress",
        category: "billing",
        created: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        lastUpdate: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
        description: "Need clarification on charges for additional team members in last month's invoice."
      },
      {
        id: 3,
        subject: "API integration help needed",
        customer: "Ad Masters",
        email: "tech@admasters.com",
        priority: "low",
        status: "open",
        category: "integration",
        created: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        lastUpdate: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        description: "Having trouble connecting TikTok Ads account through the API. Getting authentication errors."
      },
      {
        id: 4,
        subject: "Feature request: Custom reporting",
        customer: "Creative Ads Co",
        email: "requests@creativeads.com",
        priority: "low",
        status: "open",
        category: "feature_request",
        created: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
        lastUpdate: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        description: "Would like to have custom dashboard widgets for client reporting with white-label options."
      }
    ],
  });

  const { data: systemStatus, isLoading: systemLoading } = useQuery({
    queryKey: ["system-status"],
    queryFn: () => ({
      services: [
        { name: "API Gateway", status: "operational", uptime: "99.9%", responseTime: "45ms" },
        { name: "Campaign Engine", status: "operational", uptime: "99.8%", responseTime: "120ms" },
        { name: "AI Services", status: "degraded", uptime: "98.5%", responseTime: "250ms" },
        { name: "Analytics DB", status: "operational", uptime: "99.9%", responseTime: "15ms" },
        { name: "Payment System", status: "operational", uptime: "100%", responseTime: "80ms" },
        { name: "Notification Service", status: "operational", uptime: "99.7%", responseTime: "35ms" }
      ],
      integrations: [
        { name: "Facebook Ads", status: "operational", lastSync: "2 minutes ago" },
        { name: "Google Ads", status: "operational", lastSync: "1 minute ago" },
        { name: "TikTok Ads", status: "issues", lastSync: "15 minutes ago" },
        { name: "Snapchat Ads", status: "operational", lastSync: "3 minutes ago" },
        { name: "LinkedIn Ads", status: "operational", lastSync: "5 minutes ago" }
      ]
    }),
  });

  const filteredTickets = tickets?.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.customer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = priorityFilter === "all" || ticket.priority === priorityFilter;
    const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
    return matchesSearch && matchesPriority && matchesStatus;
  }) || [];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open": return "bg-red-100 text-red-800";
      case "in_progress": return "bg-blue-100 text-blue-800";
      case "resolved": return "bg-green-100 text-green-800";
      case "closed": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getServiceStatusColor = (status: string) => {
    switch (status) {
      case "operational": return "bg-green-100 text-green-800";
      case "degraded": return "bg-yellow-100 text-yellow-800";
      case "issues": return "bg-red-100 text-red-800";
      case "maintenance": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  };

  if (statsLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-gray-200 rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Support Dashboard</h1>
        <p className="text-muted-foreground">
          Manage customer support tickets and monitor system health
        </p>
      </div>

      {/* Support Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{supportStats?.openTickets || 0}</div>
            <p className="text-xs text-muted-foreground">
              {supportStats?.inProgressTickets || 0} in progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{supportStats?.resolvedToday || 0}</div>
            <p className="text-xs text-muted-foreground">
              +12% from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{supportStats?.avgResponseTime || "N/A"}</div>
            <p className="text-xs text-muted-foreground">
              Target: &lt; 2 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer Satisfaction</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{supportStats?.customerSatisfaction || 0}%</div>
            <p className="text-xs text-muted-foreground">
              Based on 156 responses
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="tickets" className="space-y-6">
        <TabsList>
          <TabsTrigger value="tickets">Support Tickets</TabsTrigger>
          <TabsTrigger value="live-chat">Live Chat</TabsTrigger>
          <TabsTrigger value="system-status">System Status</TabsTrigger>
          <TabsTrigger value="knowledge-base">Knowledge Base</TabsTrigger>
        </TabsList>

        <TabsContent value="tickets" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Support Tickets</CardTitle>
                  <CardDescription>
                    Manage and respond to customer support requests
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search tickets..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {ticketsLoading ? (
                <div className="space-y-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="p-4 border rounded-lg space-y-2">
                      <div className="h-5 w-3/4 bg-gray-200 rounded animate-pulse" />
                      <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                      <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredTickets.map((ticket) => (
                    <div key={ticket.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium">{ticket.subject}</h4>
                            <Badge className={getPriorityColor(ticket.priority)}>
                              {ticket.priority}
                            </Badge>
                            <Badge className={getStatusColor(ticket.status)}>
                              {ticket.status.replace("_", " ")}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {ticket.description}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {ticket.customer}
                            </span>
                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {ticket.email}
                            </span>
                            <span>Created: {formatTimeAgo(ticket.created)}</span>
                            <span>Updated: {formatTimeAgo(ticket.lastUpdate)}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm">
                            <Phone className="mr-1 h-3 w-3" />
                            Call
                          </Button>
                          <Button variant="outline" size="sm">
                            <Mail className="mr-1 h-3 w-3" />
                            Reply
                          </Button>
                          <Button size="sm">
                            <ExternalLink className="mr-1 h-3 w-3" />
                            View
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filteredTickets.length === 0 && (
                    <div className="text-center py-8">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        {searchTerm || priorityFilter !== "all" || statusFilter !== "all"
                          ? "No tickets match your filters"
                          : "No support tickets at the moment"}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="live-chat" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Live Chat Support</CardTitle>
              <CardDescription>
                Active chat sessions and customer assistance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Active Chats</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      {supportStats?.activeChats || 0}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Currently in progress
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Queue Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600 mb-2">
                      2
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Customers waiting
                    </p>
                  </CardContent>
                </Card>
              </div>
              
              <div className="mt-6">
                <Button className="w-full">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Start Live Chat Support
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system-status" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  System Services
                </CardTitle>
                <CardDescription>
                  Core platform services and their status
                </CardDescription>
              </CardHeader>
              <CardContent>
                {systemLoading ? (
                  <div className="space-y-3">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {systemStatus?.services.map((service, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Database className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{service.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Uptime: {service.uptime} • Response: {service.responseTime}
                            </p>
                          </div>
                        </div>
                        <Badge className={getServiceStatusColor(service.status)}>
                          {service.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Platform Integrations
                </CardTitle>
                <CardDescription>
                  Third-party advertising platform connections
                </CardDescription>
              </CardHeader>
              <CardContent>
                {systemLoading ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {systemStatus?.integrations.map((integration, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Activity className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{integration.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Last sync: {integration.lastSync}
                            </p>
                          </div>
                        </div>
                        <Badge className={getServiceStatusColor(integration.status)}>
                          {integration.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="knowledge-base" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Knowledge Base Management</CardTitle>
              <CardDescription>
                Manage help articles and documentation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Knowledge base management interface coming soon
                </p>
                <Button className="mt-4">
                  Create Article
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
