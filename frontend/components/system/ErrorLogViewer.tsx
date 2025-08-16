import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, ChevronDown, ChevronRight } from "lucide-react";
import { formatTimeAgo } from "../../utils/format";

export default function ErrorLogViewer() {
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [expandedLog, setExpandedLog] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["error-logs", serviceFilter],
    queryFn: () => backend.system.listErrorLogs({
      serviceName: serviceFilter !== "all" ? serviceFilter : undefined,
    }),
  });

  const logs = data?.logs || [];
  const serviceNames = [...new Set(logs.map(log => log.serviceName))];

  const toggleLog = (id: number) => {
    setExpandedLog(expandedLog === id ? null : id);
  };

  if (isLoading) {
    return <div>Loading error logs...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Error Logs
          </CardTitle>
          <Select value={serviceFilter} onValueChange={setServiceFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by service" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Services</SelectItem>
              {serviceNames.map(name => (
                <SelectItem key={name} value={name} className="capitalize">{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <CardDescription>
          Recent system errors and exceptions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {logs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No errors logged.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {logs.map(log => (
              <div key={log.id} className="border rounded-lg">
                <div 
                  className="flex items-center justify-between p-3 cursor-pointer"
                  onClick={() => toggleLog(log.id)}
                >
                  <div className="flex items-center gap-3">
                    {expandedLog === log.id ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    <Badge variant="outline" className="capitalize">{log.serviceName}</Badge>
                    <p className="text-sm font-medium truncate">{log.message}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{formatTimeAgo(log.timestamp)}</span>
                </div>
                {expandedLog === log.id && (
                  <div className="p-3 border-t bg-gray-50">
                    <pre className="text-xs bg-gray-900 text-white p-2 rounded-md overflow-x-auto">
                      <code>
                        <p><strong>Timestamp:</strong> {new Date(log.timestamp).toISOString()}</p>
                        <p><strong>Service:</strong> {log.serviceName}</p>
                        <p><strong>Message:</strong> {log.message}</p>
                        {log.details && <p><strong>Details:</strong> {JSON.stringify(log.details, null, 2)}</p>}
                        {log.stackTrace && <p><strong>Stack Trace:</strong><br />{log.stackTrace}</p>}
                      </code>
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
