import { useCallback, useEffect, useState } from "react";
import { HeaderBanner } from "./components/HeaderBanner";
import { Sidebar } from "./components/Sidebar";
import { AboutPage } from "./pages/AboutPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { PredictPage } from "./pages/PredictPage";
import { ReminderPage } from "./pages/ReminderPage";
import { fetchAnalytics } from "./services/api";
import {
  DEFAULT_APPOINTMENT_DATA,
  type AnalyticsResponse,
  type AppointmentFormData,
  type ModelName,
  type NavPage,
  type PredictionResult,
  type ReminderResult,
  type RiskThresholds,
  type SessionPredictionItem,
} from "./types";

export function App() {
  const [activePage, setActivePage] = useState<NavPage>("predict");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Shared patient/appointment form state so Predict & AI Reminder flow seamlessly
  const [sharedFormData, setSharedFormData] = useState<AppointmentFormData>({
    ...DEFAULT_APPOINTMENT_DATA,
  });
  const [selectedModel, setSelectedModel] = useState<ModelName>("Gradient Boosting");
  const [thresholds, setThresholds] = useState<RiskThresholds>({ low: 30, high: 60 });

  // Analytics state loaded from Python Scikit-learn backend
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState<boolean>(true);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  // Session activity tracking
  const [history, setHistory] = useState<SessionPredictionItem[]>([]);
  const [reminderCount, setReminderCount] = useState<number>(0);

  const loadAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    setAnalyticsError(null);
    try {
      const data = await fetchAnalytics();
      setAnalytics(data);
    } catch (err) {
      setAnalyticsError(
        err instanceof Error ? err.message : "Failed to connect to ML backend."
      );
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handlePredictionComplete = (
    data: AppointmentFormData,
    result: PredictionResult
  ) => {
    const entry: SessionPredictionItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      patientName: data.name,
      appointmentType: data.appointment_type,
      dayOfWeek: data.day_of_week,
      probability: result.probability,
      riskCategory: result.riskCategory,
      modelUsed: result.modelUsed,
      formData: { ...data },
    };
    setHistory((prev) => [entry, ...prev].slice(0, 15));
  };

  const handleSendToReminder = (data: AppointmentFormData) => {
    setSharedFormData({ ...data });
    setActivePage("reminder");
  };

  const handleReminderGenerated = (
    _data: AppointmentFormData,
    _result: ReminderResult
  ) => {
    setReminderCount((c) => c + 1);
  };

  const handleSelectHistoryForReminder = (item: SessionPredictionItem) => {
    setSharedFormData({ ...item.formData });
    setActivePage("reminder");
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#e8f1fb] via-[#f4f8fe] to-[#ebf5f4]">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1 max-w-[1360px] w-full mx-auto px-3 sm:px-5 lg:px-6 py-4 space-y-4">
          <HeaderBanner
            activePage={activePage}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          {activePage === "dashboard" && (
            <DashboardPage
              analytics={analytics}
              history={history}
              reminderCount={reminderCount}
              onNavigate={setActivePage}
              onSelectHistoryForReminder={handleSelectHistoryForReminder}
            />
          )}

          {activePage === "predict" && (
            <PredictPage
              formData={sharedFormData}
              onChangeFormData={setSharedFormData}
              selectedModel={selectedModel}
              onChangeModel={setSelectedModel}
              thresholds={thresholds}
              onChangeThresholds={setThresholds}
              onPredictionComplete={handlePredictionComplete}
              onSendToReminder={handleSendToReminder}
            />
          )}

          {activePage === "reminder" && (
            <ReminderPage
              formData={sharedFormData}
              onChangeFormData={setSharedFormData}
              onReminderGenerated={handleReminderGenerated}
            />
          )}

          {activePage === "analytics" && (
            <AnalyticsPage
              analytics={analytics}
              loading={analyticsLoading}
              error={analyticsError}
              onRetry={loadAnalytics}
            />
          )}

          {activePage === "about" && <AboutPage />}
        </main>
      </div>
    </div>
  );
}

export default App;
