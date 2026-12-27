"use client";

import CacheDashboard from "./_components/cache_dashboard";
import useAuthorized from "@/app/(dashboard)/hooks/useAuthorized";

export default function Caching() {
  const { accessToken, userRole, userId, token } = useAuthorized();
  return <CacheDashboard userID={userId} userRole={userRole} token={token} accessToken={accessToken} />;
}
