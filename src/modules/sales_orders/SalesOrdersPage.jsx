import { useState } from "react";
import { useOutletContext } from "react-router";
import { useAuth } from "../../shared/auth/AuthProvider.jsx";
import { useResource } from "../../shared/hooks/useResource.js";
import { createSalesOrder, deleteSalesOrder, listSalesOrders, updateSalesOrder } from "./api.js";
import {
  carriers,
  countries,
  deliveryModes,
  deliveryTerms,
  emptySalesOrder,
  hsnCodes,
  insuranceOptions,
  ldClauses,
  orderStatuses,
  qtyToleranceOptions,
  states,
  units,
} from "./options.js";

const mainFields = [
  ["sales_order_owner", "Sales Order Owner", "text"],
  ["deal_name", "Deal Name", "text"],
  ["customer_name", "Customer Name", "text"],
  ["quote_name", "Quote Name", "text"],
  ["contact_name", "Contact Name", "text"],
  ["quote_valid_till", "Quote Valid Till", "date"],
  ["purchase_order_no", "Purchase Order No.", "text"],
  ["total_enquired_qty", "Total Enquired Qty", "number"],
  ["purchase_order_date", "Purchase Order Date", "date"],
  ["total_dispatches_done", "Total Dispatches Done", "number"],
  ["subject", "Subject", "text", true],
  ["order_status", "Order Status", orderStatuses],
  ["sales_order_date", "Sales Order Date", "date"],
  ["party_name", "Party Name", "text"],
  ["party_email_bcc", "Party Email BCC", "email"],
  ["party_email_cc", "Party Email CC", "email"],
  ["party_email_to", "Party Email To", "email"],
];

const termsFields = [
  ["delivery_period", "Delivery Period", "text"],
  ["delivery_timeline", "Delivery Timeline", "text"],
  ["delivery_term", "Delivery Term", deliveryTerms],
  ["claim_submission_window_days", "Claim Submission Window Days", "number"],
  ["delivery_mode", "Delivery Mode", deliveryModes],
  ["ld_clause", "LD Clauses", ldClauses],
  ["packing_type", "Packing Type", "text"],
  ["carrier", "Carrier", carriers],
  ["dispatch_point", "Dispatch Point", "text"],
];

const billingFields = [
  ["billing_country_region", "Country / Region", countries],
  ["billing_flat_no", "Flat / House No / Building / Apartment Name", "text"],
  ["billing_street_address", "Street Address", "text"],
  ["billing_city", "City", "text"],
  ["billing_state_province", "State / Province", states],
  ["billing_zip_postal_code", "Zip / Postal Code", "text"],
];

const shippingFields = [
  ["shipping_country_region", "Country / Region", countries],
  ["shipping_flat_no", "Flat / House No / Building / Apartment Name", "text"],
  ["shipping_street_address", "Street Address", "text"],
  ["shipping_city", "City", "text"],
  ["shipping_state_province", "State / Province", states],
  ["shipping_zip_postal_code", "Zip / Postal Code", "text"],
];

const deliveryFields = [
  ["delivery_country_region", "Country / Region", countries],
  ["delivery_flat_no", "Flat / House No / Building / Apartment Name", "text"],
  ["delivery_street_address", "Street Address", "text"],
  ["delivery_city", "City", "text"],
  ["delivery_state_province", "State / Province", states],
  ["delivery_zip_postal_code", "Zip / Postal Code", "text"],
];

const miscFields = [
  ["customer_no", "Customer No.", "text"],
  ["excise_duty", "Excise Duty", "number"],
  ["pending", "Pending", "text"],
  ["sales_person_email", "Sales Person Email", "email"],
  ["sales_commission", "Sales Commission", "number"],
];

export function SalesOrdersPage() {
  const { session, hasPermission } = useAuth();
  const { onNotice } = useOutletContext();
  const [query, setQuery] = useState("");
  const [orderStatus, setOrderStatus] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptySalesOrder);
  const [busy, setBusy] = useState(false);

  const {
    data: result = { items: [], total: 0, page: 1, page_size: 100 },
    loading,
    error,
    refresh,
  } = useResource(
    () =>
      listSalesOrders({
        page,
        pageSize: 25,
        q: query,
        order_status: orderStatus,
      }),
    [session, page, query, orderStatus]
  );

  const orders = result.items || [];
  const isAdmin = session?.user?.user_type === "admin";
  const canCreate = isAdmin || hasPermission("crm.sales_order.create");
  const canUpdate = isAdmin || hasPermission("crm.sales_order.update");
  const canDelete = isAdmin || hasPermission("crm.sales_order.delete");
  const pageCount = Math.max(1, Math.ceil((result.total || 0) / 25));

  function startNew() {
    setEditingId(null);
    setForm(emptySalesOrder);
    setShowForm(true);
  }

  function startEdit(order) {
    const values = Object.fromEntries(
      Object.keys(emptySalesOrder).map((key) => [
        key,
        order[key] != null ? order[key] : "",
      ])
    );
    setEditingId(order.id);
    setForm(values);
    setShowForm(true);
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = { ...form };
      if (editingId) {
        await updateSalesOrder(session.csrf_token, editingId, payload);
      } else {
        await createSalesOrder(session.csrf_token, payload);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptySalesOrder);
      await refresh();
      onNotice(editingId ? "Sales order updated." : "Sales order created.");
    } catch (cause) {
      onNotice(cause.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(order) {
    if (!window.confirm(`Delete the sales order ${order.subject || order.customer_name || ""}?`)) return;
    try {
      await deleteSalesOrder(session.csrf_token, order.id);
      await refresh();
      onNotice("Sales order deleted.");
    } catch (cause) {
      onNotice(cause.message);
    }
  }

  function calculateItemAmount() {
    const qty = Number(form.product_qty) || 0;
    const price = Number(form.list_price) || 0;
    const amount = qty * price;
    setForm((prev) => ({
      ...prev,
      amount,
      sub_total: amount,
      grand_total: amount,
    }));
  }

  function copyAddress() {
    setForm((prev) => ({
      ...prev,
      shipping_country_region: prev.billing_country_region,
      shipping_flat_no: prev.billing_flat_no,
      shipping_street_address: prev.billing_street_address,
      shipping_city: prev.billing_city,
      shipping_state_province: prev.billing_state_province,
      shipping_zip_postal_code: prev.billing_zip_postal_code,
      shipping_latitude: prev.billing_latitude,
      shipping_longitude: prev.billing_longitude,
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
          <h2>Sales Orders</h2>
          <p>
            Create and manage sales orders with ordered items, terms, delivery
            details, addresses, and dispatch tracking.
          </p>
        </div>
        <div className="head-actions">
          <input
            className="search"
            aria-label="Search sales orders"
            placeholder="Search sales orders…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
          />
          <select
            className="sales-order-status-filter"
            aria-label="Filter by order status"
            value={orderStatus}
            onChange={(event) => {
              setOrderStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {orderStatuses.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          {canCreate && (
            <button
              className="primary"
              onClick={showForm ? () => setShowForm(false) : startNew}
            >
              {showForm ? "Close" : "Add sales order"}
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <form className="sales-order-form" onSubmit={save}>
          <div className="sales-order-form-heading">
            <strong>{editingId ? "Edit sales order" : "New sales order"}</strong>
            <span>
              Sales order ownership and create access follow your assigned permissions.
            </span>
          </div>

          <div className="sales-order-section">
            <h3 className="sales-order-section-title">Sales Order Information</h3>
            <div className="sales-order-fields">{mainFields.map(renderInput)}</div>
          </div>

          <div className="sales-order-section">
            <h3 className="sales-order-section-title">Ordered Items</h3>
            <div className="sales-order-items-table">
              <table>
                <thead>
                  <tr>
                    <th>S.NO</th>
                    <th>Product Name</th>
                    <th>HSN Codes</th>
                    <th>Make</th>
                    <th>Size</th>
                    <th>Grade</th>
                    <th>Qty</th>
                    <th>Unit</th>
                    <th>Qty Tolerance</th>
                    <th>List Price(₹)</th>
                    <th>Amount(₹)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>1</td>
                    <td>
                      <input
                        value={form.product_name || ""}
                        onChange={(e) =>
                          setForm({ ...form, product_name: e.target.value })
                        }
                      />
                      <textarea
                        rows="2"
                        placeholder="Description"
                        value={form.product_description || ""}
                        onChange={(e) =>
                          setForm({ ...form, product_description: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <select
                        value={form.hsn_code || ""}
                        onChange={(e) =>
                          setForm({ ...form, hsn_code: e.target.value })
                        }
                      >
                        <option value="">-None-</option>
                        {hsnCodes.map((code) => (
                          <option key={code}>{code}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        value={form.product_make || ""}
                        onChange={(e) =>
                          setForm({ ...form, product_make: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        value={form.product_size || ""}
                        onChange={(e) =>
                          setForm({ ...form, product_size: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        value={form.product_grade || ""}
                        onChange={(e) =>
                          setForm({ ...form, product_grade: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={form.product_qty || ""}
                        onChange={(e) =>
                          setForm({ ...form, product_qty: e.target.value })
                        }
                        onBlur={calculateItemAmount}
                      />
                    </td>
                    <td>
                      <select
                        value={form.product_unit || ""}
                        onChange={(e) =>
                          setForm({ ...form, product_unit: e.target.value })
                        }
                      >
                        <option value="">-None-</option>
                        {units.map((unit) => (
                          <option key={unit}>{unit}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        value={form.qty_tolerance || ""}
                        onChange={(e) =>
                          setForm({ ...form, qty_tolerance: e.target.value })
                        }
                      >
                        <option value="">-None-</option>
                        {qtyToleranceOptions.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        value={form.list_price || ""}
                        onChange={(e) =>
                          setForm({ ...form, list_price: e.target.value })
                        }
                        onBlur={calculateItemAmount}
                      />
                    </td>
                    <td>
                      <input readOnly value={form.amount || 0} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button type="button" className="sales-order-add-row">
              Add row
            </button>
            <div className="sales-order-totals">
              <label>
                Sub Total (₹)
                <input type="number" readOnly value={form.sub_total || 0} />
              </label>
              <label>
                Grand Total (₹)
                <input type="number" readOnly value={form.grand_total || 0} />
              </label>
            </div>
          </div>

          <div className="sales-order-section">
            <h3 className="sales-order-section-title">Terms & Delivery</h3>
            <div className="sales-order-fields">{termsFields.map(renderInput)}</div>
            <div className="sales-order-insurance-row">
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

          <div className="sales-order-section">
            <h3 className="sales-order-section-title">Terms and Conditions</h3>
            <label className="sales-order-notes">
              Terms and Conditions
              <textarea
                rows="3"
                value={form.terms_and_conditions || ""}
                onChange={(e) =>
                  setForm({ ...form, terms_and_conditions: e.target.value })
                }
              />
            </label>
          </div>

          <div className="sales-order-section">
            <div className="sales-order-copy-row">
              <button
                type="button"
                className="text-button"
                onClick={copyAddress}
              >
                Copy Address
              </button>
            </div>
            <h3 className="sales-order-section-title">Address Information</h3>
            <div className="sales-order-address-grid">
              <div className="sales-order-address-card">
                <h4>Billing Address</h4>
                <div className="sales-order-fields">
                  {billingFields.map(renderInput)}
                </div>
                <div className="coord-fields">
                  <label>
                    Latitude
                    <input
                      type="text"
                      value={form.billing_latitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, billing_latitude: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Longitude
                    <input
                      type="text"
                      value={form.billing_longitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, billing_longitude: e.target.value })
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="sales-order-address-card">
                <h4>Shipping Address</h4>
                <div className="sales-order-fields">
                  {shippingFields.map(renderInput)}
                </div>
                <div className="coord-fields">
                  <label>
                    Latitude
                    <input
                      type="text"
                      value={form.shipping_latitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, shipping_latitude: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Longitude
                    <input
                      type="text"
                      value={form.shipping_longitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, shipping_longitude: e.target.value })
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="sales-order-address-card">
                <h4>Delivery Address</h4>
                <div className="sales-order-fields">
                  {deliveryFields.map(renderInput)}
                </div>
                <div className="coord-fields">
                  <label>
                    Latitude
                    <input
                      type="text"
                      value={form.delivery_latitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, delivery_latitude: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Longitude
                    <input
                      type="text"
                      value={form.delivery_longitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, delivery_longitude: e.target.value })
                      }
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="sales-order-section">
            <h3 className="sales-order-section-title">Description Information</h3>
            <label className="sales-order-notes">
              Description
              <textarea
                rows="3"
                value={form.description || ""}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>
          </div>

          <div className="sales-order-section">
            <h3 className="sales-order-section-title">Misc</h3>
            <div className="sales-order-fields">{miscFields.map(renderInput)}</div>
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
              {busy
                ? "Saving…"
                : editingId
                ? "Save changes"
                : "Create sales order"}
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
        <p className="empty">Loading sales orders…</p>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sales Order</th>
                  <th>Customer</th>
                  <th>Order Status</th>
                  <th>Grand Total</th>
                  <th>Owner</th>
                  {(canUpdate || canDelete) && <th />}
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <div className="sales-order-list-name">
                        <strong>{order.subject || order.sales_order_number || "—"}</strong>
                        <small>{order.quote_name || order.deal_name || ""}</small>
                      </div>
                    </td>
                    <td>{order.customer_name || "—"}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          order.order_status === "Open" ||
                          order.order_status === "Confirmed" ||
                          order.order_status === "Delivered"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {order.order_status || "—"}
                      </span>
                    </td>
                    <td className="sales-order-list-total">
                      {order.grand_total != null
                        ? `₹${order.grand_total}`
                        : "—"}
                    </td>
                    <td>
                      {order.owner_name || order.sales_order_owner || "—"}
                    </td>
                    {(canUpdate || canDelete) && (
                      <td className="lead-actions">
                        {canUpdate && (
                          <button
                            className="text-button"
                            onClick={() => startEdit(order)}
                          >
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            className="text-button danger-text"
                            onClick={() => remove(order)}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {!orders.length && (
                  <tr>
                    <td
                      colSpan={canUpdate || canDelete ? 6 : 5}
                      className="empty"
                    >
                      {query || orderStatus
                        ? "No sales orders match these filters."
                        : "No sales orders yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="lead-pagination">
            <span>{result.total || 0} sales orders</span>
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
