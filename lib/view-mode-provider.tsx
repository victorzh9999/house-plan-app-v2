import { createContext, useCallback, useContext, useState } from "react";

type ViewMode = "desktop" | "mobile";

type ViewModeContextValue = {
  viewMode: ViewMode;
  isMobileView: boolean;
  toggleViewMode: () => void;
};

const ViewModeContext = createContext<ViewModeContextValue | null>(null);

export function ViewModeProvider({ children }: { children: React.ReactNode }) {
  const [viewMode, setViewMode] = useState<ViewMode>("desktop");

  const toggleViewMode = useCallback(() => {
    setViewMode((prev) => (prev === "desktop" ? "mobile" : "desktop"));
  }, []);

  return (
    <ViewModeContext.Provider
      value={{ viewMode, isMobileView: viewMode === "mobile", toggleViewMode }}
    >
      {children}
    </ViewModeContext.Provider>
  );
}

export function useViewMode() {
  const ctx = useContext(ViewModeContext);
  if (!ctx) throw new Error("useViewMode must be used within ViewModeProvider");
  return ctx;
}
