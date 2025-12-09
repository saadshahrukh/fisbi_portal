import React, { useState, useEffect, useMemo } from "react";
import styles from "@/app/styles/styles";
import { AiOutlineArrowUp, AiOutlineArrowDown } from "react-icons/ai";

const statusStyles = {
  "Not Verified": "bg-blue-200 text-blue-700",
  Approved: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
};

export const AttachmentsTable = ({
  headers,
  data,
  actions,
  disabled,
  onCategoryChange,
  dropdownOptions,
}) => {
  const handleCategoryChange = (index, value) => {
    onCategoryChange(index, value);
  };

  const handleActionClick = (rowIndex, action) => {
    action.onClick(rowIndex);
  };

  // Utility function to truncate text after 3 words
  const truncateText = (text, wordLimit = 3) => {
    const words = text.split(" ");
    return words.length > wordLimit
      ? `${words.slice(0, wordLimit).join(" ")}...`
      : text;
  };

  return (
    <table className="min-w-full shadow">
      <thead className="bg-dark-slate-blue">
        <tr>
          {headers?.map((header, index) => (
            <th
              key={index}
              className={`${styles.labelText} ${index === 0 ? "rounded-tl-lg" : ""
                } ${index === headers.length - 1 ? "rounded-tr-lg" : ""
                } p-3 text-left text-white`}
            >
              <label className="border-l-2 border-white pl-4">{header}</label>
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-400">
        {data?.map((row, rowIndex) => (
          console.log("dataaaa" , data),
          <tr key={rowIndex} className="items-center align-middle">
            {Object.entries(row)?.map(([key, cell], cellIndex) =>
              key === "status" ? (
                <td
                  key={cellIndex}
                  className={`${styles.inputText} p-3 align-middle`}
                >
                  <span
                    className={`px-4 py-1 rounded-full ${statusStyles[cell]}`}
                  >
                    {cell}
                  </span>
                </td>
              ) : key === "category" ? (
                dropdownOptions?.length ? (
                  <td
                    key={cellIndex}
                    className={`${styles.inputText} p-4 align-middle`}
                  >
                    <select
                      value={cell}
                      onChange={(e) =>
                        handleCategoryChange(rowIndex, e.target.value)
                      }

                      className={`p-2 w-full rounded-md ${styles.inputText} border ${disabled
                        ? "bg-gray-50 border-gray-100 text-gray cursor-not-allowed"
                        : "border-gray-500 focus:border-blue-500 text-gray"
                        }`}>
                      <option disabled value="">
                        Select Category
                      </option>
                      {dropdownOptions.map((option) => (
                        <option
                          key={option}
                          value={option}
                          className={`${styles.inputText} text-gray`}
                        >
                          {option}
                        </option>
                      ))}
                    </select>
                  </td>
                ) : null
              ) : key === "id" ? null : (
                <td
                  key={cellIndex}
                  className={`${styles.inputText} p-4 align-middle text-gray`}
                >
                  {typeof cell === "string" ? truncateText(cell) : cell}
                </td>
              )
            )}
            <td className="p-4 flex gap-2 align-middle">
              {actions?.map((action, actionIndex) => {
                if (
                  row.status === "Not Verified" ||
                  (action.label === "Approve" && row.status === "Rejected") ||
                  (action.label === "Reject" && row.status === "Approved") ||
                  action.label === "Delete" ||
                  action.label === "Download"
                ) {
                  return (
                    <button
                      key={actionIndex}
                      className="flex flex-row items-center gap-2 align-middle bg-dark-slate-blue-100 text-dark-slate-blue rounded-full p-2"
                      onClick={() => handleActionClick(rowIndex, action)}
                    >
                      {React.createElement(action?.icon)}
                    </button>
                  );
                }
                return null;
              })}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export const PreferredContactTimeTable = ({
  onGetPreferredTimes,
  initialData,
  isEditable = true
}) => {
  const daysOfWeek = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const defaultDays = daysOfWeek.reduce((acc, day) => {
    acc[day] = { checked: false, startTime: "", endTime: "" };
    return acc;
  }, {});

  const initialSelectedDays = initialData.reduce((acc, current) => {
    acc[current.name] = {
      checked: current.checked,
      startTime: current.startTime,
      endTime: current.endTime,
    };
    return acc;
  }, {});
  const [selectedDays, setSelectedDays] = useState({
    ...defaultDays,
    ...initialSelectedDays,
  });

  useEffect(() => {
    onGetPreferredTimes(selectedDays);
  }, [selectedDays, onGetPreferredTimes]);

  const handleCheckboxChange = (day) => {
    setSelectedDays({
      ...selectedDays,
      [day]: {
        ...selectedDays[day],
        checked: !selectedDays[day]?.checked,
        startTime: "",
        endTime: "",
      },
    });
  };

  const handleTimeChange = (day, timeType, value) => {
    setSelectedDays({
      ...selectedDays,
      [day]: { ...selectedDays[day], [timeType]: value },
    });
  };

  const generate12HourOptions = () => {
    const options = [];
    for (let i = 0; i < 24; i++) {
      const hour = i % 12 || 12;
      const period = i < 12 ? "AM" : "PM";
      options.push(`${hour}:00 ${period}`);
    }
    return options;
  };

  const generateEndTimeOptions = (startTime) => {
    if (!startTime) return [];
    const [startHour, startPeriod] = startTime.split(" ");
    const startHour24 =
      (parseInt(startHour) % 12) + (startPeriod === "PM" ? 12 : 0);
    const endTimeOptions = generate12HourOptions().filter((option) => {
      const [hour, period] = option.split(" ");
      const hour24 = (parseInt(hour) % 12) + (period === "PM" ? 12 : 0);
      return hour24 > startHour24;
    });
    return endTimeOptions;
  };

  const hoursOptions = generate12HourOptions();
  const disabledClasses = isEditable
    ? "focus:border-blue-500 text-gray"
    : "bg-gray-50 border-gray-100 text-gray cursor-not-allowed";

  return (
    <table className="min-w-full shadow">
      <thead className="bg-dark-slate-blue">
        <tr>
          <th
            className={`${styles.labelText} rounded-tl-lg p-3 text-left text-white w-1/3`}
          >
            <label className="border-l-2 border-white pl-4"> Day </label>
          </th>
          <th className={`${styles.labelText} p-3 text-left text-white w-1/3`}>
            <label className="border-l-2 border-white pl-4"> Start Time</label>
          </th>
          <th
            className={`${styles.labelText} rounded-tr-lg p-3 text-left text-white w-1/3`}
          >
            <label className="border-l-2 border-white pl-4"> End Time</label>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-400">
        {daysOfWeek.map((day, index) => (
          <tr key={index} className="h-12">
            <td
              className={`${styles.inputText} p-3 text-gray w-1/3 ${!isEditable ? "bg-gray-50" : ""
                }`}
            >
              <label>
                <input
                  type="checkbox"
                  className={`custom-checkbox${!isEditable ? " disabled-checkbox" : ""}`}
                  disabled={!isEditable}
                  checked={selectedDays[day]?.checked}
                  onChange={() => handleCheckboxChange(day)}
                />{" "}
                {day}
              </label>
            </td>
            <td className={`${styles.inputText} px-3 py-1 text-gray w-1/3 ${!isEditable ? "bg-gray-50" : ""}`}>
              {(selectedDays[day]?.checked || !isEditable) && (
                isEditable ? (
                  <select
                    value={selectedDays[day].startTime}
                    onChange={(e) => handleTimeChange(day, "startTime", e.target.value)}
                    disabled={!isEditable}
                    className={`w-full p-3 rounded-md ${styles.inputText} border ${!selectedDays[day].startTime && selectedDays[day].checked
                      ? "border-red-500"
                      : disabledClasses
                      }`}
                    required={selectedDays[day].checked}
                  >
                    <option value="">Select time</option>
                    {hoursOptions.map((time, idx) => (
                      <option key={idx} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="pl-2">{selectedDays[day].startTime || "-"}</div>
                )
              )}
            </td>


            <td className={`${styles.inputText} px-3 py-1 text-gray w-1/3 ${!isEditable ? "bg-gray-50" : ""}`}>
              {(selectedDays[day]?.checked || !isEditable) && selectedDays[day].startTime && (
                isEditable ? (
                  <select
                    value={selectedDays[day].endTime}
                    onChange={(e) => handleTimeChange(day, "endTime", e.target.value)}
                    className={`w-full p-3 rounded-md ${styles.inputText} border ${!selectedDays[day].startTime && selectedDays[day].checked
                      ? "border-red-500"
                      : disabledClasses
                      }`}
                    required={selectedDays[day].checked && selectedDays[day].startTime}
                  >
                    <option value="">Select time</option>
                    {generateEndTimeOptions(selectedDays[day].startTime).map(
                      (time, idx) => (
                        <option key={idx} value={time}>
                          {time}
                        </option>
                      )
                    )}
                  </select>
                ) : (
                  <div className="pl-2">{selectedDays[day].endTime || "-"}</div>
                )
              )}
            </td>


          </tr>
        ))}
      </tbody>
    </table>
  );
};

export const DataTable = ({
  headers,
  data,
  actions,
  customRenderers = {},
  headerKeyMap = {},
  sortableHeaders = [],
  displayMessage = "No data available", 
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const getValue = (item, key) => {
    const value = item[key];
    if (value === undefined || value === null) {
      console.warn(`Value for key "${key}" is undefined or null.`);
    }
    return value === undefined || value === null ? "" : value;
  };

  const sortedData = useMemo(() => {
    if (sortConfig.key === null) return data;

    const sortableData = [...data];
    const sortKey = headerKeyMap[headers[sortConfig.key]];

    if (!sortKey) {
      console.error(`No sort key found for header ${headers[sortConfig.key]}`);
      return data;
    }

    sortableData.sort((a, b) => {
      const aValue = getValue(a, sortKey);
      const bValue = getValue(b, sortKey);

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortConfig.direction === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortConfig.direction === "asc"
          ? aValue - bValue
          : bValue - aValue;
      }

      return 0;
    });

    return sortableData;
  }, [data, sortConfig, headers, headerKeyMap]);

  const requestSort = (index) => {
    const direction =
      sortConfig.key === index && sortConfig.direction === "asc"
        ? "desc"
        : "asc";
    setSortConfig({ key: index, direction });
  };

  return (
    <table className="min-w-full shadow">
      <thead className="bg-dark-slate-blue">
        <tr>
          {headers.map((header, index) => (
            <th
              key={index}
              className={`${styles.labelText} ${index === 0 ? "rounded-tl-lg" : ""
                } ${index === headers.length - 1 ? "rounded-tr-lg" : ""
                } p-3 text-left text-white `}
            >
              <div className="flex items-center gap-2">
                {/* Header Text */}
                <span className="border-l-2 border-white pl-4 flex items-center gap-2">
                  {header}
                </span>

                {/* Sort Icon (Only Clickable Element for Sorting) */}
                {sortableHeaders.includes(header) &&
                  index < headers.length - 1 && (
                    <button
                      type="button"
                      onClick={() => requestSort(index)}
                      className="text-white focus:outline-none"
                    >
                      <span
                        className={`sort-icon ${sortConfig.key === index
                          ? sortConfig.direction === "asc"
                            ? "asc"
                            : "desc"
                          : ""
                          }`}
                      >
                        {sortConfig.key === index ? (
                          sortConfig.direction === "asc" ? (
                            <AiOutlineArrowUp
                              size={22}
                              className="sort-icon asc"
                            />
                          ) : (
                            <AiOutlineArrowDown
                              size={22}
                              className="sort-icon desc"
                            />
                          )
                        ) : (
                          <AiOutlineArrowUp
                            size={22}
                            className="sort-icon default"
                          />
                        )}
                      </span>
                    </button>
                  )}
              </div>
            </th>
          ))}
        </tr>
      </thead>

      <tbody className="divide-y divide-gray-400">
        {sortedData.length > 0 ? (
          sortedData.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {headers.map((header, cellIndex) => {
                const key = headerKeyMap[header];
                const cell = row[key];
                return (
                  <td
                    key={cellIndex}
                    className={`${styles.inputText} px-7 py-3 text-gray`}
                  >
                    <label className="">
                      {customRenderers[key]
                        ? customRenderers[key](cell, rowIndex)
                        : cell}
                    </label>
                  </td>
                );
              })}
              {actions && (
                <td className="p-3 flex gap-2">
                  {actions.map((action, actionIndex) => (
                    <button
                      key={actionIndex}
                      className="flex flex-row items-center gap-2"
                      onClick={() => action.onClick(rowIndex)}
                    >
                      {React.createElement(action.icon)}
                      <span className={`${styles.inputText}`}>
                        {action.label}
                      </span>
                    </button>
                  ))}
                </td>
              )}
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={headers.length} className="p-3 text-center text-gray">
              {displayMessage}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};

export const Pagination = ({ totalPages, currentPage, onPageChange }) => {
  return (
    <div className="flex items-center gap-2.5">
      {/* Previous Button */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`px-[18px] py-[5px] border border-gray-400 flex items-center justify-center rounded-[2px] ${currentPage === 1
          ? "text-gray-500 cursor-not-allowed"
          : "text-dark-slate-blue hover:bg-gray-100"
          }`}
      >
        <span className="text-3xl">&laquo;</span>
      </button>
      {/* Page Numbers */}
      <div className="flex border border-gray-400 rounded-[2px] overflow-hidden">
        {[...Array(totalPages)].map((_, index) => {
          const page = index + 1;
          return (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`${styles.heading6
                } px-[22px] text-[18px] md:font-medium py-3 ${page === currentPage
                  ? "bg-dark-slate-blue text-white"
                  : "text-gray-800 hover:bg-gray-100"
                }`}
            >
              {page}
            </button>
          );
        })}
      </div>
      {/* Next Button */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`px-[18px] py-[5px] border border-gray-400 flex items-center justify-center rounded-[2px] ${currentPage === totalPages
          ? "text-gray-500 cursor-not-allowed"
          : "text-dark-slate-blue hover:bg-gray-100"
          }`}
      >
        <span className="text-3xl">&raquo;</span>
      </button>
    </div>
  );
};