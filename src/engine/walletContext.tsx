import React, { createContext, useContext } from 'react';
import { SavingsGoalSummary } from './progression';

export interface RewardWalletContextValue {
  coins: number;
  savingsGoal: SavingsGoalSummary | null;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
}

const RewardWalletContext = createContext<RewardWalletContextValue>({
  coins: 0,
  savingsGoal: null,
  voiceEnabled: true,
  sfxEnabled: true,
});

export const RewardWalletProvider: React.FC<{
  value: RewardWalletContextValue;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <RewardWalletContext.Provider value={value}>
    {children}
  </RewardWalletContext.Provider>
);

export function useRewardWallet(): RewardWalletContextValue {
  return useContext(RewardWalletContext);
}
