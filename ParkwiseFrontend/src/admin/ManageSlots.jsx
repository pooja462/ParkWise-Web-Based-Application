import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

import {
  getAllSlots,
  createSlot,
  updateSlot,
  deleteSlot,
} from "../api/slotApi";

import { getAllLots } from "../api/lotApi";

const initialForm = {
  slotNumber: "",
  slotStatus: "FREE",
  floor: "",
  parkingLotId: "",
};

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (typeof data === "string") return data;
  if (data?.message) return data.message;

  return error?.message || "Something went wrong";
};

function ManageSlots() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [slots, setSlots] = useState([]);
  const [lots, setLots] = useState([]);

  const [formData, setFormData] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);

  const [lotSearch, setLotSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const queryLotId = searchParams.get("lotId");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [slotResponse, lotResponse] = await Promise.all([
  getAllSlots(),
  getAllLots(),
]);

setSlots(
  Array.isArray(slotResponse.data)
    ? slotResponse.data
    : []
);

setLots(
  Array.isArray(lotResponse.data)
    ? lotResponse.data
    : []
);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!queryLotId || lots.length === 0) return;

    const selectedLot = lots.find(
      (lot) => String(lot.parkingLotId) === String(queryLotId)
    );

    if (selectedLot) {
      setLotSearch(selectedLot.parkingLotName || "");
    }
  }, [queryLotId, lots]);

  const filteredSlots = useMemo(() => {
    const searchValue = lotSearch.trim().toLowerCase();

    return slots.filter((slot) => {
      const lot = slot.parkingLot;

      const lotName =
        lot?.parkingLotName?.toLowerCase() || "";

      const lotLocation =
        lot?.location?.toLowerCase() || "";

      const matchesLot =
        !searchValue ||
        lotName.includes(searchValue) ||
        lotLocation.includes(searchValue);

      const slotStatus =
        slot.slotStatus?.toUpperCase() || "";

      const matchesStatus =
        statusFilter === "ALL" ||
        slotStatus === statusFilter;

      return matchesLot && matchesStatus;
    });
  }, [slots, lotSearch, statusFilter]);

  const selectedLot = useMemo(() => {
    if (!formData.parkingLotId) return null;

    return lots.find(
      (lot) =>
        String(lot.parkingLotId) ===
        String(formData.parkingLotId)
    );
  }, [lots, formData.parkingLotId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "parkingLotId") {
      setError("");
    }
  };

  const validateForm = () => {
    if (!formData.slotNumber) {
      return "Slot number is required";
    }

    if (Number(formData.slotNumber) <= 0) {
      return "Slot number must be greater than 0";
    }

    if (!formData.parkingLotId) {
      return "Please select a parking lot";
    }

    const lot = lots.find(
      (item) =>
        String(item.parkingLotId) ===
        String(formData.parkingLotId)
    );

    if (!lot) {
      return "Selected parking lot was not found";
    }

    const floor = Number(formData.floor);

    if (!Number.isInteger(floor)) {
      return "Floor must be a whole number";
    }

    if (floor < 1 || floor > Number(lot.totalFloors)) {
      return `Invalid floor. ${lot.parkingLotName} has floors 1 to ${lot.totalFloors}.`;
    }

    if (!formData.slotStatus) {
      return "Slot status is required";
    }

    return "";
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setError("");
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
      slotNumber: Number(formData.slotNumber),
      slotStatus: formData.slotStatus,
      floor: Number(formData.floor),
      parkingLot: {
        parkingLotId: Number(formData.parkingLotId),
      },
    };

    try {
      setLoading(true);

      if (editingId) {
        await updateSlot(editingId, payload);
        setSuccess("Parking slot updated successfully.");
      } else {
        await createSlot(payload);
        setSuccess("Parking slot created successfully.");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (slot) => {
    setEditingId(slot.parkingSlotId ?? slot.id);

    setFormData({
      slotNumber: slot.slotNumber ?? "",
      slotStatus: slot.slotStatus ?? "FREE",
      floor: slot.floor ?? "",
      parkingLotId:
        slot.parkingLot?.parkingLotId ??
        slot.parkingLotId ??
        "",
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
      "Are you sure you want to delete this parking slot?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await deleteSlot(id);

      setSuccess("Parking slot deleted successfully.");
      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">ADMIN PANEL</p>
          <h1>Manage Parking Slots</h1>
          <p className="page-subtitle">
            Search a parking lot and manage all of its slots.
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
            <h2>
              {editingId ? "Update Parking Slot" : "Add Parking Slot"}
            </h2>
            <p>
              Select a parking lot first. Floor validation is based
              on that lot's total floors.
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
              <label>Parking Lot</label>

              <select
                name="parkingLotId"
                value={formData.parkingLotId}
                onChange={handleChange}
              >
                <option value="">Select parking lot</option>

                {lots.map((lot) => (
                  <option
                    key={lot.parkingLotId}
                    value={lot.parkingLotId}
                  >
                    {lot.parkingLotName} — {lot.location}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Slot Number</label>

              <input
                type="number"
                name="slotNumber"
                min="1"
                value={formData.slotNumber}
                onChange={handleChange}
                placeholder="101"
              />
            </div>

            <div className="form-field">
              <label>Floor</label>

              <input
                type="number"
                name="floor"
                min="1"
                max={selectedLot?.totalFloors || undefined}
                value={formData.floor}
                onChange={handleChange}
                placeholder={
                  selectedLot
                    ? `1 - ${selectedLot.totalFloors}`
                    : "Select lot first"
                }
                disabled={!selectedLot}
              />

              {selectedLot && (
                <small className="floor-help">
                  Available floors: 1 - {selectedLot.totalFloors}
                </small>
              )}
            </div>

            <div className="form-field">
              <label>Slot Status</label>

              <select
                name="slotStatus"
                value={formData.slotStatus}
                onChange={handleChange}
              >
                <option value="FREE">FREE</option>
                <option value="OCCUPIED">OCCUPIED</option>
                <option value="RESERVED">RESERVED</option>
              </select>
            </div>
          </div>

          {selectedLot && (
            <div className="selected-lot-info">
              <div>
                <span>Selected Lot</span>
                <strong>{selectedLot.parkingLotName}</strong>
              </div>

              <div>
                <span>Total Floors</span>
                <strong>{selectedLot.totalFloors}</strong>
              </div>

              <div>
                <span>Total Slots</span>
                <strong>{selectedLot.totalSlots}</strong>
              </div>

              <div>
                <span>Location</span>
                <strong>{selectedLot.location}</strong>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="primary-btn"
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : editingId
                ? "Update Slot"
                : "Create Slot"}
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
            <h2>Parking Slots</h2>
            <p>
              {filteredSlots.length} slot(s) found.
            </p>
          </div>
        </div>

        <div className="filters-row">
          <div className="search-box large-search">
            <span>⌕</span>

            <input
              type="text"
              value={lotSearch}
              onChange={(e) => setLotSearch(e.target.value)}
              placeholder="Search by parking lot name or location..."
            />
          </div>

          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="FREE">Free</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="RESERVED">Reserved</option>
          </select>
        </div>

        {loading && slots.length === 0 ? (
          <div className="empty-state">Loading slots...</div>
        ) : filteredSlots.length === 0 ? (
          <div className="empty-state">
            <h3>No slots found</h3>
            <p>
              Try searching another parking lot name or changing
              the status filter.
            </p>
          </div>
        ) : (
          <div className="slot-grid">
            {filteredSlots.map((slot) => {
              const slotId =
                slot.parkingSlotId ?? slot.id;

              const lot = slot.parkingLot;

              const status =
                slot.slotStatus?.toUpperCase() || "UNKNOWN";

              return (
                <article className="slot-card" key={slotId}>
                  <div className="slot-card-header">
                    <div>
                      <p className="card-label">SLOT</p>
                      <h3>#{slot.slotNumber}</h3>
                    </div>

                    <span
                      className={`status-badge slot-${status.toLowerCase()}`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="slot-lot-name">
                    <span>Parking Lot</span>
                    <strong>
                      {lot?.parkingLotName || "N/A"}
                    </strong>
                  </div>

                  <div className="slot-details">
                    <div>
                      <span>Floor</span>
                      <strong>{slot.floor ?? "N/A"}</strong>
                    </div>

                    <div>
                      <span>Location</span>
                      <strong>{lot?.location || "N/A"}</strong>
                    </div>

                    <div>
                      <span>Total Floors</span>
                      <strong>{lot?.totalFloors ?? "N/A"}</strong>
                    </div>

                    <div>
                      <span>Price / Hour</span>
                      <strong>
                        ₹{lot?.pricePerHour ?? "N/A"}
                      </strong>
                    </div>
                  </div>

                  <div className="card-actions">
                    <button
                      className="secondary-btn small-btn"
                      onClick={() => handleEdit(slot)}
                    >
                      Edit
                    </button>

                    <button
                      className="danger-btn small-btn"
                      onClick={() => handleDelete(slotId)}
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

export default ManageSlots;