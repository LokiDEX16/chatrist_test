import { PageHeader } from "@/components/dashboard/page-header";
import { FlowBuilderForm } from "@/components/automations/flow-form";

export default function NewAutomationPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Create automation"
        description="Define triggers and actions for Instagram/Facebook DM + comment workflows."
      />
      <FlowBuilderForm mode="create" />
    </div>
  );
}
