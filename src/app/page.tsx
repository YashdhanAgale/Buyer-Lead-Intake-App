import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import BuyerForm from "@/components/BuyerForm";

export default async function Home() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <>
      <BuyerForm />
    </>
  );
}
