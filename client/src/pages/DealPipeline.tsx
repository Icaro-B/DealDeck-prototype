import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Deal, dealStages } from "@shared/schema";
import { DealCard } from "@/components/DealCard";
import { Button } from "@/components/ui/button";
import { Filter, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";

const stageLabels: Record<string, string> = {
  onboarding: "Onboarding",
  valuation: "Valuation",
  buyer_matching: "Buyer Matching",
  due_diligence: "Due Diligence",
  sold: "Sold",
};

export default function DealPipeline() {
  const navigate = useNavigate();
  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);

  const { data: deals = [], isLoading, error } = useQuery<Deal[]>({
    queryKey: ["/api/deals"],
    onError: (error) => {
      console.error("Failed to fetch deals:", error);
    },
  });

  // Debug logging
  console.log("DealPipeline - deals:", deals);
  console.log("DealPipeline - isLoading:", isLoading);
  console.log("DealPipeline - error:", error);

  const updateStageMutation = useMutation({
    mutationFn: async ({ dealId, stage }: { dealId: string; stage: string }) => {
      return await apiRequest("PATCH", `/api/deals/${dealId}`, { stage });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/deals"] });
    },
  });

  const handleDragStart = (e: React.DragEvent, dealId: string) => {
    setDraggedDealId(dealId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = async (e: React.DragEvent, targetStage: string) => {
    e.preventDefault();
    if (draggedDealId) {
      await updateStageMutation.mutateAsync({ dealId: draggedDealId, stage: targetStage });
    }
    setDraggedDealId(null);
  };

  const getDealsByStage = (stage: string) => {
    return deals.filter((deal) => deal.stage === stage);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <div className="text-muted-foreground">Loading deals...</div>
      </div>
    );
  }

  return (
    <div className="max-w-[1920px] mx-auto px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Deal Pipeline</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {deals.length} deals across {dealStages.length} stages
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="default" data-testid="button-filter">
            <Filter className="w-4 h-4 mr-2" />
            Revenue Range
          </Button>
          <Button variant="outline" size="default" data-testid="button-industry">
            <Filter className="w-4 h-4 mr-2" />
            Industry
          </Button>
          <Button size="default" data-testid="button-new-deal">
            <Plus className="w-4 h-4 mr-2" />
            New Deal
          </Button>
        </div>
      </div>

      {/* Pipeline Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {dealStages.map((stage) => {
          const stageDeals = getDealsByStage(stage);
          return (
            <div
              key={stage}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage)}
              className={cn(
                "bg-muted/30 rounded-lg p-4 min-h-[600px]",
                draggedDealId && "ring-2 ring-primary/20"
              )}
              data-testid={`column-${stage}`}
            >
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {stageLabels[stage]}
                  </h3>
                  <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                    {stageDeals.length}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {stageDeals.map((deal) => (
                  <DealCard
                    key={deal.id}
                    deal={deal}
                    onDragStart={handleDragStart}
                    onClick={(dealId) => navigate(`/deals/${dealId}`)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
