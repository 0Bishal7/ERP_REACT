import { useState } from "react";
import { useOutletContext } from "react-router";
import { useAuth } from "../../shared/auth/AuthProvider.jsx";
import { useResource } from "../../shared/hooks/useResource.js";
import { createContact, deleteContact, listContacts, updateContact } from "./api.js";
import {
  accountLevels,
  contactTypes,
  departmentTypes,
  emptyContact,
  leadSources,
} from "./options.js";

const mainFields = [
  ["first_name", "First Name", "text"],
  ["last_name", "Last Name", "text", true],
  ["customer_name", "Customer Name", "text"],
  ["email", "Email", "email"],
  ["mobile_1", "Mobile 1", "tel"],
  ["mobile_2", "Mobile 2", "tel"],
  ["landline_no", "Landline No", "tel"],
  ["landline_no_2", "Landline No2", "tel"],
  ["account_level", "Account Level", accountLevels],
  ["contact_type", "Contact Type", contactTypes],
  ["lead_source", "Lead Source", leadSources],
  ["title", "Title", "text"],
  ["department_type", "Department Type", departmentTypes],
];

const mailingFields = [
  ["mailing_country_region", "Country / Region", "text"],
  ["mailing_flat_no", "Flat / House No / Building / Apartment Name", "text"],
  ["mailing_street_address", "Street Address", "text"],
  ["mailing_city", "City", "text"],
  ["mailing_state_province", "State / Province", "text"],
  ["mailing_zip_postal_code", "Zip / Postal Code", "text"],
];

const otherFields = [
  ["other_country_region", "Country / Region", "text"],
  ["other_flat_no", "Flat / House No / Building / Apartment Name", "text"],
  ["other_street_address", "Street Address", "text"],
  ["other_city", "City", "text"],
  ["other_state_province", "State / Province", "text"],
  ["other_zip_postal_code", "Zip / Postal Code", "text"],
];

export function ContactsPage() {
  const { session, hasPermission } = useAuth();
  const { onNotice } = useOutletContext();
  const [query, setQuery] = useState("");
  const [contactType, setContactType] = useState("");
  const [departmentType, setDepartmentType] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyContact);
  const [busy, setBusy] = useState(false);

  const {
    data: result = { items: [], total: 0, page: 1, page_size: 100 },
    loading,
    error,
    refresh,
  } = useResource(
    () =>
      listContacts({
        page,
        pageSize: 25,
        q: query,
        contact_type: contactType,
        department_type: departmentType,
      }),
    [session, page, query, contactType, departmentType]
  );

  const contacts = result.items || [];
  const canCreate = hasPermission("crm.contact.create");
  const canUpdate = hasPermission("crm.contact.update");
  const canDelete = hasPermission("crm.contact.delete");
  const pageCount = Math.max(1, Math.ceil((result.total || 0) / 25));

  function startNew() {
    setEditingId(null);
    setForm(emptyContact);
    setShowForm(true);
  }

  function startEdit(contact) {
    const values = Object.fromEntries(
      Object.keys(emptyContact).map((key) => [
        key,
        contact[key] != null ? contact[key] : "",
      ])
    );
    setEditingId(contact.id);
    setForm(values);
    setShowForm(true);
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = { ...form };
      if (editingId) {
        await updateContact(session.csrf_token, editingId, payload);
      } else {
        await createContact(session.csrf_token, payload);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyContact);
      await refresh();
      onNotice(editingId ? "Contact updated." : "Contact created.");
    } catch (cause) {
      onNotice(cause.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(contact) {
    if (
      !window.confirm(
        `Delete the contact ${contact.first_name || ""} ${contact.last_name}?`
      )
    )
      return;
    try {
      await deleteContact(session.csrf_token, contact.id);
      await refresh();
      onNotice("Contact deleted.");
    } catch (cause) {
      onNotice(cause.message);
    }
  }

  function copyMailingToOther() {
    setForm((prev) => ({
      ...prev,
      other_country_region: prev.mailing_country_region,
      other_flat_no: prev.mailing_flat_no,
      other_street_address: prev.mailing_street_address,
      other_city: prev.mailing_city,
      other_state_province: prev.mailing_state_province,
      other_zip_postal_code: prev.mailing_zip_postal_code,
      other_latitude: prev.mailing_latitude,
      other_longitude: prev.mailing_longitude,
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
          <option value="">Select…</option>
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
          <h2>Contacts</h2>
          <p>
            Manage people associated with leads, deals, and customers across your
            organization.
          </p>
        </div>
        <div className="head-actions">
          <input
            className="search"
            aria-label="Search contacts"
            placeholder="Search contacts…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
          />
          <select
            className="department-filter"
            aria-label="Filter by department type"
            value={departmentType}
            onChange={(event) => {
              setDepartmentType(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All departments</option>
            {departmentTypes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          {canCreate && (
            <button
              className="primary"
              onClick={showForm ? () => setShowForm(false) : startNew}
            >
              {showForm ? "Close" : "Add contact"}
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <form className="contact-form" onSubmit={save}>
          <div className="contact-form-heading">
            <strong>{editingId ? "Edit contact" : "New contact"}</strong>
            <span>
              Contact ownership and create access follow your assigned permissions.
            </span>
          </div>

          {/* Contact Information */}
          <div className="contact-section">
            <h3 className="contact-section-title">Contact Information</h3>
            <div className="contact-fields">{mainFields.map(renderInput)}</div>
            <div className="contact-whatsapp-row">
              <input
                type="checkbox"
                id="gupshup_whatsapp_opt_in"
                checked={!!form.gupshup_whatsapp_opt_in}
                onChange={(e) =>
                  setForm({ ...form, gupshup_whatsapp_opt_in: e.target.checked })
                }
              />
              <label htmlFor="gupshup_whatsapp_opt_in">
                Gupshup WhatsApp Message Opt-In
              </label>
            </div>
          </div>

          {/* Address Information */}
          <div className="contact-section">
            <div className="contact-copy-row">
              <button
                type="button"
                className="text-button"
                onClick={copyMailingToOther}
              >
                Copy Address
              </button>
            </div>
            <h3 className="contact-section-title">Address Information</h3>
            <div className="contact-address-grid">
              <div className="contact-address-card">
                <h4>Mailing Address</h4>
                <div className="contact-fields">{mailingFields.map(renderInput)}</div>
                <div className="coord-fields">
                  <label>
                    Latitude
                    <input
                      type="text"
                      value={form.mailing_latitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, mailing_latitude: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Longitude
                    <input
                      type="text"
                      value={form.mailing_longitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, mailing_longitude: e.target.value })
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="contact-address-card">
                <h4>Other Address</h4>
                <div className="contact-fields">{otherFields.map(renderInput)}</div>
                <div className="coord-fields">
                  <label>
                    Latitude
                    <input
                      type="text"
                      value={form.other_latitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, other_latitude: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Longitude
                    <input
                      type="text"
                      value={form.other_longitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, other_longitude: e.target.value })
                      }
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Description Information */}
          <div className="contact-section">
            <h3 className="contact-section-title">Description Information</h3>
            <div className="contact-fields">
              <label className="contact-notes">
                Description
                <textarea
                  rows="3"
                  maxLength="5000"
                  value={form.description || ""}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </label>
              <label>
                Secondary Email
                <input
                  type="email"
                  value={form.secondary_email || ""}
                  onChange={(e) =>
                    setForm({ ...form, secondary_email: e.target.value })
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
              {busy
                ? "Saving…"
                : editingId
                ? "Save changes"
                : "Create contact"}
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
        <p className="empty">Loading contacts…</p>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Customer</th>
                  <th>Email / Phone</th>
                  <th>Department</th>
                  <th>Type</th>
                  <th>Owner</th>
                  {(canUpdate || canDelete) && <th />}
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact) => (
                  <tr key={contact.id}>
                    <td>
                      <div className="contact-list-name">
                        <strong>
                          {[contact.first_name, contact.last_name]
                            .filter(Boolean)
                            .join(" ") || "—"}
                        </strong>
                        <small>{contact.title || ""}</small>
                      </div>
                    </td>
                    <td>{contact.customer_name || "—"}</td>
                    <td>
                      {contact.email || contact.mobile_1 || contact.landline_no || "—"}
                    </td>
                    <td>{contact.department_type || "—"}</td>
                    <td>{contact.contact_type || "—"}</td>
                    <td>{contact.owner_name || "—"}</td>
                    {(canUpdate || canDelete) && (
                      <td className="lead-actions">
                        {canUpdate && (
                          <button
                            className="text-button"
                            onClick={() => startEdit(contact)}
                          >
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            className="text-button danger-text"
                            onClick={() => remove(contact)}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {!contacts.length && (
                  <tr>
                    <td
                      colSpan={canUpdate || canDelete ? 7 : 6}
                      className="empty"
                    >
                      {query || departmentType
                        ? "No contacts match these filters."
                        : "No contacts yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="lead-pagination">
            <span>{result.total || 0} contacts</span>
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