"use client";

import { useMemo, useState } from "react";
import { CALCULATOR_ITEMS, type CalcItem } from "../calculator-data";
import { formatPrice, priceNumber } from "../price";

type MilkId = "default" | "2pct" | "nonfat" | "whole" | "almond" | "coconut" | "oat" | "soy" | "protein" | "none";
type RoastId = "default" | "signature" | "blonde" | "decaf";
type WhipId = "default" | "no-whip" | "add-whip";
type FoamId = "none" | "vsccf" | "choc-foam" | "nondairy-foam" | "protein-foam";
type DrizzleId = "none" | "regular" | "extra";

type TrayEntry = {
  id: string;
  name: string;
  sizeLabel: string;
  summary: string;
  calories: number;
  sugar: number;
  protein: number;
  caffeine: number;
  price: number | null;
  qty: number;
};

const MILKS: { id: MilkId; label: string; fullDelta: { cal: number; sugar: number; protein: number }; splashDelta: { cal: number; sugar: number; protein: number } }[] = [
  { id: "default", label: "Default Recipe Milk", fullDelta: { cal: 0, sugar: 0, protein: 0 }, splashDelta: { cal: 0, sugar: 0, protein: 0 } },
  { id: "2pct", label: "2% Milk", fullDelta: { cal: 0, sugar: 0, protein: 0 }, splashDelta: { cal: 30, sugar: 3, protein: 2 } },
  { id: "nonfat", label: "Nonfat (Skim) Milk", fullDelta: { cal: -60, sugar: 0, protein: 0 }, splashDelta: { cal: 20, sugar: 3, protein: 2 } },
  { id: "whole", label: "Whole Milk", fullDelta: { cal: 30, sugar: 0, protein: 0 }, splashDelta: { cal: 38, sugar: 3, protein: 2 } },
  { id: "almond", label: "Almondmilk", fullDelta: { cal: -100, sugar: -10, protein: -10 }, splashDelta: { cal: 15, sugar: 1, protein: 0 } },
  { id: "coconut", label: "Coconutmilk", fullDelta: { cal: -70, sugar: -7, protein: -10 }, splashDelta: { cal: 22, sugar: 2, protein: 0 } },
  { id: "oat", label: "Oatmilk", fullDelta: { cal: -10, sugar: -8, protein: -8 }, splashDelta: { cal: 35, sugar: 2, protein: 1 } },
  { id: "soy", label: "Soymilk", fullDelta: { cal: 0, sugar: 2, protein: -1 }, splashDelta: { cal: 32, sugar: 2, protein: 2 } },
  { id: "protein", label: "Protein Milk (2% + Whey)", fullDelta: { cal: 75, sugar: 0, protein: 14 }, splashDelta: { cal: 45, sugar: 3, protein: 5 } },
  { id: "none", label: "No Milk / Black", fullDelta: { cal: -150, sugar: -15, protein: -10 }, splashDelta: { cal: 0, sugar: 0, protein: 0 } },
];

const FOAMS: { id: FoamId; label: string; cal: number; sugar: number; protein: number; price: number }[] = [
  { id: "none", label: "No Cold Foam", cal: 0, sugar: 0, protein: 0, price: 0 },
  { id: "vsccf", label: "Vanilla Sweet Cream Cold Foam", cal: 120, sugar: 12, protein: 2, price: 1.25 },
  { id: "choc-foam", label: "Chocolate / Salted Caramel Foam", cal: 130, sugar: 13, protein: 2, price: 1.25 },
  { id: "nondairy-foam", label: "Nondairy Sweet Cream Foam", cal: 100, sugar: 10, protein: 0, price: 1.25 },
  { id: "protein-foam", label: "Protein Cold Foam", cal: 185, sugar: 11, protein: 16, price: 1.5 },
];

const SYRUPS = [
  { key: "clear", label: "Clear Syrup (Vanilla, Caramel, Brown Sugar)", cal: 20, sugar: 5, caff: 0, price: 0.8 },
  { key: "sf", label: "Sugar-Free Vanilla / Caramel", cal: 0, sugar: 0, caff: 0, price: 0.8 },
  { key: "mocha", label: "Mocha Sauce", cal: 25, sugar: 5, caff: 5.5, price: 0.8 },
  { key: "whiteMocha", label: "White Chocolate Mocha Sauce", cal: 60, sugar: 11, caff: 0, price: 0.8 },
  { key: "seasonal", label: "Pumpkin / Chai Concentrate", cal: 35, sugar: 8, caff: 0, price: 0.8 },
] as const;

type SyrupCounts = Record<(typeof SYRUPS)[number]["key"], number>;
const ZERO_SYRUPS: SyrupCounts = { clear: 0, sf: 0, mocha: 0, whiteMocha: 0, seasonal: 0 };

function sizeFactor(sizeName: string): number {
  const s = sizeName.toLowerCase();
  if (s.startsWith("short") || s.startsWith("kids")) return 0.5;
  if (s.startsWith("tall")) return 0.75;
  if (s.startsWith("venti")) return s.includes("24") || s.includes("iced") ? 1.4 : 1.25;
  if (s.startsWith("trenta")) return 1.75;
  return 1;
}

const DEFAULT_ITEM = CALCULATOR_ITEMS.find((i) => i.name === "Caffè Latte") ?? CALCULATOR_ITEMS[0]!;

export function NutritionCalculatorClient() {
  const [kindFilter, setKindFilter] = useState<"all" | "drink" | "food">("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedName, setSelectedName] = useState(DEFAULT_ITEM.name);

  const item: CalcItem = useMemo(
    () => CALCULATOR_ITEMS.find((i) => i.name === selectedName) ?? DEFAULT_ITEM,
    [selectedName],
  );

  const defaultSizeIdx = useMemo(() => {
    const g = item.sizes.findIndex((s) => /^grande/i.test(s.size));
    return g >= 0 ? g : 0;
  }, [item]);

  const [sizeIdx, setSizeIdx] = useState(defaultSizeIdx);
  const [milk, setMilk] = useState<MilkId>("default");
  const [roast, setRoast] = useState<RoastId>("default");
  const [shotDelta, setShotDelta] = useState(0);
  const [defaultPumpDelta, setDefaultPumpDelta] = useState(0);
  const [syrups, setSyrups] = useState<SyrupCounts>(ZERO_SYRUPS);
  const [whip, setWhip] = useState<WhipId>("default");
  const [foam, setFoam] = useState<FoamId>("none");
  const [drizzle, setDrizzle] = useState<DrizzleId>("none");
  const [foodQty, setFoodQty] = useState(1);
  const [copied, setCopied] = useState(false);
  const [tray, setTray] = useState<TrayEntry[]>([]);

  const selectItem = (next: CalcItem) => {
    setSelectedName(next.name);
    const g = next.sizes.findIndex((s) => /^grande/i.test(s.size));
    setSizeIdx(g >= 0 ? g : 0);
    setMilk("default");
    setRoast("default");
    setShotDelta(0);
    setDefaultPumpDelta(0);
    setSyrups(ZERO_SYRUPS);
    setWhip("default");
    setFoam("none");
    setDrizzle("none");
    setFoodQty(1);
  };

  const applyPreset = (preset: "low-cal" | "high-protein" | "keto" | "sf-mocha") => {
    if (preset === "low-cal") {
      const target = CALCULATOR_ITEMS.find((i) => i.name === "Caffè Latte") ?? DEFAULT_ITEM;
      selectItem(target);
      setMilk("almond");
      setSyrups({ ...ZERO_SYRUPS, sf: 2 });
    } else if (preset === "high-protein") {
      const target = CALCULATOR_ITEMS.find((i) => i.name === "Caffè Latte") ?? DEFAULT_ITEM;
      selectItem(target);
      setMilk("protein");
      setFoam("protein-foam");
      setShotDelta(1);
    } else if (preset === "keto") {
      const target = CALCULATOR_ITEMS.find((i) => i.name === "Cold Brew") ?? DEFAULT_ITEM;
      selectItem(target);
      setMilk("whole");
      setSyrups({ ...ZERO_SYRUPS, sf: 2 });
    } else {
      const target = CALCULATOR_ITEMS.find((i) => i.name === "Caffè Mocha") ?? DEFAULT_ITEM;
      selectItem(target);
      setMilk("nonfat");
      setWhip("no-whip");
      setDefaultPumpDelta(-2);
      setSyrups({ ...ZERO_SYRUPS, sf: 2 });
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const it of CALCULATOR_ITEMS) {
      if (kindFilter === "all" || it.kind === kindFilter) set.add(it.category);
    }
    return [...set].sort();
  }, [kindFilter]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CALCULATOR_ITEMS.filter((it) => {
      if (kindFilter !== "all" && it.kind !== kindFilter) return false;
      if (categoryFilter !== "all" && it.category !== categoryFilter) return false;
      if (q && !it.name.toLowerCase().includes(q) && !it.category.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [kindFilter, categoryFilter, query]);

  const activeSize = item.sizes[sizeIdx] ?? item.sizes[0];
  const scale = item.kind === "drink" && activeSize ? sizeFactor(`${activeSize.size} ${activeSize.serving ?? ""}`) : 1;

  // Compute baseline (selected size, uncustomized) and customized totals
  const calc = useMemo(() => {
    const qty = item.kind === "food" ? foodQty : 1;
    const baseCal = Math.round(item.calories * scale) * qty;
    const baseSugar = item.sugar !== undefined ? Math.round(item.sugar * scale) * qty : 0;
    const baseProtein = item.protein !== undefined ? Math.round(item.protein * scale) * qty : 0;
    const baseCaff = item.caffeine !== undefined ? Math.round(item.caffeine * scale) * qty : 0;
    const basePrice = activeSize ? priceNumber(activeSize.price) : null;

    if (item.kind === "food") {
      return {
        isModified: qty !== 1,
        baseCal,
        baseSugar,
        baseProtein,
        baseCaff,
        cal: baseCal,
        sugar: baseSugar,
        protein: baseProtein,
        caffeine: baseCaff,
        price: basePrice !== null ? basePrice * qty : null,
        dairyAlert: false,
      };
    }

    const milkObj = MILKS.find((m) => m.id === milk) ?? MILKS[0]!;
    const milkDelta = item.milkProfile === "full" ? milkObj.fullDelta : milkObj.splashDelta;
    const milkScale = item.milkProfile === "full" ? scale : 1;

    let dCal = Math.round(milkDelta.cal * milkScale);
    let dSugar = Math.round(milkDelta.sugar * milkScale);
    let dProtein = Math.round(milkDelta.protein * milkScale);
    let dCaff = 0;
    let dPrice = 0;

    // Default pumps delta (~25 cal / ~5g sugar average per pump)
    dCal += defaultPumpDelta * 25;
    dSugar += defaultPumpDelta * 5;

    // Added syrups & sauces (only unique non-included flavors add an estimated $0.80 surcharge)
    let addedFlavorCharge = false;
    for (const s of SYRUPS) {
      const cnt = syrups[s.key];
      if (cnt > 0) {
        dCal += cnt * s.cal;
        dSugar += cnt * s.sugar;
        dCaff += Math.round(cnt * s.caff);
        addedFlavorCharge = true;
      }
    }
    if (addedFlavorCharge) dPrice += 0.8;

    // Espresso shots & roast swap
    if (roast === "blonde" && baseCaff > 0) dCaff += 20;
    if (roast === "decaf" && baseCaff > 0) dCaff -= Math.round(baseCaff * 0.85);
    const shotCaff = roast === "blonde" ? 85 : roast === "decaf" ? 15 : 75;
    dCal += shotDelta * 5;
    dCaff += shotDelta * shotCaff;
    if (shotDelta > 0) dPrice += shotDelta * 1.25;

    // Whipped cream
    if (whip === "no-whip" && item.hasWhipDefault) {
      dCal -= 90;
      dSugar -= 2;
    } else if (whip === "add-whip" && !item.hasWhipDefault) {
      dCal += 90;
      dSugar += 2;
    }

    // Cold foam
    const foamObj = FOAMS.find((f) => f.id === foam) ?? FOAMS[0]!;
    dCal += foamObj.cal;
    dSugar += foamObj.sugar;
    dProtein += foamObj.protein;
    dPrice += foamObj.price;

    // Drizzle
    if (drizzle === "regular") {
      dCal += 15;
      dSugar += 2;
      dPrice += 0.5;
    } else if (drizzle === "extra") {
      dCal += 30;
      dSugar += 4;
      dPrice += 0.5;
    }

    const isModified =
      scale !== 1 ||
      milk !== "default" ||
      roast !== "default" ||
      shotDelta !== 0 ||
      defaultPumpDelta !== 0 ||
      Object.values(syrups).some((v) => v > 0) ||
      whip !== "default" ||
      foam !== "none" ||
      drizzle !== "none";

    const hasDairyTopping = (item.hasWhipDefault && whip !== "no-whip") || whip === "add-whip" || (foam !== "none" && foam !== "nondairy-foam");
    const isPlantMilk = ["almond", "coconut", "oat", "soy", "none"].includes(milk);

    return {
      isModified,
      baseCal,
      baseSugar,
      baseProtein,
      baseCaff,
      cal: Math.max(0, baseCal + dCal),
      sugar: Math.max(0, baseSugar + dSugar),
      protein: Math.max(0, baseProtein + dProtein),
      caffeine: Math.max(0, baseCaff + dCaff),
      price: basePrice !== null ? basePrice + dPrice : null,
      dairyAlert: isPlantMilk && hasDairyTopping,
    };
  }, [item, scale, activeSize, milk, roast, shotDelta, defaultPumpDelta, syrups, whip, foam, drizzle, foodQty]);

  const orderScript = useMemo(() => {
    if (item.kind === "food") return `${foodQty > 1 ? `${foodQty}× ` : ""}${item.name}`;
    const parts = [`${activeSize?.size ?? "Grande"} ${item.name}`];
    if (milk !== "default") parts.push(MILKS.find((m) => m.id === milk)?.label ?? milk);
    if (roast !== "default") parts.push(`${roast} espresso`);
    if (shotDelta > 0) parts.push(`+${shotDelta} extra shot${shotDelta > 1 ? "s" : ""}`);
    if (shotDelta < 0) parts.push(`${shotDelta} fewer shot${shotDelta < -1 ? "s" : ""}`);
    if (defaultPumpDelta < 0) parts.push(`${Math.abs(defaultPumpDelta)} fewer default syrup pumps`);
    if (defaultPumpDelta > 0) parts.push(`+${defaultPumpDelta} extra default syrup pumps`);
    for (const s of SYRUPS) {
      const cnt = syrups[s.key];
      if (cnt > 0) parts.push(`${cnt} pump${cnt > 1 ? "s" : ""} ${s.label.split(" (")[0]}`);
    }
    if (whip === "no-whip") parts.push("no whipped cream");
    if (whip === "add-whip") parts.push("add whipped cream");
    if (foam !== "none") parts.push(FOAMS.find((f) => f.id === foam)?.label ?? foam);
    if (drizzle !== "none") parts.push(`${drizzle} caramel/mocha drizzle`);
    return parts.join(", ");
  }, [item, foodQty, activeSize, milk, roast, shotDelta, defaultPumpDelta, syrups, whip, foam, drizzle]);

  const tilde = calc.isModified ? "~" : "";

  const addToTray = () => {
    const entry: TrayEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: item.name,
      sizeLabel: item.kind === "food" ? `${foodQty}×` : activeSize?.size ?? "Grande",
      summary: orderScript,
      calories: calc.cal,
      sugar: calc.sugar,
      protein: calc.protein,
      caffeine: calc.caffeine,
      price: calc.price,
      qty: 1,
    };
    setTray((prev) => [...prev, entry]);
  };

  const trayTotals = useMemo(() => {
    return tray.reduce(
      (acc, t) => ({
        cal: acc.cal + t.calories * t.qty,
        sugar: acc.sugar + t.sugar * t.qty,
        protein: acc.protein + t.protein * t.qty,
        caffeine: acc.caffeine + t.caffeine * t.qty,
        price: acc.price + (t.price ?? 0) * t.qty,
      }),
      { cal: 0, sugar: 0, protein: 0, caffeine: 0, price: 0 },
    );
  }, [tray]);

  const copyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderScript);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore clipboard deny */
    }
  };

  const pct = (val: number, max: number) => Math.min(100, Math.round((val / max) * 100));

  return (
    <div className="space-y-8">
      {/* Quick Presets Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-secondary">Quick builds:</span>
        <button type="button" onClick={() => applyPreset("low-cal")} className="rounded-full border border-line bg-surface-lowest px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-surface-low">
          Low-Cal Almond Latte (~90 cal)
        </button>
        <button type="button" onClick={() => applyPreset("high-protein")} className="rounded-full border border-line bg-surface-lowest px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-surface-low">
          High-Protein Latte (~450 cal / ~43g)
        </button>
        <button type="button" onClick={() => applyPreset("keto")} className="rounded-full border border-line bg-surface-lowest px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-surface-low">
          Low-Carb Cold Brew (~43 cal)
        </button>
        <button type="button" onClick={() => applyPreset("sf-mocha")} className="rounded-full border border-line bg-surface-lowest px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-surface-low">
          Light Mocha (~170 cal)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Item Picker & Customizer */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Pick Base Drink or Food */}
          <div className="rounded-2xl border border-line bg-surface-lowest p-5 shadow-md">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="t-h3 font-bold text-fg">1. Choose Base Item ({CALCULATOR_ITEMS.length} Menu Items)</h3>
              <div className="flex rounded-lg bg-surface-low p-1 text-xs font-semibold">
                {(["all", "drink", "food"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setKindFilter(k);
                      setCategoryFilter("all");
                    }}
                    className={`rounded-md px-3 py-1 capitalize transition ${kindFilter === k ? "bg-primary text-on-primary" : "text-muted hover:text-fg"}`}
                  >
                    {k === "all" ? "All" : `${k}s`}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any drink or food item…"
                className="rounded-xl border border-line bg-surface-low px-3.5 py-2.5 text-sm text-fg outline-none focus:border-primary"
              />
              <select
                aria-label="Filter by menu category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-xl border border-line bg-surface-low px-3.5 py-2.5 text-sm text-fg outline-none focus:border-primary"
              >
                <option value="all">All Categories ({filteredItems.length})</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {filteredItems.slice(0, 80).map((it) => {
                const active = it.name === item.name;
                return (
                  <button
                    key={it.name}
                    type="button"
                    onClick={() => selectItem(it)}
                    className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                      active ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-line bg-surface-low/60 hover:bg-surface-low"
                    }`}
                  >
                    {it.image && (
                      // eslint-disable-next-line @next/next/no-img-element -- calculator picker thumbnail
                      <img src={it.image} alt="" width={44} height={44} loading="lazy" decoding="async" className="h-11 w-11 shrink-0 rounded-lg bg-surface-lowest object-contain" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-bold text-fg">{it.name}</span>
                      <span className="block text-[11px] text-muted">
                        {it.calories} cal {it.caffeine ? `· ${it.caffeine}mg` : ""} · {it.category}
                      </span>
                    </span>
                  </button>
                );
              })}
              {filteredItems.length === 0 && <p className="col-span-2 py-4 text-center text-sm text-muted">No items matched your search.</p>}
            </div>
          </div>

          {/* 2. Size / Quantity */}
          <div className="rounded-2xl border border-line bg-surface-lowest p-5 shadow-md">
            <h3 className="t-h3 mb-3 font-bold text-fg">{item.kind === "drink" ? "2. Select Cup Size" : "2. Portion Quantity"}</h3>
            {item.kind === "drink" ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {item.sizes.map((s, idx) => (
                  <button
                    key={s.size}
                    type="button"
                    onClick={() => setSizeIdx(idx)}
                    className={`rounded-xl border p-3 text-left transition ${
                      idx === sizeIdx ? "border-primary bg-primary text-on-primary shadow-sm" : "border-line bg-surface-low text-fg hover:bg-surface-mid"
                    }`}
                  >
                    <span className="block text-xs font-bold">{s.size}</span>
                    {s.serving && <span className={`block text-[11px] ${idx === sizeIdx ? "opacity-85" : "text-muted"}`}>{s.serving}</span>}
                    <span className={`tabular mt-1 block text-xs font-bold ${idx === sizeIdx ? "text-on-primary" : "text-primary"}`}>{s.price}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setFoodQty((q) => Math.max(1, q - 1))} className="h-10 w-10 rounded-xl border border-line bg-surface-low text-lg font-bold">
                  -
                </button>
                <span className="tabular text-base font-bold text-fg">{foodQty} serving{foodQty > 1 ? "s" : ""}</span>
                <button type="button" onClick={() => setFoodQty((q) => Math.min(6, q + 1))} className="h-10 w-10 rounded-xl border border-line bg-surface-low text-lg font-bold">
                  +
                </button>
              </div>
            )}
          </div>

          {/* 3. Drink Customizations */}
          {item.kind === "drink" && (
            <div className="space-y-5 rounded-2xl border border-line bg-surface-lowest p-5 shadow-md">
              <div className="flex items-center justify-between">
                <h3 className="t-h3 font-bold text-fg">3. Customize Milk, Syrups, Espresso &amp; Toppings</h3>
                <button type="button" onClick={() => selectItem(item)} className="text-xs font-semibold text-primary hover:underline">
                  Reset edits
                </button>
              </div>

              {/* Milk swap */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-secondary">
                  Milk Selection ({item.milkProfile === "full" ? "Full cup milk" : "Splash / Add-in"})
                </label>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {MILKS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMilk(m.id)}
                      className={`rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition ${
                        milk === m.id ? "border-primary bg-primary text-on-primary" : "border-line bg-surface-low text-fg hover:bg-surface-mid"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Espresso & default pumps */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary">Espresso Roast &amp; Extra Shots</label>
                  <div className="mb-2 flex flex-wrap gap-1">
                    {(["default", "signature", "blonde", "decaf"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRoast(r)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize ${
                          roast === r ? "bg-primary text-on-primary" : "bg-surface-low text-fg hover:bg-surface-mid"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted">Shots Δ:</span>
                    <button type="button" onClick={() => setShotDelta((d) => Math.max(-2, d - 1))} className="h-7 w-7 rounded border border-line bg-surface-low font-bold">
                      -
                    </button>
                    <span className="tabular w-8 text-center text-xs font-bold">{shotDelta > 0 ? `+${shotDelta}` : shotDelta}</span>
                    <button type="button" onClick={() => setShotDelta((d) => Math.min(4, d + 1))} className="h-7 w-7 rounded border border-line bg-surface-low font-bold">
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary">Adjust Default Syrup Pumps</label>
                  <p className="mb-2 text-[11px] text-muted">Reduce or increase built-in pumps (~25 cal / ~5g sugar each).</p>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setDefaultPumpDelta((d) => Math.max(-5, d - 1))} className="h-7 w-7 rounded border border-line bg-surface-low font-bold">
                      -
                    </button>
                    <span className="tabular w-12 text-center text-xs font-bold">{defaultPumpDelta > 0 ? `+${defaultPumpDelta}` : defaultPumpDelta} pumps</span>
                    <button type="button" onClick={() => setDefaultPumpDelta((d) => Math.min(4, d + 1))} className="h-7 w-7 rounded border border-line bg-surface-low font-bold">
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Add Syrups / Sauces */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-secondary">Add Syrups &amp; Sauces (Pumps)</label>
                <div className="space-y-2">
                  {SYRUPS.map((s) => (
                    <div key={s.key} className="flex items-center justify-between gap-2 rounded-xl bg-surface-low px-3 py-2">
                      <div>
                        <span className="block text-xs font-semibold text-fg">{s.label}</span>
                        <span className="block text-[11px] text-muted">
                          ~{s.cal} cal · ~{s.sugar}g sugar / pump
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSyrups((prev) => ({ ...prev, [s.key]: Math.max(0, prev[s.key] - 1) }))}
                          className="h-7 w-7 rounded-lg border border-line bg-surface-lowest font-bold"
                        >
                          -
                        </button>
                        <span className="tabular w-5 text-center text-xs font-bold">{syrups[s.key]}</span>
                        <button
                          type="button"
                          onClick={() => setSyrups((prev) => ({ ...prev, [s.key]: Math.min(8, prev[s.key] + 1) }))}
                          className="h-7 w-7 rounded-lg border border-line bg-surface-lowest font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cold Foam, Whip & Drizzle */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary">Cold Foam Topping</label>
                  <select
                    aria-label="Cold Foam Topping"
                    value={foam}
                    onChange={(e) => setFoam(e.target.value as FoamId)}
                    className="w-full rounded-xl border border-line bg-surface-low px-3 py-2 text-xs font-semibold text-fg outline-none focus:border-primary"
                  >
                    {FOAMS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label} {f.cal ? `(+~${f.cal} cal)` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary">Whipped Cream &amp; Drizzle</label>
                  <div className="flex flex-wrap gap-1.5">
                    {(["default", "no-whip", "add-whip"] as const).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setWhip(w)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                          whip === w ? "bg-primary text-on-primary" : "bg-surface-low text-fg hover:bg-surface-mid"
                        }`}
                      >
                        {w === "default" ? "Default Whip" : w === "no-whip" ? "No Whip" : "Add Whip"}
                      </button>
                    ))}
                    <select
                      aria-label="Drizzle"
                      value={drizzle}
                      onChange={(e) => setDrizzle(e.target.value as DrizzleId)}
                      className="rounded-lg border border-line bg-surface-low px-2.5 py-1 text-xs font-semibold text-fg"
                    >
                      <option value="none">No Drizzle</option>
                      <option value="regular">Drizzle (+~15 cal)</option>
                      <option value="extra">Extra Drizzle (+~30 cal)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Live Results & Order Tray */}
        <div className="space-y-5 lg:col-span-5">
          <div className="sticky top-24 space-y-5">
            <div className="overflow-hidden rounded-2xl border border-line bg-surface-lowest shadow-lg">
              <div className="flex items-center justify-between bg-primary px-5 py-3.5 text-on-primary">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider opacity-85">Live Nutrition Estimate</span>
                  <h3 className="text-base font-bold">{item.name}</h3>
                </div>
                <span className="rounded-full bg-surface-lowest/15 px-3 py-1 text-xs font-bold">
                  {item.kind === "food" ? `${foodQty}× Serving` : activeSize?.size ?? "Grande"}
                </span>
              </div>

              <div className="space-y-5 p-5">
                {/* Big Calorie Counter + Comparison */}
                <div className="flex items-end justify-between border-b border-surface-mid pb-4">
                  <div>
                    <span className="block text-xs font-semibold text-muted">Total Calories</span>
                    <span className="tabular text-4xl font-extrabold text-primary">
                      {tilde}
                      {calc.cal}
                    </span>
                    <span className="ml-1.5 text-sm font-semibold text-secondary">kcal</span>
                  </div>
                  {calc.isModified && calc.cal !== calc.baseCal && (
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${calc.cal < calc.baseCal ? "bg-primary/10 text-primary" : "bg-tertiary-fixed text-on-tertiary-fixed"}`}>
                      {calc.cal < calc.baseCal ? `${calc.cal - calc.baseCal} cal saved` : `+${calc.cal - calc.baseCal} cal`} vs default
                    </span>
                  )}
                </div>

                {/* 4 Macro / Caffeine / Price tiles */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
                  <div className="rounded-xl bg-surface-low p-3">
                    <span className="block text-[11px] font-bold text-secondary">Sugar</span>
                    <span className="tabular text-lg font-extrabold text-fg">
                      {tilde}
                      {calc.sugar}g
                    </span>
                  </div>
                  <div className="rounded-xl bg-surface-low p-3">
                    <span className="block text-[11px] font-bold text-secondary">Protein</span>
                    <span className="tabular text-lg font-extrabold text-fg">
                      {tilde}
                      {calc.protein}g
                    </span>
                  </div>
                  <div className="rounded-xl bg-surface-low p-3">
                    <span className="block text-[11px] font-bold text-secondary">Caffeine</span>
                    <span className="tabular text-lg font-extrabold text-fg">
                      {tilde}
                      {calc.caffeine}mg
                    </span>
                  </div>
                  <div className="rounded-xl bg-surface-low p-3">
                    <span className="block text-[11px] font-bold text-secondary">Avg US Price</span>
                    <span className="tabular text-lg font-extrabold text-primary">{calc.price !== null ? formatPrice(calc.price) : "—"}</span>
                  </div>
                </div>

                {/* Daily Value Progress Bars */}
                <div className="space-y-2.5 text-xs">
                  <div>
                    <div className="mb-1 flex justify-between font-semibold">
                      <span className="text-muted">Daily Calories (2,000 kcal guide)</span>
                      <span className="tabular text-fg">{pct(calc.cal, 2000)}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-mid">
                      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct(calc.cal, 2000)}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between font-semibold">
                      <span className="text-muted">Added Sugar (50g daily guide)</span>
                      <span className="tabular text-fg">{pct(calc.sugar, 50)}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-mid">
                      <div className="h-full rounded-full bg-tertiary transition-all" style={{ width: `${pct(calc.sugar, 50)}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between font-semibold">
                      <span className="text-muted">FDA Adult Caffeine Limit (400mg)</span>
                      <span className={`tabular ${calc.caffeine > 400 ? "font-bold text-danger" : "text-fg"}`}>{pct(calc.caffeine, 400)}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-mid">
                      <div className={`h-full rounded-full transition-all ${calc.caffeine > 400 ? "bg-danger" : "bg-secondary"}`} style={{ width: `${pct(calc.caffeine, 400)}%` }} />
                    </div>
                  </div>
                </div>

                {calc.dairyAlert && (
                  <p className="rounded-xl bg-tertiary-fixed px-3 py-2 text-xs font-semibold text-on-tertiary-fixed">
                    Dairy note: You selected plant-based milk, but whipped cream or dairy cold foam still contains milk.
                  </p>
                )}

                {/* Order Script + Actions */}
                <div className="rounded-xl border border-line bg-surface-low p-3">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-secondary">Barista / App Order Summary</span>
                  <p className="mt-1 text-xs font-medium text-fg">{orderScript}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={addToTray}
                      className="inline-flex flex-1 items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-on-primary hover:opacity-90"
                    >
                      + Add to Daily Tray
                    </button>
                    <button
                      type="button"
                      onClick={copyOrder}
                      className="inline-flex items-center justify-center rounded-xl border border-line bg-surface-lowest px-3.5 py-2.5 text-xs font-semibold text-fg hover:border-primary"
                    >
                      {copied ? "Copied!" : "Copy Order"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Multi-Item Daily Tray */}
            <div className="rounded-2xl border border-line bg-surface-lowest p-5 shadow-md">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-fg">Combined Order Tray ({tray.length})</h3>
                {tray.length > 0 && (
                  <button type="button" onClick={() => setTray([])} className="text-xs font-semibold text-muted hover:text-danger">
                    Clear tray
                  </button>
                )}
              </div>

              {tray.length === 0 ? (
                <p className="text-xs text-muted">Click &ldquo;+ Add to Daily Tray&rdquo; to combine multiple drinks and food items into one nutrition &amp; budget total.</p>
              ) : (
                <>
                  <ul className="divide-y divide-surface-mid">
                    {tray.map((t) => (
                      <li key={t.id} className="flex items-start justify-between gap-2 py-2.5 text-xs">
                        <div className="min-w-0">
                          <span className="block font-bold text-fg">{t.summary}</span>
                          <span className="text-muted">
                            ~{t.calories} cal · ~{t.sugar}g sugar · ~{t.protein}g protein · ~{t.caffeine}mg caff
                          </span>
                        </div>
                        <button type="button" onClick={() => setTray((prev) => prev.filter((x) => x.id !== t.id))} className="shrink-0 text-muted hover:text-danger">
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 grid grid-cols-4 gap-2 rounded-xl bg-surface-low p-3 text-center text-xs">
                    <div>
                      <span className="block text-[10px] font-bold text-secondary">Calories</span>
                      <span className="tabular font-extrabold text-primary">~{trayTotals.cal}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-secondary">Sugar</span>
                      <span className="tabular font-extrabold text-fg">~{trayTotals.sugar}g</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-secondary">Protein</span>
                      <span className="tabular font-extrabold text-fg">~{trayTotals.protein}g</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-secondary">Est. Price</span>
                      <span className="tabular font-extrabold text-primary">{formatPrice(trayTotals.price)}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
