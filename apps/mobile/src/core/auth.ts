export interface MobileUserSession {
  accessToken: string;
  fullName: string;
  mobile: string;
  email: string;
  referralCode: string;
  bonusPoints: number;
  kycStatus: 'NOT_SUBMITTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  hasActiveMembership: boolean;
  membershipNumber: string;
  googleLinked: boolean;
  locality?: string;
  city?: string;
  pincode?: string;
  occupation?: string;
  isDirectoryOpen?: boolean;
}
