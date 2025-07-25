export const formatDate = (date: Date) => {
  const day = new Date(date).getDate().toString().padStart(2, "0"); // Ensures two-digit day
  const month = new Date(date)
    .toLocaleString("en-US", {
      month: "short",
    })
    .toUpperCase(); // Converts month to uppercase
  const year = new Date(date).getFullYear();
  return `${day} ${month} ${year}`; // Combines them in "DD MMM YYYY" format
};
