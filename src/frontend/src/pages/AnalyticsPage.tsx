import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IndianRupee, Loader2, Share2, TrendingUp, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import type { Festival } from "../backend.d";
import {
  useGetCollectionsByFestival,
  useGetExpensesByFestival,
  useGetFestivalSummary,
  useGetFestivals,
} from "../hooks/useQueries";

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#ea580c",
  Flower: "#db2777",
  "Festival Items": "#ca8a04",
  Petrol: "#64748b",
  Dress: "#7c3aed",
  Decoration: "#dc2626",
  "Retail Shop": "#16a34a",
  Others: "#6b7280",
};

export default function AnalyticsPage() {
  const [selectedFestivalId, setSelectedFestivalId] = useState<string>("");

  const { data: festivals = [], isLoading: festivalsLoading } =
    useGetFestivals();
  const selectedId = selectedFestivalId ? BigInt(selectedFestivalId) : null;

  const { data: summary, isLoading: summaryLoading } =
    useGetFestivalSummary(selectedId);
  const { data: collections = [] } = useGetCollectionsByFestival(selectedId);
  const { data: expenses = [] } = useGetExpensesByFestival(selectedId);

  const selectedFestival = festivals.find(
    (f) => f.id.toString() === selectedFestivalId,
  );

  // Expense breakdown by category
  const expenseByCategory = Object.entries(
    expenses.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + Number(e.amount);
      return acc;
    }, {}),
  )
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // Progress calculation
  const totalCollected = summary ? Number(summary.totalCollected) : 0;
  const totalExpenses = summary ? Number(summary.totalExpenses) : 0;
  const balance = summary ? Number(summary.balance) : 0;
  const collectionCount = summary ? Number(summary.collectionCount) : 0;
  const perFamilyAmount = selectedFestival
    ? Number(selectedFestival.perFamilyAmount)
    : 0;
  const expectedTotal = collectionCount * perFamilyAmount || totalCollected;
  const progressPct =
    expectedTotal > 0
      ? Math.min(100, Math.round((totalCollected / expectedTotal) * 100))
      : 0;

  const handleShareWhatsApp = () => {
    if (!selectedFestival || !summary) {
      toast.error("Please select a festival first");
      return;
    }

    const balanceSign = balance >= 0 ? "+" : "-";
    const msg = `🪔 *${selectedFestival.name} — Festival Summary*

📊 *Financial Summary*
✅ Total Collected: ₹${totalCollected.toLocaleString("en-IN")}
💸 Total Expenses: ₹${totalExpenses.toLocaleString("en-IN")}
${balance >= 0 ? "💰" : "⚠️"} Balance: ${balanceSign}₹${Math.abs(balance).toLocaleString("en-IN")}

👨‍👩‍👧‍👦 Families: ${collectionCount}
📅 Period: ${selectedFestival.startDate} to ${selectedFestival.endDate}
👤 Incharge: ${selectedFestival.incharge || "—"}

_Managed by Village Festival Manager_`;

    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/?text=${encoded}`, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-saffron" />
            Analytics
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Financial overview and insights
          </p>
        </div>
      </div>

      {/* Festival Selector */}
      <Card className="festive-card">
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label className="text-sm font-medium">Select Festival</Label>
              {festivalsLoading ? (
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading festivals...
                </div>
              ) : (
                <Select
                  value={selectedFestivalId}
                  onValueChange={setSelectedFestivalId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a festival..." />
                  </SelectTrigger>
                  <SelectContent>
                    {festivals.map((f: Festival) => (
                      <SelectItem key={f.id.toString()} value={f.id.toString()}>
                        {f.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            {selectedFestivalId && (
              <Button
                onClick={handleShareWhatsApp}
                className="gap-2 bg-green-600 hover:bg-green-700 text-white"
              >
                <Share2 className="h-4 w-4" />
                Share via WhatsApp
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {!selectedFestivalId ? (
        <div className="text-center py-12 text-muted-foreground">
          <TrendingUp className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>Select a festival to view analytics</p>
        </div>
      ) : summaryLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-saffron" />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SummaryCard
              label="Total Collected"
              value={`₹${totalCollected.toLocaleString("en-IN")}`}
              icon={<IndianRupee className="h-5 w-5" />}
              color="jade"
              sub={`${collectionCount} families`}
            />
            <SummaryCard
              label="Total Expenses"
              value={`₹${totalExpenses.toLocaleString("en-IN")}`}
              icon={<Wallet className="h-5 w-5" />}
              color="crimson"
              sub={`${expenses.length} items`}
            />
            <SummaryCard
              label="Balance"
              value={`${balance >= 0 ? "+" : ""}₹${balance.toLocaleString("en-IN")}`}
              icon={<TrendingUp className="h-5 w-5" />}
              color={balance >= 0 ? "jade" : "crimson"}
              sub={balance >= 0 ? "Surplus" : "Deficit"}
            />
          </div>

          {/* Collection Progress */}
          <Card className="festive-card shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-display">
                Collection Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Collected: ₹{totalCollected.toLocaleString("en-IN")}
                </span>
                <span className="text-muted-foreground">
                  Expected: ₹{expectedTotal.toLocaleString("en-IN")}
                </span>
              </div>
              <Progress value={progressPct} className="h-3" />
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-foreground">
                  {progressPct}% collected
                </span>
                <span className="text-muted-foreground">
                  {collectionCount} families paid
                </span>
              </div>
              {perFamilyAmount > 0 && (
                <div className="text-xs text-muted-foreground bg-muted/40 rounded-md px-3 py-2">
                  ₹{perFamilyAmount.toLocaleString("en-IN")} per family ×{" "}
                  {collectionCount} families = ₹
                  {expectedTotal.toLocaleString("en-IN")} expected
                </div>
              )}
            </CardContent>
          </Card>

          {/* Charts */}
          {expenseByCategory.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bar Chart */}
              <Card className="festive-card shadow-card">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-display">
                    Expenses by Category
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart
                      data={expenseByCategory}
                      margin={{ top: 4, right: 4, bottom: 24, left: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 10, fill: "#6b7280" }}
                        angle={-30}
                        textAnchor="end"
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: "#6b7280" }}
                        tickFormatter={(v) =>
                          v >= 1000 ? `₹${v / 1000}k` : `₹${v}`
                        }
                      />
                      <Tooltip
                        formatter={(value: number) => [
                          `₹${value.toLocaleString("en-IN")}`,
                          "Amount",
                        ]}
                        contentStyle={{
                          fontSize: "12px",
                          borderRadius: "8px",
                          border: "1px solid #e5e7eb",
                        }}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {expenseByCategory.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={CATEGORY_COLORS[entry.name] || "#6b7280"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Pie Chart */}
              <Card className="festive-card shadow-card">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-display">
                    Expense Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={expenseByCategory}
                        cx="50%"
                        cy="45%"
                        outerRadius={80}
                        dataKey="value"
                        nameKey="name"
                        label={({ name, percent }) =>
                          percent > 0.08
                            ? `${name} ${(percent * 100).toFixed(0)}%`
                            : ""
                        }
                        labelLine={false}
                      >
                        {expenseByCategory.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={CATEGORY_COLORS[entry.name] || "#6b7280"}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => [
                          `₹${value.toLocaleString("en-IN")}`,
                          "Amount",
                        ]}
                        contentStyle={{
                          fontSize: "12px",
                          borderRadius: "8px",
                          border: "1px solid #e5e7eb",
                        }}
                      />
                      <Legend
                        iconSize={10}
                        wrapperStyle={{ fontSize: "11px" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Collected vs Spent comparison */}
          <Card className="festive-card shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-display">
                Collection vs Expenses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart
                  data={[
                    {
                      name: "Collected",
                      value: totalCollected,
                      fill: "#16a34a",
                    },
                    {
                      name: "Expenses",
                      value: totalExpenses,
                      fill: "#dc2626",
                    },
                    {
                      name: "Balance",
                      value: Math.abs(balance),
                      fill: balance >= 0 ? "#16a34a" : "#dc2626",
                    },
                  ]}
                  margin={{ top: 4, right: 16, bottom: 4, left: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "#6b7280" }}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#6b7280" }}
                    tickFormatter={(v) =>
                      v >= 1000 ? `₹${v / 1000}k` : `₹${v}`
                    }
                  />
                  <Tooltip
                    formatter={(value: number) => [
                      `₹${value.toLocaleString("en-IN")}`,
                    ]}
                    contentStyle={{
                      fontSize: "12px",
                      borderRadius: "8px",
                      border: "1px solid #e5e7eb",
                    }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {[
                      { fill: "#16a34a", key: "collected" },
                      { fill: "#dc2626", key: "expenses" },
                      {
                        fill: balance >= 0 ? "#16a34a" : "#dc2626",
                        key: "balance",
                      },
                    ].map((item) => (
                      <Cell key={item.key} fill={item.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Family collection breakdown */}
          {collections.length > 0 && (
            <Card className="festive-card shadow-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-display">
                  Family Collections
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {collections.slice(0, 10).map((c) => {
                    const paid = Number(c.paidAmount);
                    const total = Number(c.totalAmount);
                    const pct =
                      total > 0 ? Math.round((paid / total) * 100) : 0;
                    return (
                      <div
                        key={c.id.toString()}
                        className="flex items-center gap-3"
                      >
                        <span className="text-sm text-foreground w-32 shrink-0 truncate">
                          {c.familyName}
                        </span>
                        <div className="flex-1">
                          <Progress value={pct} className="h-2" />
                        </div>
                        <span className="text-xs text-muted-foreground w-20 text-right shrink-0">
                          ₹{paid.toLocaleString("en-IN")} / ₹
                          {total.toLocaleString("en-IN")}
                        </span>
                      </div>
                    );
                  })}
                  {collections.length > 10 && (
                    <p className="text-xs text-muted-foreground text-center pt-2">
                      + {collections.length - 10} more families
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  color,
  sub,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: "jade" | "crimson" | "saffron";
  sub?: string;
}) {
  const colorMap = {
    jade: "text-jade bg-jade/10 border-jade/20",
    crimson: "text-crimson bg-crimson/10 border-crimson/20",
    saffron: "text-saffron bg-saffron/10 border-saffron/20",
  };
  const textMap = {
    jade: "balance-positive",
    crimson: "balance-negative",
    saffron: "text-saffron",
  };
  return (
    <Card className="festive-card shadow-card">
      <CardContent className="pt-5 pb-4">
        <div className="flex items-start gap-3">
          <div className={`rounded-lg p-2 border ${colorMap[color]}`}>
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className={`text-xl font-bold mt-0.5 ${textMap[color]}`}>
              {value}
            </p>
            {sub && (
              <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
