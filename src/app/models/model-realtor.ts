export interface Realtor {
     serialNo: number;
    realtorName: string;
    contactNo: string;
    cnic: string;
    officeAddress: string;
    companyName: string;
    city: string;
    agentId: string;
    cnicImage:string;
    CnicImage: File | null;
    officeImage:string;
    socialLinks:string;
    OfficeImage: File | null;
    userType: string;
    approved: boolean;
    email:string;
    declineReason:string;
  }