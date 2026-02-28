import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  Star,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Feedback } from "../backend.d";
import {
  useDeleteFeedback,
  useGetFeedback,
  useSubmitFeedback,
} from "../hooks/useQueries";

const FEATURES = [
  {
    id: 1,
    category: "Festivals",
    label: "Create festival with name, amount, dates",
  },
  { id: 2, category: "Festivals", label: "Add organizers and incharge person" },
  { id: 3, category: "Festivals", label: "View all festivals as cards" },
  { id: 4, category: "Festivals", label: "Delete festivals" },
  {
    id: 5,
    category: "Collections",
    label: "Festival selector for collections",
  },
  {
    id: 6,
    category: "Collections",
    label: "Record family payments with mobile",
  },
  {
    id: 7,
    category: "Collections",
    label: "Payment type: Cash / Online / Cheque",
  },
  {
    id: 8,
    category: "Collections",
    label: "Show balance (green = paid, red = due)",
  },
  { id: 9, category: "Collections", label: "Track collector name per payment" },
  {
    id: 10,
    category: "Expenses",
    label: "8 expense categories (Food, Flower, etc.)",
  },
  {
    id: 11,
    category: "Expenses",
    label: "Record expenses with description & amount",
  },
  { id: 12, category: "Expenses", label: "Color-coded category badges" },
  {
    id: 13,
    category: "Analytics",
    label: "Summary: Collected / Expenses / Balance",
  },
  { id: 14, category: "Analytics", label: "Collection progress bar" },
  {
    id: 15,
    category: "Analytics",
    label: "Expense breakdown charts (bar + pie)",
  },
  { id: 16, category: "Analytics", label: "Share summary via WhatsApp" },
];

const CATEGORY_COLORS: Record<string, string> = {
  Festivals: "bg-saffron/10 text-saffron border-saffron/30",
  Collections: "bg-jade/10 text-jade border-jade/30",
  Expenses: "bg-crimson/10 text-crimson border-crimson/30",
  Analytics: "bg-blue-100 text-blue-700 border-blue-200",
};

export default function ReviewPage() {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  const { data: feedbackList = [], isLoading } = useGetFeedback();
  const submitFeedback = useSubmitFeedback();
  const deleteFeedback = useDeleteFeedback();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a star rating");
      return;
    }
    if (!comment.trim()) {
      toast.error("Please add a comment");
      return;
    }
    try {
      await submitFeedback.mutateAsync({ rating, comment: comment.trim() });
      toast.success("Thank you for your feedback!");
      setRating(0);
      setComment("");
    } catch {
      toast.error("Failed to submit feedback");
    }
  };

  const handleDelete = async (fb: Feedback) => {
    if (!confirm("Delete this feedback?")) return;
    try {
      await deleteFeedback.mutateAsync(fb.id);
      toast.success("Feedback deleted");
    } catch {
      toast.error("Failed to delete feedback");
    }
  };

  const avgRating =
    feedbackList.length > 0
      ? feedbackList.reduce((sum, fb) => sum + Number(fb.rating), 0) /
        feedbackList.length
      : 0;

  // Group features by category
  const featuresByCategory = FEATURES.reduce<Record<string, typeof FEATURES>>(
    (acc, f) => {
      if (!acc[f.category]) acc[f.category] = [];
      acc[f.category].push(f);
      return acc;
    },
    {},
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
          <MessageSquare className="h-6 w-6 text-saffron" />
          Review & Feedback
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Developer review panel and user feedback
        </p>
      </div>

      {/* Feature Checklist */}
      <Card className="festive-card shadow-festival">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <span>✅</span>
              Implemented Features
            </CardTitle>
            <Badge className="bg-jade/20 text-jade border-jade/30 font-semibold">
              {FEATURES.length}/{FEATURES.length} Complete
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {Object.entries(featuresByCategory).map(([category, features]) => (
            <div key={category}>
              <div className="flex items-center gap-2 mb-2">
                <Badge
                  variant="outline"
                  className={CATEGORY_COLORS[category] || ""}
                >
                  {category}
                </Badge>
                <div className="flex-1 h-px bg-border" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {features.map((feature) => (
                  <motion.div
                    key={feature.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: feature.id * 0.03 }}
                    className="flex items-start gap-2.5 rounded-md px-3 py-2 bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <CheckCircle2 className="h-4 w-4 text-jade shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground leading-tight">
                      {feature.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Feedback Form */}
        <Card className="festive-card shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <span>💬</span>
              Share Your Feedback
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Star Rating */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Rate your experience *
                </Label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-transform hover:scale-110 active:scale-95"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-8 w-8 transition-colors ${
                          star <= (hoverRating || rating)
                            ? "fill-gold text-gold"
                            : "text-muted-foreground/40"
                        }`}
                      />
                    </button>
                  ))}
                  {rating > 0 && (
                    <span className="ml-2 text-sm text-muted-foreground">
                      {
                        ["", "Poor", "Fair", "Good", "Very Good", "Excellent"][
                          rating
                        ]
                      }
                    </span>
                  )}
                </div>
              </div>

              {/* Comment */}
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Your comment *</Label>
                <Textarea
                  placeholder="Share your thoughts about the Village Festival Manager..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>

              <Button
                type="submit"
                disabled={submitFeedback.isPending}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {submitFeedback.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Feedback"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Feedback Summary */}
        <Card className="festive-card shadow-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-display flex items-center gap-2">
                <span>⭐</span>
                Feedback Summary
              </CardTitle>
              {feedbackList.length > 0 && (
                <div className="text-right">
                  <div className="text-2xl font-bold text-foreground">
                    {avgRating.toFixed(1)}
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= Math.round(avgRating)
                            ? "fill-gold text-gold"
                            : "text-muted-foreground/30"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {feedbackList.length} review
                    {feedbackList.length !== 1 ? "s" : ""}
                  </div>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-saffron" />
              </div>
            ) : feedbackList.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Star className="h-10 w-10 mx-auto mb-2 opacity-20" />
                <p className="text-sm">No feedback yet. Be the first!</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                <AnimatePresence>
                  {feedbackList.map((fb, i) => (
                    <motion.div
                      key={fb.id.toString()}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <FeedbackCard
                        feedback={fb}
                        onDelete={handleDelete}
                        isDeleting={deleteFeedback.isPending}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* App Info */}
      <Card className="festive-card">
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div>
              <span className="font-medium text-foreground">Version:</span>{" "}
              1.0.0
            </div>
            <Separator orientation="vertical" className="h-4" />
            <div>
              <span className="font-medium text-foreground">Platform:</span>{" "}
              Internet Computer (ICP)
            </div>
            <Separator orientation="vertical" className="h-4" />
            <div>
              <span className="font-medium text-foreground">Stack:</span> React
              19 + Motoko
            </div>
            <Separator orientation="vertical" className="h-4" />
            <div>
              <span className="font-medium text-foreground">Features:</span>{" "}
              {FEATURES.length} implemented
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function FeedbackCard({
  feedback,
  onDelete,
  isDeleting,
}: {
  feedback: Feedback;
  onDelete: (f: Feedback) => void;
  isDeleting: boolean;
}) {
  const stars = Number(feedback.rating);
  return (
    <div className="rounded-lg border border-border/60 bg-muted/20 px-3 py-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 mb-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`h-3.5 w-3.5 ${
                  s <= stars
                    ? "fill-gold text-gold"
                    : "text-muted-foreground/30"
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-foreground leading-relaxed">
            {feedback.comment}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onDelete(feedback)}
          disabled={isDeleting}
          className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
