"use client";

import Image from "next/image";
import { useEffect } from "react";
import { convertToLocale } from "@lib/util/money";
import { ItemWithDeliveryStatus } from "@lib/util/returns";
import { uploadImage } from "@lib/util/image-upload";
import { HttpTypes } from "@shopenup/types";

export type ReturnItemSelection = {
  id: string;
  quantity: number;
  return_reason_id?: string;
  note?: string;
  images?: string[];
};

type ReturnItemSelectorProps = {
  items: ItemWithDeliveryStatus[];
  returnReasons: HttpTypes.StoreReturnReason[];
  onItemSelectionChange: (item: ReturnItemSelection) => void;
  onItemRemove: (itemId: string) => void;
  selectedItems: ReturnItemSelection[];
  currencyCode: string;
};

function resolveImageUrl(imageUrl: string) {
  let absoluteUrl = imageUrl;
  if (!absoluteUrl.startsWith("http")) {
    const backendUrl =
      process.env.NEXT_PUBLIC_SHOPENUP_BACKEND_URL || "http://localhost:9000";
    absoluteUrl = absoluteUrl.startsWith("/")
      ? `${backendUrl}${absoluteUrl}`
      : `${backendUrl}/${absoluteUrl}`;
  }
  if (!absoluteUrl.includes("/static/")) {
    try {
      const urlObj = new URL(absoluteUrl);
      const filename = urlObj.pathname.split("/").pop();
      if (filename) {
        absoluteUrl = `${urlObj.origin}/static/${filename}`;
      }
    } catch {
      // keep original url
    }
  }
  return absoluteUrl;
}

export default function ReturnItemSelector({
  items,
  returnReasons,
  onItemSelectionChange,
  onItemRemove,
  selectedItems,
  currencyCode,
}: ReturnItemSelectorProps) {
  useEffect(() => {
    selectedItems.forEach((selectedItem) => {
      const item = items.find((i) => i.id === selectedItem.id);
      if (item && item.isDelivered && item.returnableQuantity === 0) {
        onItemRemove(selectedItem.id);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const handleCheckboxChange = (itemId: string, checked: boolean) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) return;
    if (checked && item.returnableQuantity === 0) return;

    if (checked) {
      const quantityToReturn =
        item.returnableQuantity > 0 ? item.returnableQuantity : item.quantity;
      const existingSelection = selectedItems.find((si) => si.id === itemId);
      onItemSelectionChange({
        id: itemId,
        quantity: quantityToReturn,
        return_reason_id: "",
        note: "",
        images: existingSelection?.images || [],
      });
    } else {
      onItemRemove(itemId);
    }
  };

  const handleImageUpload = async (
    file: File,
    selectedItem: ReturnItemSelection
  ) => {
    try {
      const uploadedFile = await uploadImage(file);
      if (!uploadedFile.url) {
        throw new Error("No URL returned from upload");
      }
      onItemSelectionChange({
        ...selectedItem,
        images: [...(selectedItem.images || []), uploadedFile.url],
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to upload image";
      alert(`Failed to upload image: ${message}`);
    }
  };

  const nonReturnableItems = items.filter((item) => !item.isReturnable);
  const itemsToShow = items.length > 0 ? items : [];

  return (
    <div className="return-item-selector">
      {itemsToShow.length > 0 ? (
        <div>
          <h4 className="return-section-title">Select Items to Return</h4>
          <div className="return-item-list">
            {itemsToShow.map((item) => {
              const isSelected = selectedItems.some((si) => si.id === item.id);
              const isAlreadyReturned =
                item.returnableQuantity === 0 && item.isDelivered;
              const thumbnail =
                item.thumbnail || item.variant?.product?.thumbnail;

              return (
                <div
                  key={item.id}
                  className={`return-item-card${isSelected ? " is-selected" : ""}${isAlreadyReturned ? " is-disabled" : ""}`}
                >
                  <div className="return-item-card-body">
                    <div className="return-item-thumb">
                      {thumbnail ? (
                        <Image
                          src={thumbnail}
                          alt={item.title}
                          width={64}
                          height={64}
                          className="return-item-image"
                        />
                      ) : (
                        <div className="return-item-image-placeholder">—</div>
                      )}
                    </div>

                    <div className="return-item-info">
                      <h5 className="return-item-title">{item.title}</h5>
                      {item.variant_title ? (
                        <p className="return-item-variant">
                          Variant: {item.variant_title}
                        </p>
                      ) : null}
                      <p className="return-item-meta">
                        {item.returnableQuantity === 0 && item.isDelivered ? (
                          <span className="text-danger">Already returned</span>
                        ) : item.isReturnable ? (
                          <>
                            Available to return: {item.returnableQuantity}{" "}
                            {item.returnableQuantity === 1 ? "item" : "items"}
                          </>
                        ) : item.isDelivered ? (
                          <>
                            Delivered: {item.deliveredQuantity || item.quantity}{" "}
                            of {item.quantity}
                          </>
                        ) : (
                          <>Quantity: {item.quantity}</>
                        )}
                      </p>
                      <p className="return-item-price">
                        {convertToLocale({
                          amount: item.unit_price,
                          currency_code: currencyCode,
                        })}
                      </p>
                    </div>

                    <div className="return-item-action">
                      {isAlreadyReturned ? (
                        <span className="return-item-disabled-label">
                          Already returned
                        </span>
                      ) : (
                        <label className="return-item-checkbox-label">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) =>
                              handleCheckboxChange(item.id, e.target.checked)
                            }
                          />
                          <span>{isSelected ? "Selected" : "Select"}</span>
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="return-empty-notice">
          No items are available for return. Items must be delivered before they
          can be returned.
        </div>
      )}

      {selectedItems.length > 0 ? (
        <div className="return-selected-section">
          <h4 className="return-section-title">
            Selected Items ({selectedItems.length})
          </h4>
          <div className="return-selected-list">
            {selectedItems.map((selectedItem) => {
              const item = items.find((i) => i.id === selectedItem.id);
              if (!item) return null;
              const thumbnail =
                item.thumbnail || item.variant?.product?.thumbnail;

              return (
                <div key={selectedItem.id} className="return-selected-card">
                  <div className="return-selected-header">
                    <div className="return-item-thumb">
                      {thumbnail ? (
                        <Image
                          src={thumbnail}
                          alt={item.title}
                          width={64}
                          height={64}
                          className="return-item-image"
                        />
                      ) : (
                        <div className="return-item-image-placeholder">—</div>
                      )}
                    </div>
                    <div className="return-item-info">
                      <h5 className="return-item-title">{item.title}</h5>
                      <p className="return-item-meta">
                        Qty: {selectedItem.quantity} ×{" "}
                        {convertToLocale({
                          amount: item.unit_price,
                          currency_code: currencyCode,
                        })}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="return-remove-btn"
                      onClick={() => onItemRemove(selectedItem.id)}
                      aria-label="Remove item"
                    >
                      ×
                    </button>
                  </div>

                  <div className="return-field">
                    <label className="form-label">
                      Reason{" "}
                      {returnReasons.length > 0 ? "(Optional)" : ""}
                    </label>
                    {returnReasons.length > 0 ? (
                      <select
                        className="form-control"
                        value={selectedItem.return_reason_id || ""}
                        onChange={(e) =>
                          onItemSelectionChange({
                            ...selectedItem,
                            return_reason_id: e.target.value,
                          })
                        }
                      >
                        <option value="">Select a reason...</option>
                        {returnReasons.map((reason) => (
                          <option key={reason.id} value={reason.id}>
                            {reason.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-muted mb-0">
                        No return reasons available
                      </p>
                    )}
                  </div>

                  <div className="return-field">
                    <label className="form-label">
                      Additional Note (Optional)
                    </label>
                    <textarea
                      className="form-control"
                      rows={2}
                      maxLength={500}
                      value={selectedItem.note || ""}
                      placeholder="Provide any additional information about this return..."
                      onChange={(e) =>
                        onItemSelectionChange({
                          ...selectedItem,
                          note: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="return-field">
                    <label className="form-label">
                      Defect Images{" "}
                      {selectedItem.images?.length
                        ? `(${selectedItem.images.length})`
                        : "(Optional)"}
                    </label>
                    {selectedItem.images && selectedItem.images.length > 0 ? (
                      <div className="return-defect-images">
                        {selectedItem.images.map((imageUrl, imageIndex) => (
                          <div
                            key={`${imageUrl}-${imageIndex}`}
                            className="return-defect-image-wrap"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={resolveImageUrl(imageUrl)}
                              alt={`Defect ${imageIndex + 1}`}
                              className="return-defect-image"
                            />
                            <button
                              type="button"
                              className="return-defect-remove"
                              onClick={() =>
                                onItemSelectionChange({
                                  ...selectedItem,
                                  images: selectedItem.images?.filter(
                                    (_, index) => index !== imageIndex
                                  ),
                                })
                              }
                              aria-label="Remove image"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    <label
                      htmlFor={`return-image-${selectedItem.id}`}
                      className="return-upload-btn"
                    >
                      {selectedItem.images?.length
                        ? "Add More Images"
                        : "Upload Defect Image"}
                    </label>
                    <input
                      id={`return-image-${selectedItem.id}`}
                      type="file"
                      accept="image/*"
                      className="d-none"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleImageUpload(file, selectedItem);
                        }
                        e.target.value = "";
                      }}
                    />
                    <p className="return-upload-hint">
                      Upload images showing the defect or issue with this item.
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {nonReturnableItems.length > 0 ? (
        <div className="return-non-returnable">
          <h5 className="return-section-subtitle">Not Available for Return</h5>
          {nonReturnableItems.map((item) => (
            <div key={item.id} className="return-non-returnable-item">
              <span>{item.title}</span>
              <span className="return-badge">
                {!item.isDelivered ? "Not delivered" : "Not returnable"}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
