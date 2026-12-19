/** A number of sales and their amount in у.е. */
export type Figure = { count: number; amount: string };

export type ProgramSales = {
  /** `other`: discontinued legacy packages. */
  code: 'start' | 'pro' | 'elite' | 'other';
  purchases: Figure;
  upgrades: Figure;
  total: string;
};

export type ProductSales = { orders: number; quantity: number; amount: string };

/** GET /admin/dashboard. Gift-balance sales are not part of the turnover. */
export type DashboardResponse = {
  /** The signed-in administrator's own balance. */
  balance: string;
  filters: { from?: string; to?: string; market?: 'UZ' | 'KZ' };
  programs: ProgramSales[];
  /** Start activated by buying separate products (included in `products`). */
  start_activations: Figure;
  products: { regular: ProductSales; gift: ProductSales };
  /** Legacy Forever Plus orders. */
  forever_plus: Figure;
  /** Legacy regional fees. */
  fees: Figure;
  gift_orders: Figure;
  totals: {
    purchases: Figure;
    upgrades: Figure;
    programs: string;
    products: string;
    forever_plus: string;
    fees: string;
    turnover: string;
  };
};
