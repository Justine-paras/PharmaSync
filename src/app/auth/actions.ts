"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function loginAction(prevState: any, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  // Database synchronization on successful login
  if (data.user) {
    try {
      const existingUser = await prisma.user.findUnique({
        where: { id: data.user.id },
      });

      if (!existingUser) {
        // Determine role: if this is the first user in the db, they are OWNER.
        // Otherwise, default to STAFF.
        const userCount = await prisma.user.count();
        const role = userCount === 0 ? "OWNER" : "STAFF";

        await prisma.user.create({
          data: {
            id: data.user.id,
            email: data.user.email || email,
            fullName: data.user.user_metadata?.full_name || null,
            role,
          },
        });
      }
    } catch (dbError) {
      console.error("Database sync warning (can ignore if DB is not configured yet):", dbError);
      // We don't block auth success if the DB isn't configured/connected yet.
    }
  }

  redirect("/dashboard");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function forgotPasswordAction(prevState: any, formData: FormData) {
  const email = formData.get("email") as string;

  if (!email) {
    return { error: "Email is required" };
  }

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true, message: "Password reset link sent to your email" };
}

export async function resetPasswordAction(prevState: any, formData: FormData) {
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!password || !confirmPassword) {
    return { error: "Both password fields are required" };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match" };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect("/dashboard?message=Password updated successfully");
}

export async function registerAction(prevState: any, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = (formData.get("fullName") as string)?.trim();

  if (!email || !password || !fullName) {
    return { error: "All fields are required" };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters" };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // If Supabase auto-confirms or signs in immediately:
  if (data.user && data.session) {
    try {
      const userCount = await prisma.user.count();
      const role = userCount === 0 ? "OWNER" : "STAFF";

      await prisma.user.create({
        data: {
          id: data.user.id,
          email: data.user.email || email,
          fullName: fullName,
          role,
        },
      });
    } catch (dbError) {
      console.error("Database sync warning during registration:", dbError);
    }
    redirect("/dashboard");
  }

  return { 
    success: true, 
    message: "Registration successful! Please check your email for the confirmation link to activate your account, then sign in." 
  };
}
