export type Product = {
  id: string; code: string; name: string; name_en: string; icon: string; min_amount: number; max_amount: number;
  max_term_months: number; monthly_rate: string;
};
export type Bank = { id: string; code: string; short_name: string; name: string };
export type Installment = {
  id?: string; seq: number; due_date: string; principal: number; interest: number; amount: number;
  paid_at?: string | null; status?: 'PAID' | 'OVERDUE' | 'DUE_SOON' | 'UPCOMING';
};
export type Quote = {
  monthly_payment: number; total_payment: number; total_interest: number; first_due_date: string; schedule: Installment[];
};
export type ContractStatus = 'UNSIGNED' | 'PENDING_APPROVAL' | 'ACTIVE' | 'SETTLED' | 'CANCELLED';
export type Contract = {
  id: string; code: string; status: ContractStatus; product_code: string; product_name: string; amount: number;
  term_months: number; payment_day: number; monthly_rate: string; bank_name: string; account_number: string;
  staff_code: string | null; created_at: string; signed_at: string | null; approved_at: string | null;
};
export type ContractDetail = Contract & { econtract_ref: string | null; document_url: string; schedule: Installment[] };
export type Due = { installment_id: string; seq: number; due_date: string; amount: number };
export type LoanSummary = Contract & { next_due: Due | null; remaining_principal: number; paid_count: number };
export type LoanDetail = ContractDetail & { next_due: Due | null; due_soon_notice: Due | null; remaining_principal: number };
export type PaymentInfo = {
  bank_name: string; account_number: string; account_name: string; transfer_content: string; amount: number;
  due_date: string | null;
};
export type Notification = {
  id: string; type: 'DUE_SOON' | 'CONTRACT_STATUS' | 'SYSTEM'; title: string; body: string;
  data: { contract_id?: string; status?: string }; read_at: string | null; created_at: string;
};
