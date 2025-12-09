"use client";

import Service from "@/app/lib/services/api.services";
import { useEffect, useState } from "react";
import { FaUserCircle } from "react-icons/fa";

const AgentBuyer = ({ dealId }) => {
    const [buyerDetails, setBuyerDetails] = useState({});
    const [sellerDetails, setSellerDetails] = useState({});

    // 👇 Dummy status for now
    const isBuyerOnline = false; // change to true to test online
    const isSellerOnline = true; // change to false to test offline

    const services = new Service();

    // 👇 Function to convert base64 to image URL
    const convertBase64ToImage = (base64String) => {
        return `data:image/jpeg;base64,${base64String}`;
    };

    const bufferToImageURL = (buffer) => {
        const byteArray = new Uint8Array(buffer);
        const blob = new Blob([byteArray], { type: 'image/jpeg' }); // or 'image/png'
        return URL.createObjectURL(blob);
    };
    useEffect(() => {
        const apiCallingFunction = async () => {
            console.log("Getting buyer and seller of the deal...");

            const result = await services.get(
                `user/deals/${dealId?.dealID}/buyer/seller`
            );

            if (!result?.status) {
                console.log(result);
                return
            }

            // Convert base64 to image URL if available
            if (result?.buyer?.profile_img) {
                // result.buyer.profile_img = bufferToImageURL(result.buyer.profile_img);
            }

            if (result?.seller?.profile_img) {
                // result.seller.profile_img = bufferToImageURL(result.seller.profile_img);
            }

            setBuyerDetails(result.buyer);
            setSellerDetails(result.seller);
        };

        if (dealId?.dealID) {
            apiCallingFunction();
        }
    }, [dealId]);

    // 👇 Reusable component for Avatar + Status + Info
    const UserCard = ({ user, role, isOnline }) => (
        <div className={`flex items-center ${role === "Seller" ? "flex-row-reverse" : ""}`}>
            {user?.profile_img ? (
                <div className="relative w-10 h-10">
                    <img
                        src={user.profile_img}
                        alt="User"
                        className="w-full h-full object-cover rounded-full"
                    />
                    {/* Online Status */}
                    <span
                        className={`absolute bottom-0 right-0 w-[10px] h-[10px] rounded-full border border-white ${isOnline ? "bg-green-500" : "bg-gray-400"
                            }`}
                    ></span>
                </div>
            ) : (
                <div className="relative">
                    <FaUserCircle className="text-3xl text-gray-600" />
                    <span
                        className={`absolute bottom-0 right-0 w-[10px] h-[10px] rounded-full border border-white ${isOnline ? "bg-green-500" : "bg-gray-400"
                            }`}
                    ></span>
                </div>
            )}

            <div className={`flex flex-col ${role === "Seller" ? "items-end pr-[10px]" : "items-start pl-[10px]"}`}>
                <p className="text-[18px] font-semibold mt-1 text-gray-800">
                    {user
                        ? `${user?.first_name || ""} ${user?.last_name || ""}`
                        : "Name not found"}
                </p>
                <span className="text-sm text-gray-500">{role}</span>
            </div>
        </div>
    );

    return (
        <div className="flex justify-between items-center w-full max-w-[100%] mx-auto bg-white p-[10px] rounded-[10px] shadow-md">
            <UserCard user={buyerDetails} role="Buyer" isOnline={isBuyerOnline} />
            <UserCard user={sellerDetails} role="Seller" isOnline={isSellerOnline} />
        </div>
    );
};

export default AgentBuyer;
