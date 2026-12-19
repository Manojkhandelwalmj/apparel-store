"use client";

import { useState } from "react";
import { Ruler, X } from "lucide-react";
import { SizeChartRow } from "@/types/database";

interface SizeChartModalProps {
  sizeChart: SizeChartRow[];
  productName: string;
}

export default function SizeChartModal({
  sizeChart,
  productName,
}: SizeChartModalProps) {
  const [open, setOpen] = useState(false);

  if (!sizeChart || sizeChart.length === 0) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 underline underline-offset-4 hover:text-stone-950"
      >
        <Ruler className="h-3.5 w-3.5" />
        Size Guide (Inches)
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div>
                <h3 className="text-base font-bold text-stone-900">
                  Size Chart
                </h3>
                <p className="text-xs text-stone-500">{productName}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close size chart"
                className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-stone-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-100 text-xs font-semibold text-stone-700 uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Size</th>
                    <th className="px-4 py-2.5">Chest (in)</th>
                    <th className="px-4 py-2.5">Length (in)</th>
                    <th className="px-4 py-2.5">Shoulder (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 bg-white">
                  {sizeChart.map((row) => (
                    <tr key={row.size}>
                      <td className="px-4 py-2.5 font-semibold text-stone-900">
                        {row.size}
                      </td>
                      <td className="px-4 py-2.5 text-stone-600">
                        {row.chest_in}&quot;
                      </td>
                      <td className="px-4 py-2.5 text-stone-600">
                        {row.length_in}&quot;
                      </td>
                      <td className="px-4 py-2.5 text-stone-600">
                        {row.shoulder_in}&quot;
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-stone-500">
              Garment measurements in inches (±0.5&quot; tolerance). Pre-shrunk bio-washed fabric—order your regular size for the intended relaxed fit.
            </p>
          </div>
        </div>
      )}
    </>
  );
}