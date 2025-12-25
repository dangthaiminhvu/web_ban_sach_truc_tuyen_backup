export interface PaymentCheckResponse {
  isPaid: boolean;
  status: string;
}

// Nếu sau này ta  muốn lưu thêm info ngân hàng thì thêm vào đây
export interface BankAccountInfo {
  bankId: string;
  accountNo: string;
  accountName: string;
  template: string;
}
