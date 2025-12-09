"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams } from 'next/navigation';
import { MdOutlineSearch, MdAccessTime } from "react-icons/md";
import { FiTrash2, FiChevronDown, FiChevronUp } from "react-icons/fi";
import { FaPlus, FaFileLines } from "react-icons/fa6";
import { BiSolidCalendarEdit, BiSolidCalendarWeek } from "react-icons/bi";
import { BsSortDown } from "react-icons/bs";
import { HiOutlineAdjustments } from "react-icons/hi";
import Service from "@/app/lib/services/api.services";
import CreateTask from "@/app/shared/components/NewTask";
import { useNotification } from "@/app/lib/utils/NotificationContext";
import NotificationHelper from "@/app/lib/utils/notifications";
import { LoadingComponent } from "@/app/components/LoadingBar";
import { Pagination } from "@/app/components/Tables";
import styles from "@/app/styles/styles";

//  checklist component
function CheckList({ items }) {
  return (
    <div className="mt-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-800">
        <input type="checkbox" checked readOnly className="mr-1  !bg-gray-800" />
        Checklist
      </h3>
      <ul className="mt-2 space-y-2">
        {items.map((it) => (
          <li key={it._id} className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-gray-700 ">
              <input
                type="checkbox"
                checked={it.checked}
                readOnly
                className="w-4 h-4 text-gray-800 bg-gray-800"
              />
              {it.name}
            </label>
            <button>
              <FiTrash2 size={20} className="text-gray-400 hover:text-red-500" />
            </button>
          </li>
        ))}
      </ul>
      <button className="mt-3 inline-flex items-center gap-1 text-sm text-gray-700 border border-gray-300 rounded px-2 py-1 hover:bg-gray-100">
        <FaPlus />
        Add an item
      </button>
    </div>
  );
}

const service = new Service();
// const getLocalUserId = () => localStorage.getItem("id");

export default function Timeline({ userData: initialUserData }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [filterDropdown, setFilterDropdown] = useState(false);
  const [sortDropdown, setSortDropdown] = useState(false);
  const [createDropdown, setCreateDropdown] = useState(false);
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [filterType, setFilterType] = useState(null);
  const [sortType, setSortType] = useState(null);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [timelineData, setTimelineData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const { showNotificationPopup } = useNotification();
  const recordsPerPage = 5;


  const searchParams = useSearchParams();
  const userId = searchParams.get('id');

  useEffect(() => {
    async function fetchTimeline() {
      try {
        if (!userId) throw new Error("User Id Not Found")
        const payload = { user_id: userId };
        if (filterType) payload.type = filterType.toLowerCase();
        const result = await service.post("user/get-time-line", payload);
        if (!result.status) throw new Error(result.message || "Failed to load timeline");

        const mapped = (result.timeLine || []).map((item) => ({
          id: item._id,
          action: item.type === "task" ? "Task" : "Note",
          createdBy:localStorage.getItem("username") || "Unknown", 
          createdAt: new Date(item.create_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }),
          dueDate: new Date(item.due_date).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }),
          status: item.status,
          profile: item.profile_url || "/images/placeholder.png",
          title: item.title,
          description: item.description,
          property: "Serenity Soiree Villa",
          checkList: item.check_list || [],
        }));
        setTimelineData(mapped);
      } catch (err) {
        showNotificationPopup(
          NotificationHelper.dataLoadError.title,
          err.message || NotificationHelper.dataLoadError.description,
          NotificationHelper.dataLoadError.color,
          NotificationHelper.dataLoadError.iconType
        );
      } finally {
        setLoading(false);
      }
    }
    fetchTimeline();
  }, [filterType]);



  

  const toggleExpand = (id) => {
    const s = new Set(expandedIds);
    s.has(id) ? s.delete(id) : s.add(id);
    setExpandedIds(s);
  };

  // dynamic status colors
  const statusClasses = {
    Active: "bg-green-100 text-green-600",
    Inactive: "bg-red-100 text-red-600",
    Pending: "bg-yellow-100 text-yellow-600",
  };

  // basic search + sort
  const filtered = timelineData.filter((it) => it.title.toLowerCase().includes(searchTerm.toLowerCase()));
  const sorted = !sortType
    ? filtered
    : [...filtered].sort((a, b) => {
        if (sortType === "Ascending") return a.title.localeCompare(b.title);
        if (sortType === "Descending") return b.title.localeCompare(a.title);
        if (sortType === "New to Oldest") return new Date(b.createdAt) - new Date(a.createdAt);
        if (sortType === "Oldest to New") return new Date(a.createdAt) - new Date(b.createdAt);
        return 0;
      });
  const totalPages = Math.ceil(sorted.length / recordsPerPage);
  const paginated = sorted.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingComponent />
      </div>
    );
  }

  return (
    <div>
      {/* Top Bar (unchanged) */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6 px-2">
        <div className="relative w-full lg:w-[50%]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Timeline"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none shadow-sm"
          />
          <MdOutlineSearch className="absolute top-2.5 left-3 text-gray-400" />
        </div>
        <div className="flex gap-3 items-center">
          {/* Filter */}
          <div className="relative">
            <button onClick={() => setFilterDropdown(!filterDropdown)} className="p-2 hover:bg-gray-100 rounded text-gray-800">
              <HiOutlineAdjustments  size={24} />
            </button>
            {filterDropdown && (
              <div className="absolute mt-2 bg-white border rounded shadow z-[100]  w-30">
                {["Task", "Note"].map((opt) => (
                  <div
                    key={opt}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => {
                      setFilterType(filterType === opt ? null : opt);
                      setFilterDropdown(false);
                    }}
                  >
                    {opt}
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Sort */}
          <div className="relative">
            <button onClick={() => setSortDropdown(!sortDropdown)} className="p-2 hover:bg-gray-100 text-gray-800 rounded">
              <BsSortDown size={24} />
            </button>
            {sortDropdown && (
              <div className="absolute mt-2 bg-white border rounded shadow z-[100] w-40 ">
                {["Ascending", "Descending", "New to Oldest", "Oldest to New"].map((opt) => (
                  <div
                    key={opt}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => {
                      setSortType(sortType === opt ? null : opt);
                      setSortDropdown(false);
                    }}
                  >
                    {opt}
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Create */}
          <div className="relative">
            <button onClick={() => setCreateDropdown(!createDropdown)} className={`${styles.buttonSmall} ${styles.buttonText} !bg-dark-slate-blue-900 !text-white px-3 py-1 rounded`}>
              <FaPlus className="mr-1" /> Create
            </button>
            {createDropdown && (
              <div className="absolute right-0 mt-2 bg-white border rounded shadow w-40 z-40">
                <div className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 cursor-pointer" onClick={() => { setShowCreateTask(true); setCreateDropdown(false); }}>
                  <BiSolidCalendarWeek /> Task
                </div>
                <div className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 cursor-pointer" onClick={() => setCreateDropdown(false)}>
                  <BiSolidCalendarEdit /> Note
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Timeline List */}
      <div >
        {paginated.map((item) => {
          const isOpen = expandedIds.has(item.id);
          return (
            <div key={item.id} className="bg-white border  shadow p-4 relative">
              {/* header */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">                  
                  <img src={item.profile} alt="avatar" className="w-10 h-10 rounded-full" />
                  <span className={`${styles.labelText} flex items-center gap-2`}>
                    <BiSolidCalendarWeek size={24} />
                    {item.action} created by {item.createdBy}
                  </span>
                  <span className={` inline-block px-4 py-2 text-xs rounded-full ${statusClasses[item.status] || "bg-gray-100 text-gray-600"}`}>
                    {item.status}
                  </span>
                </div>
                <div className="flex flex-col items-end text-xs text-gray-800">
                  <span>Created on {item.createdAt}</span>
                 
                </div>
              </div>

              {/* title */}
              <p className="mb-3 ml-[50px] text-sm text-gray-800 flex justify-between">
                <span className="">Task Title: {item.title} </span> 
                {isOpen && (
                    <span className=" inline-flex items-center px-2 py-0.5 text-xs rounded-full border border-orange-400 text-orange-600 bg-orange-100">
                      <MdAccessTime className="mr-1" /> Due By {item.dueDate}
                    </span>
                  )}
              </p>

              {/* expanded panel */}
              {isOpen && (
                <div className="mb-4  ml-[50px]">
                  <p className="text-sm text-gray-700">{item.description}</p>
                  <CheckList items={item.checkList} />
                </div>
              )}

              {/* property + expand/collapse */}
              <div className="mt-2 ml-[50px] border-t pt-2 flex justify-between items-center">
                <div className="flex items-center text-sm text-gray-800">
                  <span>Property :</span>
                  <FaFileLines className="mx-1" size={16} />
                  <span className="text-dark-slate-blue-900" >{item.property}</span>
                </div>
                <button onClick={() => toggleExpand(item.id)} className="text-gray-500">
                  {isOpen ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* pagination & records */}
      <div className="flex justify-between items-center mt-6">
        <div className="text-gray-600">
          <strong>Total Records:</strong> {filtered.length}
        </div>
        <Pagination totalPages={totalPages} currentPage={currentPage} onPageChange={setCurrentPage} />
      </div>

      {/* create-task modal */}
      {showCreateTask && <CreateTask onClose={() => setShowCreateTask(false)} />}
    </div>
  );
}
