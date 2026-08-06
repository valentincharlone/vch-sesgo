import { SignIn } from "@clerk/nextjs";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function SignInPage() {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-[1280px] flex-1 items-center justify-center px-6 py-12">
        <SignIn />
      </main>

      <SiteFooter />
    </div>
  );
}
