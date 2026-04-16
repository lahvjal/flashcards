import { supabase } from "@/lib/supabase";
import FlashcardApp from "./components/FlashcardApp";

export const revalidate = 3600;

interface RawEmployee {
  id: string;
  full_name: string;
  preferred_name: string | null;
  job_title: string;
  job_description: string | null;
  profile_photo_url: string | null;
  location: string | null;
  departments: { name: string; color: string } | { name: string; color: string }[] | null;
}

export default async function Home() {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, preferred_name, job_title, job_description, profile_photo_url, location, departments(name, color)"
    )
    .eq("employment_status", "active")
    .order("full_name");

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-500 text-lg font-medium">
            Failed to load team data
          </p>
          <p className="text-gray-400 text-sm mt-1">{error.message}</p>
        </div>
      </div>
    );
  }

  const employees = ((data ?? []) as RawEmployee[]).map((emp) => ({
    ...emp,
    departments: Array.isArray(emp.departments)
      ? emp.departments[0] ?? null
      : emp.departments,
  }));

  return <FlashcardApp employees={employees} />;
}
