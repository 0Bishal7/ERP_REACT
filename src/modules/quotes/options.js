export const quoteStages = [
  "Draft",
  "Rates Filled",
  "Chaseup1",
  "Chaseup2",
  "Confirmed",
  "Closed Won",
  "Closed Lost",
];

export const deliveryTerms = [
  "None",
  "ExWorks",
  "FOB",
  "CIF",
  "C&F",
  "FOR Destination",
  "Door Delivery",
  "Others",
];

export const deliveryModes = [
  "None",
  "Road",
  "Rail",
  "Air",
  "Sea",
  "Courier",
  "Others",
];

export const ldClauses = ["NO", "YES"];

export const insuranceOptions = ["Client", "ARASPL"];

export const paymentTermsOptions = [
  "None",
  "Advance",
  "Against Delivery",
  "15 Days",
  "30 Days",
  "45 Days",
  "60 Days",
  "90 Days",
  "Others",
];

export const rateApprovalStatuses = [
  "Pending Rate",
  "Approved",
  "Rejected",
  "On Hold",
];

export const units = ["None", "MT", "KG", "PCS", "TON", "NOS", "SET", "LTR"];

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

export const emptyQuote = {
  // Quote Information
  quote_name: "",
  customer_name: "",
  deal_name: "",
  contact_name: "",
  quote_owner: "",
  quote_stage: "",
  party_name: "",
  // Quoted Items (primary item row; extend to array if multi-row)
  quoted_item: "",
  quoted_description: "",
  quoted_make: "",
  quoted_size: "",
  quoted_grade: "",
  quoted_qty: "",
  quoted_unit: "",
  quoted_price: "",
  quoted_amount: "",
  quoted_total: "",
  total_quoted_qty: 0,
  sub_total: 0,
  total_tax: 0,
  grand_total: 0,
  // Terms & Delivery
  quote_valid_till: "",
  quote_valid_till_time: "12:00 PM",
  insurance: "ARASPL",
  delivery_terms: "",
  delivery_mode: "",
  ld_clause: "",
  delivery_period: "",
  dispatch_form: "",
  // Freight
  freight_from: "",
  freight_charge: "",
  final_freight_region: false,
  loading_unloading_charge: "",
  miscellaneous_charges: "",
  freight_remarks: "",
  freight_total: "",
  // Payment Terms
  payment_terms: "",
  terms_details: "",
  // Rate Approval
  rate_approval_status: "",
  rate_approved_by: "",
  rate_approval_date: "",
  admin_rate_remarks: "",
  convertible_to_so: false,
  chaseup1: "",
  chaseup2: "",
  // Delivery Information (Delivery Address)
  delivery_address_country_region: "India",
  delivery_address_flat_no: "",
  delivery_address_street_address: "",
  delivery_address_city: "",
  delivery_address_state_province: "",
  delivery_address_zip_postal_code: "",
  delivery_address_latitude: "",
  delivery_address_longitude: "",
  // Additional remarks
  additional_remarks: "",
  // Sales person
  sales_person: "",
  sales_person_phone: "",
};

export function quotePayload(form) {
  return Object.fromEntries(
    Object.entries(form).map(([key, value]) => [
      key,
      value === "" ? null : value,
    ])
  );
}