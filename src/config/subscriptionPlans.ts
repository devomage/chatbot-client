import plansJson from './subscriptionPlans.json';

export interface SubscriptionPlan {
  id: string;
  name: string;
  description?: string;
  priceLabel?: string;
  features?: string[];
  showAddButton: boolean;
  defaultModelId: string;
  conversationPurgeDays: number | null;
  modelSelection: boolean;
  walletMinDepositDollars: number | null;
  canPinConversations: boolean;
  perResponseFee: boolean;
}

export interface SubscriptionPlansConfig {
  premiumPercentage: number;
  defaultPlanId: string;
  plans: SubscriptionPlan[];
}

export const subscriptionPlansConfig = plansJson as SubscriptionPlansConfig;

export const SUBSCRIPTION_PLANS = subscriptionPlansConfig.plans;
export const DEFAULT_PLAN_ID = subscriptionPlansConfig.defaultPlanId;
export const PREMIUM_PERCENTAGE = subscriptionPlansConfig.premiumPercentage;

export function getPlanById(id: string): SubscriptionPlan | undefined {
  return SUBSCRIPTION_PLANS.find((p) => p.id === id);
}
