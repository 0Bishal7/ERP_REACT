export const orderStatuses = [
  "Open",
  "Pending",
  "Confirmed",
  "In Progress",
  "Dispatched",
  "Delivered",
  "Cancelled",
  "Closed",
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

export const ldClauses = ["None", "NO", "YES"];

export const insuranceOptions = ["Client", "ARASPL"];

export const carriers = [
  "None",
  "FedEx",
  "DHL",
  "Blue Dart",
  "DTDC",
  "Delhivery",
  "VRL",
  "TCI",
  "Others",
];

export const hsnCodes = [
  "None",
  "7308",
  "7318",
  "7326",
  "7208",
  "7214",
  "8431",
  "8481",
  "Others",
];

export const qtyToleranceOptions = ["No", "Yes", "5%", "10%", "15%"];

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

export const emptySalesOrder = {
  sales_order_owner: "",
  deal_name: "",
  customer_name: "",
  quote_name: "",
  contact_name: "",
  quote_valid_till: "",
  quote_valid_till_time: "12:00 PM",
  purchase_order_no: "",
  total_enquired_qty: "",
  purchase_order_date: "",
  purchase_order_date_time: "12:00 PM",
  total_dispatches_done: "",
  subject: "",
  order_status: "Open",
  sales_order_date: "",
  party_name: "",
  party_email_to: "",
  party_email_cc: "",
  party_email_bcc: "",
  product_name: "",
  product_description: "",
  hsn_code: "",
  product_make: "",
  product_size: "",
  product_grade: "",
  product_qty: "",
  product_unit: "",
  qty_tolerance: "",
  list_price: "",
  amount: "",
  sub_total: 0,
  total_tax: 0,
  grand_total: 0,
  delivery_period: "",
  delivery_timeline: "",
  delivery_term: "",
  claim_submission_window_days: "",
  delivery_mode: "",
  insurance: "ARASPL",
  ld_clause: "",
  packing_type: "",
  carrier: "",
  dispatch_point: "",
  terms_and_conditions: "",
  billing_country_region: "",
  billing_flat_no: "",
  billing_street_address: "",
  billing_city: "",
  billing_state_province: "",
  billing_zip_postal_code: "",
  billing_latitude: "",
  billing_longitude: "",
  shipping_country_region: "",
  shipping_flat_no: "",
  shipping_street_address: "",
  shipping_city: "",
  shipping_state_province: "",
  shipping_zip_postal_code: "",
  shipping_latitude: "",
  shipping_longitude: "",
  delivery_country_region: "India",
  delivery_flat_no: "",
  delivery_street_address: "",
  delivery_city: "",
  delivery_state_province: "",
  delivery_zip_postal_code: "",
  delivery_latitude: "",
  delivery_longitude: "",
  description: "",
  customer_no: "",
  excise_duty: "",
  pending: "",
  sales_person_email: "",
  sales_commission: "",
};

export function salesOrderPayload(form) {
  return Object.fromEntries(
    Object.entries(form).map(([key, value]) => [
      key,
      value === "" ? null : value,
    ])
  );
}