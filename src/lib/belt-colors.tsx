import type { Database } from "@/integrations/supabase/types";

type BeltColor = Database["public"]["Enums"]["belt_color"];

export const BELT_VISUAL: Record<BeltColor, { bg: string; label: string }> = {
  branca: { bg: "bg-white text-black", label: "Branca" },
  cinza: { bg: "bg-gray-400 text-white", label: "Cinza" },
  amarela: { bg: "bg-yellow-400 text-black", label: "Amarela" },
  laranja: { bg: "bg-orange-500 text-white", label: "Laranja" },
  verde: { bg: "bg-green-600 text-white", label: "Verde" },
  azul: { bg: "bg-blue-600 text-white", label: "Azul" },
  roxa: { bg: "bg-purple-600 text-white", label: "Roxa" },
  marrom: { bg: "bg-amber-800 text-white", label: "Marrom" },
  preta: { bg: "bg-black text-white border border-white/20", label: "Preta" },
  coral: { bg: "bg-red-400 text-white", label: "Coral" },
  vermelha: { bg: "bg-red-700 text-white", label: "Vermelha" },
};

export function BeltBadge({ belt, degree }: { belt: BeltColor; degree?: number }) {
  const v = BELT_VISUAL[belt];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${v.bg}`}>
      {v.label}
      {degree != null && degree > 0 && <span>• {degree}°</span>}
    </span>
  );
}
