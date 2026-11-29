export const leadStatuses = ["New", "Contacted", "Qualified", "Unqualified"];
export const contactTypes = ["Customer", "Vendor", "Contractor", "Consultant", "Associate", "Friends", "Others"];
export const departmentTypes = ["Sales/Marketing", "Accounts/Finance", "Supply Chain", "Tenders", "Logistics", "Procurement/Purchase Officer", "Banking/finance", "Quality control", "Others"];
export const industries = [
  "ASP (Application Service Provider)", "Data/Telecom OEM", "ERP (Enterprise Resource Planning)",
  "Government/Military", "Large Enterprise", "Management ISV", "MSP (Management Service Provider)",
  "Network Equipment Enterprise", "Non-management ISV", "Optical Networking", "Service Provider",
  "Small/Medium Enterprise", "Storage Equipment", "Storage Service Provider", "Systems Integrator",
  "Wireless Industry", "Engineering, Procurement, and Construction",
];
export const companyLevels = ["Group", "Company (Legal Entity)", "Branch"];
export const customerTypes = ["EPC Company", "Manufacturing Company", "Industrial Customer", "Contractor", "Government", "Dealer", "Trader", "Consultant", "Others"];
export const leadSources = ["TENDER", "Advertisement", "Cold Call", "Employee Referral", "External Referral", "Online Store", "Partner", "Public Relations", "Sales Email Alias", "Seminar Partner", "Internal Seminar", "Trade Show", "Web Download", "Web Research", "Chat", "X (Twitter)", "Facebook", "WhatsApp", "Others"];
export const tenderSites = ["GEMI", "REPS", "State Portal", "ARIBA Portal", "Private Sector", "HAL", "Others"];
export const units = ["MT", "Meter", "KG", "EA/NO/PCS", "Square metre", "Other"];

export const emptyLead = {
  company_name: "", contact_name: "", email: "", phone: "", contact_type: "", department_type: "", industry: "",
  company_level: "", customer_type: "", lead_source: "", tender_site: "", unit: "", status: "New", notes: "",
};

export function leadPayload(form) {
  return Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value === "" ? null : value]));
}
