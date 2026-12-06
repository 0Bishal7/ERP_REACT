export const dealStages = ["Enquiry", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];
export const pipelines = ["Standard (Standard)"];
export const paymentTermsList = ["Immediate Pay", "Net 15", "Net 30", "Net 45", "Net 60", "Advance"];
export const groups = ["None", "Group A", "Group B", "Group C"];
export const customerLevels = ["Level 1", "Level 2", "Level 3", "Key Account"];

export const emptyDeal = {
  // Deal Information
  deal_name: "",
  contact_name: "",
  group: "None",
  customer_level: "",
  gstin: "",
  pan: "",
  contact_number: "",
  gupshup_whatsapp_opt_in: false,

  // Pipeline & Sales Data
  stage: "Enquiry",
  pipeline: "Standard (Standard)",
  payment_terms: "Immediate Pay",
  order_won_date: "",
  amount: "",
  quantity_tolerance: "",
  leads_subject: "",

  // Follow Up
  next_follow_up_date_time: "",
  next_follow_up_remark: "",
  lead_receive_date_time: "",

  // Payment Tracker
  total_payments_received: 0,
};

export function dealPayload(form) {
  return Object.fromEntries(
    Object.entries(form).map(([key, value]) => [key, value === "" ? null : value]),
  );
}