import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Calendar,
  Plus,
  Phone,
  Mail,
  Star,
  DollarSign,
  Settings
} from "lucide-react";
import type { Worker, Task } from "@shared/schema";

interface WorkerSchedulingProps {
  className?: string;
}

export default function WorkerScheduling({ className }: WorkerSchedulingProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [viewMode, setViewMode] = useState<"workers" | "tasks" | "schedule">("workers");

  const { data: workers, isLoading: workersLoading } = useQuery<Worker[]>({
    queryKey: ["/api/workers"],
    queryFn: async () => {
      const response = await fetch(`/api/workers?userId=${user?.id}`);
      if (!response.ok) throw new Error("Failed to fetch workers");
      return response.json();
    },
    enabled: !!user?.id,
  });

  const { data: tasks, isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    queryFn: async () => {
      const response = await fetch(`/api/tasks?userId=${user?.id}`);
      if (!response.ok) throw new Error("Failed to fetch tasks");
      return response.json();
    },
    enabled: !!user?.id,
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, updates }: { taskId: number; updates: Partial<Task> }) => {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error("Failed to update task");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
  });

  const getWorkerName = (workerId: number | null) => {
    if (!workerId) return "Unassigned";
    const worker = workers?.find(w => w.id === workerId);
    return worker?.name || "Unknown";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800";
      case "in_progress": return "bg-blue-100 text-blue-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case "available": return "bg-green-100 text-green-800";
      case "busy": return "bg-red-100 text-red-800";
      case "unavailable": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "livestock_specialist": return "🐄";
      case "crop_manager": return "🌾";
      case "equipment_operator": return "🚜";
      case "farmhand": return "👨‍🌾";
      default: return "👤";
    }
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return "Not scheduled";
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleStartTask = (taskId: number) => {
    updateTaskMutation.mutate({
      taskId,
      updates: {
        status: "in_progress",
        actual_start: new Date().toISOString(),
      },
    });
  };

  const handleCompleteTask = (taskId: number) => {
    updateTaskMutation.mutate({
      taskId,
      updates: {
        status: "completed",
        actual_end: new Date().toISOString(),
      },
    });
  };

  if (workersLoading || tasksLoading) {
    return (
      <Card className={className}>
        <CardContent className="text-center py-8">
          <div className="animate-spin w-8 h-8 border-2 border-medieval-gold border-t-transparent rounded-full mx-auto mb-3"></div>
          <p className="text-gray-500">Loading worker data...</p>
        </CardContent>
      </Card>
    );
  }

  const pendingTasks = tasks?.filter(t => t.status === "pending") || [];
  const inProgressTasks = tasks?.filter(t => t.status === "in_progress") || [];
  const completedToday = tasks?.filter(t => 
    t.status === "completed" && 
    t.actual_end && 
    new Date(t.actual_end).toDateString() === new Date().toDateString()
  ) || [];

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medieval text-medieval-brown flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Worker Management
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-xs">
              {workers?.length || 0} workers
            </Badge>
            <Badge variant="outline" className="text-xs">
              {pendingTasks.length} pending tasks
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="workers" className="text-xs">Workers</TabsTrigger>
            <TabsTrigger value="tasks" className="text-xs">Tasks</TabsTrigger>
            <TabsTrigger value="schedule" className="text-xs">Schedule</TabsTrigger>
          </TabsList>

          <TabsContent value="workers" className="space-y-3">
            {/* Workers Overview */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-green-50 p-3 rounded-lg">
                <div className="text-xs text-green-600 mb-1">Available</div>
                <div className="text-xl font-bold text-green-800">
                  {workers?.filter(w => w.availability === "available").length || 0}
                </div>
              </div>
              <div className="bg-red-50 p-3 rounded-lg">
                <div className="text-xs text-red-600 mb-1">Busy</div>
                <div className="text-xl font-bold text-red-800">
                  {workers?.filter(w => w.availability === "busy").length || 0}
                </div>
              </div>
            </div>

            {/* Worker List */}
            <div className="space-y-3">
              {workers?.map((worker) => (
                <Card key={worker.id} className="border-gray-200">
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="bg-medieval-gold text-white text-sm">
                            {worker.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-medium text-medieval-brown flex items-center">
                            <span className="mr-2">{getRoleIcon(worker.role)}</span>
                            {worker.name}
                          </h4>
                          <p className="text-sm text-gray-600 capitalize">{worker.role.replace('_', ' ')}</p>
                        </div>
                      </div>
                      <Badge className={getAvailabilityColor(worker.availability)}>
                        {worker.availability}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      <div className="text-center">
                        <div className="text-xs text-gray-600">Skill Level</div>
                        <div className="flex items-center justify-center">
                          {Array.from({ length: worker.skill_level }, (_, i) => (
                            <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          ))}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-gray-600">Rate</div>
                        <div className="text-sm font-medium">${worker.hourly_rate}/hr</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-gray-600">Tasks</div>
                        <div className="text-sm font-medium">
                          {tasks?.filter(t => t.worker_id === worker.id && t.status !== "completed").length || 0}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-xs text-gray-600">
                        {worker.phone && (
                          <div className="flex items-center">
                            <Phone className="w-3 h-3 mr-1" />
                            <span>{worker.phone}</span>
                          </div>
                        )}
                        {worker.email && (
                          <div className="flex items-center">
                            <Mail className="w-3 h-3 mr-1" />
                            <span>{worker.email}</span>
                          </div>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedWorker(worker)}
                      >
                        <Settings className="w-4 h-4 mr-1" />
                        Manage
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="tasks" className="space-y-3">
            {/* Task Overview */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-yellow-50 p-2 rounded-lg text-center">
                <div className="text-xs text-yellow-600">Pending</div>
                <div className="text-lg font-bold text-yellow-800">{pendingTasks.length}</div>
              </div>
              <div className="bg-blue-50 p-2 rounded-lg text-center">
                <div className="text-xs text-blue-600">In Progress</div>
                <div className="text-lg font-bold text-blue-800">{inProgressTasks.length}</div>
              </div>
              <div className="bg-green-50 p-2 rounded-lg text-center">
                <div className="text-xs text-green-600">Completed Today</div>
                <div className="text-lg font-bold text-green-800">{completedToday.length}</div>
              </div>
            </div>

            {/* Task List */}
            <div className="space-y-3">
              {tasks?.filter(t => t.status !== "completed").map((task) => (
                <Card key={task.id} className="border-gray-200">
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium text-medieval-brown">{task.title}</h4>
                        <p className="text-sm text-gray-600">{task.description}</p>
                      </div>
                      <div className="flex space-x-1">
                        <Badge className={getPriorityColor(task.priority)} variant="secondary">
                          {task.priority}
                        </Badge>
                        <Badge className={getStatusColor(task.status)}>
                          {task.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 mb-2 text-sm">
                      <div>
                        <span className="text-gray-600">Assigned to:</span> {getWorkerName(task.worker_id)}
                      </div>
                      <div>
                        <span className="text-gray-600">Type:</span> {task.type}
                      </div>
                      <div>
                        <span className="text-gray-600">Start:</span> {formatDateTime(task.scheduled_start)}
                      </div>
                      <div>
                        <span className="text-gray-600">End:</span> {formatDateTime(task.scheduled_end)}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-600">
                        {task.estimated_hours && `Est. ${task.estimated_hours} hours`}
                        {task.recurring && (
                          <span className="ml-2">🔄 {task.recurring_pattern}</span>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        {task.status === "pending" && (
                          <Button
                            size="sm"
                            onClick={() => handleStartTask(task.id)}
                            disabled={updateTaskMutation.isPending}
                          >
                            <Clock className="w-4 h-4 mr-1" />
                            Start
                          </Button>
                        )}
                        {task.status === "in_progress" && (
                          <Button
                            size="sm"
                            onClick={() => handleCompleteTask(task.id)}
                            disabled={updateTaskMutation.isPending}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            Complete
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-3">
            {/* Today's Schedule */}
            <div className="bg-gray-50 p-3 rounded-lg">
              <h4 className="font-medium text-medieval-brown mb-3 flex items-center">
                <Calendar className="w-4 h-4 mr-2" />
                Today's Schedule
              </h4>
              
              <div className="space-y-2">
                {tasks?.filter(t => 
                  t.scheduled_start && 
                  new Date(t.scheduled_start).toDateString() === new Date().toDateString()
                ).map((task) => (
                  <div key={task.id} className="bg-white p-2 rounded border">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm">{task.title}</div>
                        <div className="text-xs text-gray-600">
                          {getWorkerName(task.worker_id)} • {formatDateTime(task.scheduled_start)}
                        </div>
                      </div>
                      <Badge className={getStatusColor(task.status)} variant="secondary">
                        {task.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                ))}
                
                {tasks?.filter(t => 
                  t.scheduled_start && 
                  new Date(t.scheduled_start).toDateString() === new Date().toDateString()
                ).length === 0 && (
                  <p className="text-center text-gray-500 py-4">No tasks scheduled for today</p>
                )}
              </div>
            </div>

            {/* Upcoming Tasks */}
            <div className="bg-gray-50 p-3 rounded-lg">
              <h4 className="font-medium text-medieval-brown mb-3">Upcoming Tasks</h4>
              
              <div className="space-y-2">
                {tasks?.filter(t => 
                  t.scheduled_start && 
                  new Date(t.scheduled_start) > new Date() &&
                  new Date(t.scheduled_start).toDateString() !== new Date().toDateString()
                ).slice(0, 5).map((task) => (
                  <div key={task.id} className="bg-white p-2 rounded border">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm">{task.title}</div>
                        <div className="text-xs text-gray-600">
                          {getWorkerName(task.worker_id)} • {formatDateTime(task.scheduled_start)}
                        </div>
                      </div>
                      <Badge className={getPriorityColor(task.priority)} variant="secondary">
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Quick Actions */}
        <div className="flex space-x-2 pt-3 border-t">
          <Button size="sm" className="flex-1 bg-medieval-gold hover:bg-medieval-gold/90">
            <Plus className="w-4 h-4 mr-1" />
            Add Worker
          </Button>
          <Button size="sm" variant="outline" className="flex-1">
            <Plus className="w-4 h-4 mr-1" />
            Create Task
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}