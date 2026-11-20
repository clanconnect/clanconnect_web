'use client';
import { useEffect, useState } from 'react';
import { SubscriptionPlanData } from '../../../data/data';
import { SubscriptionService } from '@/core/services';

/**
 * Live plans for the pricing page, moved out of Pricing.jsx unchanged so the
 * redesigned page (components/pages/PricingV2) shares the same data rules.
 */

const subscriptionService = new SubscriptionService();

// Display order for premium plans (lower = shown first).
const PLAN_ORDER = {
  Monthly: 1,
  Quarterly: 2,
  'Half-Yearly': 3,
  Annually: 4,
  Starter: 1,
  Savings: 2,
};

const isFreePlan = (p) =>
  !p || p.plan_name === 'FOC' || p.plan_name === 'BASIC' || p.plan_type === 'free' || p.user_status === 'Free' || Number(p.amount) === 0;

const sortPremium = (rows) =>
  (rows || []).filter((p) => !isFreePlan(p)).sort((a, b) => (PLAN_ORDER[a.plan_name] || 99) - (PLAN_ORDER[b.plan_name] || 99));

export const isBasicRow = (p) => ['basic', 'foc'].includes(String(p?.plan_name || '').toLowerCase());
export const isTrialRow = (p) => String(p?.plan_name || '').toLowerCase() === 'trial';

// Reading order of the influencer cards: BASIC -> Trial -> paid tiers (cheapest first).
const cardRank = (p) => (isBasicRow(p) ? 0 : isTrialRow(p) ? 1 : 2);
const sortInfluencerCards = (rows) =>
  (rows || []).slice().sort((a, b) => cardRank(a) - cardRank(b) || (PLAN_ORDER[a.plan_name] || 99) - (PLAN_ORDER[b.plan_name] || 99));

// Hardcoded fallback, also the first paint: plans are fetched on the client because
// the backend resolves the visitor's country from the request. No Trial row here:
// whether a trial is on offer is a live, country-specific decision.
const FALLBACK_BRAND = sortPremium(Object.values(SubscriptionPlanData.brand));
const FALLBACK_INFLUENCER = sortInfluencerCards(Object.values(SubscriptionPlanData.influencer));

// A foreign (non-India) visitor gets local-currency plans (zap_only on every row) or
// India plans converted to USD (non-₹ currency_symbol). Either one means "hide the
// India-only marketplace features".
const isForeignResponse = (rows) =>
  (rows || []).some((r) => Number(r.zap_only) === 1 || (r.currency_symbol && r.currency_symbol !== '₹'));

export const usePricingPlans = () => {
  const [brandPremium, setBrandPremium] = useState(FALLBACK_BRAND);
  // The free (FOC) row: its entitlements are the Basic card's Zap section.
  const [brandFoc, setBrandFoc] = useState(null);
  // Every influencer card (BASIC/FOC, Trial, paid) comes straight from the API rows,
  // which carry the `entitlements` behind the Zap feature list.
  const [influencerCards, setInfluencerCards] = useState(FALLBACK_INFLUENCER);
  const [influencerForeign, setInfluencerForeign] = useState(false);

  useEffect(() => {
    let mounted = true;
    const request = (user_type) =>
      subscriptionService.getPlanDetails({ user_type, account_id: 0, platform: 'web', geo_pricing: true });

    (async () => {
      try {
        const [brandRes, inflRes] = await Promise.all([request('Brand'), request('Influencer')]);
        if (!mounted) return;
        const brandRows = sortPremium(brandRes?.data?.rows);
        const inflRows = sortInfluencerCards(inflRes?.data?.rows);
        if (brandRows.length) setBrandPremium(brandRows);
        const foc = (brandRes?.data?.rows || []).find((r) => r.plan_name === 'FOC');
        if (foc) setBrandFoc(foc);
        if (inflRows.length) setInfluencerCards(inflRows);
        setInfluencerForeign(isForeignResponse(inflRes?.data?.rows));
      } catch (error) {
        // Keep the fallback plans already in state.
        console.error('Pricing: failed to load plans, using fallback', error);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return { brandPremium, brandFoc, influencerCards, influencerForeign };
};
