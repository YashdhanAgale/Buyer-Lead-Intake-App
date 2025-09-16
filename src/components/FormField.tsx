"use client";

interface FormFieldProps {
  label: string;
  name: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  required?: boolean;
  type?: string;
  as?: "input" | "select" | "textarea";
  options?: string[];
}

export default function FormField({
  label,
  name,
  value,
  onChange,
  required = false,
  type = "text",
  as = "input",
  options,
}: FormFieldProps) {
  return (
    <div className="flex flex-col">
      <label htmlFor={name} className="mb-1 text-sm font-medium">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {as === "select" && options ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className="border p-2 rounded"
          required={required}
        >
          <option value="" disabled>
            Select {label}
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option || "N/A"}
            </option>
          ))}
        </select>
      ) : as === "textarea" ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className="border p-2 rounded col-span-2"
          required={required}
        />
      ) : (
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          className="border p-2 rounded"
          required={required}
          placeholder={label}
        />
      )}
    </div>
  );
}