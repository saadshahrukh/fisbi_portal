export const NotificationHelper = {
  default: {
    title: "Notification",
    description: "An event has occurred.",
    color: "border-gray-400",
    iconType: "info",
  },
  loginSuccess: {
    title: "Login Successful",
    description: "You have been logged in successfully.",
    color: "border-green-400",
    iconType: "success",
  },
  loginFail: {
    title: "Login Unsuccessful",
    description: "The credentials you entered are incorrect. Please try again.",
    color: "border-red-400",
    iconType: "danger",
  },
  loginError: {
    title: "Login Error",
    description: "An unexpected error occurred. Please try again later.",
    color: "border-red-400",
    iconType: "danger",
  },
  userCreated: {
    title: "User Created",
    description: "New user has been created successfully.",
    color: "border-green-400",
    iconType: "success",
  },
  taskCreated: {
    title: "Task Created",
    description: "Task has been Created successfully.",
    color: "border-green-400",
    iconType: "success",
  },
  userUpdated: {
    title: "User Updated",
    description: "User has been updated successfully.",
    color: "border-green-400",
    iconType: "success",
  },
  userDeleted: {
    title: "User Deleted",
    description: "The user has been deleted successfully.",
    color: "border-green-400",
    iconType: "success",
  },
  requestApproveError: {
    title: "Not Approved",
    description: "The request is not approved",
    color: "border-red-400",
    iconType: "danger",
  },
  requestApproved: {
    title: "Request Approved Succesfully",
    description: "Request has been Approved Succesfully",
    color: "border-green-400",
    iconType: "success",
  },
  requestRejected: {
    title: "Request Rejected Succesfully",
    description: "Request has been Rejected Succesfully",
    color: "border-green-400",
    iconType: "success",
  },
  requestRejectError: {
    title: "Request Not Rejected",
    description: "Error in Rejecting the Request",
    color: "border-red-400",
    iconType: "danger",
  },
  deletionFailed: {
    title: "Deletion Failed",
    description: "Unable to perform deletion",
    color: "border-red-400",
    iconType: "danger",
  },
  dataSuccess: {
    title: "Data Loaded Successfully",
    description: "User details were retrieved and loaded without issues.",
    color: "border-green-400",
    iconType: "success",
  },
  validationFail: {
    title: "Form Validation Failed",
    description: "Please correct the highlighted errors before submitting.",
    color: "border-yellow-400",
    iconType: "warning",
  },
  saveFail: {
    title: "Error Saving Profile",
    description:
      "We encountered an error while saving your profile. Please try again later.",
    color: "border-red-400",
    iconType: "danger",
  },

  formError: {
    title: "Error Uploading Form",
    description:
      "We encountered an error while saving your form. Please try again later.",
    color: "border-red-400",
    iconType: "danger",
  },
formSuccess : {
 title: "Form Submitted Successfully",
    description: "The Form has been submitted successfully.",
    color: "border-green-400",
    iconType: "success",
},

validationError : {
   title: "Error Validating Form",
    description:
      "We encountered an error while Validating your form. Please try again.",
    color: "border-red-400",
    iconType: "danger",
},

  userIdMissing: {
    title: "User ID Missing",
    description: "Please log in again. User ID not found.",
    color: "border-yellow-400",
    iconType: "warning",
  },
  dataLoadError: {
    title: "Error Loading Data",
    description:
      "We encountered an error while retrieving user details. Please try again later.",
    color: "border-red-400",
    iconType: "danger",
  },
  dataFetchError: {
    title: "Data Fetching Error",
    description:
      "There was an issue fetching the data. Please try again later.",
    color: "border-red-400",
    iconType: "danger",
  },
  propertyDeleted: {
    title: "Property Deleted",
    description: "The property has been deleted successfully.",
    color: "border-green-400",
    iconType: "success",
  },
  imageUploadInvalid: {
    title: "Invalid File Format",
    description: "Only JPEG (.jpg or .jpeg) files are allowed.",
    color: "border-yellow-400",
    iconType: "warning",
  },
  imageUploadTooLarge: {
    title: "File Too Large",
    description: "Profile photo must be under 5 MB.",
    color: "border-yellow-400",
    iconType: "warning",
  },
  imageUploadFailed: {
    title: "Compression Failed",
    description: "Failed to process the image. Try another file.",
    color: "border-yellow-400",
    iconType: "warning",
  },
    passwordSuccess: {
    title: "Password Changed",
    description: "Your password was updated successfully.",
    color: "border-green-400",
    iconType: "success",
  },

  passwordMismatch: {
    title: "Password Mismatch",
    description: "Confirm password does not match the new password.",
    color: "border-red-400",
    iconType: "danger",
  },

  passwordWeak: {
    title: "Weak Password",
    description: "Your new password does not meet the required criteria.",
    color: "border-yellow-400",
    iconType: "warning",
  },

  samePassword: {
    title: "No Change Detected",
    description: "New password must be different from the current one.",
    color: "border-yellow-400",
    iconType: "warning",
  },

  updatePasswordFailed: {
    title: "Password Change Failed",
    description: "An error occurred while updating your password.",
    color: "border-red-400",
    iconType: "danger",
  },

  documentUpload : {
    title : "Document Uploaded Successfully",
    description : "Your Document has been succesfully uploaded",
    color : "border-green-400",
    iconType:"success"
  }, 
  documentUploadError: {
    title: "Error Uploading document",
    description:
      "We encountered an error while fetching your document. Please try again.",
    color: "border-red-400",
    iconType: "danger",
  },

  documentDownloadSuccess : {
    title : "Document downloaded Successfully",
    description : "Your Document has been succesfully downloaded",
    color : "border-green-400",
    iconType:"success"
  }, 

};

export default NotificationHelper;
