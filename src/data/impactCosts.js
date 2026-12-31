/**
 * Unit costs for the donate-page estimator.
 * Edit mruPerUnit when local prices change. The page reads only this file.
 *
 * Exchange rate used for USD conversions:
 * Banque Centrale de Mauritanie, 31 Dec 2026, 1 USD = 40.88 MRU.
 * https://bcm.mr/money-rate-table
 *
 * Each metric is an independent illustration of what the chosen amount could
 * fund. The figures are not added together into one package.
 */

export const IMPACT_AMOUNT = {
  defaultMru: 2000,
  sliderMaxMru: 10000,
  sliderStepMru: 50,
  inputMaxMru: 1000000,
  presetsMru: [500, 1000, 2000, 5000, 10000],
};

export const IMPACT_COSTS = {
  // ANAD Mauritania: Acacia tortilis at US$5.50, covering nursery, transport,
  // planting, and care until the seedling is 3 months old.
  // 5.50 × 40.88 = 224.84, stored as 225 MRU.
  // A 2021 WACA / Ministry of Environment contract planted 10,000 Acacia
  // tortilis for MRO 8,720,000. Treating that figure as old ouguiya
  // (1 MRU = 10 MRO) gives 87.2 MRU per plant for a 30-day planting job,
  // without the later care included in the ANAD price.
  trees: {
    mruPerUnit: 225,
    unit: 'tree',
    confidence: 'medium',
    sourceUrl: 'http://associationanad.blogspot.com/p/donate-for-trees.html',
    sourceDate: '2023',
    notes: 'Local NGO price for Acacia tortilis, including 3 months of care. USD converted at 40.88 MRU.',
  },

  // CRIDEM / Nord Info, 1 Aug 2025: a 10-tonne citerne in Teyarett was sold
  // for 40,000 old ouguiya (4,000 MRU) and described as 8 times the normal
  // price. Normal price ≈ 500 MRU / 10,000 litres = 0.05 MRU per litre.
  // Official SNDE social tariff (arrêté conjoint n°752, 2 Jun 2026) is
  // 9.9 MRU/m³, or 0.0099 MRU/litre, but that is the piped tariff, not
  // last-mile delivery to households that buy trucked water.
  water: {
    mruPerUnit: 0.05,
    unit: 'litre',
    confidence: 'medium-low',
    sourceUrl: 'https://market.cridem.org/C_Info.php?article=786100',
    sourceDate: '2025-08-01',
    notes: 'Normal Nouakchott trucked-water price inferred from a shortage price reported as 8× normal. 1 tonne treated as 1,000 litres.',
  },

  // BACoMaB, 11 Jun 2023: more than 150 participants cleaned 8,500 m² of
  // Nouakchott beach, about 56.7 m² per person for that day.
  // SMIG from 1 Apr 2026: 28.846 MRU/hour × 8 hours = 230.77 MRU/day.
  // Labour ≈ 230.77 / 56.7 ≈ 4.07 MRU/m². A 15% allowance for gloves and
  // bags brings the stored cost to 4.7 MRU/m². The 15% supplies share is
  // an assumption; the cleanup reports do not publish a budget.
  beach: {
    mruPerUnit: 4.7,
    unit: 'm2',
    confidence: 'medium',
    sourceUrl: 'https://bacomab.org/actualites/1-tonne-de-dechets-recoltee-sur-la-plage-de-nouakchott/',
    sourceDate: '2023-06-11',
    notes: 'Labour from the April 2026 SMIG and the 2023 Nouakchott beach-cleanup area per participant, plus a 15% supplies allowance.',
  },

  // UNICEF Supply catalogue, first-response WASH and Dignity kit for one
  // household: indicative price US$43.58. UNICEF Mauritania has distributed
  // similar household kits (water storage, soap, bucket) in Nouakchott and
  // Sélibaby. 43.58 × 40.88 = 1,781.55, stored as 1,782 MRU.
  // International freight and local distribution are not included.
  climate: {
    mruPerUnit: 1782,
    unit: 'household-kit',
    confidence: 'medium',
    sourceUrl: 'https://supply.unicef.org/all-materials/water-sanitation/wash-kits.html',
    sourceDate: '2026-12-31',
    notes: 'UNICEF indicative catalogue price for a one-household WASH kit, converted at 40.88 MRU. Freight is excluded.',
  },
};

export function clampDonationAmount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.min(IMPACT_AMOUNT.inputMaxMru, Math.round(amount));
}

export function estimateImpact(amountMru) {
  const amount = clampDonationAmount(amountMru);
  return {
    trees: Math.floor(amount / IMPACT_COSTS.trees.mruPerUnit),
    water: Math.floor(amount / IMPACT_COSTS.water.mruPerUnit),
    beach: Math.floor(amount / IMPACT_COSTS.beach.mruPerUnit),
    climate: Math.floor(amount / IMPACT_COSTS.climate.mruPerUnit),
  };
}
