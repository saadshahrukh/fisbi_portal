
"use client";

import React, { useState, useEffect, useCallback } from "react";
import styles from "@/app/styles/styles";
import {
AiOutlinePlus,
AiOutlineDelete,
AiOutlineMinus,
} from "react-icons/ai";
import { FaSearch, FaFileAlt } from "react-icons/fa";
import Service from "@/app/lib/services/api.services";

export const DynamicInput = ({
label,
type,
name,
value,
onChange,
error,
width,
placeholder,
icon,
leftIcon,
disabled,
required,
maxLength,
minLength,
rows = 4,
}) => {
const handleChange = (e) => {
const inputValue = e.target.value;

// Handle number input
if (type === "number") {
if (!/^\d*\.?\d*$/.test(inputValue)) {
return;
}
if (parseFloat(inputValue) < 0) {
return;
}
if (maxLength && inputValue.length > maxLength) {
return;
}
}

// Handle text input and apply minLength if present
if (type !== "textarea" && minLength && inputValue.length < minLength) {
return;
}

if (maxLength && inputValue.length > maxLength) {
return;
}

onChange(e);
};

const disabledClasses = disabled
? "bg-gray-50 border-gray-100 text-gray cursor-not-allowed"
: "border-gray-500 focus:border-blue-500 text-gray";

return (
<div className={`flex flex-col gap-2.5 ${width}`}>
<label className={`${styles.labelText} text-gray`}>
{label} {required && <span className="text-red-500">*</span>}
</label>
<div className="relative flex items-center">
{leftIcon && (
<span className="absolute left-3 top-1/2 transform -translate-y-1/2">
{leftIcon}
</span>
)}
{type === "textarea" ? (
<textarea
name={name}
value={value}
onChange={handleChange}
placeholder={placeholder}
className={`w-full p-3 pr-10 rounded-md ${styles.inputText}
border ${disabledClasses} ${leftIcon ? "pl-10" : ""} ${icon ? "pr-10" : ""
}`}
rows={rows} // Set a fixed number of rows
style={{ resize: "none" }} // Disable resizing
disabled={disabled}
></textarea>
) : (
<input
type={type}
name={name}
placeholder={placeholder}
value={value}
disabled={disabled}
onChange={handleChange}
className={`w-full p-3 rounded-md ${styles.inputText}
border ${disabledClasses} ${leftIcon ? "pl-10" : ""} ${icon ? "pr-10" : ""
}`}
/>
)}
{icon && (
<span className="absolute right-3 top-1/2 transform -translate-y-1/2">
{icon}
</span>
)}
</div>
{error && (
<span className={`${styles.inputText} text-red-500`}>{error}</span>
)}
{/* Show minLength error message only for text input */}
{type !== "textarea" &&
minLength &&
value.length < minLength &&
!error && (
<span className={`${styles.inputText} text-red-500`}>
{`Minimum length is ${minLength} characters`}
</span>
)}
</div>
);
};

// DynamicDropdown Component
export const DynamicDropdown = ({
label,
name,
value,
onChange,
options,
error,
width,
disabled,
required,
}) => {
// Add conditional classes for disabled styling
const disabledClasses = disabled
? "bg-gray-50 border-gray-100 text-gray cursor-not-allowed"
: "border-gray-500 focus:border-blue-500";

return (
<div className={`flex flex-col gap-2.5 ${width}`}>
<label className={`${styles.labelText} text-gray`}>
{label} {required && <span className="text-red-500">*</span>}
</label>
<select
name={name}
value={value}
onChange={onChange}
disabled={disabled}
className={`w-full p-3 rounded-md ${styles.inputText}
border ${disabledClasses}`}
>
{/* <option value=""> {value ? value : `Select ${label}`}</option> */}
{options?.map((option, index) => (
<option
key={index}
value={option?.value ? option.value : option}
className={`${styles.inputText} text-gray`}
>
{option.label ? option.label : option}
</option>
))}
</select>
{error && (
<span className={`${styles.inputText} text-red-500`}>{error}</span>
)}
</div>
);
};

// CustomCheckbox Component
export const CustomCheckbox = ({
id,
label,
name,
checked,
onChange,
error,
disabled
}) => {
return (
<div className="flex flex-col gap-2.5">
<label
htmlFor={id}
className={`${styles.labelText} flex items-center text-gray`}
>
<input
id={id}
name={name}
type="checkbox"
disabled={disabled}
className={`mr-3 custom-checkbox ${disabled ? "opacity-50 cursor-not-allowed" : ""
}`}
checked={checked ?? false}
onChange={onChange}
/>
{label}
</label>
{error && (
<span className={`${styles.inputText} text-red-500`}>{error}</span>
)}
</div>
);
};

// CustomRadioButton Component
export const CustomRadioButton = ({
name,
options,
selectedValue,
onChange,
error,
legend,
disabled,
}) => {
return (
<fieldset className="flex flex-col gap-2.5">
{legend && (
<legend className={`${styles.labelText} text-gray pb-2.5`}>
{legend}
</legend>
)}
<div className="flex gap-4">
{options?.map((option) => (
<label
key={option.value}
className={`${styles.inputText} mr-2 text-gray ${disabled ? "opacity-50 cursor-not-allowed" : ""
}`}
>
<input
type="radio"
name={name}
value={option.value}
checked={selectedValue === option.value}
onChange={onChange}
className="mr-2"
/>
{option.label}
</label>
))}
</div>
{error && (
<span className={`${styles.inputText} text-red-500`}>{error}</span>
)}
</fieldset>
);
};

// YearDropdown Component
export const YearDropdown = ({
label,
name,
value,
onChange,
error,
width,
startYear,
endYear,
disabled,
required,
}) => {
const years = [];
for (let year = startYear; year <= endYear; year++) {
years.push(year);
}

return (
<div className={`flex flex-col gap-2.5 ${width}`}>
<label className={`${styles.labelText} text-gray`}>
{label} {required && <span className="text-red-500">*</span>}
</label>
<select
name={name}
value={value}
onChange={onChange}
className={`w-full p-3 rounded-md ${styles.inputText
} border-gray focus:outline-none ${error ? "border-red-500" : "border-gray-500"
}`}
disabled={disabled}
>
<option value="">Select {label}</option>
{years.map((year) => (
<option
key={year}
value={year}
className={`${styles.inputText} text-gray`}
>
{year}
</option>
))}
</select>
{error && (
<span className={`${styles.inputText} text-red-500`}>{error}</span>
)}
</div>
);
};

export const DynamicFields = ({
value = [],
disabled = false,
onFieldsChange,
options = [],
labelField = "Label",
valueField = "Value",
objectKey1 = "name",
objectKey2 = "link",
useDropdown = true,
styles = {},
}) => {
const [fields, setFields] = useState([]);

useEffect(() => {
const hasChanged =
value.length !== fields.length ||
value.some(
(v, i) =>
v[objectKey1] !== fields[i]?.field1 ||
v[objectKey2] !== fields[i]?.field2
);

if (!value?.length || !hasChanged) return;

const mappedFields = value.map((item, index) => ({
id: index + 1,
_id: item._id,
field1: item[objectKey1] || "",
field2: item[objectKey2] || "",
}));

setFields(mappedFields);
}, [value, objectKey1, objectKey2]);

const updateFields = useCallback(
(updated) => {
setFields(updated);
const formatted = updated.map(({ _id, field1, field2 }) => ({
_id,
[objectKey1]: field1,
[objectKey2]: field2,
}));
onFieldsChange?.(formatted);
},
[onFieldsChange, objectKey1, objectKey2]
);

const addField = () => {
updateFields([
...fields,
{ id: fields.length + 1, field1: "", field2: "" },
]);
};

const removeField = (id) => {
updateFields(fields.filter((f) => f.id !== id));
};

const handleChange = (id, key, value) => {
updateFields(
fields.map((f) => (f.id === id ? { ...f, [key]: value } : f))
);
};

const disabledClasses = disabled
? "bg-gray-50 border-gray-100 text-gray-400 cursor-not-allowed"
: "border-gray-500 focus:border-blue-500 text-gray-700";

return (
<div className="flex flex-col gap-2.5">
<div className="flex flex-col gap-5">
{fields.map(({ id, field1, field2 }) => (
<div key={id} className="flex flex-row gap-5 items-center">
{/* First Field */}
<div className="flex flex-col w-1/4">
<label className="text-sm text-gray-600 mb-1">{labelField}</label>
{useDropdown ? (
<select
value={field1}
onChange={(e) => handleChange(id, "field1", e.target.value)}
className={`w-full p-3 rounded-md border ${disabledClasses} ${styles.inputText || ""}`}
disabled={disabled}
>
<option value="" disabled>Select {labelField}</option>
{options
.filter(
(option) =>
!fields.some(
(f) => f.id !== id && f.field1 === option
)
)
.map((option) => (
<option key={option} value={option}>
{option}
</option>
))}
</select>
) : (
<input
type="text"
value={field1}
onChange={(e) => handleChange(id, "field1", e.target.value)}
className={`w-full p-3 rounded-md border ${disabledClasses} ${styles.inputText || ""}`}
placeholder={`Enter ${labelField}`}
disabled={disabled}
/>
)}
</div>

{/* Second Field */}
<div className="flex flex-col w-full">
<label className="text-sm text-gray-600 mb-1">{valueField}</label>
<input
type="text"
value={field2}
onChange={(e) => handleChange(id, "field2", e.target.value)}
placeholder={`Enter ${valueField}`}
className={`w-full p-3 rounded-md border ${disabledClasses} ${styles.inputText || ""}`}
disabled={disabled}
/>
</div>

{!disabled && (
<button
type="button"
className="align-middle bg-red-100 text-red-600 rounded-full p-2 mt-5"
onClick={() => removeField(id)}
>
<AiOutlineDelete size={18} />
</button>
)}
</div>
))}
</div>

{!disabled && (
<button
type="button"
className={`bg-blue-600 text-white px-4 py-2 rounded-md flex items-center space-x-2 mt-4 ${styles.buttonFit || ""}`}
onClick={addField}
>
<AiOutlinePlus />
<span className={`${styles.buttonText || ""}`}>Add more</span>
</button>
)}
</div>
);
};

export const DynamicNumberInput = ({
label,
name,
value,
onChange,
onIncrement,
onDecrement,
disabled = false,
width,
}) => {
const disabledClasses = disabled
? "bg-gray-50 border-gray-100 text-gray cursor-not-allowed"
: "border-gray-500 focus:border-blue-500 text-gray-700";

return (
<div className={`flex flex-col gap-2.5 ${width}`}>
<label className={`${styles.labelText} text-gray`}>{label}</label>
<div className="relative flex items-center">
<button
type="button"
className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2"
onClick={onDecrement}
disabled={disabled}
aria-label={`Decrement ${label}`}
>
<AiOutlineMinus className="w-4 h-4" />
</button>
<input
type="number"
name={name}
value={value}
onChange={onChange}
disabled={disabled}
readOnly={true} // Prevent manual input
className={`w-full p-3 pr-10 pl-10 rounded-md ${styles.inputText} border ${disabledClasses} text-center`}
/>
<button
type="button"
className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2"
onClick={onIncrement}
disabled={disabled}
aria-label={`Increment ${label}`}
>
<AiOutlinePlus className="w-4 h-4" />
</button>
</div>
</div>
);
};

// Range Selector
const formatCurrency = (value) => {
return `$${value.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, "$&,")}`;
};

export const RangeSelector = ({
id,
label,
name,
checked,
onCheckboxChange,
min,
max,
step,
initialMinValue,
initialMaxValue,
rangeMin,
onChange,
}) => {
const [minValue, setMinValue] = useState(initialMinValue);
const [maxValue, setMaxValue] = useState(initialMaxValue);

const handleMinChange = (e) => {
const value = Math.min(Number(e.target.value), maxValue - rangeMin);
setMinValue(value);
onChange({ start: value, end: maxValue }); // Update parent component directly
};

const handleMaxChange = (e) => {
const value = Math.max(Number(e.target.value), minValue + rangeMin);
setMaxValue(value);
onChange({ start: minValue, end: value }); // Update parent component directly
};

const leftPercentage = (minValue / max) * 100;
const rightPercentage = 100 - (maxValue / max) * 100;

// Determine if formatting is needed
const isPriceLabel = label.toLowerCase() === "price";

return (
<div className="flex flex-col gap-11 w-full">
<div className="flex flex-row gap-2.5">
<label htmlFor={id} className={`${styles.labelText} text-gray`}>
<input
id={id}
name={name}
type="checkbox"
className="mr-3 custom-checkbox"
checked={checked}
onChange={onCheckboxChange}
/>
{label}
</label>
</div>
<div className="relative w-full h-5 bg-gray-200 range-slider">
<span
className="absolute range-selected bg-dark-slate-blue h-full"
style={{ left: `${leftPercentage}%`, right: `${rightPercentage}%` }}
></span>
<div
className={`${styles.spanText} absolute range-indicator min-indicator bg-dark-slate-blue text-white py-1 px-3 rounded bottom-4`}
style={{ left: `${leftPercentage}%` }}
>
{isPriceLabel ? formatCurrency(minValue) : minValue}
</div>
<div
className={`${styles.spanText} absolute range-indicator min-indicator bg-dark-slate-blue text-white py-1 px-3 rounded bottom-4`}
style={{ left: `${(maxValue / max) * 100}%` }}
>
{isPriceLabel ? formatCurrency(maxValue) : maxValue}
</div>
<input
type="range"
className="absolute w-full h-5 pointer-cursor appearance-none range-input min"
min={min}
max={max}
step={step}
value={minValue}
onChange={handleMinChange}
disabled={!checked} // Disable if checkbox is not checked
/>
<input
type="range"
className="absolute w-full h-5 pointer-cursor appearance-none range-input max"
min={min}
max={max}
step={step}
value={maxValue}
onChange={handleMaxChange}
disabled={!checked} // Disable if checkbox is not checked
/>
</div>
</div>
);
};

// export const UserCard = ({ users, onCardClick, whichCard }) => {
// const handleCardClick = (user) => {
// onCardClick(user); // Pass selected user data to parent component
// };

// return (
// <div className="max-w-md mx-auto">
// {users?.length ? (
// <div>
// <div className="overflow-y-scroll h-36">
// {users.map((account, index) => (
// <div
// key={index}
// className="flex items-center p-4 border-b cursor-pointer"
// onClick={() => handleCardClick(account)}
// >
// <FaFileAlt className="text-blue-600 w-6 h-6 mr-4" />
// <div>
// <div className="font-semibold">{account.username}</div>
// <div className="text-sm text-gray-500">{account.id}</div>
// </div>
// </div>
// ))}
// </div>
// <div className="flex items-center p-4">
// <span className="text-blue-600 text-sm">+ New {whichCard}</span>
// </div>
// </div>
// ) : (
// "Record not found"
// )}
// </div>
// );
// };

const getNestedValue = (obj, path) => {
return path
.split(".")
.reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ""), obj);
};

export const LookUp = ({
apiEndpoint,
dataKey,
displayFields = [],
displayValueKey = "",
onCardClick,
selectedId,
whichCard,
searchKey = "search",
label = "",
extraParams = {},
lockDropdown = false, // renamed from disabled
  disabled = false, 
}) => {
const [searchTerm, setSearchTerm] = useState("");
const [items, setItems] = useState([]);
const [loading, setLoading] = useState(false);
const [isFocused, setIsFocused] = useState(false);
const services = new Service();

// Build query: always include extraParams; include search only if not locked and searchTerm present
const buildQuery = (searchValue = "") => {
const params = {};
Object.entries(extraParams).forEach(([key, value]) => {
if (value !== undefined && value !== null) params[key] = value;
});
if (!lockDropdown && searchValue) {
params[searchKey] = searchValue;
}
return new URLSearchParams(params).toString();
};

const fetchData = useCallback(
async (searchValue = "") => {
setLoading(true);
try {
const query = buildQuery(searchValue);
// debugger
const res = await services.get(`${apiEndpoint}?${query}`);
const dataArray = dataKey ? res[dataKey] : res.data;
setItems(Array.isArray(dataArray) ? dataArray : []);
} catch (err) {
console.error("Error fetching data:", err);
setItems([]);
} finally {
setLoading(false);
}
},
[apiEndpoint, dataKey, searchKey, extraParams, lockDropdown]
);

// Trigger search when typing (if not locked)
useEffect(() => {
if (searchTerm && !lockDropdown) {
const timer = setTimeout(() => fetchData(searchTerm), 300);
return () => clearTimeout(timer);
}
}, [searchTerm, fetchData, lockDropdown]);

// When dropdown opens (focus or click), fetch initial list (for locked or first time)
const openDropdown = () => {
setIsFocused(true);
fetchData("");
};

const handleInputChange = (e) => {
if (!lockDropdown) {
setSearchTerm(e.target.value);
}
};

const handleCardClick = (item) => {
onCardClick(item);
setSearchTerm(getNestedValue(item, displayValueKey));
setIsFocused(false);
};

return (
<div className="max-w-md mx-auto relative">
<label className="block text-sm font-medium text-gray-700 mb-1">
{/* {label} <span className="text-red-500">*</span> */}
</label>
<div className="relative">
<input
type="text"
placeholder={`Search ${label}`}
className={`w-full px-3 py-2 border rounded pr-10 ${lockDropdown ? 'bg-gray-100 cursor-pointer' : ''}`}
value={searchTerm}
onChange={handleInputChange}
onFocus={openDropdown}
readOnly={lockDropdown}
/>
<FaSearch className="absolute right-3 top-3 text-gray-400" />
</div>
{isFocused && (
<div className="absolute z-10 top-[90px] left-0 w-full bg-white border rounded shadow max-h-60 overflow-y-auto">
{loading ? (
<div className="text-center text-gray-500 py-4">Loading...</div>
) : items.length ? (
items.map((item) => (
<div
key={item._id}
className={`flex items-center p-4 border-b cursor-pointer ${(selectedId?._id || selectedId) === item._id ? 'bg-blue-100' : ''}`}
onClick={() => handleCardClick(item)}
>
<FaFileAlt className="text-blue-600 w-6 h-6 mr-4" />
<div>
{displayFields.map((field, idx) => (
<div key={idx} className={idx === 0 ? 'font-semibold' : 'text-sm text-gray-500'}>
{getNestedValue(item, field)}
</div>
))}
</div>
</div>
))
) : (
<div className="text-center text-gray-500 py-4">Record not found</div>
)}
</div>
)}
</div>
);
};