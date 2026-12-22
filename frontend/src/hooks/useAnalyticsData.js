import { useCallback, useEffect, useState } from "react";
import { getAirlines, getHealth, getNegativeReasons, getStats } from "../services/api.js";

const initialState = {
  stats: null,
  airlines: [],
  negativeReasons: [],
  health: null,
  loading: true,
  error: "",
};

export default function useAnalyticsData() {
  const [data, setData] = useState(initialState);

  const refresh = useCallback(async () => {
    setData((current) => ({ ...current, loading: true, error: "" }));
    try {
      const [stats, airlineResponse, reasonResponse, health] = await Promise.all([
        getStats(),
        getAirlines(),
        getNegativeReasons(),
        getHealth(),
      ]);
      setData({
        stats,
        airlines: airlineResponse.airlines,
        negativeReasons: reasonResponse.reasons,
        health,
        loading: false,
        error: "",
      });
    } catch (error) {
      setData((current) => ({
        ...current,
        loading: false,
        error: error.response?.data?.error || "Analytics are unavailable. Confirm the backend is running.",
      }));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { ...data, refresh };
}
