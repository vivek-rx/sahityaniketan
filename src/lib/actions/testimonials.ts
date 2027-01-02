"use server";

import { getSetting, setSetting } from "@/lib/actions/settings";
import { requireAdmin } from "@/lib/auth/require-admin";
import { logAction } from "./audit";

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  content: string;
  avatar?: string | null;
  rating?: number;
  badge?: string;
  is_active: boolean;
  created_at: string;
}

const SETTING_KEY = "library_testimonials_list";

export async function getTestimonials(activeOnly = true): Promise<TestimonialItem[]> {
  try {
    const raw = await getSetting(SETTING_KEY);
    if (!Array.isArray(raw)) {
      // Never invent placeholder quotes on the public site when none exist yet.
      return [];
    }

    const list = raw as unknown as TestimonialItem[];
    if (activeOnly) {
      return list.filter((t) => t.is_active);
    }
    return list;
  } catch (error) {
    console.error("Failed to load testimonials:", error);
    return [];
  }
}

export async function createTestimonial(input: {
  name: string;
  role: string;
  content: string;
  avatar?: string | null;
  rating?: number;
  badge?: string;
  is_active?: boolean;
}): Promise<TestimonialItem> {
  await requireAdmin();
  const all = await getTestimonials(false);

  const newItem: TestimonialItem = {
    id: `test-${Date.now()}`,
    name: input.name.trim(),
    role: input.role.trim() || "वाचक",
    content: input.content.trim(),
    avatar: input.avatar?.trim() || null,
    rating: input.rating || 5,
    badge: input.badge?.trim() || "वाचक प्रतिक्रिया",
    is_active: input.is_active ?? true,
    created_at: new Date().toISOString(),
  };

  const updated = [newItem, ...all];
  await setSetting(SETTING_KEY, updated as any, "admin");
  await logAction("create", "testimonial" as any, newItem.id, newItem.name);
  return newItem;
}

export async function updateTestimonial(
  id: string,
  input: Partial<TestimonialItem>
): Promise<TestimonialItem | null> {
  await requireAdmin();
  const all = await getTestimonials(false);
  const index = all.findIndex((t) => t.id === id);
  if (index === -1) return null;

  all[index] = {
    ...all[index],
    ...input,
  };

  await setSetting(SETTING_KEY, all as any, "admin");
  await logAction("update", "testimonial" as any, id, all[index].name);
  return all[index];
}

export async function deleteTestimonial(id: string): Promise<boolean> {
  await requireAdmin();
  const all = await getTestimonials(false);
  const filtered = all.filter((t) => t.id !== id);

  await setSetting(SETTING_KEY, filtered as any, "admin");
  await logAction("delete", "testimonial" as any, id, "Testimonial Deleted");
  return true;
}
