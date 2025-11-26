import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar, User, MessageSquare, Clock, Send, Upload } from "lucide-react";
import { sampleMilestones } from "@/samples/SampleDatas";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
interface MilestoneRequest {
    id: string;
    title: string;
    description: string;
    requestedBy: string;
    requestDate: Date;
    status: "Milestone Requested" | "Approved" | "Denied" | "Not Started";
    fundAllocation: number;
}

// Generate more requests to have at least 10
const generateMoreRequests = (): MilestoneRequest[] => {
    const additionalRequests: MilestoneRequest[] = [];
    const titles = [
        "Foundation Work Completion",
        "Electrical Installation Phase 1",
        "Plumbing Installation",
        "Roofing and Structural Work",
        "Interior Finishing Phase 1",
        "HVAC System Installation",
        "Flooring Installation",
        "Painting and Decorative Work",
        "Final Inspections and Quality Check",
        "Project Handover Documentation"
    ];

    const descriptions = [
        "Complete foundation excavation and concrete pouring as per architectural specifications",
        "Install main electrical panels, wiring, and safety systems according to electrical codes",
        "Complete water supply and drainage system installation for all floors",
        "Finish structural framework, roofing materials, and weatherproofing systems",
        "Complete drywall installation, basic lighting, and fixture mounting",
        "Install heating, ventilation, and air conditioning systems throughout the building",
        "Install hardwood flooring in main areas and tiles in wet areas",
        "Complete interior and exterior painting with primer and final coats",
        "Conduct final quality inspections and obtain necessary certifications",
        "Prepare and submit all project documentation and handover materials"
    ];

    const users = ["John Smith", "Sarah Wilson", "Mike Johnson", "Emma Davis", "Alex Chen", "Maria Rodriguez"];
    const statuses: ("Milestone Requested" | "Approved" | "Denied" | "Not Started")[] = ["Milestone Requested", "Approved", "Denied", "Not Started"];

    for (let i = 0; i < 10; i++) {
        additionalRequests.push({
            id: `additional-${i + 1}`,
            title: titles[i],
            description: descriptions[i],
            requestedBy: users[i % users.length],
            requestDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
            status: statuses[Math.floor(Math.random() * statuses.length)],
            fundAllocation: Math.floor(Math.random() * 500000) + 50000
        });
    }

    return additionalRequests;
};

const milestoneRequests: MilestoneRequest[] = [
    ...sampleMilestones.map((milestone, index) => ({
        id: milestone.id,
        title: milestone.title,
        description: milestone.description,
        requestedBy: ["John Smith", "Sarah Wilson", "Mike Johnson", "Emma Davis"][index % 4],
        requestDate: new Date(milestone.dueDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        status: milestone.status as "Milestone Requested" | "Approved" | "Denied" | "Not Started",
        fundAllocation: milestone["fund Allocation"]
    })),
    ...generateMoreRequests()
];

const sortedRequests = [...milestoneRequests].sort((a, b) =>
    new Date(a.requestDate).getTime() - new Date(b.requestDate).getTime()
);

export default function MilestoneRequests() {
    const [requests, setRequests] = useState(sortedRequests);
    const [newRequestText, setNewRequestText] = useState("");
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    // Scroll to bottom (latest request) on component mount
    useEffect(() => {
        if (scrollAreaRef.current) {
            const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (scrollContainer) {
                scrollContainer.scrollTop = scrollContainer.scrollHeight;
            }
        }
    }, []);

    // Scroll to bottom when new request is added
    useEffect(() => {
        if (scrollAreaRef.current) {
            const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (scrollContainer) {
                scrollContainer.scrollTop = scrollContainer.scrollHeight;
            }
        }
    }, [requests]);

    const getStatusVariant = (status: string) => {
        switch (status) {
            case "Milestone Requested":
                return "secondary";
            case "Approved":
                return "default";
            case "Denied":
                return "destructive";
            default:
                return "outline";
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Milestone Requested":
                return "text-amber-600 bg-amber-50 border-amber-200";
            case "Approved":
                return "text-emerald-600 bg-emerald-50 border-emerald-200";
            case "Denied":
                return "text-red-600 bg-red-50 border-red-200";
            default:
                return "text-muted-foreground bg-muted border-border";
        }
    };

    const handleAddRequest = () => {
        if (newRequestText.trim()) {
            const newRequest: MilestoneRequest = {
                id: `new-${Date.now()}`,
                title: newRequestText.trim(),
                description: `Payment request for: ${newRequestText.trim()}`,
                requestedBy: "Current User",
                requestDate: new Date(),
                status: "Milestone Requested",
                fundAllocation: 0
            };

            setRequests([...requests, newRequest]);
            setNewRequestText("");
        }
    };

    return (
        <SidebarProvider>
            <div className="min-h-screen flex w-full bg-background">
                <AppSidebar />
                <div className="flex-1 flex w-full flex-col">
                    <Header />
                    <div className="flex-1 ">
                        <div className=" bg-muted/20 ">
                            <Card className="max-w-4xl mx-auto border-none bg-transparent shadow-none h-[90vh] flex flex-col">
                                {/* Header */}
                                <CardHeader className="flex-shrink-0 border-b">
                                    <CardTitle className="text-3xl font-bold">Milestone Requests</CardTitle>
                                    <p className="text-muted-foreground">
                                        Review and track all milestone requests across projects
                                    </p>
                                </CardHeader>

                                <div className="flex-1 overflow-hidden">
                                    <ScrollArea className="h-full" ref={scrollAreaRef}>
                                        <CardContent className="p-6 pb-4">
                                            <div className="grid gap-4">
                                                {requests.map((request, index) => (
                                                    <Card
                                                        key={request.id}
                                                        className={`transition-all duration-200 hover:shadow-md ${index === requests.length - 1
                                                                ? "ring-2 ring-primary/20 bg-gradient-to-r from-primary/5 to-background border-primary/30"
                                                                : "hover:border-muted-foreground/20"
                                                            }`}
                                                    >
                                                        <CardHeader className="pb-3">
                                                            <div className="flex items-start justify-between">
                                                                <div className="flex-1">
                                                                    <CardTitle className="text-xl font-semibold text-foreground flex items-center gap-2">
                                                                        {request.title}
                                                                        {index === requests.length - 1 && (
                                                                            <Badge variant="secondary" className="text-xs bg-primary/10 text-primary border-primary/20">
                                                                                Latest
                                                                            </Badge>
                                                                        )}
                                                                    </CardTitle>
                                                                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                                                        <div className="flex items-center gap-1">
                                                                            <User className="h-4 w-4" />
                                                                            <span>{request.requestedBy}</span>
                                                                        </div>
                                                                        <div className="flex items-center gap-1">
                                                                            <Calendar className="h-4 w-4" />
                                                                            <span>{request.requestDate.toLocaleDateString()}</span>
                                                                        </div>
                                                                        <div className="flex items-center gap-1">
                                                                            <Clock className="h-4 w-4" />
                                                                            <span>{request.requestDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <Badge
                                                                    className={`${getStatusColor(request.status)} font-medium`}
                                                                >
                                                                    {request.status}
                                                                </Badge>
                                                            </div>
                                                        </CardHeader>
                                                        <CardContent>
                                                            <div className="space-y-3">
                                                                <div className="flex items-start gap-2">
                                                                    <MessageSquare className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                                                                    <p className="text-sm text-foreground leading-relaxed">
                                                                        {request.description}
                                                                    </p>
                                                                </div>

                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                ))}

                                                {requests.length === 0 && (
                                                    <div className="text-center py-12">
                                                        <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                                        <h3 className="text-lg font-medium text-foreground mb-2">No milestone requests</h3>
                                                        <p className="text-muted-foreground">
                                                            No milestone requests have been submitted yet.
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    </ScrollArea>
                                </div>

                                {/* Fixed Input Area at Bottom */}
                                <div className="flex-shrink-0 border-t p-6">
                                    <div className="flex gap-3 items-end border p-4 rounded-lg">
                                        <Textarea
                                            placeholder="Enter your payment request description..."
                                            value={newRequestText}
                                            onChange={(e) => setNewRequestText(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleAddRequest()}
                                            className="flex-1 min-h-[100px] focus:!border-none focus:!outline-none focus:!ring-0 rounded-none !border-none !outline-none resize-none"
                                            rows={4}
                                        />
                                        <TooltipProvider>
                                                    <Tooltip>
                                                      <TooltipTrigger asChild>
                                                        <div>
                                                             <Button
                                                        onClick={handleAddRequest}
                                                        disabled={!newRequestText.trim()}
                                                        className="whitespace-nowrap h-10 w-10"
                                                    >
                                                        <Send />
                                                    </Button>
                                                        </div>
                                                       
                                                      </TooltipTrigger>
                                                      <TooltipContent>
                                                        <p>Request Payment</p>
                                                      </TooltipContent>
                                                    </Tooltip>
                                                  </TooltipProvider>
                                       
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Request Payment</p>
                                                </TooltipContent>
                                            </Tooltip>
                                       

                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </SidebarProvider>
    );
}