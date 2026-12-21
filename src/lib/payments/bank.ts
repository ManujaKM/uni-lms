import "server-only";

export type BankDetails = {
  bankName: string;
  branch: string;
  accountName: string;
  accountNumber: string;
};

/**
 * The account students deposit into, from server-only env vars
 * (BANK_NAME, BANK_BRANCH, BANK_ACCOUNT_NAME, BANK_ACCOUNT_NUMBER).
 * Returns null until all four are set, so we never show half the details.
 */
export function getBankDetails(): BankDetails | null {
  const details = {
    bankName: process.env.BANK_NAME?.trim() ?? "",
    branch: process.env.BANK_BRANCH?.trim() ?? "",
    accountName: process.env.BANK_ACCOUNT_NAME?.trim() ?? "",
    accountNumber: process.env.BANK_ACCOUNT_NUMBER?.trim() ?? "",
  };
  return Object.values(details).every(Boolean) ? details : null;
}
