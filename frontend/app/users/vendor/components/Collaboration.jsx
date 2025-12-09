
"use client";
import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { NotificationPopup } from "@/app/shared/components/Popups";
import { AiOutlineCheck, AiOutlineClose } from "react-icons/ai";
import AlertPopUp from "@/app/shared/components/AlertPopup";
import { DataTable, Pagination } from "@/app/components/Tables";
import { LoadingComponent } from "@/app/components/LoadingBar";
import Service from '@/app/lib/services/api.services';
import { useNotification } from '@/app/lib/utils/NotificationContext';
import NotificationHelper from '@/app/lib/utils/notifications';

const service = new Service();

export default function Collaboration() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get('id');
  const { showNotificationPopup } = useNotification();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  useEffect(() => {
    const fetchRequests = async () => {
      setLoading(true);
      try {
        const payload = { vendor_id: vendorId, status: 'requestAtVendor' };
        const res = await service.post('vendor/get-request', payload);
        if (!res.status) throw new Error(res.message || 'Failed to load requests');
        const raw = res.data || res.requests || [];
        const mapped = raw.map(item => ({
          id: item._id,                             // request ID
          name: `${item.buyer_id.first_name} ${item.buyer_id.last_name}`, // buyer name
          company: item.buyer_id.company_name,       // buyer company
          city: item.buyer_id.mailing_city_with_state || item.buyer_id.current_city_with_state, // use mailing city
          contact: item.buyer_id.phone_number,       // buyer contact
          email: item.buyer_id.email,                // buyer email
          dateRequested: item.create_at ? new Date(item.create_at).toLocaleDateString() : '', // request creation date
        }));
        setRequests(mapped);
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
    };
    if (vendorId) fetchRequests();
  }, [vendorId]);

  const handleApprove = async (id) => {
    setLoading(true);
    try {
      const res = await service.post('vendor/vendor-request-approved', { _id: id });
      if (!res.status) throw new Error(res.message || 'Approve failed');
      showNotificationPopup(
        NotificationHelper.requestApproved.title,
        NotificationHelper.requestApproved.description,
        NotificationHelper.requestApproved.color,
        NotificationHelper.requestApproved.iconType
      );
      setRequests(rs => rs.filter(r => r.id !== id));
    } catch (err) {
      showNotificationPopup(
        NotificationHelper.requestApproveError.title,
        err.message || NotificationHelper.requestApproveError.description,
        NotificationHelper.requestApproveError.color,
        NotificationHelper.requestApproveError.iconType
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (id) => {
    setLoading(true);
    try {
      const res = await service.post('vendor/vendor-request-reject', { _id: id });
      if (!res.status) throw new Error(res.message || 'Reject failed');
      showNotificationPopup(
        NotificationHelper.requestRejected.title,
        NotificationHelper.requestRejected.description,
        NotificationHelper.requestRejected.color,
        NotificationHelper.requestRejected.iconType
      );
      setRequests(rs => rs.filter(r => r.id !== id));
    } catch (err) {
      showNotificationPopup(
        NotificationHelper.requestRejectError.title,
        err.message || NotificationHelper.requestRejectError.description,
        NotificationHelper.requestRejectError.color,
        NotificationHelper.requestRejectError.iconType
      );
    } finally {
      setLoading(false);
    }
  };

  // pagination & search
  const filtered = requests.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const totalPages = Math.ceil(filtered.length / recordsPerPage);
  const paginated = filtered.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);

  const tableHeaders = ["Name","City","Email Address","Contact Number","Date Requested","Actions"];
  const headerKeyMap = { Name:'name', City:'city','Email Address':'email','Contact Number':'contact','Date Requested':'dateRequested','Actions':'id'};
  const customRenderers = {
    id: (id) => (
      <div className="flex space-x-2">
        <AiOutlineCheck className="text-green-600 cursor-pointer bg-green-100 rounded-full p-2" size={34} onClick={() => handleApprove(id)} />
        <AiOutlineClose className="text-red-600 cursor-pointer  bg-red-100 rounded-full p-2 " size={34} onClick={() => { setSelectedRequest(requests.find(r => r.id === id)); setShowAlertPopup(true); }} />
      </div>
    )
  };

  return (
    <div className="w-full bg-white rounded-lg shadow p-5 relative">
      {loading && <LoadingComponent overlay />}

      {showAlertPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <AlertPopUp
            imageUrl="/images/examination.gif"
            headingText={`Reject request from ${selectedRequest?.name}?`}
            button1Text="No"
            button2Text="Yes"
            isVisible={showAlertPopup}
            onClose={(action) => {
              if (action === 'trigger') handleReject(selectedRequest.id);
              setShowAlertPopup(false);
            }}
          />
        </div>
      )}

      {!loading && (
        <>
          {/* <div className="flex mb-4">
            <input
              type="text"
              placeholder="Search requests"
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="border px-3 py-2 rounded-md flex-1"
            />
          </div> */}
          <DataTable
            headers={tableHeaders}
            data={paginated}
            headerKeyMap={headerKeyMap}
            customRenderers={customRenderers}
          />
          <div className="flex justify-between items-center mt-4">
            <div><strong>Total: {filtered.length}</strong></div>
            <Pagination totalPages={totalPages} currentPage={currentPage} onPageChange={setCurrentPage} />
          </div>
        </>
      )}
    </div>
  );
}

