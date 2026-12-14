import { PageHeader } from "@/components/dashboard/ui";
import { ProfileForm } from "@/components/profile/profile-form";

export const metadata = { title: "Profile Settings | TwinScent" };

export default function Page() {
  return (
    <>
      <PageHeader title="Profile settings" description="Update your name and profile image." />
      <ProfileForm />
    </>
  );
}
