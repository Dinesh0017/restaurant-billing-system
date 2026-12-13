import { connection } from "next/server";
import DashboardCards from "@/components/DashboardCards";
import { prisma } from "@/lib/prisma";

const emptyStats = {
  totalCategories: 0,
  totalItems: 0,
  totalStock: 0,
  totalBills: 0,
  totalRevenue: 0,
};

// Query the database directly. Fetching our own API through
// http://localhost:3000 only works on a dev machine, not on Vercel.
async function getStats() {
  try {
    const [totalCategories, totalItems, totalBills, stockAgg, revenueAgg] =
      await Promise.all([
        prisma.category.count(),
        prisma.item.count(),
        prisma.bill.count(),
        prisma.item.aggregate({ _sum: { stockQty: true } }),
        prisma.bill.aggregate({ _sum: { total: true } }),
      ]);

    return {
      totalCategories,
      totalItems,
      totalStock: stockAgg._sum.stockQty ?? 0,
      totalBills,
      totalRevenue: Number(revenueAgg._sum.total ?? 0),
    };
  } catch (error) {
    console.error("DASHBOARD STATS ERROR:", error);
    return emptyStats;
  }
}

export default async function HomePage() {
  // Render on each request, not at build time.
  await connection();
  const stats = await getStats();

  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <h1 className="section-title">Dashboard</h1>
        <p className="section-subtitle mt-1">
          Quick overview of your restaurant system
        </p>
      </div>

      <DashboardCards stats={stats} />
    </div>
  );
}
