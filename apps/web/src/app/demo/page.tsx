import type { Metadata } from "next";
import { Marketing } from "@/components/marketing/marketing";

export const metadata: Metadata = { title: "QueueNova | Interactive Demo" };

export default function Page() {
  return <Marketing view="demo" />;
}
