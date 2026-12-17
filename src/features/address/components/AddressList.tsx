"use client";

import React, { useState } from "react";
import { Plus, MapPin, Pencil, RefreshCw, ChevronUp, Home, Briefcase, Phone } from "lucide-react";
import AddressCard from "./AddressCard";
import type { AddressData } from "../hook/useAddressHook";

interface AddressListProps {
  addresses: AddressData[];
  selectedAddress: AddressData | null;
  onSelect: (address: AddressData) => void;
  onEdit: (address: AddressData) => void;
  onDelete: (address: AddressData) => void;
  onToggleDefault?: (address: AddressData, makeDefault: boolean) => void;
  deletingAddressId: number | null;
  onAdd: () => void;
}

const AddressList = ({
  addresses,
  selectedAddress,
  onSelect,
  onEdit,
  onDelete,
  onToggleDefault,
  deletingAddressId,
  onAdd,
}: AddressListProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  if (addresses.length === 0) {
    return (
      <div className="lg:col-span-8">
        <div className="border-2 border-dashed border-[#D9A441]/50 bg-white/60 rounded-3xl p-10 sm:p-14 text-center space-y-4 shadow-sm">
          <div className="w-20 h-20 rounded-full bg-[#FDFBF7] text-[#D9A441] mx-auto flex items-center justify-center border border-[#EADBCA] shadow-sm">
            <MapPin className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-serif font-bold text-[#0F3D2E] tracking-wide">
              No Addresses Saved
            </h2>

            <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto leading-relaxed">
              Add your home or office address to continue ordering your royal
              dining delicacies.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#D9A441] hover:text-[#C69232] uppercase tracking-wider group transition-colors"
            >
              <span>+ Add One Now</span>
              <span className="block w-0 group-hover:w-full h-0.5 bg-[#D9A441] transition-all" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeAddress = selectedAddress || addresses[0];
  const labelText = (activeAddress?.address_type || "Address").toUpperCase();
  const isHome = labelText === "HOME";
  const isWork = labelText === "WORK";

  if (!isExpanded && activeAddress) {
    return (
      <div className="lg:col-span-8 space-y-4">
        <div className="rounded-2xl border-2 border-[#0F3D2E] bg-white p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isHome
                    ? "bg-[#D9A441] text-white"
                    : isWork
                    ? "bg-[#0F3D2E] text-white"
                    : "bg-[#FDFBF7] border border-[#EADBCA] text-[#0F3D2E]"
                }`}
              >
                {isHome ? (
                  <Home className="w-4 h-4" />
                ) : isWork ? (
                  <Briefcase className="w-4 h-4" />
                ) : (
                  <MapPin className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F3D2E]">
                    {labelText}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#0F3D2E] border border-emerald-200">
                    Selected
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900 truncate mt-0.5">
                  {activeAddress.full_name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onEdit(activeAddress)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-200 bg-stone-50 hover:bg-stone-100 text-xs font-bold text-slate-700 transition cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>

              {addresses.length > 1 && (
                <button
                  type="button"
                  onClick={() => setIsExpanded(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F3D2E] hover:bg-[#165742] text-white text-xs font-bold transition cursor-pointer shadow-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Change</span>
                </button>
              )}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed line-clamp-2">
            {[activeAddress.address_line, activeAddress.city, activeAddress.state]
              .filter(Boolean)
              .join(", ")}
            {activeAddress.pincode ? ` - ${activeAddress.pincode}` : ""}
          </p>

          <div className="flex items-center justify-between pt-1 border-t border-stone-100 text-xs text-stone-500">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <Phone className="w-3.5 h-3.5 text-[#0F3D2E]" />
              {activeAddress.phone_number}
            </span>
            {addresses.length > 1 && (
              <button
                type="button"
                onClick={() => setIsExpanded(true)}
                className="text-[11px] font-bold text-[#0F3D2E] underline hover:text-[#D9A441] cursor-pointer"
              >
                View all {addresses.length} saved addresses
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="w-full group cursor-pointer border-2 border-dashed border-[#D9A441]/60 hover:border-[#D9A441] bg-white/40 hover:bg-[#FDF9F0] rounded-2xl p-3.5 flex items-center justify-center gap-2.5 text-[#0F3D2E] transition-all duration-200"
        >
          <div className="w-6 h-6 rounded-full bg-[#D9A441]/15 text-[#D9A441] group-hover:bg-[#D9A441] group-hover:text-white flex items-center justify-center transition-colors">
            <Plus className="w-4 h-4" />
          </div>
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0F3D2E]">
            Add Another Address
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="lg:col-span-8 space-y-4">
      {addresses.length > 1 && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
            All Saved Addresses ({addresses.length})
          </span>
          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0F3D2E] hover:underline cursor-pointer"
          >
            <ChevronUp className="w-4 h-4" />
            <span>Show Selected Only</span>
          </button>
        </div>
      )}

      {addresses.map((address) => (
        <AddressCard
          key={address.id}
          address={address}
          isSelected={selectedAddress?.id === address.id}
          onSelect={() => {
            onSelect(address);
            setIsExpanded(false);
          }}
          onEdit={() => onEdit(address)}
          onDelete={() => onDelete(address)}
          onToggleDefault={onToggleDefault}
          isDeleting={deletingAddressId === address.id}
        />
      ))}

      <button
        type="button"
        onClick={onAdd}
        className="w-full group cursor-pointer border-2 border-dashed border-[#D9A441]/60 hover:border-[#D9A441] bg-white/40 hover:bg-[#FDF9F0] rounded-2xl p-4 flex items-center justify-center gap-3 text-[#0F3D2E] transition-all duration-200"
      >
        <div className="w-7 h-7 rounded-full bg-[#D9A441]/15 text-[#D9A441] group-hover:bg-[#D9A441] group-hover:text-white flex items-center justify-center transition-colors">
          <Plus className="w-4 h-4" />
        </div>

        <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0F3D2E]">
          Add Another Address
        </span>
      </button>
    </div>
  );
};

export default AddressList;