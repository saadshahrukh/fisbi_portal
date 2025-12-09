import { useEffect, useState } from "react";
import styles from "@/app/styles/styles";

export const CountdownTimer = ({ targetDate, TimerTitle }) => {
  // Function to calculate the time left until the target date
  const calculateTimeLeft = () => {
    const difference = new Date(targetDate) - new Date();
    return difference > 0
      ? {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        }
      : { days: 0, hours: 0, minutes: 0, seconds: 0 }; // If target date has passed, return all zeros
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  // Update the countdown every second
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer); // Clear interval on component unmount
  }, [targetDate]);

  return (
    <div className="flex flex-col items-center justify-center bg-white rounded-lg p-7">
      <h2 className={`${styles.paragraphBold} text-gray`}>
        {TimerTitle}
      </h2>
      <div className="flex space-x-4 text-center items-center py-3">
        {/** Days */}
        <div>
          <div className="bg-dark-slate-blue p-4 rounded-lg">
            <span
              className={`${styles.heading5} text-2xl font-bold text-white`}
            >
              {timeLeft.days}
            </span>
          </div>
          <p className={`${styles.labelText} mt-1`}>Days</p>
        </div>

        <span className="text-2xl font-bold flex items-center">:</span>

        {/** Hours */}
        <div>
          <div className="bg-dark-slate-blue p-4 rounded-lg">
            <span
              className={`${styles.heading5} text-2xl font-bold text-white`}
            >
              {String(timeLeft.hours).padStart(2, "0")}
            </span>
          </div>
          <p className={`${styles.labelText} mt-1`}>Hours</p>
        </div>

        <span className="text-2xl font-bold flex items-center">:</span>

        {/** Minutes */}
        <div>
          <div className="bg-dark-slate-blue p-4 rounded-lg">
            <span
              className={`${styles.heading5} text-2xl font-bold text-white`}
            >
              {String(timeLeft.minutes).padStart(2, "0")}
            </span>
          </div>
          <p className={`${styles.labelText} mt-1`}>Min</p>
        </div>
      </div>
    </div>
  );
};
