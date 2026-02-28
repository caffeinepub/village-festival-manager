import { Toaster } from "@/components/ui/sonner";
import {
  IndianRupee,
  MessageSquare,
  ShoppingBag,
  Star,
  TrendingUp,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import AnalyticsPage from "./pages/AnalyticsPage";
import CollectionsPage from "./pages/CollectionsPage";
import ExpensesPage from "./pages/ExpensesPage";
import FestivalsPage from "./pages/FestivalsPage";
import ReviewPage from "./pages/ReviewPage";

type Tab = "festivals" | "collections" | "expenses" | "analytics" | "review";

const TABS: {
  id: Tab;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "festivals",
    label: "Festivals",
    shortLabel: "Festivals",
    icon: <Star className="h-4 w-4" />,
  },
  {
    id: "collections",
    label: "Collections",
    shortLabel: "Collect",
    icon: <IndianRupee className="h-4 w-4" />,
  },
  {
    id: "expenses",
    label: "Expenses",
    shortLabel: "Expenses",
    icon: <ShoppingBag className="h-4 w-4" />,
  },
  {
    id: "analytics",
    label: "Analytics",
    shortLabel: "Analytics",
    icon: <TrendingUp className="h-4 w-4" />,
  },
  {
    id: "review",
    label: "Review",
    shortLabel: "Review",
    icon: <MessageSquare className="h-4 w-4" />,
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("festivals");

  const renderPage = () => {
    switch (activeTab) {
      case "festivals":
        return <FestivalsPage />;
      case "collections":
        return <CollectionsPage />;
      case "expenses":
        return <ExpensesPage />;
      case "analytics":
        return <AnalyticsPage />;
      case "review":
        return <ReviewPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col pattern-bg">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b border-border shadow-xs">
        <div className="max-w-5xl mx-auto px-4">
          {/* App title */}
          <div className="flex items-center justify-between py-3 border-b border-border/50">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg temple-gradient text-white text-lg shadow-card">
                🪔
              </div>
              <div>
                <h1 className="text-base font-bold font-display text-foreground leading-tight">
                  Village Festival Manager
                </h1>
                <p className="text-xs text-muted-foreground leading-none">
                  Collection & Expense Tracker
                </p>
              </div>
            </div>
            <div className="text-right hidden sm:block">
              <div className="text-xs text-muted-foreground">Manage your</div>
              <div className="text-xs font-medium text-saffron">
                Festival Finances
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav
            className="hidden sm:flex gap-1 py-1.5"
            aria-label="Main navigation"
          >
            {TABS.map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`nav-pill relative flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  activeTab === tab.id
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                }`}
                aria-current={activeTab === tab.id ? "page" : undefined}
              >
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-md temple-gradient"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {tab.icon}
                  {tab.label}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 pb-24 sm:pb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeInOut" }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-t border-border shadow-festival"
        aria-label="Mobile navigation"
      >
        <div className="flex">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center gap-1 py-2.5 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors ${
                  isActive
                    ? "text-saffron"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <span
                  className={`flex items-center justify-center w-6 h-6 rounded-md transition-all ${
                    isActive ? "scale-110" : ""
                  }`}
                >
                  {tab.icon}
                </span>
                <span className="text-[10px] font-medium leading-none">
                  {tab.shortLabel}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="mobile-tab-indicator"
                    className="absolute bottom-0 w-8 h-0.5 rounded-full bg-saffron"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.3 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <footer className="hidden sm:block border-t border-border bg-card/60 py-3 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-saffron transition-colors underline underline-offset-2"
          >
            Built with ❤️ using caffeine.ai
          </a>
        </p>
      </footer>

      <Toaster position="top-right" richColors />
    </div>
  );
}
