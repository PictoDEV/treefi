import supabaseAdmin from "@/lib/supabase/admin";
import DashboardClient from "@/components/DashboardClient";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

// Disable page static caching so new donations show instantly
export const revalidate = 0;

function mapUser(dbUser) {
  if (!dbUser) return null;
  return {
    id: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    upiId: dbUser.upi_id,
    upiName: dbUser.upi_name,
    createdAt: dbUser.created_at,
    updatedAt: dbUser.updated_at
  };
}

function mapListing(dbListing) {
  if (!dbListing) return null;
  return {
    id: dbListing.id,
    title: dbListing.title,
    description: dbListing.description,
    type: dbListing.type,
    location: dbListing.location,
    imageUrl: dbListing.image_url,
    fundingGoal: dbListing.funding_goal,
    currentFunding: dbListing.current_funding,
    createdAt: dbListing.created_at,
    updatedAt: dbListing.updated_at,
    facebookUrl: dbListing.facebook_url,
    instagramUrl: dbListing.instagram_url,
    youtubeUrl: dbListing.youtube_url,
    userId: dbListing.user_id
  };
}

function mapContribution(dbContribution) {
  if (!dbContribution) return null;
  return {
    id: dbContribution.id,
    amount: dbContribution.amount,
    donorName: dbContribution.donor_name,
    donorEmail: dbContribution.donor_email,
    transactionRef: dbContribution.transaction_ref,
    status: dbContribution.status,
    createdAt: dbContribution.created_at,
    listingId: dbContribution.listing_id,
    donorId: dbContribution.donor_id,
    listing: mapListing(dbContribution.listings)
  };
}

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user: authUser }, error } = await supabase.auth.getUser();

  if (error || !authUser) {
    redirect('/login');
  }

  const userId = authUser.id;

  // Ensure fundraiser user exists in DB (sync user profile on first dashboard load)
  const { data: dbUser, error: userError } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  let user = mapUser(dbUser);

  if (!user) {
    const { data: newUser, error: createError } = await supabaseAdmin
      .from('users')
      .insert({
        id: userId,
        email: authUser.email,
        name: authUser.user_metadata?.full_name || authUser.email.split('@')[0],
        upi_id: null,
        upi_name: null
      })
      .select()
      .single();

    if (createError) {
      console.error("Error creating user profile in DB:", createError);
    } else {
      user = mapUser(newUser);
    }
  }

  // Fetch all listings managed by this user
  const { data: dbListings, error: listingsError } = await supabaseAdmin
    .from('listings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  const listings = (dbListings || []).map(mapListing);

  // Fetch all donations (all auto-verified, no pending state)
  const { data: dbContributions, error: contribsError } = await supabaseAdmin
    .from('contributions')
    .select('*, listings!inner(*)')
    .eq('listings.user_id', userId)
    .order('created_at', { ascending: false });

  const allContributions = (dbContributions || []).map(mapContribution);

  return (
    <DashboardClient
      user={user}
      listings={listings}
      allContributions={allContributions}
    />
  );
}
