import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getSessionId, trackEventApi } from "@/lib/api";

export const RouteAnalyticsTracker = () => {
  const location = useLocation();

  useEffect(() => {
    trackEventApi({
      session_id: getSessionId(),
      path: `${location.pathname}${location.search}`,
      event_type: "page_view",
      value: null,
    }).catch(() => null);
  }, [location.pathname, location.search]);

  return null;
};
