import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  IndianRupee,
  Loader2,
  Plus,
  Star,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Festival } from "../backend.d";
import {
  useCreateFestival,
  useDeleteFestival,
  useGetFestivals,
} from "../hooks/useQueries";

const initialForm = {
  name: "",
  perFamilyAmount: "",
  startDate: "",
  endDate: "",
  organizers: "",
  incharge: "",
};

export default function FestivalsPage() {
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);

  const { data: festivals = [], isLoading } = useGetFestivals();
  const createFestival = useCreateFestival();
  const deleteFestival = useDeleteFestival();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.name ||
      !form.perFamilyAmount ||
      !form.startDate ||
      !form.endDate
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
    try {
      await createFestival.mutateAsync({
        name: form.name,
        perFamilyAmount: Number(form.perFamilyAmount),
        startDate: form.startDate,
        endDate: form.endDate,
        organizers: form.organizers,
        incharge: form.incharge,
      });
      toast.success(`Festival "${form.name}" created successfully!`);
      setForm(initialForm);
      setShowForm(false);
    } catch {
      toast.error("Failed to create festival");
    }
  };

  const handleDelete = async (festival: Festival) => {
    if (!confirm(`Delete "${festival.name}"? This cannot be undone.`)) return;
    try {
      await deleteFestival.mutateAsync(festival.id);
      toast.success("Festival deleted");
    } catch {
      toast.error("Failed to delete festival");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
            <Star className="h-6 w-6 text-saffron" />
            Festivals
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your village festival details
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Festival
        </Button>
      </div>

      {/* Add Festival Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="festive-card shadow-festival">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-display text-foreground flex items-center gap-2">
                  <span className="text-xl">🪔</span>
                  New Festival Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="name" className="text-sm font-medium">
                        Festival Name *
                      </Label>
                      <Input
                        id="name"
                        placeholder="e.g., Lord Murugan Festival"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="perFamilyAmount"
                        className="text-sm font-medium"
                      >
                        Amount Per Family (₹) *
                      </Label>
                      <Input
                        id="perFamilyAmount"
                        type="number"
                        placeholder="e.g., 500"
                        min="1"
                        value={form.perFamilyAmount}
                        onChange={(e) =>
                          setForm({ ...form, perFamilyAmount: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="startDate"
                        className="text-sm font-medium"
                      >
                        Collection Start Date *
                      </Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={form.startDate}
                        onChange={(e) =>
                          setForm({ ...form, startDate: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="endDate" className="text-sm font-medium">
                        Festival End Date *
                      </Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={form.endDate}
                        onChange={(e) =>
                          setForm({ ...form, endDate: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="organizers"
                        className="text-sm font-medium"
                      >
                        Organizers
                      </Label>
                      <Input
                        id="organizers"
                        placeholder="e.g., Murugan Temple Committee"
                        value={form.organizers}
                        onChange={(e) =>
                          setForm({ ...form, organizers: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="incharge" className="text-sm font-medium">
                        Incharge Person
                      </Label>
                      <Input
                        id="incharge"
                        placeholder="e.g., Mr. Rajan"
                        value={form.incharge}
                        onChange={(e) =>
                          setForm({ ...form, incharge: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <Separator />
                  <div className="flex gap-3 justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowForm(false);
                        setForm(initialForm);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={createFestival.isPending}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      {createFestival.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          <Plus className="mr-2 h-4 w-4" />
                          Create Festival
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Festival List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-saffron" />
        </div>
      ) : festivals.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <div className="text-5xl mb-4">🪔</div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No festivals yet
          </h3>
          <p className="text-muted-foreground text-sm mb-4">
            Create your first festival to start tracking collections
          </p>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
          >
            <Plus className="h-4 w-4" />
            Add First Festival
          </Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence>
            {festivals.map((festival, i) => (
              <motion.div
                key={festival.id.toString()}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.06 }}
              >
                <FestivalCard
                  festival={festival}
                  onDelete={handleDelete}
                  isDeleting={deleteFestival.isPending}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function FestivalCard({
  festival,
  onDelete,
  isDeleting,
}: {
  festival: Festival;
  onDelete: (f: Festival) => void;
  isDeleting: boolean;
}) {
  return (
    <Card className="festive-card shadow-card hover:shadow-festival transition-shadow duration-200">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base font-display leading-tight truncate text-foreground">
              {festival.name}
            </CardTitle>
            <Badge
              variant="secondary"
              className="mt-1 text-xs bg-saffron/10 text-saffron border-saffron/20"
            >
              Active
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(festival)}
            disabled={isDeleting}
            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5">
        <div className="flex items-center gap-2 text-sm">
          <IndianRupee className="h-3.5 w-3.5 text-saffron shrink-0" />
          <span className="text-muted-foreground">Per Family:</span>
          <span className="font-semibold text-foreground">
            ₹{Number(festival.perFamilyAmount).toLocaleString("en-IN")}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-3.5 w-3.5 text-saffron shrink-0" />
          <span className="text-muted-foreground">Collection:</span>
          <span className="text-foreground text-xs">
            {festival.startDate} → {festival.endDate}
          </span>
        </div>
        {festival.organizers && (
          <div className="flex items-center gap-2 text-sm">
            <Users className="h-3.5 w-3.5 text-saffron shrink-0" />
            <span className="text-muted-foreground">Organizers:</span>
            <span className="text-foreground truncate text-xs">
              {festival.organizers}
            </span>
          </div>
        )}
        {festival.incharge && (
          <div className="flex items-center gap-2 text-sm">
            <UserCheck className="h-3.5 w-3.5 text-saffron shrink-0" />
            <span className="text-muted-foreground">Incharge:</span>
            <span className="text-foreground font-medium text-xs">
              {festival.incharge}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
