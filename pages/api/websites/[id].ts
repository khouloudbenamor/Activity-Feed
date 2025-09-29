
import type { NextApiRequest, NextApiResponse } from 'next';

/**
  Mock websites API.
 
  why this mock?
  - Activities only store `websiteId`, but the UI needs a human readable name.
  - This endpoint simulates a real catalog service by mapping `id` -> { id, name }.
  - It lets us test filters and labels without a backend dependency,
    keeping the API contract stable so we can swap in the real service later
 */

export default function handler(req: NextApiRequest, res: NextApiResponse){
  const id = Number(req.query.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'invalid id' });
  return res.status(200).json({ id, name: `Website ${id}` });
}
