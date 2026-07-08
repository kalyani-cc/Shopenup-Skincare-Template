"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  useAddressMutation,
  useCustomer,
  useDeleteCustomerAddress,
} from "@/hooks/customer";
import { useToast } from "@/components/ui";
import {
  getAllIndiaStatesCities,
  getCitiesByStateCode,
} from "@/data/india-states-cities";
import {
  AddressFormValues,
  isIndia,
  validateAddressForm,
} from "@/lib/util/address-validation";
import type { HttpTypes } from "@shopenup/types";

const EMPTY_FORM: AddressFormValues = {
  first_name: "",
  last_name: "",
  company: "",
  address_1: "",
  address_2: "",
  city: "",
  postal_code: "",
  province: "",
  country_code: "in",
  phone: "",
};

function getStateName(stateCode?: string | null) {
  if (!stateCode) return "";
  const states = Object.values(getAllIndiaStatesCities());
  return states.find((state) => state.stateCode === stateCode)?.stateName || stateCode;
}

export default function ProfileAddresses() {
  const { data: customer, isLoading } = useCustomer();
  const { showToast } = useToast();
  const addAddress = useAddressMutation();
  const deleteAddress = useDeleteCustomerAddress();

  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<AddressFormValues>(EMPTY_FORM);
  const [validationErrors, setValidationErrors] = useState<Record<string, boolean>>(
    {}
  );
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id?: string }>({
    open: false,
  });

  const updateAddress = useAddressMutation(editingAddressId || undefined);

  const states = useMemo(() => Object.values(getAllIndiaStatesCities()), []);
  const cities = useMemo(
    () => getCitiesByStateCode(addressForm.province),
    [addressForm.province]
  );

  const resetAddressForm = () => {
    setAddressForm(EMPTY_FORM);
    setValidationErrors({});
  };

  const updateField = (field: keyof AddressFormValues, value: string) => {
    setAddressForm((current) => ({ ...current, [field]: value }));
    if (validationErrors[field]) {
      setValidationErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const { valid, errors } = validateAddressForm(addressForm);
    setValidationErrors(errors);

    if (!valid) {
      if (errors.first_name || errors.last_name || errors.address_1) {
        showToast("Please fill in all required fields", "error");
      } else if (errors.country || errors.province) {
        showToast("Please select both country and state", "error");
      } else if (errors.city) {
        showToast("Please select a city", "error");
      } else if (errors.phone) {
        showToast("Please enter a valid phone number", "error");
      } else if (errors.postal_code) {
        showToast(
          isIndia(addressForm.country_code)
            ? "Please enter a valid 6-digit PIN code"
            : "Please enter a valid postal code",
          "error"
        );
      }
      return;
    }

    try {
      const payload = {
        first_name: addressForm.first_name,
        last_name: addressForm.last_name,
        company: addressForm.company || null,
        address_1: addressForm.address_1,
        address_2: addressForm.address_2 || null,
        city: addressForm.city,
        postal_code: addressForm.postal_code,
        province: addressForm.province,
        country_code: addressForm.country_code,
        phone: addressForm.phone,
      };

      const result = editingAddressId
        ? await updateAddress.mutateAsync(payload)
        : await addAddress.mutateAsync(payload);

      if (!result.success) {
        throw new Error(result.error || "Failed to save address");
      }

      showToast(
        editingAddressId
          ? "Address updated successfully"
          : "Address added successfully",
        "success"
      );

      setIsAddingAddress(false);
      setEditingAddressId(null);
      resetAddressForm();
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to save address",
        "error"
      );
    }
  };

  const startEdit = (address: HttpTypes.StoreCustomerAddress) => {
    setIsAddingAddress(false);
    setEditingAddressId(address.id);
    setAddressForm({
      first_name: address.first_name || "",
      last_name: address.last_name || "",
      company: address.company || "",
      address_1: address.address_1 || "",
      address_2: address.address_2 || "",
      city: address.city || "",
      postal_code: address.postal_code || "",
      province: address.province || "",
      country_code: (address.country_code || "in").toLowerCase(),
      phone: address.phone || "",
    });
    setValidationErrors({});
  };

  const handleDelete = async () => {
    if (!deleteDialog.id) return;

    try {
      await deleteAddress.mutateAsync(deleteDialog.id);
      setDeleteDialog({ open: false });
      showToast("Address deleted", "success");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to delete address",
        "error"
      );
    }
  };

  const showForm = isAddingAddress || editingAddressId;
  const addresses = customer?.addresses || [];
  const isSaving = addAddress.isPending || updateAddress.isPending;

  if (isLoading) {
    return (
      <div className="myaccount-content">
        <p>Loading addresses...</p>
      </div>
    );
  }

  return (
    <div className="myaccount-content profile-addresses">
      {deleteDialog.open ? (
        <div className="myaccount-modal-overlay" role="presentation">
          <div className="myaccount-modal" role="dialog" aria-modal="true">
            <h4>Delete address?</h4>
            <p>This action cannot be undone.</p>
            <div className="myaccount-modal-actions">
              <button
                type="button"
                className="account-btn account-btn-outline"
                onClick={() => setDeleteDialog({ open: false })}
              >
                Cancel
              </button>
              <button
                type="button"
                className="account-btn account-btn-danger"
                disabled={deleteAddress.isPending}
                onClick={handleDelete}
              >
                {deleteAddress.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h3 className="mb-0">My Addresses</h3>
        <button
          type="button"
          className="account-btn account-btn-primary"
          onClick={() => {
            if (showForm) {
              setIsAddingAddress(false);
              setEditingAddressId(null);
              resetAddressForm();
              return;
            }
            setEditingAddressId(null);
            resetAddressForm();
            setIsAddingAddress(true);
          }}
        >
          {showForm ? "Close" : "Add New Address"}
        </button>
      </div>

      {showForm ? (
        <div className="profile-address-form-wrap mb-4">
          <h4 className="profile-address-form-title">
            {editingAddressId ? "Edit Address" : "Add New Address"}
          </h4>
          <p className="profile-address-form-note">
            Fields marked with <span className="text-danger">*</span> are required
          </p>

          <form onSubmit={handleSubmit} className="account-details-form">
            <div className="row">
              <div className="col-md-6">
                <div className="single-input-item">
                  <label htmlFor="addr-first-name">
                    First Name <span className="text-danger">*</span>
                  </label>
                  <input
                    id="addr-first-name"
                    type="text"
                    value={addressForm.first_name}
                    onChange={(event) =>
                      updateField("first_name", event.target.value)
                    }
                    className={validationErrors.first_name ? "is-invalid" : ""}
                    placeholder="First name"
                  />
                </div>
              </div>
              <div className="col-md-6">
                <div className="single-input-item">
                  <label htmlFor="addr-last-name">
                    Last Name <span className="text-danger">*</span>
                  </label>
                  <input
                    id="addr-last-name"
                    type="text"
                    value={addressForm.last_name}
                    onChange={(event) =>
                      updateField("last_name", event.target.value)
                    }
                    className={validationErrors.last_name ? "is-invalid" : ""}
                    placeholder="Last name"
                  />
                </div>
              </div>
              <div className="col-md-12">
                <div className="single-input-item">
                  <label htmlFor="addr-company">Company</label>
                  <input
                    id="addr-company"
                    type="text"
                    value={addressForm.company}
                    onChange={(event) =>
                      updateField("company", event.target.value)
                    }
                    placeholder="Company name (optional)"
                  />
                </div>
              </div>
              <div className="col-md-12">
                <div className="single-input-item">
                  <label htmlFor="addr-line-1">
                    Address Line 1 <span className="text-danger">*</span>
                  </label>
                  <input
                    id="addr-line-1"
                    type="text"
                    value={addressForm.address_1}
                    onChange={(event) =>
                      updateField("address_1", event.target.value)
                    }
                    className={validationErrors.address_1 ? "is-invalid" : ""}
                    placeholder="House no, street, area"
                  />
                </div>
              </div>
              <div className="col-md-12">
                <div className="single-input-item">
                  <label htmlFor="addr-line-2">Address Line 2</label>
                  <input
                    id="addr-line-2"
                    type="text"
                    value={addressForm.address_2}
                    onChange={(event) =>
                      updateField("address_2", event.target.value)
                    }
                    placeholder="Apartment, suite, etc."
                  />
                </div>
              </div>
              <div className="col-md-4">
                <div className="single-input-item">
                  <label htmlFor="addr-country">
                    Country <span className="text-danger">*</span>
                  </label>
                  <select
                    id="addr-country"
                    value={addressForm.country_code}
                    onChange={(event) => {
                      const countryCode = event.target.value;
                      setAddressForm((current) => ({
                        ...current,
                        country_code: countryCode,
                        province: "",
                        city: "",
                        postal_code: "",
                      }));
                      setValidationErrors((current) => {
                        const next = { ...current };
                        delete next.country;
                        delete next.province;
                        delete next.city;
                        delete next.postal_code;
                        return next;
                      });
                    }}
                    className={validationErrors.country ? "is-invalid" : ""}
                  >
                    <option value="in">India</option>
                  </select>
                </div>
              </div>
              <div className="col-md-4">
                <div className="single-input-item">
                  <label htmlFor="addr-state">
                    State <span className="text-danger">*</span>
                  </label>
                  <select
                    id="addr-state"
                    value={addressForm.province}
                    onChange={(event) => {
                      updateField("province", event.target.value);
                      updateField("city", "");
                    }}
                    className={validationErrors.province ? "is-invalid" : ""}
                  >
                    <option value="">Select state</option>
                    {states.map((state) => (
                      <option key={state.stateCode} value={state.stateCode}>
                        {state.stateName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="col-md-4">
                <div className="single-input-item">
                  <label htmlFor="addr-city">
                    City <span className="text-danger">*</span>
                  </label>
                  <select
                    id="addr-city"
                    value={addressForm.city}
                    onChange={(event) => updateField("city", event.target.value)}
                    className={validationErrors.city ? "is-invalid" : ""}
                  >
                    <option value="">Select city</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="col-md-6">
                <div className="single-input-item">
                  <label htmlFor="addr-phone">
                    Phone <span className="text-danger">*</span>
                  </label>
                  <input
                    id="addr-phone"
                    type="text"
                    value={addressForm.phone}
                    onChange={(event) => updateField("phone", event.target.value)}
                    className={validationErrors.phone ? "is-invalid" : ""}
                    placeholder="e.g. 9876543210"
                  />
                </div>
              </div>
              <div className="col-md-6">
                <div className="single-input-item">
                  <label htmlFor="addr-postal">
                    Postal Code <span className="text-danger">*</span>
                  </label>
                  <input
                    id="addr-postal"
                    type="text"
                    value={addressForm.postal_code}
                    onChange={(event) =>
                      updateField(
                        "postal_code",
                        event.target.value.replace(/\D/g, "").slice(0, 6)
                      )
                    }
                    className={validationErrors.postal_code ? "is-invalid" : ""}
                    placeholder="6-digit PIN code"
                  />
                </div>
              </div>
            </div>

            <div className="d-flex flex-wrap justify-content-end gap-2 mt-3">
              <button
                type="button"
                className="account-btn account-btn-outline"
                onClick={() => {
                  setIsAddingAddress(false);
                  setEditingAddressId(null);
                  resetAddressForm();
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="account-btn account-btn-primary"
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save Address"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {!showForm && addresses.length > 0 ? (
        <div className="profile-address-list">
          {addresses.map((address) => (
            <div key={address.id} className="profile-address-card">
              <div className="profile-address-card-body">
                <h4>
                  {address.first_name} {address.last_name}
                </h4>
                {address.company ? <p>{address.company}</p> : null}
                <p>{address.address_1}</p>
                {address.address_2 ? <p>{address.address_2}</p> : null}
                <p>
                  {address.city}, {getStateName(address.province)}{" "}
                  {address.postal_code}
                </p>
                <p className="text-uppercase">{address.country_code}</p>
                {address.phone ? <p>Phone: {address.phone}</p> : null}
              </div>
              <div className="profile-address-card-actions">
                <button
                  type="button"
                  className="account-btn account-btn-secondary"
                  onClick={() => startEdit(address)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="account-btn account-btn-danger"
                  onClick={() =>
                    setDeleteDialog({ open: true, id: address.id })
                  }
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {!showForm && addresses.length === 0 ? (
        <div className="profile-address-empty text-center py-5">
          <h4 className="mb-2">No addresses yet</h4>
          <p className="mb-4">
            Add your first shipping address to speed up checkout.
          </p>
          <button
            type="button"
            className="account-btn account-btn-primary"
            onClick={() => {
              resetAddressForm();
              setIsAddingAddress(true);
            }}
          >
            Add Address
          </button>
        </div>
      ) : null}
    </div>
  );
}
