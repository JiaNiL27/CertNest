import { Suspense } from "react";
import { connection } from "next/server";
import { CertificateForm } from "@/components/certnest/certificate-form";
import { FormSkeleton } from "@/components/certnest/skeletons";
import { isAiEnabled } from "@/lib/ai/config";

export const metadata = { title: "Add certificate · CertNest" };

async function NewForm() {
  // Read the AI setting per request, not once at build time.
  await connection();
  return <CertificateForm aiEnabled={isAiEnabled()} />;
}

export default function NewCertificatePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
      <h1 className="text-3xl font-semibold">Add a certificate</h1>
      <Suspense fallback={<FormSkeleton />}>
        <NewForm />
      </Suspense>
    </main>
  );
}
