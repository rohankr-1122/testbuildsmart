export const mapApiError = (error) => {
  const data = error?.response?.data;
  if (!data) {
    return { message: "Network error. Please try again.", details: null, fields: null };
  }

  if (data.errors) {
    return {
      message: data.message || "Validation failed",
      details: data.errorCode || "ERR_VALIDATION",
      fields: data.errors
    };
  }

  return {
    message: data.message || "Request failed",
    details: data.details || data.errorCode || null,
    fields: null
  };
};

