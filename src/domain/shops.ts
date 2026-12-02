import { linked } from './records.ts';
import type { Shipment } from './records.ts';

export type Shop = { id: string; name: string; linked: number; checking: number; shipments: Shipment[] };
export function groupByShop(shipments: readonly Shipment[]) {
  const byId = new Map<string, Shop>();
  const totals = { linked: 0, checking: 0 };
  for (const shipment of shipments) {
    const shop = byId.get(shipment.shop_id) ?? {
      id: shipment.shop_id, name: shipment.shop_name, linked: 0, checking: 0, shipments: [],
    };
    const column = shipment.status === linked ? 'linked' : 'checking';
    shop[column] += shipment.boxes;
    totals[column] += shipment.boxes;
    shop.shipments.push(shipment);
    byId.set(shop.id, shop);
  }
  const shops = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  return { totals, shops };
}
