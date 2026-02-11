import { ComponentType } from "react";
import { SectionType } from "@/lib/schemas";

// Each registered section component receives its typed props
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SectionComponent = ComponentType<{ props: any; id: string }>;

const registry = new Map<SectionType, SectionComponent>();

export function registerSection(type: SectionType, component: SectionComponent) {
  registry.set(type, component);
}

export function getSection(type: string): SectionComponent | undefined {
  return registry.get(type as SectionType);
}

export function getAllRegisteredTypes(): SectionType[] {
  return Array.from(registry.keys());
}

export default registry;
