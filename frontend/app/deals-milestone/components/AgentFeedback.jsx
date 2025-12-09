import { DynamicInput } from "@/app/components/DynamicComponents";
import { StarRating } from "@/app/components/StarRating";

export const AgentFeedback = () => {
  return (
    <div>
      <div className="my-6">
        <StarRating question="How was the performance of the Concierge" />
      </div>
      <div className="bg-white p-5 rounded-lg">
        <DynamicInput
          label="Comments"
          type="textarea"
          placeholder = "Give reason for your rating"
          name="Comments"
          width="w-full"
        />
      </div>
    </div>
  );
};
