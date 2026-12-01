import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <div className="rise-in mx-auto max-w-2xl px-4 pt-16">
      <Reveal><h1 className="heading-reveal text-3xl font-bold">Privacy notice</h1></Reveal>
      <Reveal className="mt-4"><p className="t-slide text-muted">
        If you use the contact form, the name, email address, subject and message you enter are sent to the site owner by email
        solely to respond to you. Messages are not stored in a database by this website. Questions you type into the assistant are
        sent to the server to generate an answer and are not stored by this website; if an AI provider is configured, the question
        is sent to that provider. Contact the site owner to request deletion of any email correspondence.
      </p></Reveal>
    </div>
  );
}
