export const customerTypes = [
  "None",
  "Proprietorship",
  "Partnership",
  "Private Limited",
  "Public Limited",
  "LLP",
  "Government",
  "Others",
];

export const industries = [
  "None",
  "Manufacturing",
  "Retail",
  "Services",
  "Construction",
  "Logistics",
  "Trading",
  "Others",
];

export const companyStatuses = ["None", "Active", "Inactive"];

export const ownerships = ["None", "Private", "Public", "Government", "Others"];

export const accountLevels = ["None", "A", "B", "C"];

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

export const emptyCustomer = {
  customer_owner: "",
  customer_name: "",
  parent_customer: "",
  customer_number: "",
  type: "",
  industry: "",
  company_status: "",
  landline_phone: "",
  mobile: "",
  website: "",
  ownership: "",
  email: "",
  attachment: "",
  vendor_registration_form: "",
  vendor_code: "",
  group: "",
  gstin: "",
  pan: "",
  account_level: "",
  customer_type: "",
  gupshup_whatsapp_opt_in: false,
  // Registered Office
  registered_country_region: "India",
  registered_flat_no: "",
  registered_street_address: "",
  registered_city: "",
  registered_state_province: "",
  registered_zip_postal_code: "",
  registered_latitude: "",
  registered_longitude: "",
  // Corporate Office
  corporate_country_region: "",
  corporate_flat_no: "",
  corporate_street_address: "",
  corporate_city: "",
  corporate_state_province: "",
  corporate_zip_postal_code: "",
  corporate_latitude: "",
  corporate_longitude: "",
  description: "",
};

export function customerPayload(form) {
  return Object.fromEntries(
    Object.entries(form).map(([key, value]) => [
      key,
      value === "" ? null : value,
    ])
  );
}