"use client";

import React from "react";
import { Banknote, Check, CreditCard, Landmark, Lock, QrCode } from "lucide-react";
import { SiGooglepay, SiMastercard, SiPaytm, SiPhonepe, SiVisa } from "react-icons/si";
import type { PaymentMethod } from "../hook/usePaymentHook";

interface PaymentMethodsProps {
  selectedMethod: PaymentMethod;
  onSelectMethod: (method: PaymentMethod) => void;
  isCodEnabled?: boolean;
}

interface Option {
  id: PaymentMethod;
  name: string;
  subtitle: string;
  icon: React.ReactNode;
  extra?: React.ReactNode;
}

const upiOptions: Option[] = [
  {
    id: "gpay",
    name: "Google Pay",
    subtitle: "Pay using the Google Pay app",
    icon: <SiGooglepay className="h-auto w-11 text-[#3C4043]" />,
  },
  {
    id: "phonepe",
    name: "PhonePe",
    subtitle: "Pay using the PhonePe app",
    icon: <SiPhonepe className="h-8 w-8 text-[#5F259F]" />,
  },
  {
    id: "paytm",
    name: "Paytm",
    subtitle: "Pay using the Paytm app",
    icon: <SiPaytm className="h-auto w-12 text-[#002970]" />,
  },
  {
    id: "upi_qr",
    name: "Other UPI apps / QR",
    subtitle: "BHIM, CRED or scan a QR code",
    icon: <QrCode size={26} strokeWidth={1.75} className="text-[#0F3D2E]" />,
  },
];

const otherOptions: Option[] = [
  {
    id: "card",
    name: "Credit / Debit Card",
    subtitle: "Visa, Mastercard, RuPay",
    icon: <CreditCard size={26} strokeWidth={1.75} className="text-[#0F3D2E]" />,
    extra: (
      <span className="hidden items-center gap-2 sm:flex" aria-hidden="true">
        <SiVisa className="h-auto w-9 text-[#1434CB]" />
        <SiMastercard className="h-auto w-7 text-[#EB001B]" />
      </span>
    ),
  },
  {
    id: "netbanking",
    name: "Net Banking",
    subtitle: "HDFC, SBI, ICICI, Axis and more",
    icon: <Landmark size={26} strokeWidth={1.75} className="text-[#0F3D2E]" />,
  },
];

const codOption: Option = {
  id: "cod",
  name: "Cash on Delivery",
  subtitle: "Pay the delivery partner at your doorstep",
  icon: <Banknote size={26} strokeWidth={1.75} className="text-[#0F3D2E]" />,
};

function OptionGroup({
  title,
  options,
  selectedMethod,
  onSelectMethod,
}: {
  title: string;
  options: Option[];
  selectedMethod: PaymentMethod;
  onSelectMethod: (method: PaymentMethod) => void;
}) {
  return (
    <div>
      <h3 className="mb-2.5 px-1 text-sm font-semibold text-[#0F3D2E]">{title}</h3>
      <div className="divide-y divide-[#F0E8DA] overflow-hidden rounded-2xl border border-[#EADBCA] bg-white">
        {options.map((option) => {
          const isSelected = selectedMethod === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectMethod(option.id)}
              className={`relative flex w-full cursor-pointer items-center gap-3.5 px-4 py-3.5 text-left transition-colors focus:outline-none focus-visible:bg-[#F4F9F6] sm:px-5 ${
                isSelected ? "bg-[#F4F9F6]" : "hover:bg-[#FCFAF5]"
              }`}
            >
              {isSelected && (
                <span className="absolute inset-y-0 left-0 w-1 bg-[#0F3D2E]" aria-hidden="true" />
              )}
              <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl border border-gray-200/80 bg-white">
                {option.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-900">{option.name}</span>
                <span className="mt-0.5 block text-xs text-gray-500">{option.subtitle}</span>
              </span>
              {option.extra}
              <span
                aria-hidden="true"
                className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  isSelected ? "border-[#0F3D2E] bg-[#0F3D2E] text-white" : "border-gray-300 bg-white"
                }`}
              >
                {isSelected && <Check size={13} strokeWidth={3.5} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function PaymentMethods({
  selectedMethod,
  onSelectMethod,
  isCodEnabled = false,
}: PaymentMethodsProps) {
  const moreOptions = isCodEnabled ? [...otherOptions, codOption] : otherOptions;

  return (
    <div className="space-y-6">
      <OptionGroup
        title="UPI"
        options={upiOptions}
        selectedMethod={selectedMethod}
        onSelectMethod={onSelectMethod}
      />
      <OptionGroup
        title="Cards & more"
        options={moreOptions}
        selectedMethod={selectedMethod}
        onSelectMethod={onSelectMethod}
      />
      <p className="flex items-center justify-center gap-1.5 text-xs text-stone-500">
        <Lock size={13} />
        Payments are securely processed by Razorpay
      </p>
    </div>
  );
}
