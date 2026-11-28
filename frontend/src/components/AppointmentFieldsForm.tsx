import React from "react";
import {
  Activity,
  Calendar,
  CalendarDays,
  Clock,
  Hash,
  MapPin,
  MessageSquare,
  Phone,
  Stethoscope,
  User,
  UserCheck,
  Users,
} from "lucide-react";
import {
  APPOINTMENT_TYPES,
  DAYS_OF_WEEK,
  MONTH_NAMES,
  type AppointmentFormData,
} from "../types";

interface AppointmentFieldsFormProps {
  value: AppointmentFormData;
  onChange: (next: AppointmentFormData) => void;
  errors: Partial<Record<keyof AppointmentFormData, string>>;
  layout?: "two-column" | "single-column";
}

export function validateAppointmentForm(
  data: AppointmentFormData
): Partial<Record<keyof AppointmentFormData, string>> {
  const errors: Partial<Record<keyof AppointmentFormData, string>> = {};

  if (!data.name.trim() || data.name.trim().length < 2) {
    errors.name = "Please enter patient name (at least 2 characters).";
  }

  const digits = data.phone_number.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    errors.phone_number = "Enter a valid phone number (7–15 digits).";
  }

  if (Number.isNaN(data.age) || data.age < 0 || data.age > 120) {
    errors.age = "Age must be between 0 and 120.";
  }

  if (Number.isNaN(data.waiting_days) || data.waiting_days < 0 || data.waiting_days > 365) {
    errors.waiting_days = "Waiting days must be between 0 and 365.";
  }

  if (
    Number.isNaN(data.previous_appointments) ||
    data.previous_appointments < 0 ||
    data.previous_appointments > 200
  ) {
    errors.previous_appointments = "Enter a value between 0 and 200.";
  }

  if (
    Number.isNaN(data.previous_no_shows) ||
    data.previous_no_shows < 0 ||
    data.previous_no_shows > data.previous_appointments
  ) {
    errors.previous_no_shows = "Cannot exceed previous appointments.";
  }

  if (
    Number.isNaN(data.appointment_hour) ||
    data.appointment_hour < 0 ||
    data.appointment_hour > 23
  ) {
    errors.appointment_hour = "Hour must be 0–23.";
  }

  if (Number.isNaN(data.distance_km) || data.distance_km < 0 || data.distance_km > 500) {
    errors.distance_km = "Distance must be between 0 and 500 km.";
  }

  if (
    Number.isNaN(data.appointment_month) ||
    data.appointment_month < 1 ||
    data.appointment_month > 12
  ) {
    errors.appointment_month = "Month must be 1–12.";
  }

  if (
    Number.isNaN(data.appointment_week) ||
    data.appointment_week < 1 ||
    data.appointment_week > 52
  ) {
    errors.appointment_week = "Week must be 1–52.";
  }

  return errors;
}

const inputBaseClass =
  "w-full rounded-xl border border-[#cfe0f5] bg-[#f8fbff] px-3 py-2 text-[13.5px] font-medium text-[#1b2f52] focus:border-[#4b7bec] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4b7bec]/20 transition-all";

export const AppointmentFieldsForm: React.FC<AppointmentFieldsFormProps> = ({
  value,
  onChange,
  errors,
  layout = "two-column",
}) => {
  const updateField = <K extends keyof AppointmentFormData>(
    key: K,
    val: AppointmentFormData[K]
  ) => {
    onChange({ ...value, [key]: val });
  };

  const renderField = (
    label: string,
    key: keyof AppointmentFormData,
    icon: React.ReactNode,
    control: React.ReactNode
  ) => (
    <div key={key} className="space-y-1">
      <label className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#314c78]">
        <span className="text-[#4b7bec] shrink-0">{icon}</span>
        <span>{label}</span>
      </label>
      {control}
      {errors[key] && (
        <p className="text-[11.5px] font-medium text-[#d64550]">{errors[key]}</p>
      )}
    </div>
  );

  const leftFields = [
    renderField(
      "Name",
      "name",
      <User className="w-3.5 h-3.5" />,
      <input
        type="text"
        value={value.name}
        onChange={(e) => updateField("name", e.target.value)}
        placeholder="Enter patient name"
        className={inputBaseClass}
      />
    ),
    renderField(
      "Phone Number",
      "phone_number",
      <Phone className="w-3.5 h-3.5" />,
      <input
        type="tel"
        value={value.phone_number}
        onChange={(e) => updateField("phone_number", e.target.value)}
        placeholder="e.g. 1234567890"
        className={inputBaseClass}
      />
    ),
    renderField(
      "Age",
      "age",
      <Users className="w-3.5 h-3.5" />,
      <input
        type="number"
        min={0}
        max={120}
        value={value.age}
        onChange={(e) => updateField("age", Number(e.target.value))}
        className={inputBaseClass}
      />
    ),
    renderField(
      "Gender",
      "gender",
      <UserCheck className="w-3.5 h-3.5" />,
      <select
        value={value.gender}
        onChange={(e) => updateField("gender", e.target.value as AppointmentFormData["gender"])}
        className={inputBaseClass}
      >
        <option value="Female">Female</option>
        <option value="Male">Male</option>
        <option value="Other">Other</option>
      </select>
    ),
    renderField(
      "Appointment Type",
      "appointment_type",
      <Stethoscope className="w-3.5 h-3.5" />,
      <select
        value={value.appointment_type}
        onChange={(e) =>
          updateField("appointment_type", e.target.value as AppointmentFormData["appointment_type"])
        }
        className={inputBaseClass}
      >
        {APPOINTMENT_TYPES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    ),
    renderField(
      "Day of Week",
      "day_of_week",
      <CalendarDays className="w-3.5 h-3.5" />,
      <select
        value={value.day_of_week}
        onChange={(e) =>
          updateField("day_of_week", e.target.value as AppointmentFormData["day_of_week"])
        }
        className={inputBaseClass}
      >
        {DAYS_OF_WEEK.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
    ),
    renderField(
      "Waiting Days",
      "waiting_days",
      <Clock className="w-3.5 h-3.5" />,
      <input
        type="number"
        min={0}
        max={365}
        value={value.waiting_days}
        onChange={(e) => updateField("waiting_days", Number(e.target.value))}
        className={inputBaseClass}
      />
    ),
    renderField(
      "Previous Appointments",
      "previous_appointments",
      <Activity className="w-3.5 h-3.5" />,
      <input
        type="number"
        min={0}
        max={200}
        value={value.previous_appointments}
        onChange={(e) => updateField("previous_appointments", Number(e.target.value))}
        className={inputBaseClass}
      />
    ),
  ];

  const rightFields = [
    renderField(
      "Previous No-Shows",
      "previous_no_shows",
      <Activity className="w-3.5 h-3.5" />,
      <input
        type="number"
        min={0}
        max={200}
        value={value.previous_no_shows}
        onChange={(e) => updateField("previous_no_shows", Number(e.target.value))}
        className={inputBaseClass}
      />
    ),
    renderField(
      "SMS Received",
      "sms_received",
      <MessageSquare className="w-3.5 h-3.5" />,
      <select
        value={value.sms_received}
        onChange={(e) =>
          updateField("sms_received", e.target.value as AppointmentFormData["sms_received"])
        }
        className={inputBaseClass}
      >
        <option value="No">No</option>
        <option value="Yes">Yes</option>
      </select>
    ),
    renderField(
      "Appointment Hour (24-hour format)",
      "appointment_hour",
      <Clock className="w-3.5 h-3.5" />,
      <select
        value={value.appointment_hour}
        onChange={(e) => updateField("appointment_hour", Number(e.target.value))}
        className={inputBaseClass}
      >
        {Array.from({ length: 14 }, (_, i) => i + 7).map((hr) => {
          const suffix = hr < 12 ? "AM" : "PM";
          const h12 = hr % 12 === 0 ? 12 : hr % 12;
          return (
            <option key={hr} value={hr}>
              {String(hr).padStart(2, "0")}:00 ({h12} {suffix})
            </option>
          );
        })}
      </select>
    ),
    renderField(
      "Distance (KM)",
      "distance_km",
      <MapPin className="w-3.5 h-3.5" />,
      <div className="relative">
        <input
          type="number"
          step="0.5"
          min={0}
          max={500}
          value={value.distance_km}
          onChange={(e) => updateField("distance_km", Number(e.target.value))}
          className={`${inputBaseClass} pr-11`}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11.5px] font-bold text-[#617ca8]">
          KM
        </span>
      </div>
    ),
    renderField(
      "Appointment Month",
      "appointment_month",
      <Calendar className="w-3.5 h-3.5" />,
      <select
        value={value.appointment_month}
        onChange={(e) => updateField("appointment_month", Number(e.target.value))}
        className={inputBaseClass}
      >
        {MONTH_NAMES.map((name, idx) => (
          <option key={name} value={idx + 1}>
            {idx + 1} ({name})
          </option>
        ))}
      </select>
    ),
    renderField(
      "Appointment Week",
      "appointment_week",
      <Hash className="w-3.5 h-3.5" />,
      <input
        type="number"
        min={1}
        max={52}
        value={value.appointment_week}
        onChange={(e) => updateField("appointment_week", Number(e.target.value))}
        className={inputBaseClass}
      />
    ),
  ];

  if (layout === "single-column") {
    return <div className="space-y-3">{[...leftFields, ...rightFields]}</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-1.5 border-b border-[#e3eefb]">
          <span className="w-6 h-6 rounded-lg bg-[#4b7bec] text-white flex items-center justify-center">
            <User className="w-3.5 h-3.5" />
          </span>
          <h3 className="text-[14.5px] font-bold text-[#1d3560]">Patient Information</h3>
        </div>
        <div className="space-y-3">{leftFields}</div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-1.5 border-b border-[#e3eefb]">
          <span className="w-6 h-6 rounded-lg bg-[#4b7bec] text-white flex items-center justify-center">
            <CalendarDays className="w-3.5 h-3.5" />
          </span>
          <h3 className="text-[14.5px] font-bold text-[#1d3560]">Additional Appointment Details</h3>
        </div>
        <div className="space-y-3">{rightFields}</div>
      </div>
    </div>
  );
};
