import { AnimatePresence } from "framer-motion";
import { MapPinned, PackageSearch } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import EmptyState from "../components/EmptyState";
import FoodCard from "../components/FoodCard";
import MapView from "../components/MapView";
import PageShell from "../components/PageShell";
import { useAppContext } from "../context/AppContext";
import { buildMapsUrl, calculateDistanceInKm, isUrgentFood } from "../utils/food";

const filters = [
  { key: "all", label: "All available" },
  { key: "nearby", label: "Within 10 km" },
  { key: "urgent", label: "Urgent" },
];

export default function PickupPage({ navigate }) {
  const {
    foods,
    loadingState,
    requestFood,
    refreshFoods,
    refreshMyRequests,
    selectedFoodId,
    setSelectedFoodId,
    userLocation,
    locate,
  } = useAppContext();
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    Promise.all([refreshFoods(), refreshMyRequests()]).catch(() => {});
  }, [refreshFoods, refreshMyRequests]);

  const availableFoods = useMemo(() => {
    const base = foods.filter((food) => food.status === "available" && Date.parse(food.expiry_time)>Date.now());

    return base.filter((food) => {
      if (activeFilter === "nearby") {
        const distance = calculateDistanceInKm(userLocation, food.location);
        return distance !== null && distance <= 10;
      }

      if (activeFilter === "urgent") {
        return isUrgentFood(food);
      }

      return true;
    });
  }, [activeFilter, foods, userLocation]);

  return (
    <PageShell
      eyebrow="Pickup"
      title="Food ready for pickup"
      description="Choose an offer you can collect before its deadline."
    >
      <section className="mb-8 flex flex-wrap gap-3">
        {filters.map((filter) => (
          <button
            key={filter.key}
            type="button"
            onClick={() => { if (filter.key === "nearby" && !userLocation) locate(); setActiveFilter(filter.key); }}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeFilter === filter.key
                ? "bg-emerald-800 hover:bg-emerald-900 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-teal-200 hover:text-teal-700"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div>
          {availableFoods.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No food available"
              description="Nothing matches the current pickup filter. Try switching filters or wait for the next live donation."
              action={
                <button
                  type="button"
                  onClick={() => navigate("/discover")}
                  className="rounded-full bg-emerald-800 hover:bg-emerald-900 px-6 py-3 text-sm font-semibold text-white shadow-sm"
                >
                  Back to discover
                </button>
              }
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              <AnimatePresence>
                {availableFoods.map((food) => (
                  <FoodCard
                    key={food.id}
                    item={food}
                    onSelect={setSelectedFoodId}
                    selected={selectedFoodId === food.id}
                    userLocation={userLocation}
                    primaryAction={{
                      label: "Request Pickup",
                      loading: loadingState.requestFood === food.id,
                      onClick: async (item) => {
                        try {
                          await requestFood(item.id);
                        } catch {
                          // Toasts are handled in context.
                        }
                      },
                    }}
                    secondaryAction={{
                      label: "Open in Maps",
                      onClick: (item) => window.open(buildMapsUrl(item), "_blank", "noopener,noreferrer"),
                    }}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <MapView
            foods={availableFoods}
            onSelectFood={setSelectedFoodId}
            onRequestFood={requestFood}
            requestLoadingId={loadingState.requestFood}
            selectedFoodId={selectedFoodId}
            userLocation={userLocation}
          />
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-teal-50 p-3 text-teal-700">
                <MapPinned className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Pickup workflow</h2>
                <p className="text-sm text-slate-600">Available -&gt; Requested -&gt; Picked</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Open My requests after reserving a pickup. Confirm collection only after the handoff.
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
