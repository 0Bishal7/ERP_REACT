export const departmentTypes = [
  "None",
  "Sales/Marketing",
  "Accounts/Finance",
  "Supply Chain",
  "Tenders",
  "Logistics",
  "Procurement/Purchase Officer",
  "Banking/finance",
  "Quality control",
  "Others",
];

export const contactTypes = [
  "None",
  "Customer",
  "Vendor",
  "Contractor",
  "Consultant",
  "Associate",
  "Friends",
  "Others",
];

export const accountLevels = ["None", "A", "B", "C"];

export const leadSources = [
  "None",
  "TENDER",
  "Advertisement",
  "Cold Call",
  "Employee Referral",
  "External Referral",
  "Online Store",
  "Partner",
  "Public Relations",
  "Sales Email Alias",
  "Seminar Partner",
  "Internal Seminar",
  "Trade Show",
  "Web Download",
  "Web Research",
  "Chat",
  "X (Twitter)",
  "Facebook",
  "WhatsApp",
  "Others",
];

export const countries = [
  "India",
  "United States",
  "United Kingdom",
  "United Arab Emirates",
  "Singapore",
  "Australia",
  "Canada",
  "Germany",
  "Others",
];

export const states = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Others",
];

export const emptyContact = {
  first_name: "",
  last_name: "",
  customer_name: "",
  email: "",
  secondary_email: "",
  mobile_1: "",
  mobile_2: "",
  landline_no: "",
  landline_no_2: "",
  account_level: "",
  contact_type: "",
  lead_source: "",
  title: "",
  department_type: "",
  gupshup_whatsapp_opt_in: false,
  mailing_country_region: "India",
  mailing_flat_no: "",
  mailing_street_address: "",
  mailing_city: "",
  mailing_state_province: "",
  mailing_zip_postal_code: "",
  mailing_latitude: "",
  mailing_longitude: "",
  other_country_region: "",
  other_flat_no: "",
  other_street_address: "",
  other_city: "",
  other_state_province: "",
  other_zip_postal_code: "",
  other_latitude: "",
  other_longitude: "",
  description: "",
};

export function contactPayload(form) {
  return Object.fromEntries(
    Object.entries(form).map(([key, value]) => [
      key,
      value === "" ? null : value,
    ])
  );
}