import { ComponentShortage } from "@/types";

// Mapeamento de componentes em falta por produto
export const COMPONENT_SHORTAGES_BY_PRODUCT: Record<string, ComponentShortage[]> = {
  "Motor XYZ-2000": [
    {
      component: "Rolamentos",
      missing: 5,
      affectedOrders: ["ORD-001", "ORD-003"],
    },
    {
      component: "Parafusos M10",
      missing: 12,
      affectedOrders: ["ORD-002"],
    },
  ],
  "Painel ABC-45": [
    {
      component: "Parafusos M10",
      missing: 12,
      affectedOrders: ["ORD-002"],
    },
  ],
  "Unidade Controle UC-100": [
    {
      component: "Painel de Controle",
      missing: 3,
      affectedOrders: ["ORD-004"],
    },
  ],
  "Motor XYZ-1800": [
    {
      component: "Rolamentos",
      missing: 5,
      affectedOrders: ["ORD-001", "ORD-003"],
    },
  ],
  "Painel DEF-60": [],
};

export const getComponentShortagesForProduct = (
  productName: string
): ComponentShortage[] => {
  return COMPONENT_SHORTAGES_BY_PRODUCT[productName] || [];
};
