import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OtpVerificationForm } from "@/components/otp-verification-form";

export default async function VerifyPage() {
  const supabase = await createClient();

  // Check if user is already logged in
  const { data, error } = await supabase.auth.getClaims();
  if (data?.claims) {
    // Check if user is admin
    const { data: adminCheck, error: adminError } = await supabase
      .from('users')
      .select('is_admin')
      .eq('phone', "+" + data.claims.phone)
      .single();

    if (!adminError && adminCheck?.is_admin) {
      redirect("/dashboard");
    }
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <OtpVerificationForm />
      </div>
    </div>
  );
} 