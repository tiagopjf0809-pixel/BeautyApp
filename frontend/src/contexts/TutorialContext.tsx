import React, { createContext, useContext, useState, useCallback } from "react";
import { api } from "../api";

export type TutorialStep = {
  screen: string;
  narration_intent: string;
  highlight_target: string;
};

type TutorialContextValue = {
  isActive: boolean;
  currentStep: TutorialStep | null;
  currentStepIndex: number;
  totalSteps: number;
  sessionToken: string | null;
  startTour: () => Promise<void>;
  nextStep: () => void;
  endTour: () => void;
  handleAgentEvent: (event: any) => void;
};

const TutorialContext = createContext<TutorialContextValue>({
  isActive: false,
  currentStep: null,
  currentStepIndex: 0,
  totalSteps: 0,
  sessionToken: null,
  startTour: async () => {},
  nextStep: () => {},
  endTour: () => {},
  handleAgentEvent: () => {},
});

export function TutorialProvider({ children }: { children: React.ReactNode }) {
  const [isActive, setIsActive] = useState(false);
  const [steps, setSteps] = useState<TutorialStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  const startTour = useCallback(async () => {
    try {
      const res = await api.post("/api/tutorial/session");
      const data = res.data;
      setSessionToken(data.token ?? null);
      setSteps(data.steps ?? []);
      setCurrentStepIndex(0);
      setIsActive(true);
    } catch {
      // If session fails, start with empty — UI will show error
      setIsActive(true);
    }
  }, []);

  const nextStep = useCallback(() => {
    setCurrentStepIndex((prev) => {
      const next = prev + 1;
      if (next >= steps.length) {
        setIsActive(false);
        return prev;
      }
      return next;
    });
  }, [steps.length]);

  const endTour = useCallback(() => {
    setIsActive(false);
    setCurrentStepIndex(0);
    setSteps([]);
    setSessionToken(null);
  }, []);

  // Parses Parloa agent events: {action: "highlight", target: string}
  const handleAgentEvent = useCallback((event: any) => {
    if (!event || event.action !== "highlight") return;
    const target: string = event.target ?? "";
    const idx = steps.findIndex((s) => s.highlight_target === target);
    if (idx !== -1) {
      setCurrentStepIndex(idx);
    } else {
      // Unknown target — just advance
      nextStep();
    }
  }, [steps, nextStep]);

  const currentStep = isActive && steps.length > 0 ? (steps[currentStepIndex] ?? null) : null;

  return (
    <TutorialContext.Provider
      value={{
        isActive,
        currentStep,
        currentStepIndex,
        totalSteps: steps.length,
        sessionToken,
        startTour,
        nextStep,
        endTour,
        handleAgentEvent,
      }}
    >
      {children}
    </TutorialContext.Provider>
  );
}

export function useTutorial() {
  return useContext(TutorialContext);
}
