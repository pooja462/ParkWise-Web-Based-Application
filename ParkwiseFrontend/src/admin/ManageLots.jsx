import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllLots,
  createLot,
  updateLot,
  deleteLot,
} from "../api/lotApi";

const initialForm = {
  parkingLotName: "",
  location: "",
  totalSlots: "",
  totalFloors: "",
  pricePerHour: "",
  openTime: "",
  closeTime: "",
  isActive: true,
};

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (typeof data === "string") return data;
  if (data?.message) return data.message;

  return error?.message || "Something went wrong";
};

function ManageLots() {
  const navigate = useNavigate();

  const [lots, setLots] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchLots = async () => {
    try {
      setLoading(true);
      setError("");

     const response = await getAllLots();
setLots(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLots();
  }, []);

  const filteredLots = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return lots;

    return lots.filter((lot) => {
      const name = lot.parkingLotName?.toLowerCase() || "";
      const location = lot.location?.toLowerCase() || "";

      return name.includes(value) || location.includes(value);
    });
  }, [lots, search]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validateForm = () => {
    if (!formData.parkingLotName.trim()) {
      return "Parking lot name is required";
    }

    if (!formData.location.trim()) {
      return "Location is required";
    }

    if (!formData.totalSlots || Number(formData.totalSlots) <= 0) {
      return "Total slots must be greater than 0";
    }

    if (!formData.totalFloors || Number(formData.totalFloors) <= 0) {
      return "Total floors must be greater than 0";
    }

    if (
      formData.pricePerHour === "" ||
      Number(formData.pricePerHour) < 0
    ) {
      return "Price per hour cannot be negative";
    }

    if (!formData.openTime) {
      return "Open time is required";
    }

    if (!formData.closeTime) {
      return "Close time is required";
    }

    if (formData.openTime >= formData.closeTime) {
      return "Open time must be before close time";
    }

    return "";
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      parkingLotName: formData.parkingLotName.trim(),
      location: formData.location.trim(),
      totalSlots: Number(formData.totalSlots),
      totalFloors: Number(formData.totalFloors),
      pricePerHour: Number(formData.pricePerHour),
      openTime: formData.openTime,
      closeTime: formData.closeTime,
      active: Boolean(formData.isActive),
    };

    try {
      setLoading(true);

      if (editingId) {
        await updateLot(editingId, payload);
        setSuccess("Parking lot updated successfully.");
      } else {
        await createLot(payload);
        setSuccess("Parking lot created successfully.");
      }

      resetForm();
      await fetchLots();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (lot) => {
    setEditingId(lot.parkingLotId);

    setFormData({
      parkingLotName: lot.parkingLotName || "",
      location: lot.location || "",
      totalSlots: lot.totalSlots ?? "",
      totalFloors: lot.totalFloors ?? "",
      pricePerHour: lot.pricePerHour ?? "",
      openTime: lot.openTime || "",
      closeTime: lot.closeTime || "",
      isActive: lot.active ?? lot.isActive ?? false,
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this parking lot?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await deleteLot(id);

      setSuccess("Parking lot deleted successfully.");
      await fetchLots();

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleViewSlots = (lotId) => {
    navigate(`/admin/slots?lotId=${lotId}`);
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">ADMIN PANEL</p>
          <h1>Manage Parking Lots</h1>
          <p className="page-subtitle">
            Create, update and manage all parking locations.
          </p>
        </div>

        <button
          className="secondary-btn"
          onClick={() => navigate("/admin")}
        >
          ← Dashboard
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <section className="admin-card form-card">
        <div className="section-title">
          <div>
            <h2>{editingId ? "Update Parking Lot" : "Add Parking Lot"}</h2>
            <p>
              {editingId
                ? "Update the selected parking lot details."
                : "Enter details for the new parking lot."}
            </p>
          </div>

          {editingId && (
            <button className="ghost-btn" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label>Parking Lot Name</label>
              <input
                type="text"
                name="parkingLotName"
                value={formData.parkingLotName}
                onChange={handleChange}
                placeholder="e.g. City Mall Parking"
              />
            </div>

            <div className="form-field">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Civil Lines"
              />
            </div>

            <div className="form-field">
              <label>Total Slots</label>
              <input
                type="number"
                name="totalSlots"
                min="1"
                value={formData.totalSlots}
                onChange={handleChange}
                placeholder="100"
              />
            </div>

            <div className="form-field">
              <label>Total Floors</label>
              <input
                type="number"
                name="totalFloors"
                min="1"
                value={formData.totalFloors}
                onChange={handleChange}
                placeholder="3"
              />
              <small>Floors will be numbered 1 to this value.</small>
            </div>

            <div className="form-field">
              <label>Price Per Hour</label>
              <input
                type="number"
                name="pricePerHour"
                min="0"
                value={formData.pricePerHour}
                onChange={handleChange}
                placeholder="50"
              />
            </div>

            <div className="form-field">
              <label>Open Time</label>
              <input
                type="time"
                name="openTime"
                value={formData.openTime}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label>Close Time</label>
              <input
                type="time"
                name="closeTime"
                value={formData.closeTime}
                onChange={handleChange}
              />
            </div>

            <div className="form-field checkbox-field">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                />
                <span>Parking lot is active</span>
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="primary-btn"
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : editingId
                ? "Update Parking Lot"
                : "Create Parking Lot"}
            </button>

            {editingId && (
              <button
                type="button"
                className="secondary-btn"
                onClick={resetForm}
              >
                Reset
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="content-section">
        <div className="section-heading-row">
          <div>
            <h2>All Parking Lots</h2>
            <p>{filteredLots.length} parking lot(s) found.</p>
          </div>

          <div className="search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search lot name or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading && lots.length === 0 ? (
          <div className="empty-state">Loading parking lots...</div>
        ) : filteredLots.length === 0 ? (
          <div className="empty-state">
            No parking lots found.
          </div>
        ) : (
          <div className="lot-grid">
            {filteredLots.map((lot) => {
              const active = lot.active ?? lot.isActive;

              return (
                <article
                  className="parking-card"
                  key={lot.parkingLotId}
                >
                  <div className="card-top">
                    <div>
                      <p className="card-label">PARKING LOT</p>
                      <h3>{lot.parkingLotName}</h3>
                    </div>

                    <span
                      className={`status-badge ${
                        active ? "status-active" : "status-inactive"
                      }`}
                    >
                      {active ? "ACTIVE" : "INACTIVE"}
                    </span>
                  </div>

                  <p className="location-text">
                    📍 {lot.location}
                  </p>

                  <div className="details-grid">
                    <div>
                      <span>Slots</span>
                      <strong>{lot.totalSlots}</strong>
                    </div>

                    <div>
                      <span>Floors</span>
                      <strong>{lot.totalFloors}</strong>
                    </div>

                    <div>
                      <span>Price / Hour</span>
                      <strong>₹{lot.pricePerHour}</strong>
                    </div>

                    <div>
                      <span>Timing</span>
                      <strong>
                        {lot.openTime} - {lot.closeTime}
                      </strong>
                    </div>
                  </div>

                  <div className="card-actions">
                    <button
                      className="primary-btn small-btn"
                      onClick={() =>
                        handleViewSlots(lot.parkingLotId)
                      }
                    >
                      View Slots
                    </button>

                    <button
                      className="secondary-btn small-btn"
                      onClick={() => handleEdit(lot)}
                    >
                      Edit
                    </button>

                    <button
                      className="danger-btn small-btn"
                      onClick={() =>
                        handleDelete(lot.parkingLotId)
                      }
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default ManageLots;