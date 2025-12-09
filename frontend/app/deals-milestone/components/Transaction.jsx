import { DynamicInput } from "@/app/components/DynamicComponents";
import { StarRating } from "@/app/components/StarRating";

export const Transaction = () => {
  return (
    <div>
      <div className="my-6">
        <StarRating question="How was the overall Deal experience" />
      </div>
      <div className="my-6">
        <StarRating question="How was the service of your assigned Concierge" />
      </div>
      <div className="my-6">
        <StarRating question="How was the service of your assigned Agent" />
      </div>
      <div className="my-6">
        <StarRating question="Would you recommend FSBi to a friend?" />
      </div>
      <div className="bg-white p-5 rounded-lg">
        <DynamicInput
          label="Additional Feedback"
          type="textarea"
          name="Additional Feedback"
          width="w-full"
        />
      </div>
    </div>
  );
};
