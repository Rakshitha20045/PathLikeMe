import { cookies } from "next/headers";
import { getProfile, getStoryCount } from "./actions";
import ProfileClient from "./ProfileClient";

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const email = cookieStore.get("userEmail")?.value || "";

  const profile = email ? await getProfile(email) : null;
  const storyCount = email ? await getStoryCount(email) : 0;

  return (
    <ProfileClient
      profile={profile}
      storyCount={storyCount}
      email={email}
    />
  );
}