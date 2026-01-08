import { supabase } from './supabase';

export interface TransactionData {
  user_id: string;
  transaction_type: 'buy' | 'sell' | 'stake' | 'unstake' | 'transfer' | 'claim';
  amount: string;
  token_address?: string;
  from_address?: string;
  to_address?: string;
  tx_hash?: string;
  status: 'pending' | 'confirmed' | 'failed';
  gas_fee?: string;
  metadata?: any;
}

export async function createTransaction(data: TransactionData) {
  const { data: transaction, error } = await supabase
    .from('transactions')
    .insert([{
      ...data,
      timestamp: new Date().toISOString(),
    }])
    .select()
    .single();

  if (error) {
    console.error('Error creating transaction:', error);
    throw error;
  }

  return transaction;
}

export async function updateTransaction(id: string, updates: Partial<TransactionData>) {
  const { data, error } = await supabase
    .from('transactions')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating transaction:', error);
    throw error;
  }

  return data;
}

export async function getUserTransactions(userId: string, limit = 50) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('timestamp', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching transactions:', error);
    return [];
  }

  return data || [];
}

export async function updateUserBalance(userId: string, balanceData: {
  token_balance?: number;
  staked_balance?: number;
  pending_rewards?: number;
}) {
  const { data, error } = await supabase
    .from('user_balances')
    .update({
      ...balanceData,
      last_updated: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error updating balance:', error);
    throw error;
  }

  return data;
}

export async function getUserBalance(userId: string) {
  const { data, error } = await supabase
    .from('user_balances')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching balance:', error);
    return null;
  }

  return data;
}

export async function incrementUserStats(userId: string, volume: number) {
  const { data: profile, error: fetchError } = await supabase
    .from('user_profiles')
    .select('total_transactions, total_volume')
    .eq('id', userId)
    .maybeSingle();

  if (fetchError || !profile) {
    console.error('Error fetching profile:', fetchError);
    return;
  }

  const { error: updateError } = await supabase
    .from('user_profiles')
    .update({
      total_transactions: (profile.total_transactions || 0) + 1,
      total_volume: (profile.total_volume || 0) + volume,
    })
    .eq('id', userId);

  if (updateError) {
    console.error('Error updating user stats:', updateError);
  }
}
