import type { ReactElement } from "react";
export function WelcomeResearchExamples(props: {
  inputId?: string;
  readQuestion?: () => string;
  onSelect?: (question: string) => void;
  onExampleEvent?: (properties: {example_id: string; surface: "app_welcome"}) => void;
  className?: string;
  introClassName?: string;
}): ReactElement;
