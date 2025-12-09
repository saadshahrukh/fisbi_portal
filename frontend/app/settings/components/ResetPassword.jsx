'use client'
import { useRouter } from 'next/navigation';
import React, { useState, useMemo } from "react";
import Service from "@/app/lib/services/api.services";
import { AiOutlineCheck, AiOutlineClose, AiOutlineInfoCircle, AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

import { useNotification } from '@/app/lib/utils/NotificationContext';
import NotificationHelper from "@/app/lib/utils/notifications";
import { DynamicInput } from "@/app/components/DynamicComponents";
import styles from '@/app/styles/styles';

const ResetPassword = () => {
  const router = useRouter();
  const service = new Service();
  const { showNotificationPopup } = useNotification();

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [matchError, setMatchError] = useState(false);

  // Password visibility states
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const passwordCriteria = [
    { label: "8 characters minimum",        test: pw => pw.length >= 8 },
    { label: "One uppercase letter",        test: pw => /[A-Z]/.test(pw) },
    { label: "One lowercase letter",        test: pw => /[a-z]/.test(pw) },
    { label: "One number",                  test: pw => /\d/.test(pw) },
    { label: "One special character", test: pw => /[!@#$%^&*()_\-+=[\]{};':\"\\|,.<>/?`~]/.test(pw) },
  ];

  const validatePassword = () => passwordCriteria.map(item => ({ ...item, passed: item.test(newPassword) }));
  const criteriaStatus = useMemo(() => validatePassword(), [newPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const allPassed = criteriaStatus.every(item => item.passed);
    const confirmMatch = newPassword === confirmPassword;

    if (!allPassed || !confirmMatch) {
      setMatchError(!confirmMatch);

      if (!allPassed) {
        showNotificationPopup(
          NotificationHelper.passwordWeak.title,
          NotificationHelper.passwordWeak.description,
          NotificationHelper.passwordWeak.color,
          NotificationHelper.passwordWeak.iconType
        );
      } else if (!confirmMatch) {
        showNotificationPopup(
          NotificationHelper.passwordMismatch.title,
          NotificationHelper.passwordMismatch.description,
          NotificationHelper.passwordMismatch.color,
          NotificationHelper.passwordMismatch.iconType
        );
      }
      return;
    }

    if (currentPassword === newPassword) {
      showNotificationPopup(
        NotificationHelper.samePassword.title,
        NotificationHelper.samePassword.description,
        NotificationHelper.samePassword.color,
        NotificationHelper.samePassword.iconType
      );
      return;
    }

    const userId = localStorage.getItem("id") || "";
    const payload = {
      id: userId,
      oldPassword: currentPassword,
      password: newPassword,
    };

    try {
      const data = await service.post("/user/change-password", payload);

      if (data.status) {
        showNotificationPopup(
          NotificationHelper.passwordSuccess.title,
          NotificationHelper.passwordSuccess.description,
          NotificationHelper.passwordSuccess.color,
          NotificationHelper.passwordSuccess.iconType
        );
        
        localStorage.clear();
        router.push("/general/login");
      } else {
        showNotificationPopup(
          NotificationHelper.updatePasswordFailed.title,
          data.message || NotificationHelper.updatePasswordFailed.description,
          NotificationHelper.updatePasswordFailed.color,
          NotificationHelper.updatePasswordFailed.iconType
        );
      }
    } catch (error) {
      showNotificationPopup(
        NotificationHelper.updatePasswordFailed.title,
        error?.response?.data?.message || NotificationHelper.updatePasswordFailed.description,
        NotificationHelper.updatePasswordFailed.color,
        NotificationHelper.updatePasswordFailed.iconType
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-8 max-w-6xl mx-auto mt-1 rounded-[12px] shadow-sm"
    >
      <h2 className={`${styles.heading4} text-gray pb-5`}>Change Password</h2>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Current Password */}
        <DynamicInput
          label="Current Password"
          type={showCurrent ? "text" : "password"}
          name="currentPassword"
          value={currentPassword}
          onChange={e => setCurrentPassword(e.target.value)}
          width="w-full"
          placeholder="•••••••••••"
          required
          icon={
            showCurrent
              ? <AiOutlineEyeInvisible className="cursor-pointer" onClick={() => setShowCurrent(false)} />
              : <AiOutlineEye className="cursor-pointer" onClick={() => setShowCurrent(true)} />
          }
        />

        {/* New Password + Criteria */}
        <div className="flex flex-col gap-2.5 w-full">
          <DynamicInput
            label="New password"
            type={showNew ? "text" : "password"}
            name="newPassword"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            width="w-full"
            placeholder="•••••••••••"
            required
            icon={
              showNew
                ? <AiOutlineEyeInvisible className="cursor-pointer" onClick={() => setShowNew(false)} />
                : <AiOutlineEye className="cursor-pointer" onClick={() => setShowNew(true)} />
            }
          />

          <ul className="mt-3 text-sm grid grid-cols-2 gap-y-2 gap-x-4">
            {criteriaStatus.map((item, idx) => (
              <li key={idx} className="flex items-center gap-2">
                {item.passed
                  ? <AiOutlineCheck size={20} className="text-green-600" />
                  : <AiOutlineClose size={20} className="text-red-600" />
                }
                <span className={ item.passed ? "text-gray-800" : "text-gray-600" }>
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Confirm Password */}
        <div className="flex flex-col gap-2.5 w-full">
          <DynamicInput
            label="Confirm New password"
            type={showConfirm ? "text" : "password"}
            name="confirmPassword"
            value={confirmPassword}
            onChange={e => {
              setConfirmPassword(e.target.value);
              setMatchError(false);
            }}
            width="w-full"
            placeholder="•••••••••••"
            required
            error={matchError ? "The password does not match" : ""}
            icon={
              matchError
                ? <AiOutlineInfoCircle className="text-red-600" />
                : (showConfirm
                  ? <AiOutlineEyeInvisible className="cursor-pointer" onClick={() => setShowConfirm(false)} />
                  : <AiOutlineEye className="cursor-pointer" onClick={() => setShowConfirm(true)} />
                )
            }
          />
        </div>
      </div>

      <button
        type="submit"
        className="mt-6 bg-dark-slate-blue-900 hover:bg-blue-700 text-white px-11 py-2 rounded-md"
      >
        Save
      </button>
    </form>
  );
};

export default ResetPassword;
