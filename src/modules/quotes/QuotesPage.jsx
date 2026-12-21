import { useState } from "react";
import { useOutletContext } from "react-router";
import { useAuth } from "../../shared/auth/AuthProvider.jsx";
import { useResource } from "../../shared/hooks/useResource.js";
import { createQuote, deleteQuote, listQuotes, updateQuote } from "./api.js";
import {
  countries,
  deliveryModes,
  deliveryTerms,
  emptyQuote,
  insuranceOptions,
  ldClauses,
  paymentTermsOptions,
  quoteStages,
  rateApprovalStatuses,
  states,
  units,
} from "./options.js";

const mainFields = [
  ["quote_name", "Quote Name", "text", true],
  ["customer_name", "Customer Name", "text"],
  ["deal_name", "Deal Name", "text"],
  ["contact_name", "Contact Name", "text"],
  ["quote_owner", "Quote Owner", "text"],
  ["quote_stage", "Quote Stage", quoteStages],
  ["party_name", "Party Name", "text"],
];

const termsFields = [
  ["quote_valid_till", "Quote Valid Till", "date"],
  ["delivery_terms", "Delivery Terms", deliveryTerms],
  ["delivery_mode", "Delivery Mode", deliveryModes],
  ["ld_clause", "LD Clause", ldClauses],
  ["delivery_period", "Delivery Period", "text"],
  ["dispatch_form", "Dispatch Form", "text"],
];

const paymentFields = [
  ["payment_terms", "Payment Terms", paymentTermsOptions],
];

const rateApprovalFields = [
  ["rate_approval_status", "Rate Approval Status", rateApprovalStatuses],
  ["rate_approved_by", "Rate Approved By", "text"],
  ["rate_approval_date", "Rate Approval Date", "date"],
  ["admin_rate_remarks", "Admin Rate Remarks", "text"],
  ["chaseup1", "Chaseup1", "date"],
];

const deliveryAddressFields = [
  ["delivery_address_country_region", "Country / Region", countries],
  ["delivery_address_flat_no", "Flat / House No / Building / Apartment Name", "text"],
  ["delivery_address_street_address", "Street Address", "text"],
  ["delivery_address_city", "City", "text"],
  ["delivery_address_state_province", "State / Province", states],
  ["delivery_address_zip_postal_code", "Zip / Postal Code", "text"],
];

export function QuotesPage() {
  const { session, hasPermission } = useAuth();
  const { onNotice } = useOutletContext();
  const [query, setQuery] = useState("");
  const [quoteStage, setQuoteStage] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyQuote);
  const [busy, setBusy] = useState(false);

  const {
    data: result = { items: [], total: 0, page: 1, page_size: 100 },
    loading,
    error,
    refresh,
  } = useResource(
    () =>
      listQuotes({
        page,
        pageSize: 25,
        q: query,
        quote_stage: quoteStage,
      }),
    [session, page, query, quoteStage]
  );

  const quotes = result.items || [];
  const canCreate = hasPermission("crm.quote.create");
  const canUpdate = hasPermission("crm.quote.update");
  const canDelete = hasPermission("crm.quote.delete");
  const pageCount = Math.max(1, Math.ceil((result.total || 0) / 25));

  function startNew() {
    setEditingId(null);
    setForm(emptyQuote);
    setShowForm(true);
  }

  function startEdit(quote) {
    const values = Object.fromEntries(
      Object.keys(emptyQuote).map((key) => [
        key,
        quote[key] != null ? quote[key] : "",
      ])
    );
    setEditingId(quote.id);
    setForm(values);
    setShowForm(true);
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = { ...form };
      if (editingId) {
        await updateQuote(session.csrf_token, editingId, payload);
      } else {
        await createQuote(session.csrf_token, payload);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyQuote);
      await refresh();
      onNotice(editingId ? "Quote updated." : "Quote created.");
    } catch (cause) {
      onNotice(cause.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(quote) {
    if (!window.confirm(`Delete the quote ${quote.quote_name || ""}?`)) return;
    try {
      await deleteQuote(session.csrf_token, quote.id);
      await refresh();
      onNotice("Quote deleted.");
    } catch (cause) {
      onNotice(cause.message);
    }
  }

  function calculateItemAmount() {
    const qty = Number(form.quoted_qty) || 0;
    const price = Number(form.quoted_price) || 0;
    const amount = qty * price;
    setForm((prev) => ({
      ...prev,
      quoted_amount: amount,
      quoted_total: amount,
      total_quoted_qty: qty,
      sub_total: amount,
      grand_total: amount,
    }));
  }

  const renderInput = ([key, label, type, required]) => (
    <label key={key} className={required ? "required" : ""}>
      {label}
      {Array.isArray(type) ? (
        <select
          required={required}
          value={form[key] || ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        >
          <option value="">-None-</option>
          {type.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      ) : (
        <input
          required={required}
          type={type}
          value={form[key] || ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        />
      )}
    </label>
  );

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>Quotes</h2>
          <p>
            Create and manage customer quotes with line items, terms, freight,
            payment terms, and approval tracking.
          </p>
        </div>
        <div className="head-actions">
          <input
            className="search"
            aria-label="Search quotes"
            placeholder="Search quotes…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
          />
          <select
            className="quote-status-filter"
            aria-label="Filter by quote stage"
            value={quoteStage}
            onChange={(event) => {
              setQuoteStage(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All stages</option>
            {quoteStages.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          {canCreate && (
            <button
              className="primary"
              onClick={showForm ? () => setShowForm(false) : startNew}
            >
              {showForm ? "Close" : "Add quote"}
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <form className="quote-form" onSubmit={save}>
          <div className="quote-form-heading">
            <strong>{editingId ? "Edit quote" : "New quote"}</strong>
            <span>
              Quote ownership and create access follow your assigned permissions.
            </span>
          </div>

          {/* Quote Information */}
          <div className="quote-section">
            <h3 className="quote-section-title">Quote Information</h3>
            <div className="quote-fields">{mainFields.map(renderInput)}</div>
          </div>

          {/* Quoted Items */}
          <div className="quote-section">
            <h3 className="quote-section-title">Quoted Items</h3>
            <div className="quote-freight-table">
              <table>
                <thead>
                  <tr>
                    <th>S.NO</th>
                    <th>Item</th>
                    <th>Description</th>
                    <th>Make</th>
                    <th>Size</th>
                    <th>Grade</th>
                    <th>Qty</th>
                    <th>Unit</th>
                    <th>Price</th>
                    <th>Amount(₹)</th>
                    <th>Total(₹)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>1</td>
                    <td>
                      <input
                        value={form.quoted_item || ""}
                        onChange={(e) =>
                          setForm({ ...form, quoted_item: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        value={form.quoted_description || ""}
                        onChange={(e) =>
                          setForm({ ...form, quoted_description: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        value={form.quoted_make || ""}
                        onChange={(e) =>
                          setForm({ ...form, quoted_make: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        value={form.quoted_size || ""}
                        onChange={(e) =>
                          setForm({ ...form, quoted_size: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        value={form.quoted_grade || ""}
                        onChange={(e) =>
                          setForm({ ...form, quoted_grade: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={form.quoted_qty || ""}
                        onChange={(e) =>
                          setForm({ ...form, quoted_qty: e.target.value })
                        }
                        onBlur={calculateItemAmount}
                      />
                    </td>
                    <td>
                      <select
                        value={form.quoted_unit || ""}
                        onChange={(e) =>
                          setForm({ ...form, quoted_unit: e.target.value })
                        }
                      >
                        <option value="">-None-</option>
                        {units.map((unit) => (
                          <option key={unit}>{unit}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        value={form.quoted_price || ""}
                        onChange={(e) =>
                          setForm({ ...form, quoted_price: e.target.value })
                        }
                        onBlur={calculateItemAmount}
                      />
                    </td>
                    <td>
                      <input
                        readOnly
                        value={form.quoted_amount || 0}
                      />
                    </td>
                    <td>
                      <input
                        readOnly
                        value={form.quoted_total || 0}
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="quote-totals">
              <label>
                Total Quoted Qty
                <input
                  type="number"
                  readOnly
                  value={form.total_quoted_qty || 0}
                />
              </label>
              <label>
                Sub Total (₹)
                <input
                  type="number"
                  readOnly
                  value={form.sub_total || 0}
                />
              </label>
              <label>
                Total Tax (₹)
                <input
                  type="number"
                  value={form.total_tax || 0}
                  onChange={(e) =>
                    setForm({ ...form, total_tax: e.target.value })
                  }
                />
              </label>
              <label>
                Grand Total (₹)
                <input
                  type="number"
                  readOnly
                  value={form.grand_total || 0}
                />
              </label>
            </div>
          </div>

          {/* Terms & Delivery */}
          <div className="quote-section">
            <h3 className="quote-section-title">Terms & Delivery</h3>
            <div className="quote-fields">{termsFields.map(renderInput)}</div>
            <div className="quote-insurance-row">
              <span>Insurance</span>
              {insuranceOptions.map((option) => (
                <label key={option}>
                  <input
                    type="radio"
                    name="insurance"
                    value={option}
                    checked={form.insurance === option}
                    onChange={(e) =>
                      setForm({ ...form, insurance: e.target.value })
                    }
                  />
                  {option}
                </label>
              ))}
            </div>
          </div>

          {/* Freight */}
          <div className="quote-section">
            <h3 className="quote-section-title">Freight</h3>
            <div className="quote-freight-table">
              <table>
                <thead>
                  <tr>
                    <th>Freight From</th>
                    <th>Freight Charge</th>
                    <th>Final Freight Region</th>
                    <th>Loading / Unloading Charge</th>
                    <th>Miscellaneous Charges</th>
                    <th>Remarks</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <input
                        value={form.freight_from || ""}
                        onChange={(e) =>
                          setForm({ ...form, freight_from: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={form.freight_charge || ""}
                        onChange={(e) =>
                          setForm({ ...form, freight_charge: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        checked={!!form.final_freight_region}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            final_freight_region: e.target.checked,
                          })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={form.loading_unloading_charge || ""}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            loading_unloading_charge: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={form.miscellaneous_charges || ""}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            miscellaneous_charges: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td>
                      <input
                        value={form.freight_remarks || ""}
                        onChange={(e) =>
                          setForm({ ...form, freight_remarks: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={form.freight_total || 0}
                        readOnly
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button type="button" className="quote-add-row">
              Add row
            </button>
          </div>

          {/* Payment Terms */}
          <div className="quote-section">
            <h3 className="quote-section-title">Payment Terms</h3>
            <div className="quote-fields">
              {paymentFields.map(renderInput)}
              <label className="quote-notes">
                Terms Details
                <textarea
                  rows="3"
                  value={form.terms_details || ""}
                  onChange={(e) =>
                    setForm({ ...form, terms_details: e.target.value })
                  }
                />
              </label>
            </div>
          </div>

          {/* Rate Approval */}
          <div className="quote-section">
            <h3 className="quote-section-title">Rate Approval</h3>
            <div className="quote-fields">
              {rateApprovalFields.map(renderInput)}
            </div>
            <div className="quote-convert-row">
              <input
                type="checkbox"
                id="convertible_to_so"
                checked={!!form.convertible_to_so}
                onChange={(e) =>
                  setForm({ ...form, convertible_to_so: e.target.checked })
                }
              />
              <label htmlFor="convertible_to_so">Convertible to SO</label>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="quote-section">
            <h3 className="quote-section-title">
              Delivery Information
              <span className="quote-section-subtitle">Delivery Address</span>
            </h3>
            <div className="quote-address-grid">
              <div className="quote-address-card">
                <h4>Delivery Address</h4>
                <div className="quote-fields">
                  {deliveryAddressFields.map(renderInput)}
                </div>
                <div className="coord-fields">
                  <label>
                    Latitude
                    <input
                      type="text"
                      value={form.delivery_address_latitude || ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          delivery_address_latitude: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label>
                    Longitude
                    <input
                      type="text"
                      value={form.delivery_address_longitude || ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          delivery_address_longitude: e.target.value,
                        })
                      }
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Remarks */}
          <div className="quote-section">
            <h3 className="quote-section-title">Additional remarks</h3>
            <label className="quote-notes">
              Additional remarks
              <textarea
                rows="3"
                value={form.additional_remarks || ""}
                onChange={(e) =>
                  setForm({ ...form, additional_remarks: e.target.value })
                }
              />
            </label>
          </div>

          {/* Sales Person */}
          <div className="quote-section">
            <h3 className="quote-section-title">sales person</h3>
            <div className="quote-fields">
              <label>
                Sales Person
                <input
                  value={form.sales_person || ""}
                  onChange={(e) =>
                    setForm({ ...form, sales_person: e.target.value })
                  }
                />
              </label>
              <label>
                Sales Person Phone
                <input
                  value={form.sales_person_phone || ""}
                  onChange={(e) =>
                    setForm({ ...form, sales_person_phone: e.target.value })
                  }
                />
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="quiet"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button className="primary" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save changes" : "Create quote"}
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="empty">Loading quotes…</p>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Quote</th>
                  <th>Customer</th>
                  <th>Stage</th>
                  <th>Grand Total</th>
                  <th>Owner</th>
                  {(canUpdate || canDelete) && <th />}
                </tr>
              </thead>
              <tbody>
                {quotes.map((quote) => (
                  <tr key={quote.id}>
                    <td>
                      <div className="quote-list-name">
                        <strong>{quote.quote_name || "—"}</strong>
                        <small>{quote.deal_name || ""}</small>
                      </div>
                    </td>
                    <td>{quote.customer_name || "—"}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          quote.quote_stage === "Confirmed" ||
                          quote.quote_stage === "Closed Won"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {quote.quote_stage || "—"}
                      </span>
                    </td>
                    <td className="quote-list-total">
                      {quote.grand_total != null
                        ? `₹${quote.grand_total}`
                        : "—"}
                    </td>
                    <td>{quote.owner_name || quote.quote_owner || "—"}</td>
                    {(canUpdate || canDelete) && (
                      <td className="lead-actions">
                        {canUpdate && (
                          <button
                            className="text-button"
                            onClick={() => startEdit(quote)}
                          >
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            className="text-button danger-text"
                            onClick={() => remove(quote)}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {!quotes.length && (
                  <tr>
                    <td
                      colSpan={canUpdate || canDelete ? 6 : 5}
                      className="empty"
                    >
                      {query || quoteStage
                        ? "No quotes match these filters."
                        : "No quotes yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="lead-pagination">
            <span>{result.total || 0} quotes</span>
            <div>
              <button
                className="quiet"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>
              <span>
                Page {page} of {pageCount}
              </span>
              <button
                className="quiet"
                disabled={page >= pageCount}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}