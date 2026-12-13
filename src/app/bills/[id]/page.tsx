import PrintBill from "@/components/PrintBill";
import { prisma } from "@/lib/prisma";

// Query the database directly. Fetching our own API through
// http://localhost:3000 only works on a dev machine, not on Vercel.
async function getBill(id: string) {
  const billId = Number(id);
  if (!Number.isInteger(billId)) return null;

  try {
    const bill = await prisma.bill.findUnique({
      where: { id: billId },
      include: {
        items: {
          include: {
            item: true,
          },
        },
      },
    });

    if (!bill) return null;

    const formatted = {
      ...bill,
      total: Number(bill.total),
      items: bill.items.map((line) => ({
        ...line,
        unitPrice: Number(line.unitPrice),
        lineTotal: Number(line.lineTotal),
        item: { ...line.item, price: Number(line.item.price) },
      })),
    };

    // Same plain JSON shape the API returned (dates as strings).
    return JSON.parse(JSON.stringify(formatted));
  } catch (error) {
    console.error("BILL PAGE ERROR:", error);
    return null;
  }
}

export default async function BillDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const bill = await getBill(id);

  if (!bill) {
    return <div className="glass-card p-6">Bill not found.</div>;
  }

  return <PrintBill bill={bill} />;
}
