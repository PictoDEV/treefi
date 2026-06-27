import prisma from "@/lib/prisma";
import DashboardClient from "@/components/DashboardClient";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

// Disable page static caching so new donations show instantly
export const revalidate = 0;

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user: authUser }, error } = await supabase.auth.getUser();

  if (error || !authUser) {
    redirect('/login');
  }

  const userId = authUser.id;

  // Ensure fundraiser user exists in Prisma (sync user profile on first dashboard load)
  let user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        id: userId,
        email: authUser.email,
        name: authUser.user_metadata?.full_name || authUser.email.split('@')[0],
        upiId: null,
        upiName: null
      }
    });
  }

  // Fetch all listings managed by this user
  const listings = await prisma.listing.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });

  // Fetch all donations (all auto-verified, no pending state)
  const allContributions = await prisma.contribution.findMany({
    where: { listing: { userId } },
    include: { listing: true },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <DashboardClient
      user={user}
      listings={listings}
      allContributions={allContributions}
    />
  );
}
