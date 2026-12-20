import type { Metadata } from "next"

import { Experience } from "@/components/experience/experience"

export const metadata: Metadata = {
  title: "Your health questionnaire · Dognosis",
  description:
    "Three short stages to help us prepare for your Dognosis home sample collection visit.",
}

export default function Page() {
  return <Experience />
}
