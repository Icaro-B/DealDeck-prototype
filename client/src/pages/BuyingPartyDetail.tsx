import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  BuyingParty,
  Contact,
  Activity,
  Document,
  Deal,
  DealBuyerMatch,
} from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChevronLeft,
  Calendar,
  Mail,
  Phone,
  Edit,
  Plus,
  FileIcon,
  Target,
  DollarSign,
  Clock,
  CheckCircle2,
  Circle,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

type PartyMatchRow = { match: DealBuyerMatch; deal: Deal };

export default function BuyingPartyDetail() {
  const { id: partyId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: party } = useQuery<BuyingParty>({
    queryKey: [`/api/buying-parties/${partyId}`],
    enabled: !!partyId,
  });

  const { data: contacts = [] } = useQuery<Contact[]>({
    queryKey: ["/api/contacts", { entityId: partyId, entityType: "buying_party" }],
    queryFn: async () => {
      const res = await fetch(`/api/contacts?entityId=${partyId}&entityType=buying_party`);
      if (!res.ok) throw new Error("Failed to fetch contacts");
      return res.json();
    },
    enabled: !!partyId,
  });

  const { data: activities = [] } = useQuery<Activity[]>({
    queryKey: ["/api/activities", { entityId: partyId }],
    queryFn: async () => {
      const res = await fetch(`/api/activities?entityId=${partyId}`);
      if (!res.ok) throw new Error("Failed to fetch activities");
      return res.json();
    },
    enabled: !!partyId,
  });

  const { data: documents = [] } = useQuery<Document[]>({
    queryKey: ["/api/documents", { entityId: partyId }],
    queryFn: async () => {
      const res = await fetch(`/api/documents?entityId=${partyId}`);
      if (!res.ok) throw new Error("Failed to fetch documents");
      return res.json();
    },
    enabled: !!partyId,
  });

  // All matches (deals) for this party, including per-deal interest level
  const { data: partyMatches = [] } = useQuery<PartyMatchRow[]>({
    queryKey: ["/api/buying-parties", partyId, "matches"],
    queryFn: async () => {
      const res = await fetch(`/api/buying-parties/${partyId}/matches`);
      if (!res.ok) throw new Error("Failed to fetch party matches");
      return res.json();
    },
    enabled: !!partyId,
  });

  if (!party) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const partyContacts = contacts.filter(
    (c) => c.entityType === "buying_party" && c.entityId === partyId
  );

  // Optional fields via "any" until shared types include them
  const targetIndustries: string[] = Array.isArray((party as any)?.targetIndustries)
    ? (party as any).targetIndustries
    : [];
  const operational: boolean = Boolean((party as any)?.operational);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-background">
        <div className="max-w-[1920px] mx-auto px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/buying-parties")}
                data-testid="button-back"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back to Buying Parties
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" data-testid="button-edit-party">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
              <Button size="sm" data-testid="button-schedule-meeting">
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Meeting
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold" data-testid="text-party-name">
              {party.name}
            </h1>
            {/* Removed the 'interested' tag; interest is per deal-match */}
            <Badge variant={operational ? "default" : "secondary"} title="Operational buyer">
              {operational ? "Operational: Yes" : "Operational: No"}
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-[1920px] mx-auto px-6 lg:px-8 py-6">
        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Party Info */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Party Information</h3>
            <div className="space-y-4">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Target Acquisition</div>
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-muted-foreground" />
                  <span className="font-semibold" data-testid="text-acquisition">
                    {party.targetAcquisitionMin}-{party.targetAcquisitionMax}%
                  </span>
                </div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground mb-1">Budget Range</div>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <span className="font-mono font-semibold" data-testid="text-budget">
                    $
                    {party.budgetMin
                      ? parseFloat(party.budgetMin).toLocaleString()
                      : "0"}{" "}
                    - $
                    {party.budgetMax
                      ? parseFloat(party.budgetMax).toLocaleString()
                      : "0"}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground mb-1">Timeline</div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="font-semibold" data-testid="text-timeline">
                    {party.timeline || "Not specified"}
                  </span>
                </div>
              </div>

              {/* Target Industries */}
              <div>
                <div className="text-xs text-muted-foreground mb-2">Target Industries</div>
                {targetIndustries.length > 0 ? (
                  <div className="flex flex-wrap gap-2" data-testid="chips-industries">
                    {targetIndustries.slice(0, 10).map((ind) => (
                      <Badge key={ind} variant="outline" className="text-xs">
                        {ind}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">—</span>
                )}
              </div>

              {/* Operational yes/no */}
              <div>
                <div className="text-xs text-muted-foreground mb-1">Operational</div>
                <Badge
                  variant={operational ? "default" : "secondary"}
                  data-testid="badge-operational"
                >
                  {operational ? "Yes" : "No"}
                </Badge>
              </div>
            </div>
          </Card>

          {/* Contacts (scrollable) */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Contacts</h3>
              <Button size="sm" variant="outline" data-testid="button-add-contact">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {partyContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-start justify-between py-2 border-b border-border last:border-0"
                >
                  <div className="flex-1">
                    <div className="font-medium text-sm">{contact.name}</div>
                    <div className="text-xs text-muted-foreground">{contact.role}</div>
                    {contact.email && (
                      <div className="text-xs text-muted-foreground mt-1">
                        {contact.email}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      data-testid={`button-email-${contact.id}`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      data-testid={`button-call-${contact.id}`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
              {partyContacts.length === 0 && (
                <div className="text-sm text-muted-foreground">No contacts yet</div>
              )}
            </div>
          </Card>

          {/* Stats */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Activity Stats</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Total Activities</span>
                <span className="font-semibold">{activities.length}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Documents</span>
                <span className="font-semibold">{documents.length}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Meetings Scheduled</span>
                <span className="font-semibold">
                  {activities.filter((a) => a.type === "meeting").length}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview" data-testid="tab-overview">
              Overview
            </TabsTrigger>
            <TabsTrigger value="documents" data-testid="tab-documents">
              Documents
            </TabsTrigger>
            <TabsTrigger value="meetings" data-testid="tab-meetings">
              Meetings
            </TabsTrigger>
            <TabsTrigger value="activity" data-testid="tab-activity">
              Activity
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Notes</h3>
              <div className="prose prose-sm max-w-none">
                <p className="text-muted-foreground">
                  {party.notes || "No notes available for this buying party."}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                data-testid="button-edit-notes"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Notes
              </Button>
            </Card>
          </TabsContent>

          <TabsContent value="documents">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc) => (
                <Card
                  key={doc.id}
                  className="p-4 hover-elevate transition-shadow"
                  data-testid={`card-doc-${doc.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <FileIcon className="w-5 h-5 text-muted-foreground" />
                      <span className="font-medium text-sm">{doc.name}</span>
                    </div>
                    <Badge
                      variant={doc.status === "signed" ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {doc.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {doc.createdAt && new Date(doc.createdAt).toLocaleDateString()}
                  </div>
                </Card>
              ))}
              {documents.length === 0 && (
                <div className="col-span-3 text-center py-12 text-muted-foreground">
                  No documents yet
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="meetings">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Scheduled Meetings</h3>
                <Button size="sm" data-testid="button-schedule-new">
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule New
                </Button>
              </div>
              <div className="space-y-4">
                {activities
                  .filter((a) => a.type === "meeting")
                  .map((meeting) => (
                    <div
                      key={meeting.id}
                      className="flex items-start justify-between p-4 border border-border rounded-lg"
                    >
                      <div className="flex-1">
                        <h4 className="font-medium mb-1">{meeting.title}</h4>
                        {meeting.description && (
                          <p className="text-sm text-muted-foreground mb-2">
                            {meeting.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          {meeting.dueDate && (
                            <span>{new Date(meeting.dueDate).toLocaleString()}</span>
                          )}
                          {meeting.assignedTo && <span>{meeting.assignedTo}</span>}
                        </div>
                      </div>
                      <Badge
                        variant={meeting.status === "completed" ? "default" : "secondary"}
                      >
                        {meeting.status}
                      </Badge>
                    </div>
                  ))}
                {activities.filter((a) => a.type === "meeting").length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No meetings scheduled
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="activity">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-6">Activity Timeline</h3>
              <div className="space-y-4">
                {activities.map((activity, index) => (
                  <div key={activity.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center",
                          activity.status === "completed"
                            ? "bg-chart-2/10 text-chart-2"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {activity.status === "completed" ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </div>
                      {index < activities.length - 1 && (
                        <div className="w-0.5 h-full bg-border mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pb-6">
                      <div className="flex items-start justify-between mb-1">
                        <h4 className="font-medium text-sm">{activity.title}</h4>
                        <Badge
                          variant={activity.status === "completed" ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {activity.status}
                        </Badge>
                      </div>
                      {activity.description && (
                        <p className="text-sm text-muted-foreground mb-2">
                          {activity.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        {activity.assignedTo && <span>{activity.assignedTo}</span>}
                        {activity.createdAt && (
                          <span>{new Date(activity.createdAt).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {activities.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">No activity yet</div>
                )}
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Matches (bottom box) */}
        <div className="mt-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Matches</h3>
            </div>
            <div className="space-y-3">
              {partyMatches.map(({ match, deal }) => (
                <div
                  key={match.id}
                  className="flex items-center justify-between p-3 border border-border rounded-md hover-elevate cursor-pointer"
                  onClick={() => navigate(`/deals/${deal.id}`)}
                  data-testid={`row-match-${deal.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="font-medium">{deal.companyName}</div>
                    <span className="text-xs text-muted-foreground">• {deal.stage}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={match.status === "interested" ? "default" : "secondary"}>
                      {match.status || "—"}
                    </Badge>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              ))}
              {partyMatches.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">No matches yet</div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

