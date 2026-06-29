'use server';

import prisma from '@/lib/prisma';
import path from 'path';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

// Action to create a new green space listing
export async function createListing(formData) {
  try {
    const title = formData.get('title');
    const description = formData.get('description');
    const type = formData.get('type');
    const location = formData.get('location');
    const fundingGoalStr = formData.get('fundingGoal');
    const imageFile = formData.get('image');
    const facebookUrl = formData.get('facebookUrl') || null;
    const instagramUrl = formData.get('instagramUrl') || null;
    const youtubeUrl = formData.get('youtubeUrl') || null;

    if (!title || !description || !type || !location || !fundingGoalStr) {
      throw new Error("All fields are required.");
    }

    // Get real user session from Supabase Client
    const supabase = await createClient();
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
    if (authError || !authUser) {
      throw new Error("You must be logged in to create a listing.");
    }

    const userId = authUser.id;

    // Ensure user exists in our Prisma User table (Profile Sync)
    let dbUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: {
          id: userId,
          email: authUser.email,
          name: authUser.user_metadata?.full_name || authUser.email.split('@')[0],
          upiId: null,
          upiName: null
        }
      });
    }

    const fundingGoal = parseFloat(fundingGoalStr);
    if (isNaN(fundingGoal) || fundingGoal <= 0) {
      throw new Error("Funding goal must be a valid positive number.");
    }

    let imageUrl = null;

    // Handle image file upload to Supabase Storage
    if (imageFile && imageFile.size > 0 && typeof imageFile.arrayBuffer === 'function') {
      const fileExt = path.extname(imageFile.name) || '.jpg';
      const uniqueFileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}${fileExt}`;

      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('listings')
        .upload(uniqueFileName, buffer, {
          contentType: imageFile.type || 'image/jpeg',
          upsert: false
        });

      if (uploadError) {
        console.error("Supabase Storage upload failed:", uploadError);
        throw new Error(`Failed to upload image: ${uploadError.message}. Make sure you have created a public bucket named 'listings' in your Supabase dashboard.`);
      }

      const { data: { publicUrl } } = supabase.storage
        .from('listings')
        .getPublicUrl(uniqueFileName);

      imageUrl = publicUrl;
    } else {
      // Fall back to a type-matched Unsplash image
      const typeImages = {
        FARM: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=800",
        GARDEN: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=80&w=800",
        NURSERY: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=800",
        PARK: "https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=800"
      };
      imageUrl = typeImages[type] || typeImages.GARDEN;
    }

    const newListing = await prisma.listing.create({
      data: {
        title,
        description,
        type,
        location,
        imageUrl,
        fundingGoal,
        currentFunding: 0,
        userId,
        facebookUrl,
        instagramUrl,
        youtubeUrl
      }
    });

    revalidatePath('/');
    return { success: true, listingId: newListing.id };
  } catch (error) {
    console.error("Failed to create listing:", error);
    return { success: false, error: error.message };
  }
}

// Action to submit a contribution.
export async function submitContribution(data) {
  try {
    const { listingId, amountStr, donorName, donorEmail, transactionRef } = data;

    if (!listingId || !amountStr || !donorName || !transactionRef) {
      throw new Error("Required fields are missing.");
    }

    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
      throw new Error("Donation amount must be a positive number.");
    }

    // Step 1: Create contribution as VERIFIED immediately
    await prisma.contribution.create({
      data: {
        amount,
        donorName,
        donorEmail: donorEmail || null,
        transactionRef,
        status: "VERIFIED",  // Auto-verified — no approval step needed
        listingId
      }
    });

    // Step 2: Immediately increment listing's current funding
    await prisma.listing.update({
      where: { id: listingId },
      data: {
        currentFunding: {
          increment: amount
        }
      }
    });

    revalidatePath(`/listings/${listingId}`);
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error("Failed to submit contribution:", error);
    return { success: false, error: error.message };
  }
}

// Action to update Fundraiser VPA / UPI settings
export async function updateUpiSettings(formData) {
  try {
    const upiId = formData.get('upiId');
    const upiName = formData.get('upiName');

    if (!upiId || !upiName) {
      throw new Error("UPI ID and Display Name are required.");
    }

    if (!upiId.includes('@')) {
      throw new Error("Invalid UPI VPA format (must contain '@', e.g. name@okaxis).");
    }

    // Get real user session from Supabase Client
    const supabase = await createClient();
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
    if (authError || !authUser) {
      throw new Error("You must be logged in to update settings.");
    }

    const userId = authUser.id;

    // Upsert UPI profile settings
    await prisma.user.upsert({
      where: { id: userId },
      update: { upiId, upiName },
      create: {
        id: userId,
        email: authUser.email,
        name: authUser.user_metadata?.full_name || authUser.email.split('@')[0],
        upiId,
        upiName
      }
    });

    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error("Failed to update UPI settings:", error);
    return { success: false, error: error.message };
  }
}
