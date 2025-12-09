
"use client"
import React, { useState, useEffect } from 'react';
import Service from '@/app/lib/services/api.services';
import { LookUp, DynamicInput } from '@/app/components/DynamicComponents';
import { IoSearch } from 'react-icons/io5';
import { useNotification } from '@/app/lib/utils/NotificationContext';
import NotificationHelper from '@/app/lib/utils/notifications';
import { useSearchParams } from 'next/navigation';


const service = new Service();

const staticEmployees = [
  { id: 1, username: 'Robert Jackson', _id: '680ff25eefb92898f0716d4e' },
  { id: 2, username: 'Alice Cooper', _id: '680fcdeabdac8314a4201a83' },
  { id: 3, username: 'John Doe', _id: '680fe918f8c1550c48b7d39f' },
];
const staticRegarding = [
  { id: 10, username: 'Property Listing', _id: '680ff25eefb92898f0716d4e' },
  { id: 11, username: 'Sale Agreement', _id: '680fcdeabdac8314a4201a83' },
  { id: 12, username: 'Inspection', _id: '680fe918f8c1550c48b7d39f' },
];
const statusOptions = ['Active', 'Inactive', 'Pending'];
const priorityOptions = ['Low', 'Medium', 'High'];
const labelOptions = ['Personal', 'Work', 'Urgent'];

// const getLocalUserId = () => localStorage.getItem('id');

export default function CreateTask({ onClose }) {
  const { showNotificationPopup } = useNotification();
  const [selectedOwner, setSelectedOwner] = useState(null);
  const searchParams = useSearchParams(); // Get search params from URL
  const userId = searchParams.get('id'); 
  const [form, setForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    assignee: { username: 'Self', _id: null },
    regarding: { username: '', _id: null },
    status: 'Active',
    priority: 'Medium',
    label: null,
    checklist: [{ id: Date.now(), text: '', done: false }],
  });
  const [employees, setEmployees] = useState([]);
  const [regardingOptions, setRegardingOptions] = useState([]);
  const [showAssignees, setShowAssignees] = useState(false);
  const [showRegarding, setShowRegarding] = useState(false);

  useEffect(() => {
    // Replace with your GET lookup calls
    setEmployees(staticEmployees);
    setRegardingOptions(staticRegarding);
  }, []);

  const handleChange = (name, value) => setForm(f => ({ ...f, [name]: value }));

  // const handleCardSelect = (user, field) => {
  //   setForm(f => ({ ...f, [field]: { username: user.username, _id: user._id } }));
  //   if (field === 'assignee') setShowAssignees(false);
  //   if (field === 'regarding') setShowRegarding(false);
  // };

  const addChecklistItem = () => {
    setForm(f => ({
      ...f,
      checklist: [...f.checklist, { id: Date.now(), text: '', done: false }]
    }));
  };

  const toggleChecklist = id => {
    setForm(f => ({
      ...f,
      checklist: f.checklist.map(item =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      // const userId = getLocalUserId();
      if (!userId) throw new Error('User not logged in');

      const payload = {
        user_id: userId,
        title: form.title,
        description: form.description,
        label: form.label,
        type: 'task',
        priority: form.priority,
        assignee: form.assignee._id,
        regarding: form.regarding._id,
        status: form.status,
        check_list: form.checklist.map(item => ({ name: item.text, checked: item.done })),
        due_date: new Date(form.dueDate).toISOString(),
      };

      const result = await service.post('user/create-time-line', payload);
      if (!result.status) throw new Error(result.message || 'Failed to create task');

      showNotificationPopup(
        NotificationHelper.taskCreated.title,
        NotificationHelper.taskCreated.description,
        NotificationHelper.taskCreated.color,
        NotificationHelper.taskCreated.iconType
      );
      onClose();
    } catch (err) {
      showNotificationPopup(
        NotificationHelper.saveFail.title,
        err.message || NotificationHelper.saveFail.description,
        NotificationHelper.saveFail.color,
        NotificationHelper.saveFail.iconType
      );
    }
  };

    const handleCardSelect = (selectedUser, type) => {
    const updatedData = {
      Property: {
        propertyId: selectedUser.id,
        propertyName: { value: selectedUser.username },
      },
      Seller: {
        userId: selectedUser.id,
        propertyOwner: { value: selectedUser.username },
      },
      Agent: {
        agentId: selectedUser.id,
        assignAgent: { value: selectedUser.username },
      },
    }[type];

    setFormData((prevData) => ({
      ...prevData,
      ...updatedData,
    }));
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 w-full max-w-4xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Create Task</h2>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <div className="space-y-4">
          <DynamicInput
            label="Title"
            type="text"
            value={form.title}
            onChange={e => handleChange('title', e.target.value)}
            placeholder="Placeholder Text"
            required
          />
          <DynamicInput
            label="Description"
            type="textarea"
            value={form.description}
            onChange={e => handleChange('description', e.target.value)}
            placeholder="Placeholder Text"
            rows={4}
          />
          <div className="grid grid-cols-3 gap-4">
            <DynamicInput
              label="Due Date"
              type="date"
              value={form.dueDate}
              onChange={e => handleChange('dueDate', e.target.value)}
            />
            <div className="relative">
              <LookUp
                   apiEndpoint="property/get-search-property"
              dataKey="properties"
              whichCard="Property"
              displayFields={["property_generated_id", "property_name"]}
              displayValueKey="property_name" 
              selectedId={selectedOwner}
              onCardClick={(user) => {
                setSelectedOwner(user);
                handleCardSelect(user, "user"); 
              }}
                  />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select
                value={form.status || ''}
                onChange={e => handleChange('label', e.target.value)}
                className="w-full border rounded-md px-3 py-2"
              >
                <option value="" disabled>Select Option</option>
                {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Priority</label>
              <select
                value={form.priority}
                onChange={e => handleChange('priority', e.target.value)}
                className="w-full border rounded-md px-3 py-2"
              >
                {priorityOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Label</label>
              <select
                value={form.label || ''}
                onChange={e => handleChange('label', e.target.value)}
                className="w-full border rounded-md px-3 py-2"
              >
                <option value="" disabled>Select Option</option>
                {labelOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
            <div className="relative">
             <LookUp
                 apiEndpoint="property/get-search-property"
              dataKey="properties"
              whichCard="Property"
              displayFields={["property_generated_id", "property_name"]}
              displayValueKey="property_name" 
              selectedId={selectedOwner}
              onCardClick={(user) => {
                setSelectedOwner(user);
                handleCardSelect(user, "user"); 
              }}
                  />
            </div>
          </div>
         
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Checklist</span>
              <button type="button" onClick={addChecklistItem} className="text-blue-600 text-sm">+ Add Checklist</button>
            </div>
            <ul className="space-y-2">
              {form.checklist.map(item => (
                <li key={item.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggleChecklist(item.id)}
                    className="h-4 w-4"
                  />
                  <DynamicInput
                    type="text"
                    value={item.text}
                    onChange={e => setForm(f => ({
                      ...f,
                      checklist: f.checklist.map(i => i.id === item.id ? { ...i, text: e.target.value } : i)
                    }))}
                    placeholder="Checklist Item"
                    width="flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => setForm(f => ({
                      ...f,
                      checklist: f.checklist.filter(i => i.id !== item.id)
                    }))}
                    className="text-gray-400 hover:text-gray-600"
                  >✕</button>
                </li>
              ))}
            </ul>
          </div>
          <div className="text-center mt-4">
            <button type="submit" className="bg-dark-slate-blue-900 text-white px-6 py-2 rounded-full hover:bg-dark-slate-blue-950">
              Save
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

