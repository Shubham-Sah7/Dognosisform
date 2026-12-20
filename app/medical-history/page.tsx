import { redirect } from "next/navigation"

/* The questionnaire now lives in one guided experience at the home page. */
export default function Page() {
  redirect("/")
}
